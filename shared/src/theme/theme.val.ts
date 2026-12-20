import { s, c, type t } from "../../val.config";
import fontsVal from "../media/fonts.val";
// Not a Val module, and the one import here that is not: the contrast check
// is the theme's own code, so it says exactly what the site will draw.
// `val validate` loads it like any other import.
// eslint-disable-next-line @valbuild/no-illegal-imports
import { advancedProblems, ADVANCED_KEYS } from "./advanced";

/*
 * The site's look, as content.
 *
 * Pick a preset, then override what you like. Every field below the preset is
 * nullable, and empty means "what the preset says" — so a fresh site looks
 * finished, and every override is a decision somebody made.
 *
 * Nothing here is a raw size or a free colour per component. Each choice is an
 * option that has been designed, and `resolveTheme` + `themeCss` turn the
 * choices into the CSS variables the components read. That is what lets a site
 * be its own without being able to look broken.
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

const OVERRIDE = "Empty: what the preset and the choices above make.";

/** A colour for light mode and one for dark; empty keeps the theme's. */
const colorPair = s.object({
  light: s.color({ format: "hex" }).nullable(),
  dark: s.color({ format: "hex" }).nullable(),
});

const tokenColors = s
  .record(colorPair)
  .nullable()
  .validate((tokens) => ADVANCED_KEYS.tokens(tokens))
  .describe(
    "Keyed by token: bg, fg, fg-muted, border, subtle, link, action, on-action, tint, on-tint, highlight, highlight-tint, on-highlight-tint, raised.",
  );

const rampPins = s
  .record(s.color({ format: "hex" }))
  .nullable()
  .validate((steps) => ADVANCED_KEYS.steps(steps))
  .describe(
    "Keyed by step: 50, 100, 200 … 900, 950. Every token made from the ramp follows.",
  );

const weightTracking = s.object({
  weight: s
    .number({ min: 100, max: 900 })
    .nullable()
    .describe(`100–900. ${OVERRIDE}`),
  tracking: s
    .number({ min: -0.1, max: 0.3 })
    .nullable()
    .describe(`Letter spacing in em, -0.1–0.3. ${OVERRIDE}`),
});

const headingSize = s.object({
  size: s
    .number({ min: 0.75, max: 10 })
    .nullable()
    .describe(
      "In rem, on a wide screen; a phone gets 40% less of what it has over body size.",
    ),
  leading: s
    .number({ min: 0.8, max: 2 })
    .nullable()
    .describe("Line height, as a multiple of the size."),
});

/*
 * Exact values over everything above. Empty by default, and every part of it
 * may stay empty: set what the choices cannot say, and nothing else. Unlike
 * the choices, these can make text hard to read, so the theme checks every
 * pair of colours that carries text and names the one an override broke.
 */
const advancedSchema = s
  .object({
    surfaces: s
      .object({
        default: tokenColors,
        muted: tokenColors,
        brand: tokenColors,
        inverse: tokenColors,
      })
      .nullable()
      .describe(
        "One colour in one kind of section. Muted takes default's colours for what it does not change itself.",
      ),
    ramps: s
      .object({ brand: rampPins, accent: rampPins, neutral: rampPins })
      .nullable()
      .describe("One shade of a colour, everywhere it is used."),
    fonts: s
      .object({
        mono: fontSchema.nullable().describe("Code. Empty: the system's."),
        eyebrow: fontSchema.nullable().describe("Empty: the body font."),
        button: fontSchema.nullable().describe("Empty: the body font."),
        nav: fontSchema
          .nullable()
          .describe("The header's links. Empty: the body font."),
      })
      .nullable(),
    type: s
      .object({
        ratio: s
          .number({ min: 1, max: 2 })
          .nullable()
          .describe(
            `How much bigger each step is than the one below. ${OVERRIDE}`,
          ),
        base: s
          .number({ min: 0.75, max: 1.5 })
          .nullable()
          .describe(`Body text in rem; every step scales with it. ${OVERRIDE}`),
        bodyLeading: s
          .number({ min: 1, max: 2.5 })
          .nullable()
          .describe(`Line height of running text. ${OVERRIDE}`),
      })
      .nullable(),
    heading: s
      .object({
        weight: s
          .number({ min: 100, max: 900 })
          .nullable()
          .describe(`100–900. ${OVERRIDE}`),
        tracking: s
          .number({ min: -0.1, max: 0.3 })
          .nullable()
          .describe(`Letter spacing in em. ${OVERRIDE}`),
        sizes: s
          .object({
            display: headingSize.nullable(),
            xl: headingSize.nullable(),
            lg: headingSize.nullable(),
            md: headingSize.nullable(),
            sm: headingSize.nullable(),
            xs: headingSize.nullable(),
          })
          .nullable()
          .describe(
            "h1 is xl, h2 lg, h3 md, h4 sm, h5 and h6 xs; display is the hero's.",
          ),
      })
      .nullable(),
    eyebrow: weightTracking.nullable(),
    button: weightTracking.nullable(),
    shape: s
      .object({
        radius: s
          .number({ min: 0, max: 4 })
          .nullable()
          .describe(`Fields and images, in rem. ${OVERRIDE}`),
        radiusLarge: s
          .number({ min: 0, max: 4 })
          .nullable()
          .describe(`Cards, in rem. ${OVERRIDE}`),
        buttonRadius: s
          .number({ min: 0, max: 100 })
          .nullable()
          .describe(`In rem; 100 is a pill. ${OVERRIDE}`),
      })
      .nullable(),
    space: s
      .object({
        sectionMin: s
          .number({ min: 0, max: 16 })
          .nullable()
          .describe("Section padding on a phone, in rem."),
        sectionMax: s
          .number({ min: 0, max: 16 })
          .nullable()
          .describe("Section padding on a wide screen, in rem."),
        gapMin: s
          .number({ min: 0, max: 8 })
          .nullable()
          .describe("Space between things on a phone, in rem."),
        gapMax: s
          .number({ min: 0, max: 8 })
          .nullable()
          .describe("Space between things on a wide screen, in rem."),
      })
      .nullable(),
    contrast: s
      .enum("check", "allow-low")
      .nullable()
      .describe(
        "allow-low: publish colours whose text is under WCAG AA, on purpose. Empty: checked.",
      ),
  })
  .nullable()
  .describe(
    "Exact values the choices above cannot say. Empty: none. A colour here can make text hard to read; the theme says which.",
  );

export const themeSchema = s
  .object({
    preset: s
      .enum("clean", "editorial", "bold", "soft")
      .describe(
        "Where the look starts. Clean: product and docs. Editorial: type-first, airy. Bold: loud and tight. Soft: round and warm.",
      ),
    appearance: s.object({
      mode: s
        .enum("system", "light", "dark")
        .nullable()
        .describe(
          "What a visitor sees before they choose. Empty: follows their device.",
        ),
      toggle: s
        .boolean()
        .nullable()
        .describe(
          "Whether the header offers a light/dark switch. Empty: it does.",
        ),
    }),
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
      body: fontSchema
        .nullable()
        .describe(`Everything else. ${FOLLOWS_PRESET}`),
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
    advanced: advancedSchema,
  })
  .validate((theme) => advancedProblems(theme));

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
  advanced: null,
});
