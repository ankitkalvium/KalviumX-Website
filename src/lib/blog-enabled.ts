// Single switch for the public blog while it is being rebuilt.
//
// While false: /blog and /blog/[slug] return 404, the nav link is hidden
// (see navLinks in src/lib/data.ts) and blog URLs stay out of the sitemap.
// Posts themselves are untouched in the Posts tab of the Google Sheet.
//
// To bring the blog back: flip this to true, re-add the Blog entry to
// navLinks, and re-add the /blog paths to src/app/sitemap.ts.
//
// Typed as boolean rather than inferred as the literal `false` so the code
// guarded by it stays reachable for type-checking.
export const BLOG_ENABLED: boolean = false;
