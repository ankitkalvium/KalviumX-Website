import type { ReactNode } from "react";
import type { SimpleBlock } from "@/lib/repo/posts";

// Minimal structured-content renderer replacing Sanity's PortableText —
// covers the block types actually used by real posts (plain paragraphs,
// headings, quotes, lists).
//
// Inline marks: paragraphs, quotes, and list items support markdown-style
// [links](url) and **bold**, parsed here into real React nodes (no
// dangerouslySetInnerHTML). Posts cite sources with attributed links, which
// is what forced this extension. Headings stay plain text.

const INLINE_RE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

function renderInline(text: string | undefined): ReactNode {
  if (!text) return null;

  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  INLINE_RE.lastIndex = 0;
  while ((match = INLINE_RE.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));

    if (match[1] !== undefined) {
      const href = match[2];
      const external = /^https?:\/\//i.test(href);
      nodes.push(
        <a
          key={key++}
          href={href}
          className="font-semibold text-red underline underline-offset-2 hover:text-red-dark"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {match[1]}
        </a>,
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <strong key={key++} className="font-bold text-ink">
          {match[3]}
        </strong>,
      );
    }

    last = match.index + match[0].length;
  }

  if (nodes.length === 0) return text;
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export default function SimpleBodyRenderer({ blocks }: { blocks: SimpleBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2 key={index} className="mt-12 text-[clamp(24px,3vw,32px)] font-black leading-tight tracking-[-0.03em]">
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={index} className="mt-9 text-[clamp(20px,2.4vw,26px)] font-extrabold leading-tight tracking-[-0.02em]">
                {block.text}
              </h3>
            );
          case "blockquote":
            return (
              <blockquote key={index} className="mt-6 border-l-4 border-red pl-5 text-lg font-semibold italic text-ink">
                {renderInline(block.text)}
              </blockquote>
            );
          case "bullet-list":
            return (
              <ul key={index} className="mt-5 space-y-2 pl-1">
                {(block.items ?? []).map((item, itemIndex) => (
                  <li key={itemIndex} className="flex items-start gap-2.5 text-[17px] leading-relaxed text-[#444] font-medium">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red" aria-hidden />
                    <span>{renderInline(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "number-list":
            return (
              <ol key={index} className="mt-5 space-y-2 pl-1 list-decimal list-inside">
                {(block.items ?? []).map((item, itemIndex) => (
                  <li key={itemIndex} className="text-[17px] leading-relaxed text-[#444] font-medium">
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );
          case "p":
          default:
            return (
              <p key={index} className="mt-5 text-[17px] leading-relaxed text-[#444] font-medium">
                {renderInline(block.text)}
              </p>
            );
        }
      })}
    </>
  );
}
