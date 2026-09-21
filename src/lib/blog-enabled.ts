// Single switch for the public blog while it is being rebuilt.
//
// While false: /blog and /blog/[slug] return 404, the nav link is hidden
// (see navLinks in src/lib/data.ts) and blog URLs stay out of the sitemap.
//
// The backend behind it is now the filesystem (content/blog/*.md, see
// src/lib/repo/posts.ts) rather than the Sheet, but the blog stays hidden
// until the team is ready to launch it. To bring it back: flip this to
// true, re-add the Blog entry to navLinks, and re-add the /blog paths
// to src/app/sitemap.ts.
//
// Typed as boolean rather than inferred as a literal so the code guarded
// by it stays reachable for type-checking.
export const BLOG_ENABLED: boolean = false;
