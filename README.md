# Val templates

Every template that `npm create @valbuild` can make, in one repository, so they
can share code.

```
tanstack/full/       Full on TanStack Start: a themeable design system + sections, a blog, docs
tanstack/minimal/    Minimal on TanStack Start: Val wired in, one black-and-white page
tanstack/blog/       Blog: tanstack/full without docs and products, written by derive.mjs
tanstack/docs/       Docs: tanstack/full without blog and products, written by derive.mjs
nextjs/full/         Full on Next.js (App Router), with the same components
nextjs/minimal/      Minimal on Next.js
shared/              code that more than one template is made of
templates.json       which parts of shared/ each template uses, and which are derived
scripts/sync.mjs     copies shared/ into the templates
scripts/features.mjs removes optional features from a project (see "Features")
scripts/derive.mjs   writes the derived templates from the one they come from
catalog.json         what `npm create @valbuild` and admin.val.build/new offer
mirrors.json         the template repositories /new seeds from and copies, see below
scripts/mirror.sh    publishes them, then has valbuild/home reseed
scripts/app-config.mjs  turns on remote media in each mirror's val.config.ts
catalog/             the icons and screenshots the catalog points at
scripts/catalog.mjs  checks catalog.json against the templates
scripts/codemap.mjs  writes the code map in each template's AGENTS.md
scripts/hosted-mcp-check.mjs  checks MCP works on Val Build's hosting with no setup
```

Planned: `blog` and `docs` on Next.js.
TanStack Start is the primary one: a feature lands there first.

The Full, Blog and Docs templates are the same components, theme, sections and stories —
copied from `shared/` — on different frameworks; what differs is routing,
layouts and `src/framework.tsx`.

The Minimal templates share nothing from `shared/`. Each has Val fully set up
on its framework — the Studio, the API and MCP — and one example page that its
README explains how to delete, and nothing a developer would have to undo: no
CSS framework, no components, no theme.

Every template serves Val's content tools over MCP at `/api/mcp`, which
`npm create @valbuild` can leave out. Which files, dependencies and doc sections
that removes is listed per template in `catalog.json` (below). Full has more
optional features, the blog and the docs among them: see "Features".

### MCP with no setup

A template passes no `oauth` to `initValMcp`, and must not start to: where to
authorize is Val's to decide, not the template's. On Val Build's hosting
(`VAL_ENV=app`) `@valbuild/mcp` gives the endpoint Val's authorization server
and `/api/mcp` at the address each request came to — the project's
`valstart.dev` address, a custom domain, a proposal's address — so a site
deployed with no variables asks for a token (401) instead of failing (500).
Elsewhere it reads `VAL_OAUTH_ISSUER` and `VAL_MCP_RESOURCE`; locally it needs
neither. `VAL_MCP=off` turns it off, and both routes then answer 404 with
`Val-Mcp: off`, so Val Build can tell a choice from a missing route. The
reasoning, and the alternative that was rejected (the platform injecting the
two variables, which can name only one address), is in valbuild/val,
`docs/plans/mcp.md`, D.7a.

