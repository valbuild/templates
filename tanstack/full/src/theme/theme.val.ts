import { s, c, type t } from "../../val.config";
import fontsVal from "../media/fonts.val";
// Not a Val module, and the one import here that is not: the contrast check
// is the theme's own code, so it says exactly what the site will draw.
// `val validate` loads it like any other import.
// eslint-disable-next-line @valbuild/no-illegal-imports
import { customProblems } from "./themeCheck";

/*
 * The site's look, as content. Two kinds, picked by `preset`:
 *
 * - **A preset** (`clean`, `editorial`, `bold`, `soft`), with choices over it.
 *   Every choice is nullable, and empty means "what the preset says", so a
 *   fresh site looks finished. Each choice is an option that has been
 *   designed, and every colour it can make is readable: the site cannot look
 *   broken.
 * - **`custom`**: every value written out exactly, each colour of each kind of
 *   section in light and in dark, every font, size, weight and space. Nothing
 *   is worked out for you, so the theme checks the contrast of every pair of
 *   colours that carries text and names the ones under WCAG AA.
 *
 * `resolveTheme` + `themeCss` turn either into the CSS variables the
 * components read.
 */

const FOLLOWS_PRESET = "Empty: follows the preset.";

const caseSchema = s.enum("normal", "uppercase");

const fontSchema = s.discriminatedUnion(
  "type",
  s.object({
    type: s.literal("bundled"),
    font: s
      .enum(
        "inter",
        "plus-jakarta-sans",
        "archivo",
        "fraunces",
        "source-serif-4",
      )
      .describe("A font that ships with the site. No upload needed."),
  }),
  s.object({
    type: s.literal("custom"),
    fallback: s
      .enum("sans", "serif", "mono")
      .describe("Shown while the font loads, and if it fails to."),
    files: s
      .array(
        s.object({
          // Picked from the font library, an `s.fontdir()`, which is what
          // decides the format: `.woff2`, the one every current browser
          // reads and the smallest, and the one `themeCss` declares.
          file: s.font(fontsVal),
          weight: s
            .number({ min: 100, max: 900 })
            .validate((weight) =>
              Number.isInteger(weight) && weight % 100 === 0
                ? false
                : "A weight is a whole hundred: 400 is regular, 700 is bold.",
            ),
          style: s.enum("normal", "italic"),
        }),
      )
      .validate((files) =>
        files.length > 0 ? false : "Add at least one font file.",
      )
      .describe(
        "One file per weight and style. A variable font is one file: give it the weight it should be used at.",
      ),
  }),
);

const appearanceSchema = s.object({
  mode: s
    .enum("system", "light", "dark")
    .nullable()
    .describe(
      "What a visitor sees before they choose. Empty: follows their device.",
    ),
  toggle: s
    .boolean()
    .nullable()
    .describe("Whether the header offers a light/dark switch. Empty: it does."),
});

