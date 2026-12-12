import { getHighlighter } from "@/lib/shiki";
import styles from "./CodeBlock.module.css";

interface CodeBlockProps {
  code: string;
  lang?: string;
  title?: string;
}

export default async function CodeBlock({ code, lang = "clojure", title }: CodeBlockProps) {
  const highlighter = await getHighlighter();
  const html = highlighter.codeToHtml(code.trim(), {
    lang,
    themes: {
      dark: "github-dark-high-contrast",
      light: "github-light-high-contrast",
    },
    defaultColor: false,
    // Deepen comment ink in light mode so every syntax token exceeds 4.5:1 on --surface-void.
    colorReplacements: {
      "github-light-high-contrast": {
        "#66707b": "#4A5568",
        "#66707B": "#4A5568",
      },
    },
  });

  return (
    <div className={styles.well}>
      {title && <div className={styles.title}>{title}</div>}
      <div
        className={styles.scroll}
        tabIndex={0}
        role="region"
        aria-label={title ? `${title} code example` : "Code example"}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
