"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownResponse({ content }: { content: string }) {
  return <div className="markdown-response"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: (props) => <a {...props} target="_blank" rel="noreferrer noopener" />, pre: ({ children }) => <pre>{children}</pre> }}>{content}</ReactMarkdown></div>;
}