/** The choices over a preset: the same for every preset. */
const presetChoices = {
  colors: s.object({
    brand: s
      .color({ format: "hex" })
      .nullable()
      .describe(
        `The main colour: buttons, brand sections, links. Every shade the site needs is made from it, in light and dark. ${FOLLOWS_PRESET}`,
      ),
    accent: s
      .color({ format: "hex" })
      .nullable()
      .describe(
        `A second colour, for small highlights: eyebrows and tags. ${FOLLOWS_PRESET}`,
      ),
    neutral: s
      .enum("cool", "neutral", "warm")
      .nullable()
      .describe(`The tint of the greys. ${FOLLOWS_PRESET}`),
  }),
  typography: s.object({
    heading: fontSchema.nullable().describe(`Headings. ${FOLLOWS_PRESET}`),
    body: fontSchema.nullable().describe(`Everything else. ${FOLLOWS_PRESET}`),
    scale: s
      .enum("compact", "default", "dramatic")
      .nullable()
      .describe(
        `How much bigger each heading level is than the one below. ${FOLLOWS_PRESET}`,
      ),
    headingCase: caseSchema.nullable().describe(FOLLOWS_PRESET),
    headingWeight: s
      .enum("regular", "semibold", "black")
      .nullable()
      .describe(FOLLOWS_PRESET),
    eyebrowCase: caseSchema
      .nullable()
      .describe(`The small line above a heading. ${FOLLOWS_PRESET}`),
  }),
  atoms: s.object({
    button: s.object({
      shape: s
        .enum("square", "rounded", "pill")
        .nullable()
        .describe(FOLLOWS_PRESET),
      style: s
        .enum("solid", "outline", "soft")
        .nullable()
        .describe(
          `How the main button is drawn. The secondary button is always quieter. ${FOLLOWS_PRESET}`,
        ),
      case: caseSchema.nullable().describe(FOLLOWS_PRESET),
    }),
    link: s.object({
      underline: s
        .enum("always", "hover", "never")
        .nullable()
        .describe(`Links in running text. ${FOLLOWS_PRESET}`),
    }),
  }),
  base: s.object({
    radius: s
      .enum("square", "tight", "default", "soft")
      .nullable()
      .describe(`How round cards, images and fields are. ${FOLLOWS_PRESET}`),
    density: s
      .enum("compact", "default", "airy")
      .nullable()
      .describe(`Space between and inside sections. ${FOLLOWS_PRESET}`),
    card: s.object({
      style: s
        .enum("flat", "outlined", "raised")
        .nullable()
        .describe(FOLLOWS_PRESET),
    }),
  }),
};

/*
 * A custom theme. Colours are hex, light and dark; sizes in rem unless a
 * field says otherwise. `src/theme/presets.custom.json` is every preset
 * written out this way: a starting point to copy.
 */
const colorPair = s.object({
  light: s.color({ format: "hex" }),
  dark: s.color({ format: "hex" }),
});

/** Every colour of one kind of section. Which pairs carry text: `TEXT_PAIRS` in `surfaces.ts`. */
const surfaceColors = s.object({
  bg: colorPair.describe("The background."),
  fg: colorPair.describe("Text."),
  "fg-muted": colorPair.describe("Secondary text."),
  border: colorPair.describe("Hairlines, outlines, dividers."),
  subtle: colorPair.describe("A quieter background: flat cards, code, hovers."),
  link: colorPair.describe("Links in running text, and focus rings."),
  action: colorPair.describe("The main button's fill."),
  "on-action": colorPair.describe("Text on the main button."),
  tint: colorPair.describe("A soft button's fill."),
  "on-tint": colorPair.describe("Text on a soft button."),
  highlight: colorPair.describe("Eyebrows and accents."),
  "highlight-tint": colorPair.describe("Tags' fill."),
  "on-highlight-tint": colorPair.describe("Text on a tag."),
  raised: colorPair.describe("A raised card's fill."),
});

const weight = s
  .number({ min: 100, max: 900 })
  .describe("100–900; 400 is regular, 700 bold.");
const tracking = s
  .number({ min: -0.1, max: 0.3 })
  .describe("Letter spacing in em.");

const headingSize = s.object({
  size: s
    .number({ min: 0.75, max: 10 })
    .describe(
      "In rem, on a wide screen. Above 1.4, a phone gets 40% less of what it has over body size.",
    ),
  leading: s
    .number({ min: 0.8, max: 2 })
    .describe("Line height, as a multiple of the size."),
});

