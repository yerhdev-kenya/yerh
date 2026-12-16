import type { MouseEvent } from "react";
import ReactMarkdown from "react-markdown";
// @ts-expect-error — no bundled @types for remark-gfm
import remarkGfm from "remark-gfm";
// @ts-expect-error — no bundled @types for rehype-raw
import rehypeRaw from "rehype-raw";
import { cn } from "@/lib/utils";
import { isRichHtml, sanitizeRichHtml } from "@/lib/richText";

interface MdastNode {
  type?: string;
  value?: string;
  children?: MdastNode[];
}

/**
 * Turns single newlines in legacy Markdown paragraphs into hard `<br />` breaks
 * so pressing Enter once on the keyboard matches what readers see on the site.
 */
function remarkSoftBreaks() {
  return (tree: MdastNode) => {
    const transform = (node: MdastNode) => {
      if (!node.children || !Array.isArray(node.children)) return;
      const nextChildren: MdastNode[] = [];

      for (const child of node.children) {
        if (
          child.type === "text" &&
          typeof child.value === "string" &&
          child.value.includes("\n")
        ) {
          const parts = child.value.split("\n");
          parts.forEach((part, idx) => {
            if (part) {
              nextChildren.push({ type: "text", value: part });
            }
            if (idx < parts.length - 1) {
              nextChildren.push({ type: "break" });
            }
          });
        } else {
          transform(child);
          nextChildren.push(child);
        }
      }

      node.children = nextChildren;
    };

    transform(tree);
  };
}

interface OpportunityRichContentProps {
  content?: string | null;
  size?: "lg" | "base" | "sm";
  className?: string;
  onLinkClick?: (href: string, event: MouseEvent<HTMLDivElement>) => void;
}

const SIZE_CLASSES: Record<"lg" | "base" | "sm", string> = {
  lg: "yerh-rich-content-lg",
  base: "yerh-rich-content-base",
  sm: "yerh-rich-content-sm",
};

export function OpportunityRichContent({
  content,
  size = "base",
  className,
  onLinkClick,
}: OpportunityRichContentProps) {
  const raw = (content ?? "").trim();
  if (!raw) return null;

  const classes = cn("yerh-rich-content", SIZE_CLASSES[size], className);

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!onLinkClick) return;
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest("a");
    if (!anchor) return;
    const href = anchor.getAttribute("href")?.trim();
    if (!href) return;
    event.preventDefault();
    onLinkClick(href, event);
  };

  if (isRichHtml(raw)) {
    return (
      <div
        className={classes}
        onClick={handleClick}
        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(raw) }}
      />
    );
  }

  return (
    <div className={classes} onClick={handleClick}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkSoftBreaks]}
        rehypePlugins={[rehypeRaw]}
        components={{
          a: ({ ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {raw}
      </ReactMarkdown>
    </div>
  );
}
