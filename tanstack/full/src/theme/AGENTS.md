# The theme

How the site looks is content: an editor picks a preset in `src/theme/theme.val.ts` and overrides single choices, and the site layout writes the result out as CSS variables (`themeCss.ts`). This folder says what those variables mean.

## Restyle the whole site

- First ask whether it is a choice in `src/theme/theme.val.ts`: `colors.brand` (buttons, brand sections, links), `colors.accent` (eyebrows, tags), `colors.neutral`, `typography.heading` / `typography.body` (fonts), `typography.scale`, `base.density` (space), `base.radius`, `base.card.style`, `atoms.button.shape` / `atoms.button.style`, `atoms.link.underline`. Then it is a content change (a patch to that module), not code.
- A preset and its choices first. They keep every colour readable and the light and dark modes in step. A custom theme is for exact values the choices cannot say (a brand's own colours, a font for code, a heading size): see "A custom theme" below.
- One element or one section in another colour is not a theme choice: `colors.brand` recolours every button, brand section and link on the site. Buttons: a new variant (`src/components/atoms/AGENTS.md`). Cards: a class of their own (`src/components/base/AGENTS.md`).
- `SCALE_RATIO`, `RADIUS` and `DENSITY` in `src/theme/themeCss.ts` are what a step of each means.
- The rules for `.button`, `.icon-button`, `.text-link` and `.card` are in `src/theme/theme.css`, one block per theme style. They are plain CSS outside Tailwind's layers, so they win over a utility class on the same element.
- Another font: the comment at the top of `src/theme/fonts.ts` says how.

## A custom theme

`src/theme/theme.val.ts` is one of two kinds, by `preset`. `clean`, `editorial`, `bold` or `soft`: a preset, with nullable choices over it. `custom`: every value written out, and nothing worked out for you.

- To switch, replace the whole module value with a custom theme. Start from a preset written out: its entry in `src/theme/presets.custom.json` is a complete, valid custom theme that looks exactly like that preset. Change what you need, and keep the rest.
- `surfaces.<default|muted|brand|inverse>.<token>`: `{ light, dark }`, hex, for each of the 14 tokens (`SurfaceToken` in `src/theme/surfaces.ts`; the schema describes each). Default is the page, muted a grey section, brand a section in the brand colour, inverse a dark section in light mode.
- `typography`: `heading` and `body` fonts (as the choices take them), `mono`, `eyebrow`, `button`, `nav` (`null`: body font, or the system's monospace); `base` (body text, rem), `ratio` (the small steps), `bodyLeading` (`null` keeps the designed line heights); `headingCase`, `headingWeight` (100–900), `headingTracking` (em), `headingSizes.<display|xl|lg|md|sm|xs>` `{ size rem, leading }`; `eyebrowCase`, `eyebrowWeight`, `eyebrowTracking`.
- `atoms.button` (`style`, `case`, `radius` rem with 100 a pill, `weight`, `tracking`), `atoms.link.underline`; `base` (`radius`, `radiusLarge`, `sectionMin`/`sectionMax`, `gapMin`/`gapMax`, rem: phone and wide screen; `card.style`).
- Contrast: validation names every pair of colours that carries text under WCAG AA ("light, brand surface: on-action on action is …"). Fix the colour. `contrast: "allow-low"` publishes it anyway: only when a person asked for it.
- **Safe to change on your own**: fonts, sizes, weights, tracking, radii, spacing, and colours that validate. **Show a person first**: a colour you picked without seeing it in both modes, and `contrast: "allow-low"`.
- Back to a preset: replace the whole value with a preset and its choices.

## Add a theme token

- A colour: `src/theme/surfaces.ts` (in `SurfaceToken`, `DEFAULT`, and `inverse` and `brand` of `SURFACES`; in `TEXT_PAIRS` if text is drawn in it), then `--color-<token>: var(--<token>);` in `@theme inline` in `src/theme/theme.css`, which makes `bg-<token>` and `text-<token>`. Run `pnpm test`: it checks the contrast of every pair. Add it to `surfaceColors` in `src/theme/theme.val.ts` too, and run `UPDATE_PINNED=1 pnpm test` to write it into `src/theme/presets.custom.json`.
- A choice for editors, in order: `src/theme/theme.val.ts` (nullable in `presetChoices`, `null` in the content; for custom themes, its exact value in `customTheme`), `src/theme/types.ts` (`Theme`), `src/theme/resolveTheme.ts` (`PresetInput`, `resolveTheme` as `input ?? preset`; `CustomInput`, `resolveCustom`), `src/theme/presets.ts` (every preset), `src/theme/themeCss.ts` (`themeVariables`, or `themeAttributes`), then use `var(--<name>)`.

## Rules

- **Components read tokens, never colours.** `bg-red-600` is wrong in dark mode and on a brand section. A colour the tokens do not have is a new token.
- **Classes, never an inline `style`**, for anything written in the code: `border-2 border-action`, not `style={{ border: "2px solid green" }}`. Inline style is for a value worked out while the page runs.
- Every token is a `light-dark()` pair, written at runtime by `surfaces.ts`. Never move them into `theme.css`: the production CSS build would rewrite them into a polyfill that never switches.
