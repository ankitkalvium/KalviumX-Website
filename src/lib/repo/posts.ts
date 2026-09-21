import fs from "node:fs/promises";
import path from "node:path";
import { nowIST } from "@/lib/ist-time";
import { parsePostMarkdown } from "@/lib/markdown-post";

// Blog posts, backed by markdown files in content/blog/*.md (filename = slug).
//
// This replaces the previous Google Sheets backend ("Posts" tab) with
// in-repo files: git is the source of truth, publishing is a commit, and
// rollback is a revert. The read interface is unchanged — getAllPosts /
// getPostSlugs / getPostBySlug keep their exact signatures and semantics,
// so every consumer (blog pages, sitemap) is untouched.
//
// The old Sheets write path (upsertPost, getAllPostsForAdmin, getPostById,
// deletePost) had no callers anywhere in src/ and could not work against a
// read-only deployment filesystem, so it was removed rather than ported.
// Leads/students/meetings/opportunities still live in the Sheet via
// lib/repo/_sheets.ts — only posts moved.

export interface SimpleBlock {
  type: "h2" | "h3" | "p" | "blockquote" | "bullet-list" | "number-list";
  text?: string;
  items?: string[];
}

export interface ExtractedScript {
  src?: string;
  content?: string;
}

export interface PostRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  authorName: string;
  publishedAt: string;
  published: boolean;
  coverImageUrl: string;
  ogImageUrl: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  // A complete standalone HTML document (own styling/layout) that replaces
  // the standard title/date/cover chrome entirely — kept for PostRecord
  // compatibility with FullPageHtmlRenderer; always empty for markdown posts.
  fullPageHtml: string;
  useBrandStyling: boolean;
  customStyles: string;
  scripts: ExtractedScript[];
  body: SimpleBlock[];
  createdAt: string;
  updatedAt: string;
}

const CONTENT_DIR = path.join(process.cwd(), "content", "blog");

// Filenames are slugs; anything outside this alphabet is rejected before it
// can touch the filesystem (also blocks path traversal via crafted URLs).
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function readPost(slug: string): Promise<PostRecord | null> {
  try {
    const raw = await fs.readFile(path.join(CONTENT_DIR, `${slug}.md`), "utf8");
    return parsePostMarkdown(raw, slug);
  } catch {
    return null;
  }
}

async function readAllPosts(): Promise<PostRecord[]> {
  let files: string[];
  try {
    files = await fs.readdir(CONTENT_DIR);
  } catch {
    return [];
  }
  const posts = await Promise.all(
    files
      .filter((f) => f.endsWith(".md"))
      .map((f) => readPost(f.replace(/\.md$/, ""))),
  );
  return posts.filter((p): p is PostRecord => p !== null);
}

// Public site — only ever shows posts explicitly marked published and
// already at/before their publish time (IST wall-clock strings compare
// chronologically; see src/lib/ist-time.ts).
export async function getAllPosts(): Promise<PostRecord[]> {
  const now = nowIST();
  return (await readAllPosts())
    .filter((p) => p.id && p.slug && p.published && p.publishedAt <= now)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getPostSlugs(): Promise<string[]> {
  const posts = await getAllPosts();
  return posts.map((p) => p.slug);
}

// Unfiltered — the public /blog/[slug] route renders unpublished posts as
// draft previews (amber banner) at their direct URL; they stay out of the
// listing and sitemap via getAllPosts above.
export async function getPostBySlug(slug: string): Promise<PostRecord | null> {
  if (!SLUG_RE.test(slug)) return null;
  return readPost(slug);
}