const customTheme = s.object({
  preset: s.literal("custom"),
  appearance: appearanceSchema,
  surfaces: s
    .object({
      default: surfaceColors.describe(
        "The page, and sections without a background.",
      ),
      muted: surfaceColors.describe("A grey section."),
      brand: surfaceColors.describe("A section in the brand colour."),
      inverse: surfaceColors.describe(
        "A dark section in light mode, light in dark mode.",
      ),
    })
    .describe("Every colour the site draws, per kind of section."),
  typography: s.object({
    heading: fontSchema.describe("Headings."),
    body: fontSchema.describe("Everything else."),
    mono: fontSchema
      .nullable()
      .describe("Code. Empty: the system's monospace."),
    eyebrow: fontSchema
      .nullable()
      .describe("The small line above a heading. Empty: the body font."),
    button: fontSchema.nullable().describe("Empty: the body font."),
    nav: fontSchema
      .nullable()
      .describe("The header's links. Empty: the body font."),
    base: s
      .number({ min: 0.75, max: 1.5 })
      .describe("Body text in rem; the steps below scale with it."),
    ratio: s
      .number({ min: 1, max: 2 })
      .describe(
        "How much bigger each step of small text, body and lead text is than the one below.",
      ),
    bodyLeading: s
      .number({ min: 1, max: 2.5 })
      .nullable()
      .describe(
        "Line height of running text. Empty: 1.65 in paragraphs, 1.6 elsewhere.",
      ),
    headingCase: caseSchema,
    headingWeight: weight,
    headingTracking: tracking,
    headingSizes: s.object({
      display: headingSize.describe("The hero's."),
      xl: headingSize.describe("h1."),
      lg: headingSize.describe("h2."),
      md: headingSize.describe("h3."),
      sm: headingSize.describe("h4."),
      xs: headingSize.describe("h5 and h6."),
    }),
    eyebrowCase: caseSchema,
    eyebrowWeight: weight,
    eyebrowTracking: tracking,
  }),
  atoms: s.object({
    button: s.object({
      style: s
        .enum("solid", "outline", "soft")
        .describe(
          "How the main button is drawn. The secondary button is always quieter.",
        ),
      case: caseSchema,
      radius: s.number({ min: 0, max: 100 }).describe("In rem; 100 is a pill."),
      weight,
      tracking,
    }),
    link: s.object({
      underline: s
        .enum("always", "hover", "never")
        .describe("Links in running text."),
    }),
  }),
  base: s.object({
    radius: s.number({ min: 0, max: 4 }).describe("Fields and images, in rem."),
    radiusLarge: s.number({ min: 0, max: 4 }).describe("Cards, in rem."),
    sectionMin: s
      .number({ min: 0, max: 16 })
      .describe("Section padding on a phone, in rem."),
    sectionMax: s
      .number({ min: 0, max: 16 })
      .describe("Section padding on a wide screen, in rem."),
    gapMin: s
      .number({ min: 0, max: 8 })
      .describe("Space between things on a phone, in rem."),
    gapMax: s
      .number({ min: 0, max: 8 })
      .describe("Space between things on a wide screen, in rem."),
    card: s.object({ style: s.enum("flat", "outlined", "raised") }),
  }),
  contrast: s
    .enum("check", "allow-low")
    .describe(
      "check: every pair of colours that carries text must clear WCAG AA. allow-low: publish lower contrast, on purpose.",
    ),
});

export const themeSchema = s
  .discriminatedUnion(
    "preset",
    s
      .object({
        preset: s.literal("clean"),
        appearance: appearanceSchema,
        ...presetChoices,
      })
      .describe("Product and docs: quiet, precise."),
    s
      .object({
        preset: s.literal("editorial"),
        appearance: appearanceSchema,
        ...presetChoices,
      })
      .describe("Type first, airy, hairlines."),
    s
      .object({
        preset: s.literal("bold"),
        appearance: appearanceSchema,
        ...presetChoices,
      })
      .describe("Loud type, strong colour, tight."),
    s
      .object({
        preset: s.literal("soft"),
        appearance: appearanceSchema,
        ...presetChoices,
      })
      .describe("Round, warm, friendly."),
    customTheme.describe(
      "Every value written out: any colour anywhere, any font, any size.",
    ),
  )
  .validate((theme) => customProblems(theme));

export type ThemeContent = t.inferSchema<typeof themeSchema>;

export default c.define("/src/theme/theme.val.ts", themeSchema, {
  preset: "clean",
  appearance: { mode: null, toggle: null },
  colors: { brand: null, accent: null, neutral: null },
  typography: {
    heading: null,
    body: null,
    scale: null,
    headingCase: null,
    headingWeight: null,
    eyebrowCase: null,
  },
  atoms: {
    button: { shape: null, style: null, case: null },
    link: { underline: null },
  },
  base: { radius: null, density: null, card: { style: null } },
});
