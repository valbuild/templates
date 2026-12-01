# Sections

One file pair per kind of section: `<name>Section.val.ts` (the schema editors fill in) and `<Name>Section.tsx` (how it looks), joined in `anySection.val.ts` and `AnySection.tsx`. Adding one is a recipe in the project's root `AGENTS.md`.

- **A change to how one kind of section looks goes in its component**, by choosing what the layers below offer: `gap`, `width` and `columns` on the base components (`src/components/base/AGENTS.md`), `variant` and `size` on buttons (`src/components/atoms/AGENTS.md`), `size` on headings (`src/components/typography/AGENTS.md`).
- A change to every section of the site is a change to that layer, or to the theme, not to each section.
- A section takes its content as props, typed by its schema (`<Name>SectionSchema`). What an editor can choose, such as a button's `variant` or a section's `surface`, comes from content: read it from the props rather than fixing it in the component.
- A section never imports another (`AnySection.tsx` is the one that knows them all), and pages compose sections and nothing else.