`node scripts/hosted-mcp-check.mjs tanstack/<template>` proves it for a
TanStack template, as CI will once `docs/plans/check-workflow-hosted-mcp.patch`
is applied (this repository's automation cannot change workflows): it makes the mirror's form of the template,
gives it the environment of a hosted project with no variables, and checks
both routes at three addresses, then `VAL_MCP=off`. Set `VAL_CHECKOUT` to a
built valbuild/val checkout to try a change to Val before its release.

The old starters (`valbuild/template-tanstack-starter` and
`valbuild/template-nextjs-starter`) were brought in with their history and then
replaced, so `git log` still has them. The Next.js templates were built from
the old Next.js starter's wiring.

## Every template is complete on its own

A template is downloaded with [degit](https://github.com/Rich-Harris/degit),
which copies one folder as it is (`degit valbuild/templates/tanstack/full`).
So a template cannot import from `../shared` — whatever it uses from `shared/`
is copied into it and committed, and the template folder is an ordinary,
runnable project: `cd tanstack/full && pnpm install && pnpm dev`.

`shared/` is the source of truth for those copies. CI fails if a template's
copy differs from it.

## Working on shared code

Either edit `shared/` and copy it out:

```bash
node scripts/sync.mjs            # shared/ -> every template that uses it
```

or work inside a template, where you can run it, and pull the result back:

```bash
cd tanstack/full && pnpm dev     # edit src/components/..., see it live
cd ../.. && node scripts/sync.mjs --pull tanstack/full && node scripts/sync.mjs
```

`node scripts/sync.mjs --check` is what CI runs.

### What is shared, and what is not

Shared code is the same file in every template. Everything a component needs
from the framework comes through one per-template file, `src/framework.tsx`:
`RouterLink`, `ValImage`, `ValRichText`, `ValVideo` and Val's types. A shared
component imports those from there and never from `@tanstack/*`, `next/*`,
`@valbuild/tanstack` or `@valbuild/next` directly. That is what lets the Full
templates on two frameworks be the same files.

Shared components are Server Components unless they need state: a shared
component with `useState` or an event handler starts with `"use client"`,
which TanStack Start ignores and Next.js needs. That file, the routes, the
layout, the header and footer, the config files and `package.json` are the
template's own.

So are the media libraries in `src/media/` (`images.val.ts`, `videos.val.ts`,
`files.val.ts`, …). Shared components import them by path — every media field
is `s.image(imagesVal)` and the like — but their entries are the template's
content, so each template keeps its own and the sync leaves them alone. A
template that uses the shared components must have all five.

## The catalog

`catalog.json` is the list of templates that can be created, read at run time
by `npm create @valbuild` and by admin.val.build/new. This repository decides
what is offered, in what order, with what name, icon and screenshots — a
template is added, renamed or retired here, without a release of the CLI.

Each entry also says what its optional features are MADE of, because only the
template knows: `features.mcp` lists the files and directories, the
dependencies and the docs (`README.md`, `AGENTS.md`, each with one
`<!-- val:mcp:start -->` … `<!-- val:mcp:end -->` region) that go when MCP is
declined, and `features.imageUploads` the file that is replaced and the
dependency that goes when image uploads are. `regenerate` names a script that
brings generated files up to date afterwards — TanStack's `routeTree.gen.ts`
imports every route, including the MCP ones.

`node scripts/catalog.mjs --check` checks every one of those claims, and CI runs
it: each path exists and stays inside its template, each dependency is
declared, each doc has its markers, and nothing left after a feature is removed
still imports a removed file or package.

The CLI reads the catalog from the same ref it downloads the template from. To
try a branch through `npm create` itself before it lands:

```sh
VAL_TEMPLATES_REF=my-branch npm create @valbuild@latest
```

Screenshots are 1440×900, of the home page with nothing edited, in light and
dark, from a production build.

## Features, and taking them out

`tanstack/full` has every feature a site might start with, and a project is
made by REMOVING the ones it does not want, never by writing one. Each is an
entry under `features` in `catalog.json`:

| id             | What it is                                        | Requires |
| -------------- | ------------------------------------------------- | -------- |
| `blog`         | `/blog`, posts, authors, `/rss.xml`, Latest posts |          |
| `docs`         | `/docs`, with a sidebar worked out from the pages |          |
| `products`     | the example product pages, `/products/<sku>`      |          |
| `styleguide`   | `/styleguide`                                     |          |
| `storybook`    | Storybook and every story                         |          |
| `mcp`          | Val's content tools at `/api/mcp`                 |          |
| `imageUploads` | image uploads through those tools                 | `mcp`    |

Each says, for a person choosing (`name`, `description`, `removes`), and for
the runner:

- `paths`: files, directories and globs to delete;
- `dependencies` and `scripts`: what goes from `package.json` (and
  `allowBuilds`);
- `regions`: the files with a marked region for it. A region is every line
  from a `val:<id>:start` marker to its `val:<id>:end`, each a line of its
  own in the file's comment syntax: `// val:blog:start` in code,
  `{/* val:blog:start */}` in JSX, `<!-- val:blog:start -->` in Markdown;
- `requires`: features it cannot exist without, removed with them.

`scripts/features.mjs` is the runner: `removeFeatures(project, template, ids)`,
no dependencies and nothing from Node, so the same removal runs in
`npm create @valbuild`, on a server, or in a browser. `features-node.mjs` runs
it on a folder (`node scripts/features-node.mjs remove <dir> tanstack/full blog`).
TanStack's route tree is generated: run `generate-routes` after, where the
project is installed, or let the build write it.

Dependencies and scripts are taken out of `package.json` only with
`{ dropDependencies: true }`, which `npm create @valbuild` passes. By default
`package.json` and `pnpm-workspace.yaml` stay exactly the template's, because
the platform behind admin.val.build/new reuses the template's lockfile and
installed dependencies only while `package.json` matches; what a removal
leaves is a few dependencies nothing imports. Both forms are checked.

Light and dark, the theme toggle, the preset, colours, fonts and corners are
not features: they are content, in `src/theme/theme.val.ts`.

**When you add something to Full that belongs to a feature** (a link to the
blog, a section that reads the docs), put it inside that feature's region and
list the file in its `regions`; a new file of its own goes in its `paths`.
`node scripts/catalog.mjs --check` runs the removal of every subset of
features in memory and fails on an import, a region or a doc left pointing at
what is gone. `node scripts/removal-check.mjs tanstack/full <ids>` makes the
project and runs every check on it, as CI does for the combinations in
`.github/workflows/check.yml`.

### Derived templates

`tanstack/blog` and `tanstack/docs` are `tanstack/full` with features removed
(`derived` in `templates.json`), written by `node scripts/derive.mjs` and
committed, so degit, the catalog and the mirrors treat them as templates of
their own. Never edit them: change Full and run the script, which also writes
their catalog entries' `features`. CI runs `--check`. They keep Full's
dependencies, so they share its lockfile.

### Pre-made sites (presets)

A pre-made site is a template with some features already removed and a look
already set, which admin.val.build/new offers as a site to start from. It is
not a folder: it is a recipe under its template in `catalog.json`:

```jsonc
"themeModule": "src/theme/theme.val.ts",
"presets": {
  "landing": {
    "name": "Landing page",
    "pitch": "One page that says what you do, with sections you can rearrange",
    "remove": ["blog", "docs", "products", "styleguide", "storybook"],
    "theme": { "preset": "bold" },
    "screenshots": ["catalog/screenshots/preset-landing-light.png", "…-dark.png"],
    "order": 1
  }
}
```

valbuild/home builds each one ahead of time as a seed (`preset-<id>`), from
the template's mirror at the same commit as the template's own seed, with the
recipe applied by `scripts/features.mjs` and `scripts/presets.mjs` **as they
are at the commit the mirror was made from**. So a preset changes with a push
here, like everything else, and the ids are a contract: the setup assistant
picks by them. Dependencies are never dropped, so a preset is built on its
template's dependency layer.

- `remove` names feature ids; `theme` holds values for the theme module's
  Source, only of fields the schema has, and only values it allows (an enum
  member, `#rrggbb`, `null` to follow the preset). `settings` is merged into
  `settings.val.ts`, as /new does.
- `node scripts/presets.mjs --check` checks all of that without installing
  anything: it reads the theme's options from `theme.val.ts`'s schema as text.
  A field it cannot read is an error until `presets.mjs` learns it.
- `node scripts/removal-check.mjs tanstack/full --preset <id>` makes the
  preset and runs every check on it, `val validate` included.
- `node scripts/presets.mjs make <dir> <id>` applies one to a copy of the
  template.
- The screenshots are of the seed as /new serves it, at 1440×900, light and
  dark.

## Each template's AGENTS.md, and its code map

A template's `AGENTS.md` ships with the project, for whoever changes its code:
a developer's own agent, and the Val Studio's assistant, which reads
`AGENTS.md`, `CLAUDE.md` and `.claude/CLAUDE.md` from the project's root into
its prompt, cut at 20,000 characters in all (`readProjectInstructions` in
valbuild/val, `packages/ui/spa/proposals/proposalCode.ts`). There every file the
assistant has to list, search for or open to find the code is a round trip the
person waits through, so the file says where things are and how the common
changes are made:

- **A code map**, between `<!-- val:codemap:start -->` and
  `<!-- val:codemap:end -->`: the pages and what each reads and renders, the
  section types with their schema and component, the layout, the stylesheet
  and tokens, the media libraries. Not a file tree: the Studio works that
  out for any project at run time, and this is what only a template knows. `node scripts/codemap.mjs` writes it from the
  template's files, and `--check` (in CI) fails when it is no longer what they
  say. Nothing that serves MCP is in it, so it stays true in a project that
  declined MCP. A line that names a feature's file is wrapped in that
  feature's region, so removing the feature cuts it.
- **Recipes**, hand-written: every file to touch, in order, for adding a
  section, a field, a page, a theme token, a media field. `--check` fails a
  path they name that does not exist; a file yet to be made is written with a
  placeholder (`src/routes/_site.<name>.tsx`).

- **Instructions per layer**, in the Full templates: `src/theme/AGENTS.md`
  and `src/components/<layer>/AGENTS.md`, from `shared/`. The Studio gives
  its assistant a folder's `AGENTS.md` with a picked element's files and with
  the first read or edit in that folder each turn
  (`packages/ui/spa/proposals/directoryInstructions.ts` in valbuild/val), so
  what is true of buttons or spacing is said there, at whatever length it
  needs (up to 8,000 characters), and costs nothing on a change elsewhere.
  The root names each one, for an agent that does not read them by itself.

The map comes first and the recipes second, so a cut — a project's own
additions share the budget — loses the conventions last read, not the map.
`--check` also fails a file over 12,000 characters.

The script is not shipped with the templates. The map says it describes the
project as it was created and that the files win where they differ: it cannot
be regenerated where it is read most (the Studio's tools run in a browser tab),
it reads `catalog.json`, which a project does not have, and its rules are this
repository's conventions, which a project that has diverged no longer follows.
The Studio's own run-time project map is what stays true there.

`CLAUDE.md` in a template is one sentence and the `@AGENTS.md` include that
Claude Code follows. The Studio does not follow includes, so the sentence is
what keeps that file from reading as a bare, unexplained line in its prompt.

## The mirrors, and what admin.val.build/new seeds from

admin.val.build/new makes two things from a template: a site, copied from a
SEED the platform builds, and, when someone asks for it, their own GitHub
repository with the code. GitHub can only make a repository from a WHOLE
template repository, never from one folder of this one, so each template /new
offers is also published as its own repository, a mirror:

| Folder             | Mirror                               |
| ------------------ | ------------------------------------ |
| `tanstack/full`    | `valbuild/template-tanstack-full`    |
| `tanstack/blog`    | `valbuild/template-tanstack-blog`    |
| `tanstack/docs`    | `valbuild/template-tanstack-docs`    |
| `tanstack/minimal` | `valbuild/template-tanstack-minimal` |

`mirrors.json` is that table. On every push to `main` that touches `tanstack/`,
`.github/workflows/mirror.yml` runs `scripts/mirror.sh`, which:

1. Makes each mirror's `main` the folder exactly as committed here, in one
   commit that names the commit it came from. Files gone from the folder go
   from the mirror. With one change: `val.config.ts` gets
   `files: { remote: true }` (see below).
2. Only once every mirror has been pushed, starts `reseed-templates.yml` in
   valbuild/home, which rebuilds the seeds **from the mirrors**. A mirror that
   failed to push fails the run and nothing is reseeded. So the site a new
   project starts with and the code it is given on GitHub are always the same
   commit.

**Never change a mirror directly.** The next push here overwrites it.

### Media is remote in a mirror, and local here

A project made on /new runs in the Val app, which keeps every image, file and
video on Val's remote content host and refuses to start without
`files: { remote: true }` in `initVal` — there is no repository there for an
upload to go into. A project made with `npm create @valbuild` keeps its media
in its own repository, and with that setting every image in the template would
fail validation until uploaded, which needs a Val project it may not have yet.

So the templates here leave it out, and `scripts/app-config.mjs` adds it to
each mirror's `val.config.ts` as it is published. It edits text, so it refuses
a config it cannot read plainly — more than one `initVal({`, or a `files` key
already there — and `mirror.sh` runs `node scripts/app-config.mjs --check`
before pushing anything, so a template that stops matching fails the run rather
than leaving the mirrors at different commits. Run the same check after
changing a mirrored template's `val.config.ts`.

The template's own images are local paths in a mirror. The Studio does not
block on that (`image:upload-remote` is repaired, not shown), and
`npx val validate --fix` uploads them.

The workflow needs two repository secrets. Without either one it fails
loudly, because a seed that quietly stops following this repository is the bug
it exists to catch:

- `VAL_TEMPLATE_MIRROR_TOKEN`: a fine-grained token for the mirrors only, with
  **Contents** and **Workflows** read and write. Workflows is needed because
  each mirror carries the template's `.github/workflows`.
- `VAL_HOME_DISPATCH_TOKEN`: a fine-grained token for `valbuild/home` only,
  with **Actions** read and write.

To publish the mirrors again by hand, use Actions → _Mirror templates and
reseed_ → **Run workflow**. It always publishes `main`.

### A new project's settings

Every template's `settings.val.ts` is `{}`, because nothing in it is true of
every project. Some things are true of ONE project from the moment it is made,
though, because the person making it said so on admin.val.build/new: a project
made with an AI key (or in an org that shares one) starts with
`assistant: { enabled: true }`, so nobody is asked to turn on an assistant
they already brought a key for.

valbuild/home writes that into the template's settings module as the project
is made: in the site's copy on the platform, which it also serves from the
start, and in the GitHub repository made from the mirror, in the same commit
that names the Val project (`types/src/projectSettings.ts` there). Like
`scripts/app-config.mjs`, it edits text, and refuses what it cannot read
plainly, so a template keeps:

- its settings module at `settings.val.ts` (or `src/settings.val.ts`), defined
  with `c.define("/settings.val.ts", s.settings(), { ... })`;
- its Source a plain object literal: keys, strings, numbers, booleans, `null`,
  arrays and objects of those. No comments, variables or spreads inside it.

A template that does not is still made, without the setting, and the Studio
asks instead.

## Adding a template

1. Make the folder a complete project (copying the closest template is
   fastest), with its own `src/framework.tsx`.
2. List the shared paths it uses in `templates.json` and run
   `node scripts/sync.mjs`.
3. Add a job for it to the CI workflow (`.github/workflows/check.yml`).
4. Add it to `catalog.json`, with an icon and screenshots in `catalog/`, and
   run `node scripts/catalog.mjs --check`. That is all `npm create @valbuild`
   needs to offer it.
5. For admin.val.build/new to offer it too: create an empty mirror repository,
   tick **Settings → General → Template repository** on it, give
   `VAL_TEMPLATE_MIRROR_TOKEN` access to it, add it to `mirrors.json`, and add
   it to `platform/templates.json` in valbuild/home.
