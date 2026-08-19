// Single switch for the public blog.
//
// While false: /blog and /blog/[slug] return 404, the nav link is hidden
// (see navLinks in src/lib/data.ts) and blog URLs stay out of the sitemap.
//
// Re-enabled 2026-08-19 with the filesystem backend (content/blog/*.md,
// see src/lib/repo/posts.ts). To take the blog down again: flip this to
// false, remove the Blog entry from navLinks, and remove the /blog paths
// from src/app/sitemap.ts.
//
// Typed as boolean rather than inferred as a literal so the code guarded
// by it stays reachable for type-checking.
export const BLOG_ENABLED: boolean = true;
