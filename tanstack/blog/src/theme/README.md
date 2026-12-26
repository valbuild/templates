# The theme

How the site looks is content: an editor picks a preset in `theme.val.ts` and
overrides single choices, and the site's layout renders the result as CSS
variables. This folder turns those choices into the variables, and keeps every
colour readable on every surface (`theme.test.ts`).

## Restyle: bigger, tighter, another colour

- Site-wide it is content, not code: a value in `src/theme/theme.val.ts` (`colors.brand`, `typography.scale`, `base.density`, `base.radius`, `atoms.button.shape`…).
- One component: its Tailwind classes, in its file. Heading sizes: `SIZE` in `src/components/typography/Heading.tsx`.
- `SCALE_RATIO`, `RADIUS`, `DENSITY` in `src/theme/themeCss.ts` are what a scale step, radius or density is. Button, link and card rules: `src/theme/theme.css`. Another font: the top of `src/theme/fonts.ts` says how.

## A custom theme

`theme.val.ts` is one of two kinds, by `preset`: a preset with choices over it, or `custom`, every value written out (each surface colour in light and dark, every font, size, weight and space). `custom.ts` writes a preset out that way (`presets.custom.json` holds all four), `resolveTheme` reads one as the Clean preset with every value set over it, and, as nothing in it is worked out, validation names each pair of colours it puts under WCAG AA (`contrast.ts`, `themeCheck.ts`). `AGENTS.md` says when to use it.

## Add a theme token

- A colour: `src/theme/surfaces.ts` (in `SurfaceToken`, `DEFAULT`, and `inverse` and `brand` of `SURFACES`; in `TEXT_PAIRS` if text is drawn in it), then `--color-<token>: var(--<token>);` in `@theme inline` in `src/theme/theme.css`, which makes `bg-<token>` and `text-<token>`. Run `pnpm test`.
- A choice for editors, in order: `src/theme/theme.val.ts` (nullable in `presetChoices`, `null` in the content; for custom themes, its exact value in `customTheme`), `src/theme/types.ts` (`Theme`), `src/theme/resolveTheme.ts` (`PresetInput`, `resolveTheme` as `input ?? preset`; `CustomInput`, `resolveCustom`), `src/theme/presets.ts` (every preset), `src/theme/themeCss.ts` (`themeVariables`, or `themeAttributes`), then use `var(--<name>)`.
