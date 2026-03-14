import type { CSSProperties } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockProps {
  code: string;
  language?: string;
  fontSize?: number;
}

// Defined at module scope — not recreated on every render
const BASE_STYLE: CSSProperties = {
  margin: 0,
  borderRadius: 6,
  lineHeight: '1.6',
  background: '#0d1117',
  border: '1px solid #30363d',
  padding: '16px',
  overflowX: 'auto',
};

const LINE_NUMBER_STYLE: CSSProperties = {
  color: '#484f58',
  userSelect: 'none',
  minWidth: '2.2em',
};

export function CodeBlock({ code, language = 'tsx', fontSize = 12.5 }: CodeBlockProps) {
  return (
    <SyntaxHighlighter
      language={language}
      style={vscDarkPlus}
      customStyle={{ ...BASE_STYLE, fontSize }}
      showLineNumbers
      lineNumberStyle={LINE_NUMBER_STYLE}
      wrapLongLines={false}
    >
      {code}
    </SyntaxHighlighter>
  );
}
