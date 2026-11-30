# Full template with every feature, and removals ("codemods")

Workstream B of chat-first onboarding. Setup never asks a model to write a
feature: it starts from `tanstack/full`, which has every feature, and REMOVES
the ones a person does not want, with finished, declarative removals. This plan
is the contract C (pre-made sites) and D (setup assistant) build on.

## What Full is today, and what Blog and Docs are

`tanstack/blog` and `tanstack/docs` are already Full with a few files changed
(a diff of the folders): Full minus the example product pages, plus
`src/components/blog/` (or `docs/`), their routes, one content module
(`authors.val.ts`), two avatar images, a nav link, and the front page's
content. The theme, sections, Storybook, styleguide, MCP and media are the same
copies of `shared/`. So merging them into Full is adding files, not
reconciling two designs, and "Blog" is honestly "Full minus Docs minus Products".

## Features (ids are the contract)

| id             | Checkbox text (for a non-developer)                                           | Removing it takes out                                                                                                                                                             | Requires |
| -------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `blog`         | A blog: posts with authors, the newest on the front page, and an RSS feed     | `/blog`, `/blog/<post>`, `/rss.xml`, `src/components/blog/`, the authors module and avatars, the Latest posts section type, the nav link, the front page's blog section and links | —        |
| `docs`         | Documentation pages with a sidebar, code blocks and callouts                  | `/docs`, `/docs/<page>`, the docs layout, `src/components/docs/`, the nav link, the front page's links to the docs                                                                | —        |
| `products`     | Example product pages: one page design, many pages, each with its own content | `/products/<sku>`, its content, the nav link, the front page's link                                                                                                               | —        |
| `styleguide`   | A style guide page showing every component in the current theme               | `/styleguide`, `src/styleguide/`, the front page's link                                                                                                                           | —        |
| `storybook`    | Storybook, for developers to work on components one at a time                 | `.storybook/`, every `*.stories.tsx`, the Storybook packages and the `storybook` / `build-storybook` scripts                                                                      | —        |
| `mcp`          | Let coding agents read and edit the content (MCP at `/api/mcp`)               | unchanged from today: the endpoint, its files, five dependencies, the `val:mcp` doc sections                                                                                      | —        |
| `imageUploads` | Let those agents upload images                                                | unchanged: the image tools file is replaced with an "off" version, `sharp` goes                                                                                                   | `mcp`    |

Removing a feature removes everything that requires it (`mcp` takes
`imageUploads` with it). Every subset of the seven is a valid project; CI proves
the ones listed under CI below, and a static check covers all 128.

**Not features, on purpose:** light/dark, the visitor's theme toggle, the
preset, colours, fonts and corners are already CONTENT (`appearance.mode`,
`appearance.toggle`, `preset`, … in `src/theme/theme.val.ts`): D sets them by
writing content, with no code removed. Sections (hero, card grid, carousel, …)
are content too: an editor deletes one in the Studio. TanStack devtools,
`pnpm test` and the publish workflow are developer plumbing that a
non-developer has no reason to tick.

## The declarative format

Each feature is an entry under `features` in `catalog.json`, next to today's
`mcp` and `imageUploads` (which keep their exact shape, so CLIs already
released keep working: they ignore keys they do not know).

```jsonc
"blog": {
  "name": "Blog",
  "description": "A blog: posts with authors, the newest on the front page, and an RSS feed",
  "removes": "The /blog pages, the RSS feed, the authors, and the blog's links and section on the front page",
  "requires": [],
  "paths": ["src/routes/_site.blog.index.tsx", "src/components/blog", "public/val/images/avatar-*.svg", …],
  "dependencies": [],
  "scripts": [],
  "regions": ["val.modules.ts", "src/components/Header.tsx", "src/routes/_site.index.val.ts", "AGENTS.md", …]
}
```

- `paths`: files, directories, or globs (`*`, `**`) to delete. Empty parent
  directories go too (as `--no-mcp` does today).
