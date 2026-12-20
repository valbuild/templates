# Working in this repository

Read [README.md](README.md) first: it explains the layout and why shared code is
COPIED into each template rather than imported.

The rules that are easy to break:

- **Edit shared code in `shared/`, or pull it back.** A file under a path listed
  in `templates.json` is a copy. Change it in a template and you must run
  `node scripts/sync.mjs --pull <template>` and then `node scripts/sync.mjs`,
  or CI fails on `--check`.
- **Shared code never imports a framework.** Router links, `ValImage`,
  `ValRichText`, `ValVideo` and Val's types come from the template's
  `src/framework.tsx`.
- **Each template is its own project**, with its own lockfile and its own
  `AGENTS.md` that ships to users. Run its checks from its folder.
- **`catalog.json` names files in the templates.** Moving, renaming or adding
  anything that serves MCP (a route, `src/val/mcp*`, a dependency, a doc's
  `val:mcp` section) means updating the catalog; `node scripts/catalog.mjs
--check` says what no longer matches.
- **Never add `files: { remote: true }` to a template's `val.config.ts`.**
  `npm create @valbuild` projects keep their media locally; the Val app needs
  it remote, so `scripts/mirror.sh` adds it to the mirrors that admin.val.build
  copies (`scripts/app-config.mjs`). See README.md, "The mirrors".
- **Keep `settings.val.ts` at the top of a template, and its Source a plain
  object literal** (`{}`, or keys and literal values). admin.val.build/new
  writes the settings a project starts with into it, in the site and in the
  repository made from the mirror (the assistant on, for a project made with
  AI). That edit refuses a comment, a variable or a spread inside the object,
  and the repository's copy is looked for at `settings.val.ts` or
  `src/settings.val.ts`. See README.md, "A new project's settings".
- **`tanstack/blog` and `tanstack/docs` are derived**: `tanstack/full`
  without some features, written by `node scripts/derive.mjs`. Never edit
  them; change Full and run the script.
- **Something in Full that belongs to an optional feature** (blog, docs,
  products, styleguide, storybook, mcp, imageUploads) goes inside that
  feature's marked region (`// val:blog:start` … `// val:blog:end`), with the
  file listed in its `regions` in `catalog.json`, or, if it is a file of its
  own, in its `paths`. `node scripts/catalog.mjs --check` fails anything a
  removal would leave broken. The feature ids are a contract: the setup
  assistant picks removals by them. See README.md, "Features".
- **Pre-made sites are recipes in `catalog.json`** (`presets` under a
  template, with its `themeModule`): features to remove and a look. Their ids
  are a contract, like the feature ids. A change to Full's theme schema, or
  to a feature a preset removes, means `node scripts/presets.mjs --check` and
  `node scripts/removal-check.mjs tanstack/full --preset <id>` for each
  preset. See README.md, "Pre-made sites".
- **A change to `shared/` lands in both Full templates** (TanStack and Next.js).
  Check it in both. A shared component with state needs `"use client"` for
  Next.js; one that imports `next/*` or `@tanstack/*` breaks the other.
- **Bumping `@valbuild/*` in a template means bumping its
  `minimumReleaseAgeExclude` too.** It names the exact version of every
  `@valbuild/*` package in that template's lock file, so a project can install
  a release on the day it came out (pnpm 11 refuses anything under a day old
  otherwise). After installing, run `node scripts/release-age.mjs` to rewrite
  the lists, and `node scripts/install-check.mjs` to install every template
  fresh, as a person who has just created a project does.
- **A mirrored template declares `@valbuild/ui` itself**, at the version its
  `@valbuild/tanstack` depends on, so bumping one means bumping the other. The
  platform declares it for any project that does not (`wireUp` in
  `@valbuild/tanstack-build`), and a site whose `package.json` then differs
  from its template's gets no lockfile from it. `node scripts/studio-ui.mjs
--check` says when they disagree.
- **The code map in a template's `AGENTS.md` is generated.** The part between
  `<!-- val:codemap:start -->` and `<!-- val:codemap:end -->` is written by
  `node scripts/codemap.mjs` from the template's files; run it after adding,
  moving or renaming a route, a section, a component or a content module. The
  recipes under it are hand-written, and `--check` fails any path they name
  that does not exist (a file yet to be made is written with a placeholder,
  `<name>`). The Val Studio reads that file into its assistant's prompt and
  cuts it at 20,000 characters: keep it under 12,000 where you can.
- **A recipe about one layer goes in that layer's `AGENTS.md`, not the root's.**
  `shared/src/theme/AGENTS.md` and `shared/src/components/<layer>/AGENTS.md`
  are copied into every Full template like the rest of `shared/`. The Val
  Studio gives its assistant a folder's `AGENTS.md` only when it works in
  that folder, so a recipe there costs nothing on a change elsewhere. It cuts
  each one at 8,000 characters. `codemap.mjs --check` holds their paths and
  size as it does the root's. The root keeps the code map, the rules for the
  whole site and a line pointing at each layer's file.
- **"Open Val Studio" opens the Studio on the page it is pressed on**:
  `/val/~<the page's module>` with `canvas=1`, never plain `/val`, which is
  the Studio's empty start. `node scripts/studio-links.mjs --check` holds each
  template's link against the module it names.
- **Packages allowed to run build scripts go in `allowBuilds` in the
  template's `pnpm-workspace.yaml`**, not in `package.json`. pnpm 11 ignores
  `pnpm.onlyBuiltDependencies` there and fails the install on an unapproved
  build script.

Before pushing a change to `shared/` or to a Full template, from **both**
`tanstack/full` and `nextjs/full`:

```bash
pnpm run typecheck && pnpm run lint && pnpm exec prettier --check . \
  && pnpm test && pnpm run build && pnpm exec val validate \
  && pnpm run build-storybook
```

For a Minimal template, the same without `test` and `build-storybook`.

And from the root, always: `node scripts/sync.mjs --check && node scripts/catalog.mjs --check && node scripts/app-config.mjs --check && node scripts/release-age.mjs --check && node scripts/studio-ui.mjs --check && node scripts/codemap.mjs --check && node scripts/studio-links.mjs --check && node scripts/derive.mjs --check && node scripts/presets.mjs --check && node --test scripts/features.test.mjs scripts/presets.test.mjs`.
After a change to Full that touches a feature, also
`node scripts/removal-check.mjs tanstack/full <feature id>...` (about 20
seconds once Full is installed), and `node scripts/derive.mjs`.
After a change to a TanStack template's MCP files, or a bump of `@valbuild/*`,
also `node scripts/hosted-mcp-check.mjs tanstack/<template>`: it fails if the
template, deployed on Val Build with no variables, would not serve MCP. Never
pass `oauth` to `initValMcp` in a template; see README.md, "MCP with no setup".
After a change to a template's dependencies or its `pnpm-workspace.yaml`, also
`node scripts/install-check.mjs` (a few minutes: it installs every template with
pnpm 10, 11 and the latest).
