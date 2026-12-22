# The docs

Every docs page is an entry in `src/routes/_site.docs.$.val.ts`, keyed by its
URL. `$` is a splat, so URLs nest as deep as you like:
`/docs/guides/deploy/vercel` is as good a key as `/docs/introduction`. The
schema is in `src/components/docs/doc.val.ts`.

**The sidebar is the `nav` of `/docs`** (`src/routes/_site.docs.index.val.ts`):
a list of groups, each a heading (`label`) and its pages (`s.keyOf` the docs
module). An editor drags groups and pages to reorder them in Val Studio, picks
pages from a list, and is told when the nav names a page that no longer exists.

- **Reading order** is the nav from top to bottom: the pages of the first
  group, then the next group's. **Previous and Next** are the pages either side
  of a page in it, so they are never stored and cannot disagree.
- **A page the nav does not list** is not lost: it is listed after the listed
  ones, in URL order, under "More". The nav cannot see which pages exist, so
  this fallback, not a validation, is what catches it.
- **A page listed twice** is listed where it first appears, and the nav's
  validation names it in the Studio.

`docsOrder` in `src/components/docs/docsOrder.val.ts` does all of this, and
`pnpm test` covers it.

A page is a list of **blocks**: text (headings, lists, links and images),
code (with an optional file name and a copy button) and callouts (note, tip,
warning). Links in the docs may leave the site, unlike the shared `Prose`,
which only links to the site's own routes.

`/docs` itself is the contents: every group and page with its description.

## Changing the code

- Adding a docs page is content only, in two places: an entry of `src/routes/_site.docs.$.val.ts`, keyed by its URL (`/docs/...`, any depth), and its URL in a group's `pages` in the `nav` of `src/routes/_site.docs.index.val.ts`, where it is to be read.
- The sidebar, the contents at `/docs` and Previous / Next are all the nav, read by `docsOrder` (`src/components/docs/docsOrder.val.ts`). Do not store Previous, Next, a group or an order number on a page: the nav is the one place the order is.
- Read the order with `useDocs()` (`src/components/docs/useDocs.ts`), which works on `val.raw` URLs. Group labels keep their edit tags, so they are click-to-edit: never use one as a React `key`.
- Code blocks render `val.raw(code)` with `val.attrs`, so a copied snippet has no edit tags in it. Keep it that way.

### Add a block type

1. `src/components/docs/doc.val.ts`: add `s.object({ type: s.literal("<kind>"), ... })` to `docBlock`, and a branch for it to the `.preview` on `blocks` in `docPageSchema`.
2. `src/components/docs/<Name>.tsx`: the component, as `src/components/docs/Callout.tsx` is.
3. `src/components/docs/DocBlocks.tsx`: import it and add its `block.type === "<kind>"` branch.

The sidebar is `src/components/docs/DocsSidebar.tsx`.