- `dependencies`: removed from `package.json` (both blocks) and from
  `allowBuilds` in `pnpm-workspace.yaml`.
- `scripts`: removed from `package.json` `scripts`.
- `regions`: files holding marked regions for this feature. A region is the
  lines from a `val:<id>:start` marker line to its `val:<id>:end` line,
  inclusive. The marker is a whole line in whichever comment the file speaks:
  `// val:blog:start`, `{/* val:blog:start */}` in JSX, `<!-- val:blog:start -->`
  in Markdown, `# val:blog:start` in YAML. Regions of different features nest
  (a region inside `blog` and `docs` goes when either does). `mcp`'s `docs`
  list is read as its `regions`.
- `requires`: feature ids. Removing a feature removes those that require it.
- The template's `regenerate` (TanStack: `generate-routes` →
  `src/routeTree.gen.ts`) runs once after any removal, as it does today.

Every removal is a whole file, a whole directory, a named dependency or
script, or a marked region: never a line matched by its shape. That is what
`--no-mcp` already does, and why it is safe for a tiny model to choose ids from
a checklist.

Markers stay in the project for features that are KEPT, so a pre-made site
(C) can have more removed later by D, and a person can still remove a feature
the same way. The markers in content modules (`_site.index.val.ts`) are on
their own lines inside arrays, which the Studio's edits leave alone.

## The runner

One function, no dependencies, works on files in memory so it runs in Node and
in a browser:

```ts
removeFeatures(project: ProjectFiles, template: CatalogTemplate, ids: string[], { dropDependencies = false })
  => { removed: string[] /* ids, after `requires` */, changed: string[], deleted: string[], regenerate: boolean, problems: string[], keptDependencies: string[], keptScripts: string[] }

type ProjectFiles = { list(): string[]; read(path): string | null; write(path, text): void; remove(path): void };
```

plus `nodeProject(dir)` that adapts a directory. `regenerate` tells a host
with Node to run the template's `regenerate` script; a host without Node can
leave it to `vite build`, whose router plugin rewrites `routeTree.gen.ts`
before anything reads it.

- **Here:** `scripts/features.mjs` (with a `.d.ts`), the reference
  implementation. CI, `scripts/derive.mjs` and a CLI
  (`node scripts/features.mjs remove <dir> blog docs`) use it.
- **`npm create @valbuild`:** the same function, in TypeScript, replaces
  `applyFeatures` in valbuild/val `packages/create/src/features.ts`, exported
  without `fs` from `@valbuild/create/features` so others can import it. New
  flags: `--no-<id>` for every catalog feature (today's `--no-mcp` and
  `--no-image-uploads` keep working).
- **valbuild/home (content server `/new`, platform builder):** import
  `@valbuild/create/features` and pass their own `ProjectFiles` (the content
  server's file map, the platform's in-memory tree). Not changed by this
  workstream.

## Blog and docs in Full

Copied in from `tanstack/blog` and `tanstack/docs` as template-owned files
(not `shared/`, because Next.js has neither yet):

- `src/components/blog/`, `src/components/docs/`, their routes,
  `src/routes/rss[.]xml.ts`, `src/content/authors.val.ts`, the avatars.
- The front page's section list moves to `src/components/home/`
  (`homeSection.val.ts`, `HomeSection.tsx`): every shared section, plus
  `latest-posts` in a `blog` region. Without the blog it is exactly
  `anySection`. (`src/components/sections/` is shared, mirrored whole by
  `sync.mjs`, so the union cannot live there.)
- Nav: Blog, Docs and Example product links, each in its region. The front
  page's content gets the Latest posts section and links to `/blog` and
  `/docs`, each in its region (`s.route()` fails validation on a link to a
  route that is gone, so they must go with the feature).
- Comments that point at `_site.products.$sku.tsx` as "the pattern" point at a
  route that is always there.
- Storybook already picks up `src/**/*.stories.tsx`, so `Blog.stories.tsx` and
  `Docs.stories.tsx` come with their folders. Light/dark and the theme are
  inherited: both use the shared tokens and surfaces only.

