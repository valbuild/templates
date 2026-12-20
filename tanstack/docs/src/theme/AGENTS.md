# The theme

How the site looks is content: an editor picks a preset in `src/theme/theme.val.ts` and overrides single choices, and the site layout writes the result out as CSS variables (`themeCss.ts`). This folder says what those variables mean.

## Restyle the whole site

- First ask whether it is a choice in `src/theme/theme.val.ts`: `colors.brand` (buttons, brand sections, links), `colors.accent` (eyebrows, tags), `colors.neutral`, `typography.heading` / `typography.body` (fonts), `typography.scale`, `base.density` (space), `base.radius`, `base.card.style`, `atoms.button.shape` / `atoms.button.style`, `atoms.link.underline`. Then it is a content change (a patch to that module), not code.
- A choice first, `advanced` second. A choice keeps every colour readable and the light and dark modes in step; `advanced` is for an exact value no choice can say (a brand's own shade, a font for code, a heading size). See "Exact values" below.
- One element or one section in another colour is not a theme choice: `colors.brand` recolours every button, brand section and link on the site. Buttons: a new variant (`src/components/atoms/AGENTS.md`). Cards: a class of their own (`src/components/base/AGENTS.md`).
- `SCALE_RATIO`, `RADIUS` and `DENSITY` in `src/theme/themeCss.ts` are what a step of each means.
- The rules for `.button`, `.icon-button`, `.text-link` and `.card` are in `src/theme/theme.css`, one block per theme style. They are plain CSS outside Tailwind's layers, so they win over a utility class on the same element.
- Another font: the comment at the top of `src/theme/fonts.ts` says how.

## Exact values: `advanced`

`advanced` in `src/theme/theme.val.ts` is `null` by default and goes over the preset and the choices: preset, then choices, then `advanced`. Each part may be `null`, and a `null` inside one keeps what the theme makes. Write `advanced` whole, every part named, `null` for what you leave alone (the module's type wants every key):

```ts
advanced: {
  surfaces: { default: { link: { light: "#0b5cff", dark: null } }, muted: null, brand: null, inverse: null },
  ramps: { brand: { "600": "#1d4ed8" }, accent: null, neutral: null },
  fonts: null, type: null, eyebrow: null, button: null, shape: null, space: null,
  heading: { weight: 650, tracking: null, sizes: { display: { size: 5, leading: 1 }, xl: null, lg: null, md: null, sm: null, xs: null } },
  contrast: null,
},
```

- `surfaces.<surface>.<token>`: one colour on one kind of section, `{ light, dark }`, hex. Tokens are those of `SurfaceToken` in `src/theme/surfaces.ts`. Muted takes default's colour for a token it does not change itself (link, action, tint…).
- `ramps.<brand|accent|neutral>.<50…950>`: one shade, everywhere the surfaces use it. Prefer this to a surface token: it keeps light and dark in step.
- `fonts.<mono|eyebrow|button|nav>`: the same shape as `typography.heading`. Heading and body fonts are the choices `typography.heading` / `typography.body`, not here.
- `type` (`ratio`, `base` rem, `bodyLeading`), `heading` (`weight`, `tracking` em, `sizes.<display|xl|lg|md|sm|xs>` `{ size rem, leading }`), `eyebrow` and `button` (`weight`, `tracking`), `shape` (`radius`, `radiusLarge`, `buttonRadius`, rem), `space` (`sectionMin`/`sectionMax`, `gapMin`/`gapMax`, rem: phone and wide screen). Each field's range is in the schema.
- **Safe to set on your own**: ramps, fonts, and the numbers. **Show a person first**: a surface token, which can lose contrast or look wrong in one mode, and `contrast: "allow-low"`.
- Contrast: validation names every pair an override put under WCAG AA ("light, brand surface: on-action on action is …"). Fix the colour. `contrast: "allow-low"` publishes it anyway: only when a person asked for it.
- What each does in CSS: `overrideVariables` in `src/theme/themeCss.ts`; `resolveOverrides` in `src/theme/resolveTheme.ts` drops anything invalid.

## Add a theme token

- A colour: `src/theme/surfaces.ts` (in `SurfaceToken`, `DEFAULT`, and `inverse` and `brand` of `SURFACES`; in `TEXT_PAIRS` if text is drawn in it), then `--color-<token>: var(--<token>);` in `@theme inline` in `src/theme/theme.css`, which makes `bg-<token>` and `text-<token>`. Run `pnpm test`: it checks the contrast of every pair. `advanced.surfaces` takes the new token with no more work.
- A choice for editors, in order: `src/theme/theme.val.ts` (nullable in `themeSchema`, `null` in the content), `src/theme/types.ts` (`Theme`), `src/theme/resolveTheme.ts` (`ThemeInput`; `resolveTheme` as `input ?? preset`), `src/theme/presets.ts` (every preset), `src/theme/themeCss.ts` (`themeVariables`, or `themeAttributes`), then use `var(--<name>)`.

## Rules

- **Components read tokens, never colours.** `bg-red-600` is wrong in dark mode and on a brand section. A colour the tokens do not have is a new token.
- **Classes, never an inline `style`**, for anything written in the code: `border-2 border-action`, not `style={{ border: "2px solid green" }}`. Inline style is for a value worked out while the page runs.
- Every token is a `light-dark()` pair, written at runtime by `surfaces.ts`. Never move them into `theme.css`: the production CSS build would rewrite them into a polyfill that never switches.
