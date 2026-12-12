import styles from "./CodeBlock.module.css";

interface CodeProps {
  children: string;
  language?: string;
  className?: string;
}

export default function Code({ children, language, className = "" }: CodeProps) {
  return (
    <div className={className ? `${styles.well} ${className}` : styles.well}>
      {language && <div className={styles.title}>{language}</div>}
      <pre className={styles.pre}>
        <code>{children}</code>
      </pre>
    </div>
  );
}