### AGENTS.md and the code map

`scripts/codemap.mjs` learns the features: every line of the map that names a
feature's file is wrapped in that feature's Markdown region, so a removal cuts
the lines about it. The feature-specific rules (the blog's and docs' sections)
move to `src/components/blog/README.md` and `src/components/docs/README.md`,
which go with their folders, and AGENTS.md links them in a region. That keeps
AGENTS.md under the 12,000 characters `--check` allows.

## What happens to `tanstack/blog` and `tanstack/docs`

They stay — the catalog, `npm create`, the mirrors and `/new` keep offering
them — but they stop being hand-kept copies. Each becomes **derived**: Full
with removals, written by `scripts/derive.mjs` from a `derived` list in
`templates.json`, committed, and checked in CI (`--check`), like `shared/`:

- `tanstack/blog` = Full minus `docs`, `products`
- `tanstack/docs` = Full minus `blog`, `products`

Neither removal drops a dependency, so each keeps Full's lockfile and its
`pnpm install --frozen-lockfile` job. What changes for someone who picks Blog:
its front page is Full's front page with the docs and product parts cut, not
today's blog-specific copy, and its README is Full's with the same cuts. New
screenshots for the catalog come with that. No mirror is deleted.

They are also the first two "pre-made sites" C asked for, built and checked on
every push.

## Next.js Full: later

`nextjs/full` does not get blog and docs now. TanStack is the primary target;
`/new`, the platform and the mirrors are TanStack only, so C and D never see
Next.js; and Next.js has no blog or docs template to merge from (README: still
planned). Its `features` stay `mcp` and `imageUploads`. Because the blog and
docs code is template-owned and not in `shared/`, nothing here changes it.
Moving `blog/` and `docs/` into `shared/` is the first step when it follows.

## CI

- **Static, every push, seconds** (the `sync` job):
  `node scripts/features.mjs --check` — every path, glob, script and dependency
  exists; every listed region file has balanced markers and every marker is
  listed; `requires` names features; and, for each of the 128 subsets,
  nothing left imports a removed file or package and no Markdown left names a
  removed path. `scripts/derive.mjs --check` for the derived templates.
- **Built, every push, in parallel** (a matrix job `tanstack-full-without`):
  copy `tanstack/full`, remove, `pnpm install` from the cached store,
  `generate-routes`, then typecheck, lint, `prettier --check`, `pnpm test`,
  `build`, `val validate`, and `build-storybook` where Storybook is kept. One
  job per combination:
  - each feature alone (7);
  - all removed;
  - the pre-made subsets: blog (= `tanstack/blog`), docs (= `tanstack/docs`),
    landing page (`blog docs products`), and a lean one
    (`blog docs products styleguide storybook`).
    The two derived templates are also built by their own existing jobs.

## Order of work

1. This plan.
2. Runner + `--check`, with MCP and imageUploads described in the new shape;
   CI static job.
3. Blog and docs into Full: files, home section union, nav, content, regions,
   codemap markers, READMEs; Full's own checks.
4. `products`, `styleguide`, `storybook` features; the build matrix.
5. Derive `tanstack/blog` and `tanstack/docs`; catalog descriptions and
   screenshots.
6. valbuild/val `packages/create`: the runner in TypeScript, `--no-<id>`.

## Open questions (defaults taken, carrying on)

1. **Where the runner lives.** Default: reference here, port in
   `@valbuild/create` exported as `@valbuild/create/features`, which home
   imports. Two implementations of ~200 lines, kept equal by the same test
   cases. The alternative, a separate `@valbuild/template-features` package,
   is cleaner for home but is a new package to release.
2. **Markers left behind for kept features.** Default: kept, so removal can
   happen later (C then D). The alternative is a project with no `val:*`
   comments in it.
3. **The derived Blog and Docs lose their own front-page copy.** Default:
   accept it; Full's front page is written so each cut leaves a page that
   reads as made for it.
