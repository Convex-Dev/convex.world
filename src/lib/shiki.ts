import { createHighlighter, type Highlighter } from 'shiki';

let highlighter: Promise<Highlighter> | null = null;

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighter) {
    highlighter = createHighlighter({
      langs: ['clojure', 'typescript', 'bash'],
      themes: ['github-dark-high-contrast', 'github-light-high-contrast'],
    });
  }
  return highlighter;
}
