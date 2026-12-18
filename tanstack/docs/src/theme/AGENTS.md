# The theme

How the site looks is content: an editor picks a preset in `src/theme/theme.val.ts` and overrides single choices, and the site layout writes the result out as CSS variables (`themeCss.ts`). This folder says what those variables mean.

## Restyle the whole site

- First ask whether it is a choice in `src/theme/theme.val.ts`: `colors.brand` (buttons, brand sections, links), `colors.accent` (eyebrows, tags), `colors.neutral`, `typography.heading` / `typography.body` (fonts), `typography.scale`, `base.density` (space), `base.radius`, `base.card.style`, `atoms.button.shape` / `atoms.button.style`, `atoms.link.underline`. Then it is a content change (a patch to that module), not code.
- One element or one section in another colour is not a theme choice: `colors.brand` recolours every button, brand section and link on the site. Buttons: a new variant (`src/components/atoms/AGENTS.md`). Cards: a class of their own (`src/components/base/AGENTS.md`).
- `SCALE_RATIO`, `RADIUS` and `DENSITY` in `src/theme/themeCss.ts` are what a step of each means.
- The rules for `.button`, `.icon-button`, `.text-link` and `.card` are in `src/theme/theme.css`, one block per theme style. They are plain CSS outside Tailwind's layers, so they win over a utility class on the same element.
- Another font: the comment at the top of `src/theme/fonts.ts` says how.

## Add a theme token

- A colour: `src/theme/surfaces.ts` (in `SurfaceToken`, `DEFAULT`, and `inverse` and `brand` of `SURFACES`; in `TEXT_PAIRS` if text is drawn in it), then `--color-<token>: var(--<token>);` in `@theme inline` in `src/theme/theme.css`, which makes `bg-<token>` and `text-<token>`. Run `pnpm test`: it checks the contrast of every pair.
- A choice for editors, in order: `src/theme/theme.val.ts` (nullable in `themeSchema`, `null` in the content), `src/theme/types.ts` (`Theme`), `src/theme/resolveTheme.ts` (`ThemeInput`; `resolveTheme` as `input ?? preset`), `src/theme/presets.ts` (every preset), `src/theme/themeCss.ts` (`themeVariables`, or `themeAttributes`), then use `var(--<name>)`.

## Rules

- **Components read tokens, never colours.** `bg-red-600` is wrong in dark mode and on a brand section. A colour the tokens do not have is a new token.
- **Classes, never an inline `style`**, for anything written in the code: `border-2 border-action`, not `style={{ border: "2px solid green" }}`. Inline style is for a value worked out while the page runs.
- Every token is a `light-dark()` pair, written at runtime by `surfaces.ts`. Never move them into `theme.css`: the production CSS build would rewrite them into a polyfill that never switches.