4. **Removals that drop dependencies** (`mcp`, `imageUploads`, `storybook`)
   would make the platform skip the template's lockfile and cached install
   (`wireUp`). Decided (coordinator): dropping dependencies and scripts is
   opt-in, `{ dropDependencies: true }`, off by default for `/new` and the
   platform, on for `npm create`. Nothing forces a dependency out: the
   templates have no unused-dependency lint or knip, no postinstall, and no
   removed feature's package is a plugin in the site's Vite config (Storybook's
   packages are used only by `.storybook/`, which goes with it). `sharp` keeps
   its `allowBuilds` entry, so the install stays as it was. The scripts
   `storybook` and `build-storybook` stay too, and fail if run without
   `.storybook/`: `keptScripts` names them.
5. **Next.js Full** follows later (above).

## Status

Landed on `claude/onboarding-b-full-template-codemods` in valbuild/templates:

- `tanstack/full` has the blog and the docs, with Latest posts on the front
  page, nav links, the code map and the stories. Its checks pass: typecheck,
  lint, Prettier, tests, build, `val validate`, Storybook.
- The seven features above are in `catalog.json`. The runner is
  `scripts/features.mjs`, with `scripts/features-node.mjs` for a folder and
  the command line, and `scripts/features.test.mjs` for its cases.
  `catalog.mjs --check` runs every subset (128) in memory in under a second.
- `scripts/removal-check.mjs` makes a project and runs every check, in two
  forms: dependencies kept (the default, installed `--frozen-lockfile` from
  the template's lockfile, as `/new` makes it) and `--drop-dependencies` (as
  `npm create` makes it). Kept: each feature alone, `--all`,
  `blog docs products` and `blog docs products styleguide storybook`.
  Dropped: `storybook`, `mcp`, `imageUploads`, `--all`. About 20 s each.
- `tanstack/blog` and `tanstack/docs` are derived (`scripts/derive.mjs`).
  Their own checks pass, `install-check` passes on pnpm 10, 11 and latest,
  and their screenshots, and Full's, are new.
- The style guide's `SurfaceSample` moved to `src/stories/` in `shared/`, so
  the style guide and Storybook can each go without the other. Next.js Full
  passes typecheck, lint, Prettier, tests and Storybook with it.
- `tsr.config.json` gives `tsr generate` the footer that TanStack Start's
  build writes, so `generate-routes` (what `npm create` runs after a removal)
  and the build write the same route tree. Before this, `generate-routes`
  dropped the `Register` block. `tanstack/minimal` still has that gap.

Changes from the plan:

- The flag is `--without blog,docs`, not `--no-<id>`: one flag that takes any
  id the catalog has, so a new feature needs no CLI release.
- The pure entry point is `@valbuild/create/templateFeatures`.

Left for someone with the access this session did not have:

1. **CI**: `docs/plans/check-workflow.patch` adds the derive check, the runner
   tests, a route-tree freshness step and the removal matrix to
   `.github/workflows/check.yml`. The push token here lacks the `workflow`
   scope. Apply it with `git apply docs/plans/check-workflow.patch`, and
   delete the patch file in the same commit.
2. **valbuild/val**: `docs/plans/val-create-template-features.patch` is one
   commit for `packages/create`: `templateFeatures.ts` (the TypeScript port),
   the catalog parser, `--without`, and the export. Apply it with `git am` on
   a branch of val. `npm create` passes `{ dropDependencies: true }`. It was
   checked in a harness (tsc, and 127 jest tests
   including the existing ones), and end to end: the CLI from source made a
   project from this branch with `--without blog,docs,products --no-mcp`,
   which then passed typecheck, lint, Prettier, build and `val validate`. Not
   run: `preconstruct validate` for the new entry point, and val's root lint.
   It needs a changeset if val uses them for `@valbuild/create`.
3. **valbuild/home**: the content server and the platform builder import
   `removeFeatures` from `@valbuild/create/templateFeatures`, once it is
   released, and pass their own `ProjectFiles`, leaving `dropDependencies`
   off so the template's lockfile and cached install still apply.
