# The blog

A post is an entry in `src/routes/_site.blog.$slug.val.ts`, keyed by its URL:
a title, a description (shown on every card, and to search engines), a date,
an author, a cover and a body. The schema is in
`src/components/blog/post.val.ts`.

- **Posts are listed newest first**, by their date, everywhere: `/blog`, the
  front page's Latest Posts section and the feed. Nothing has to be ordered by
  hand.
- **An author is picked from a list**, `src/content/authors.val.ts`, by key —
  so renaming someone renames them on every post.
- **Images in a post come from the image library**, like every other image on
  the site.
- **Links in a post may go anywhere.** The rest of the site's rich text checks
  every link against the site's own routes; a post's body takes any `https://`
  link too.
- **The feed** at `/rss.xml` reads what the requester would see, so an editor
  in preview gets their drafts in it. A draft feed is sent
  `Cache-Control: private, no-store`, so no shared cache keeps it, and the
  published one `no-cache`, so a publish shows at once.

**Latest Posts** is a section of the front page only: its schema is
`latestPostsSection.val.ts` here, and the front page's list of sections,
`src/components/home/homeSection.val.ts`, adds it to the shared ones.

## Changing the code

- Adding a post is content only: an entry of `src/routes/_site.blog.$slug.val.ts`, keyed by its URL (`/blog/<slug>`).
- Posts are listed newest first, by `published`, with `newestFirst` in `src/components/blog/posts.ts`. Compare and sort `val.raw` values.
- `author` is a key of `src/content/authors.val.ts` (`s.keyOf`): look it up with `val.raw(post.author)`.
- A post's body links are plain strings, so they can leave the site; the shared `Prose` links only to the site's routes.

A post's field is drawn in `src/routes/_site.blog.$slug.tsx` (the post), `src/components/blog/PostCard.tsx` (every list) and `src/routes/rss[.]xml.ts` (the feed); an author's in `src/components/blog/Byline.tsx`.
