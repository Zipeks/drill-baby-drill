import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import { cn } from "@/lib/utils";

interface MarkdownContentProps {
  content: string;
  inline?: boolean;
  className?: string;
}

const remarkPlugins = [remarkGfm, remarkBreaks];

const blockComponents: Components = {
  p: ({ children }) => <p className="leading-relaxed">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  del: ({ children }) => <del className="line-through opacity-80">{children}</del>,
  h1: ({ children }) => (
    <h1 className="text-xl font-bold tracking-tight">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-lg font-bold tracking-tight">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base font-semibold">{children}</h3>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-5 space-y-1">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 space-y-1">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-border pl-3 italic text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-border my-2" />,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary underline underline-offset-4 hover:opacity-80"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre className="bg-zinc-950 dark:bg-zinc-900 text-zinc-100 border border-border rounded-lg p-3.5 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed [&_code]:bg-transparent [&_code]:p-0 [&_code]:rounded-none [&_code]:text-inherit [&_code]:border-0">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="bg-muted px-1.5 py-0.5 rounded text-[0.9em] font-mono text-foreground border border-border/60">
      {children}
    </code>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-2">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-border bg-muted/50 px-3 py-1.5 text-left font-semibold">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-border px-3 py-1.5">{children}</td>
  ),
};

const inlineComponents: Components = {
  p: ({ children }) => <>{children}</>,
  strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  del: ({ children }) => <del className="line-through opacity-80">{children}</del>,
  code: ({ children }) => (
    <code className="bg-foreground/10 px-1.5 py-0.5 rounded text-[0.9em] font-mono">
      {children}
    </code>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="underline underline-offset-4"
    >
      {children}
    </a>
  ),
};

export default function MarkdownContent({
  content,
  inline = false,
  className,
}: MarkdownContentProps) {
  if (inline) {
    return (
      <span className={cn("min-w-0 break-words", className)}>
        <ReactMarkdown
          remarkPlugins={remarkPlugins}
          components={inlineComponents}
        >
          {content}
        </ReactMarkdown>
      </span>
    );
  }

  return (
    <div
      className={cn(
        "space-y-2.5 text-base font-normal leading-relaxed break-words min-w-0 w-full",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        components={blockComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
