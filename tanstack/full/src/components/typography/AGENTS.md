# Typography: text

Headings, paragraphs and rich text. No layout, and no colours of their own: `text-fg` and `text-fg-muted`, which follow the surface they are on.

- Heading sizes: `SIZE` in `src/components/typography/Heading.tsx`, by `HeadingSize`. Which size a level gets by default: `DEFAULT_SIZE` there. One heading larger: pass `size`. All of them: change `SIZE`, or the theme's `typography.scale`, which is content.
- Each size is a step of the theme's type scale (`--step-0`, `--step-1`…, `text-(length:--step-3)`), so the scale chosen in the theme moves every size at once. A fixed `text-5xl` does not follow it.
- **The font of the headings or of the text is content**: `typography.heading` and `typography.body` in `src/theme/theme.val.ts`, applied through `font-heading` and `font-body`. A font that is not offered there: the top of `src/theme/fonts.ts` says how to add one.
- `Text` takes `size` (`TextSize`) and `tone` (`TextTone`: `"default"`, `"muted"`). `Prose` renders rich text from Val, with its own spacing between blocks.
