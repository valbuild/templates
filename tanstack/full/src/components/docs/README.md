# The docs

Every docs page is an entry in `src/routes/_site.docs.$.val.ts`, keyed by its
URL. `$` is a splat, so URLs nest as deep as you like:
`/docs/guides/deploy/vercel` is as good a key as `/docs/introduction`. The
schema is in `src/components/docs/doc.val.ts`.

**The sidebar is not stored anywhere.** It is worked out from two fields on
each page (`src/components/docs/docsOrder.val.ts`):

- **`group`** is the heading the page is listed under. Pages with the same
  group are listed together; capitals and spaces at the ends do not matter.
  Groups appear in the order of their first page.
- **`next`** is the page to read after this one. It is the Next link at the
  bottom of the page, and it orders the sidebar: pages are read along their
  links, from the pages nobody links to. **Previous is not stored** — it is the
  page whose Next is this one, so the two cannot disagree.

A page with no links to or from it is listed after the linked ones, in URL
order, so a new page is in the sidebar the moment it exists. If two pages name
the same Next page, or the links go round in a circle, the module's validation
names the pages in Val Studio; the site keeps working meanwhile, starting a
circle at its lowest URL.

A page is a list of **blocks**: text (headings, lists, links and images),
code (with an optional file name and a copy button) and callouts (note, tip,
warning). Links in the docs may leave the site, unlike the shared `Prose`,
which only links to the site's own routes.

`/docs` itself is the contents: every group and page with its description.
`pnpm test` covers the ordering.

## Changing the code

- Adding a docs page is content only: an entry of `src/routes/_site.docs.$.val.ts`, keyed by its URL (`/docs/...`, any depth), with a `group`, and the page before it pointing at it with `next`.
- The sidebar and Previous / Next are worked out by `docsOrder` in `src/components/docs/docsOrder.val.ts` from each page's `group` and `next`. Do not store Previous, an order number or a nav module: the links are the order.
- `docsLinkProblems` validates the links (self, shared and circular `next`). Keep it and `docsOrder` agreeing, and run `pnpm test` after changing either.
- Read the order with `useDocs()` (`src/components/docs/useDocs.ts`), which works on `val.raw` values.
- Code blocks render `val.raw(code)` with `val.attrs`, so a copied snippet has no edit tags in it. Keep it that way.

### Add a block type

1. `src/components/docs/doc.val.ts`: add `s.object({ type: s.literal("<kind>"), ... })` to `docBlock`, and a branch for it to the `.preview` on `blocks` in `docPageSchema`.
2. `src/components/docs/<Name>.tsx`: the component, as `src/components/docs/Callout.tsx` is.
3. `src/components/docs/DocBlocks.tsx`: import it and add its `block.type === "<kind>"` branch.

The sidebar is `src/components/docs/DocsSidebar.tsx`.
