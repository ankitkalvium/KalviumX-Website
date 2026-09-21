import matter from "gray-matter";
import { toISTString } from "@/lib/ist-time";
import type { PostRecord, SimpleBlock } from "@/lib/repo/posts";

// Markdown → PostRecord for the filesystem blog backend (content/blog/*.md).
//
// The body parser handles a deliberate, strict SUBSET of markdown that maps
// 1:1 onto SimpleBlock: "## " h2, "### " h3, "> " blockquotes, "- " bullet
// lists, "1. " numbered lists, and blank-line-separated paragraphs. Inline
// [links](url) and **bold** stay inside block text and are rendered by
// SimpleBodyRenderer. Anything fancier is intentionally unsupported: posts
// are generated against this subset, and a constrained format keeps the
// parser small enough to reason about.

/** Frontmatter dates can arrive as YAML Date objects or strings; storage
 *  format is IST wall-clock with a fixed +05:30 suffix (string-sortable,
 *  see src/lib/ist-time.ts). */
function asISTString(value: unknown): string {
  if (value instanceof Date) return toISTString(value);
  return value ? String(value) : "";
}

function asString(value: unknown): string {
  return value == null ? "" : String(value);
}

export function parseBody(md: string): SimpleBlock[] {
  const blocks: SimpleBlock[] = [];
  const lines = md.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const t = lines[i].trim();

    if (!t) {
      i += 1;
      continue;
    }
    if (t.startsWith("### ")) {
      blocks.push({ type: "h3", text: t.slice(4).trim() });
      i += 1;
      continue;
    }
    if (t.startsWith("## ")) {
      blocks.push({ type: "h2", text: t.slice(3).trim() });
      i += 1;
      continue;
    }
    if (t.startsWith(">")) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        parts.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "blockquote", text: parts.join(" ").trim() });
      continue;
    }
    if (/^[-*]\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "bullet-list", items });
      continue;
    }
    if (/^\d+\.\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "number-list", items });
      continue;
    }

    // Paragraph: consume consecutive plain lines until a blank or a
    // structural line, joining with spaces.
    const para: string[] = [];
    while (i < lines.length) {
      const s = lines[i].trim();
      if (!s || s.startsWith("#") || s.startsWith(">") || /^[-*]\s+/.test(s) || /^\d+\.\s+/.test(s)) break;
      para.push(s);
      i += 1;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }

  return blocks;
}

export function parsePostMarkdown(raw: string, slug: string): PostRecord {
  const { data, content } = matter(raw);

  const publishedAt = asISTString(data.publishedAt);
  const createdAt = asISTString(data.createdAt) || publishedAt;

  return {
    id: asString(data.id) || slug,
    slug,
    title: asString(data.title),
    excerpt: asString(data.excerpt),
    authorName: asString(data.authorName) || "KalviumX Team",
    publishedAt,
    published: data.published === true,
    coverImageUrl: asString(data.coverImageUrl),
    ogImageUrl: asString(data.ogImageUrl),
    seoTitle: asString(data.seoTitle),
    seoDescription: asString(data.seoDescription),
    canonicalUrl: asString(data.canonicalUrl),
    // Markdown posts always use the structured body path; the full-page HTML
    // fields exist only for legacy PostRecord compatibility.
    fullPageHtml: "",
    useBrandStyling: false,
    customStyles: "",
    scripts: [],
    body: parseBody(content),
    createdAt,
    updatedAt: asISTString(data.updatedAt) || createdAt,
  };
}
