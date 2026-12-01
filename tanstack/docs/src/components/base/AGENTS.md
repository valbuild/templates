# Base: layout

Where things go and how far apart they are. Nothing here has a colour or a word of its own.

## Space between things

- `Stack` (one above the other), `Cluster` (side by side, wrapping: a row of buttons or tags) and `Grid` (equal columns) all take `gap`: `Space`, one of `"xs"`, `"sm"`, `"md"`, `"lg"`, from `GAP` in `src/components/base/Stack.tsx`. More space between the buttons of one section is a larger `gap` on the `Cluster` in that section's component; between all of them, change `GAP`.
- The steps scale with the theme's density (`--space-gap`, `base.density` in `src/theme/theme.val.ts`), so the whole site gets tighter or airier from content. A fixed `gap-4` does not follow it.
- Above and below a section: `py-section` (`--space-section`) on `Section`.

## Width and columns

- `Container` and `Section` take `width`: `ContainerWidth`, `"narrow"`, `"default"` or `"wide"`.
- `Grid` takes `columns`: 1 to 4 from a laptop up, always one column on a phone.

## Cards

- `Card` draws `.card`. Whether cards are flat, outlined or raised is the theme's choice (`base.card.style` in `src/theme/theme.val.ts`), and `[data-card-style] .card` in `src/theme/theme.css` draws each. A border on every card is that choice, or a change to those rules.
- A border or background on cards is never an inline `style`: a class or a rule, with a token.
- One set of cards different from the rest: give that section's `Card`s a class of their own (`className="card-<name>"`) and a rule for `.card.card-<name>` in `src/theme/theme.css`, after the `.card` rules, using a token (`var(--highlight)`, `var(--action)`), or a new one. A utility class (`border-2`) on a `Card` loses to whatever the theme's card rule sets, since those rules are outside Tailwind's layers, and classes are joined, not merged (`src/utils/cn.ts`).

## Section

`Section` is the band each section is drawn in: `surface` (`"default"`, `"muted"`, `"brand"`, `"inverse"`) sets `data-surface`, and every token inside follows it, so text and buttons stay readable on a brand-coloured band.
