---
title: "Style demo: every block the markdown backend supports"
excerpt: "An unpublished rendering check for the filesystem blog backend. It exercises headings, paragraphs, quotes, both list types, links, and bold text. Delete this file when the first real post ships."
authorName: "Ankit Singh"
publishedAt: "2026-08-19T12:30:00.000+05:30"
published: false
seoTitle: "Style demo"
seoDescription: "Unpublished rendering check for the markdown blog backend."
---

This file exists so reviewers can see every supported block rendered at its
draft URL before any real content ships. It is marked unpublished: it stays
out of the listing, the sitemap, and search. This paragraph also checks that
consecutive lines join into a single paragraph.

## A second-level heading

Paragraphs support [inline links](https://kalvium.com) and **bold text**, both
parsed into real React nodes rather than injected HTML. External links open in
a new tab; internal links like [this one](/deployment-model) stay in the same
tab.

### A third-level heading

> A blockquote, for attributed pull-quotes. It also supports [links](https://kalvium.com) when a quote needs its source attached.

An unordered list:

- First bullet item
- Second item with **bold** inside
- Third item with a [link](https://kalvium.com) inside

And an ordered list:

1. First numbered step
2. Second numbered step
3. Third numbered step

A closing paragraph after the lists, confirming spacing between block types
looks right all the way down the page.
