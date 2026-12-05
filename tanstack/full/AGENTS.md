# Working in this project

A [Val Build](https://val.build) site on [TanStack Start](https://tanstack.com/start)
(React). Content lives in `*.val.ts` files in this repository and is edited
either here or in Val Studio at `/val`.

<!-- val:codemap:start -->

## Code map

This project as it was created from its template. Where a file has since moved, the files are right: correct the line in the same change.

**Pages** — URL, route file, the content it reads, what it renders. A bare name is in `src/routes/`:

<!-- val:blog:start -->

- `/blog/$slug` — `_site.blog.$slug.tsx` · reads `src/content/authors.val.ts`, `_site.blog.$slug.val.ts` (`postSchema` from `src/components/blog/post.val.ts`) · renders `src/components/blog/Byline.tsx`, `src/components/blog/PostBody.tsx`
- `/blog` — `_site.blog.index.tsx` · reads `_site.blog.index.val.ts`, `_site.blog.$slug.val.ts` · renders `src/components/blog/PostCard.tsx`

<!-- val:blog:end -->
<!-- val:docs:start -->

- `/docs/$` — `_site.docs.$.tsx` · reads `_site.docs.$.val.ts` (`docPageSchema` from `src/components/docs/doc.val.ts`; `docsLinkProblems` from `src/components/docs/docsOrder.val.ts`) · renders `src/components/docs/DocBlocks.tsx`, `src/components/docs/DocsPager.tsx`
- `/docs` — `_site.docs.index.tsx` · reads `_site.docs.index.val.ts`

<!-- val:docs:end -->

- `/` — `_site.index.tsx` · reads `_site.index.val.ts` (`homeSection` from `src/components/home/homeSection.val.ts`) · renders `src/components/home/HomeSection.tsx`

<!-- val:products:start -->

- `/products/$sku` — `_site.products.$sku.tsx` · reads `_site.products.$sku.val.ts` (`imageTextSection` from `src/components/sections/imageTextSection.val.ts`) · renders `src/components/sections/AnySection.tsx`

<!-- val:products:end -->
<!-- val:styleguide:start -->

- `/styleguide` — `_site.styleguide.tsx` · renders `src/styleguide/Styleguide.tsx`

<!-- val:styleguide:end -->
<!-- val:blog:start -->

- `/rss.xml` — `rss[.]xml.ts` · reads `src/content/authors.val.ts`, `_site.blog.index.val.ts`, `_site.blog.$slug.val.ts`

<!-- val:blog:end -->

Val Studio's own, leave alone: `src/routes/__root.tsx`, `src/routes/api/val.$.ts`, `src/routes/val/`. `src/routeTree.gen.ts` is written by the build: never edit it.

**Layout**:

<!-- val:docs:start -->

- `src/routes/_site.docs.tsx` — around every page under `/docs`: renders `Container`, `DocsSidebar`

<!-- val:docs:end -->

- `src/routes/_site.tsx` — around every page: renders `Footer`, `Header`
- `src/components/Footer.tsx` — the footer's text
- `src/components/Header.tsx` — the site's name and navigation

**Section types** — `anySection` in `src/components/sections/anySection.val.ts`, rendered by `src/components/sections/AnySection.tsx`. Each `type`, its schema → its component, in `src/components/sections/`:

- `hero` — `heroSection.val.ts` → `HeroSection.tsx`
- `title-text` — `titleTextSection.val.ts` → `TitleTextSection.tsx`
- `image-text` — `imageTextSection.val.ts` → `ImageTextSection.tsx`
- `card-grid` — `cardGridSection.val.ts` → `CardGridSection.tsx`
- `media-carousel` — `mediaCarouselSection.val.ts` → `MediaCarouselSection.tsx`
- `accordion` — `accordionSection.val.ts` → `AccordionSection.tsx`

**Section types** — `homeSection` in `src/components/home/homeSection.val.ts`, rendered by `src/components/home/HomeSection.tsx`. Each `type`, its schema → its component, in `src/components/home/`:

<!-- val:blog:start -->

- `latest-posts` — `src/components/blog/latestPostsSection.val.ts` → `src/components/blog/LatestPostsSection.tsx`

<!-- val:blog:end -->

- and, listed above: `hero`, `title-text`, `image-text`, `card-grid`, `media-carousel`, `accordion`

<!-- val:docs:start -->

**Block types** — `docBlock` in `src/components/docs/doc.val.ts`: `text`, `code`, `callout`, each written in the union, rendered by `src/components/docs/DocBlocks.tsx`.

<!-- val:docs:end -->

**Styles**:

- `src/styles.css` — the site's stylesheet; imports tailwindcss and `src/theme/theme.css`
- Tailwind tokens: colours (`bg-*`, `text-*`, `border-*`) `bg` `fg` `fg-muted` `border` `subtle` `link` `action` `on-action` `tint` `on-tint` `highlight` `highlight-tint` `on-highlight-tint` `raised`; `font-heading` `font-body`; `rounded-theme` `rounded-theme-lg`; spacing `section` `gap`

**Content modules** (a file with `c.define`) not listed above: `settings.val.ts`, `src/theme/theme.val.ts`, `src/content/site.val.ts`. Schemas only, not modules: `src/shared/meta.val.ts`.

**Media libraries** in `src/media/`, and the field that picks from each: `images.val.ts` `s.image(imagesVal)`; `videos.val.ts` `s.video(videosVal)`; `files.val.ts` `s.file(filesVal)`; `icons.val.ts` `s.image(iconsVal)`; `fonts.val.ts` `s.font(fontsVal)`.

<!-- val:codemap:end -->

## How to make the common changes

In Val Studio, a change to a schema, a route or a dependency shows after a build, not in a quick preview. `<name>` is camelCase, `<Name>` PascalCase, `<kind>` kebab-case.

### Add a section type

1. `src/components/sections/<name>Section.val.ts`: copy `titleTextSection.val.ts`. Export `<name>Section = s.object({ type: s.literal("<kind>"), surface: surfaceSchema, ... })` and `type <Name>SectionSchema = t.inferSchema<typeof <name>Section>`. To reuse: `...sectionHeaderFields` (eyebrow, title, intro; `sectionHeader.val.ts` beside it), `proseSchema` (`src/components/typography/prose.val.ts`), `linkButtonsSchema(max)` (`src/components/atoms/linkButton.val.ts`), `mediaSchema` (`src/components/atoms/media.val.ts`).
2. `src/components/sections/<Name>Section.tsx`: `export function <Name>Section(props: <Name>SectionSchema)`, inside `<Section surface={surface}>`, built from `src/components/base/`, `atoms/` and `typography/`.
3. `src/components/sections/anySection.val.ts`: import it, add it to the union and a `val.type === "<kind>"` branch to `sectionListPreview`.
4. `src/components/sections/AnySection.tsx`: import the component, add its `section.type === "<kind>"` branch.
5. `src/components/home/homeSection.val.ts`: add it to `homeSection` too, the front page's list.
6. To show one: `{ type: "<kind>", ... }` in a page's `sections`. Nothing goes in `val.modules.ts`.

### Add a field to a section, or to any schema

1. The schema file: add the field, `.nullable()` unless every existing entry is given a value.
2. Every entry of it in the content (every `.val.ts` that uses the schema): add the key (`null` if nullable).
3. The component: read the prop and render it.

<!-- val:storybook:start -->

A section's fields are also props where `src/components/sections/Sections.stories.tsx` renders it.

<!-- val:storybook:end -->

### Add a page

1. `src/routes/_site.<name>.tsx`: copy `src/routes/_site.index.tsx`; the route id becomes `createFileRoute("/_site/<name>")` and the import `./_site.<name>.val`.
2. `src/routes/_site.<name>.val.ts`: copy `src/routes/_site.index.val.ts`; `c.define`'s first argument becomes `"/src/routes/_site.<name>.val.ts"` and the one key `"/<name>"`.
3. `val.modules.ts`: add `{ def: () => import("./src/routes/_site.<name>.val") },`.
4. `src/components/Header.tsx`: a `<Link to="/<name>">` in the `<nav>`, if it belongs in the navigation.

A new route needs a build, which rewrites `src/routeTree.gen.ts` (locally, `npm run dev`).

<!-- val:products:start -->

For many pages of one kind, copy `src/routes/_site.products.$sku.tsx` and its `.val.ts`: one route, a page per key, and editors add pages in the Studio.

<!-- val:products:end -->

### Change the header or footer

`src/components/Header.tsx` (its name is content: `src/content/site.val.ts`) and `src/components/Footer.tsx`. More editable text: a content module, registered in `val.modules.ts`, read with `useVal`.

### Restyle, and anything inside a component

Mostly content: `src/theme/theme.val.ts` (`colors.brand`, `typography.heading`, `base.density`, `atoms.button.style`…). For code, read the instructions beside each layer first: `src/theme/AGENTS.md` (tokens, colours, fonts), and `AGENTS.md` in `src/components/atoms` (buttons, links), `base` (spacing, widths, cards), `typography` and `sections`. The Studio's assistant gets the one for the folder it works in.

### Add an image, video or file field

1. Schema: `image: s.image(imagesVal).nullable()`, with `import imagesVal from "../../media/images.val"` (other kinds: Media libraries, above; `mediaSchema` is image or video).
2. Content: `null`, or `{ path: "/public/val/images/<file>" }` for a key already in `src/media/images.val.ts`: a field stores only the path, the rest is the library's (`src/media/README.md`). An editor uploads new files in the Studio.
3. Component: `<Media media={{ type: "image", image }} />` from `src/components/atoms/Media.tsx`.

## Rules that are not obvious

- **Every content module is registered in `val.modules.ts`**, or the Studio misses it.
- `export default c.define(...)` is written inline: assigned to a const first, it validates and then fails at publish time. Its first argument is the module's own path from the repository root, starting with `/`.
- A route's content is named after its route file (`.tsx` becomes `.val.ts`) and keyed by the URLs it serves. `.` and `/` separate segments, `$param` is a parameter, `$` a splat; `index`, `route`, `(groups)` and `_pathless` layouts add no segment.
- Keep `routeFileIgnorePattern` in `vite.config.ts` and `tsr.config.json`: it keeps `*.val.ts` out of routes.
- Every page goes under the `_site` layout. `__root.tsx` is the shell for `/val` too: nothing site-specific goes in it.
- Read content with `useVal` / `useValRoute` from `src/val/val.hooks.ts`: on the server and in the browser, click-to-editable. Read on the server (`src/val/val.server.ts`) only what must exist before the component does (`head`, a redirect, `notFound()`), and only **through `createServerFn`**: a `loader` runs in the browser too, and `val.server` would put Node's `fs` in the client bundle. `src/routes/_site.index.tsx` shows how.
- Strings read through Val carry an invisible edit tag: use `val.raw()` wherever one must be exact (a URL, a `key`, a comparison, `<title>`). Locally, the browser console warns when a tag leaves React (`.env.development`): fix it with `val.raw()`.
- `settings.val.ts` (`s.settings()`) is filled in by editors in the Studio. Keep its content a plain object literal.
- Working locally, run `npm run validate` after changing content: it checks content against the schemas and fixes what it can.

## Architecture and theme

**TABS**: Typography, Atoms, Base, Sections (`src/components/README.md`). **Pages compose Sections and nothing else**; a section composes the three layers under it.

An editor picks a theme preset and overrides single choices; `src/routes/_site.tsx` renders them as CSS variables.

- **Components read tokens, never colours**: a literal colour is wrong in dark mode or on a brand section.
- **Style with Tailwind classes and the theme's tokens, never an inline `style`** (`border-2 border-action`), except for a value worked out while the page runs. A rule several components share goes in `src/theme/theme.css`.
- **Backgrounds are surfaces.** A section sets `data-surface` (`default`, `muted`, `brand`, `inverse`) and everything inside follows. `pnpm test` checks their contrast: run it after changing a surface or a ramp.
- **Components never import the framework**: router links and Val's renderers come from `src/framework.tsx`.

Notes to read before changing these:

<!-- val:blog:start -->

- The blog (posts, authors, the feed): `src/components/blog/README.md`

<!-- val:blog:end -->
<!-- val:docs:start -->

- The docs (the sidebar's order, block types): `src/components/docs/README.md`

<!-- val:docs:end -->

<!-- val:mcp:start -->

## Content tools (MCP)

Val's content tools are served over MCP at `/api/mcp` (`src/routes/api/mcp.ts`, `src/val/mcp.server.ts`): open to an agent in local development, refused in production unless the project is connected to Val Build and OAuth is configured. See README.md.

<!-- val:mcp:end -->
