"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./AnimatedTerminal.module.css";

type TerminalLine = { type: "command" | "result"; text: string };
type TerminalSequence = { lines: TerminalLine[] };

interface AnimatedTerminalProps {
  sequences: TerminalSequence[];
  title?: string;
  className?: string;
}

type TokenKind = "paren" | "keyword" | "number" | "ident";

interface LispToken {
  kind: TokenKind;
  text: string;
}

const SPECIAL_FORMS = new Set(["def", "defn", "deploy", "if", "let", "do", "fn"]);

function tokenizeLisp(input: string): LispToken[] {
  const tokens: LispToken[] = [];
  const regex = /(\s+|[(){}\[\]]|:[a-zA-Z0-9_-]+|\*[a-zA-Z0-9_-]+\*|#[0-9]+|\b\d+(?:\.\d+)?\b|[^\s(){}\[\]]+)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    const part = match[0];
    if (/^[(){}\[\]]$/.test(part)) {
      tokens.push({ kind: "paren", text: part });
    } else if (/^:[a-zA-Z0-9_-]+$/.test(part) || /^\*[a-zA-Z0-9_-]+\*$/.test(part) || SPECIAL_FORMS.has(part)) {
      tokens.push({ kind: "keyword", text: part });
    } else if (/^#[0-9]+$/.test(part) || /^\d+(?:\.\d+)?$/.test(part)) {
      tokens.push({ kind: "number", text: part });
    } else {
      tokens.push({ kind: "ident", text: part });
    }
  }
  return tokens;
}

function tokenClass(kind: TokenKind): string {
  switch (kind) {
    case "paren":
      return styles.tokParen;
    case "keyword":
      return styles.tokKeyword;
    case "number":
      return styles.tokNumber;
    default:
      return styles.tokIdent;
  }
}

function renderHighlighted(text: string) {
  return tokenizeLisp(text).map((tok, idx) => (
    <span key={idx} className={tokenClass(tok.kind)}>
      {tok.text}
    </span>
  ));
}

export default function AnimatedTerminal({
  sequences,
  title = "convex-lisp",
  className = "",
}: AnimatedTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { shouldAnimate, reduceMotion } = useVizLifecycle(containerRef);

  // Start with sequence 0 fully displayed so real Convex Lisp is immediately readable on first paint
  // and no staggered line mounts occur during initial load.
  const [seqIdx, setSeqIdx] = useState(0);
  const [lineIdx, setLineIdx] = useState(sequences[0]?.lines.length ?? 0);
  const [typed, setTyped] = useState("");
  const [cursorLit, setCursorLit] = useState(true);
  const [manuallyPaused, setManuallyPaused] = useState(false);

  const safeSeqIdx = sequences.length > 0 ? seqIdx % sequences.length : 0;
  const seq = sequences[safeSeqIdx];
  const isPlaying = shouldAnimate && !manuallyPaused;

  const showFull = reduceMotion || manuallyPaused;
  const shownLineIdx = showFull ? (seq ? seq.lines.length : 0) : lineIdx;
  const currentLine = seq?.lines[shownLineIdx];

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => setCursorLit((v) => !v), 580);
    return () => clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying || !seq) return;

    if (!currentLine) {
      const id = setTimeout(() => {
        setSeqIdx((i) => (i + 1) % sequences.length);
        setLineIdx(0);
        setTyped("");
      }, 3200);
      return () => clearTimeout(id);
    }

    if (currentLine.type === "command") {
      if (typed.length < currentLine.text.length) {
        const id = setTimeout(() => {
          setTyped((t) => currentLine.text.slice(0, t.length + 1));
        }, 32);
        return () => clearTimeout(id);
      }
      const id = setTimeout(() => {
        setLineIdx((i) => i + 1);
        setTyped("");
      }, 380);
      return () => clearTimeout(id);
    }

    const id = setTimeout(() => {
      setLineIdx((i) => i + 1);
      setTyped("");
    }, 700);
    return () => clearTimeout(id);
  }, [currentLine, typed, sequences.length, isPlaying, seq]);

  const handleSelectSequence = (index: number) => {
    setSeqIdx(index);
    setLineIdx(0);
    setTyped("");
  };

  if (!seq) return null;

  const cursorActive = showFull || cursorLit;

  return (
    <div ref={containerRef} className={`${styles.shell}${className ? ` ${className}` : ""}`}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        <div className={styles.controls}>
          {sequences.length > 1 && (
            <div className={styles.tabs} role="tablist" aria-label="Example sequences">
              {sequences.map((_, i) => {
                const active = i === safeSeqIdx;
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`${styles.tabButton}${active ? ` ${styles.tabButtonActive}` : ""}`}
                    onClick={() => handleSelectSequence(i)}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </button>
                );
              })}
            </div>
          )}
          {!reduceMotion && (
            <button
              type="button"
              className={styles.pauseButton}
              aria-label={manuallyPaused ? "Resume typing animation" : "Pause typing animation"}
              aria-pressed={manuallyPaused}
              onClick={() => setManuallyPaused((p) => !p)}
            >
              {manuallyPaused ? <Play size={14} strokeWidth={1.75} /> : <Pause size={14} strokeWidth={1.75} />}
            </button>
          )}
        </div>
      </div>

      {/* All line slots stay stably mounted at full opacity; text updates in place. */}
      <div className={styles.body} role="tabpanel">
        {seq.lines.map((l, i) => {
          const isPast = i < shownLineIdx;
          const isCurrent = i === shownLineIdx;

          if (l.type === "command") {
            const visibleText = isPast ? l.text : isCurrent ? typed : "";
            const showPrompt = isPast || isCurrent;
            return (
              <div key={i} className={styles.line}>
                <span className={styles.prompt} aria-hidden="true">
                  {showPrompt ? ">" : "\u00a0"}
                </span>
                <code className={styles.codeContent}>
                  {visibleText ? renderHighlighted(visibleText) : "\u00a0"}
                  {isCurrent && (
                    <span
                      className={`${styles.cursor}${cursorActive ? "" : ` ${styles.cursorDim}`}`}
                      aria-hidden="true"
                    />
                  )}
                </code>
              </div>
            );
          }

          const showResult = isPast || isCurrent;
          return (
            <div key={i} className={styles.line}>
              <span className={styles.resultPrefix} aria-hidden="true">
                {showResult ? "=>" : "\u00a0"}
              </span>
              <code className={styles.resultValue}>{showResult ? l.text : "\u00a0"}</code>
            </div>
          );
        })}

        <div className={styles.line}>
          <span className={styles.prompt} aria-hidden="true">
            {shownLineIdx >= seq.lines.length ? ">" : "\u00a0"}
          </span>
          <code className={styles.codeContent}>
            {shownLineIdx >= seq.lines.length ? (
              <span
                className={`${styles.cursor}${cursorActive ? "" : ` ${styles.cursorDim}`}`}
                aria-hidden="true"
              />
            ) : (
              "\u00a0"
            )}
          </code>
        </div>
      </div>
    </div>
  );
}
