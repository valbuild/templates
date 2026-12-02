# Atoms: buttons, links, tags, icons, media

Small things a person clicks or looks at. They read the theme's tokens, and know nothing of the section they are in.

## Buttons

- `Button` (a `<button>`) and `LinkButton` (a link) draw the same thing: both take `variant` (`ButtonVariant`: `"primary"`, `"secondary"`) and `size` (`ButtonSize`: `"md"`, `"lg"`), and both get their classes from `buttonClassName` in `src/components/atoms/Button.tsx`.
- **Their colours are not classes.** `variant` becomes `data-variant`, and `.button[data-variant="…"]` in `src/theme/theme.css` paints it from tokens (`--action`, `--on-action`, `--tint`…), once for each button style (solid, outline, soft). Those rules win over a utility class, so `className="bg-…"` on a button does nothing.
- **Buttons in another colour:** a new variant. Add its name to `ButtonVariant`, add a `.button[data-variant="<name>"]` block to `src/theme/theme.css` (with `:hover`, and for `outline` and `soft`), using a token. A colour the theme has no token for needs one first: see `src/theme/AGENTS.md`. Where editors choose the variant (a section's buttons), also add it to `variant` in `src/components/atoms/linkButton.val.ts`.
- **All buttons, site-wide:** shape, style and case are theme choices (`atoms.button` in `src/theme/theme.val.ts`), and their colour is `colors.brand`. That is content, not code.
- Size and padding: the `size === "lg"` branch of `buttonClassName`.

## Links

- `Link` is the router's link with no style. `TextLink` is a link in running text, styled by `.text-link` in `src/theme/theme.css`; `atoms.link.underline` in the theme chooses its underline.
