import { FALLBACK_STACKS, BUNDLED_FONTS } from "./fonts";
import {
  awayFrom,
  colorRamp,
  neutralRamp,
  onColor,
  RAMP_STEPS,
  type Ramp,
} from "./ramp";
import { surfaceCss } from "./surfaces";
import type {
  Density,
  FontChoice,
  FontRole,
  HeadingWeight,
  Radius,
  Scale,
  Theme,
} from "./types";

/*
 * A resolved theme, as CSS.
 *
 * Two outputs, because CSS custom properties can carry a VALUE but not a
 * BEHAVIOUR:
 *
 * - `themeCss` — variables on `:root`: colours, fonts, sizes, radii. Anything
 *   that is one value in one property.
 * - `themeAttributes` — data attributes for the choices that change several
 *   properties at once, or a hover state (`data-button-style="outline"`).
 *   `theme.css` selects on them.
 *
 * Plus the surfaces (`surfaces.ts`): what each colour means on a given
 * background. They are declared on the element that CHANGES them, not derived
 * once on `:root`, because a variable that refers to another is resolved
 * where it is declared — `--action: var(--brand)` on `:root` could never flip
 * inside a brand section.
 */

export const SCALE_RATIO: Record<Scale, number> = {
  compact: 1.2,
  default: 1.25,
  dramatic: 1.333,
};

export const HEADING_WEIGHT: Record<HeadingWeight, number> = {
  regular: 400,
  semibold: 600,
  black: 900,
};

export const RADIUS: Record<Radius, { base: number; large: number }> = {
  square: { base: 0, large: 0 },
  tight: { base: 0.25, large: 0.375 },
  default: { base: 0.5, large: 0.75 },
  soft: { base: 1, large: 1.5 },
};

/** Vertical padding of a section, on a phone and on a wide screen. */
export const DENSITY: Record<
  Density,
  { section: [number, number]; gap: [number, number] }
> = {
  compact: { section: [2.5, 4], gap: [1, 1.25] },
  default: { section: [3.5, 6], gap: [1.25, 2] },
  airy: { section: [4.5, 8], gap: [1.5, 2.75] },
};

/** Letter spacing of headings, in em: tighter for heavy type, wider in capitals. */
export function headingTracking(t: Theme["typography"]): number {
  return t.headingCase === "uppercase"
    ? 0.01
    : t.headingWeight === "black"
      ? -0.03
      : -0.015;
}

/** Letter spacing of eyebrows and buttons, in em: wide in capitals. */
export const EYEBROW_TRACKING = { uppercase: 0.12, normal: 0 } as const;
export const BUTTON_TRACKING = { uppercase: 0.04, normal: 0 } as const;

/** A button's corner radius in rem, from its shape and the theme's radius. */
export function buttonRadius(
  shape: Theme["atoms"]["button"]["shape"],
  radius: Radius,
): number {
  return shape === "pill"
    ? 100
    : shape === "square"
      ? 0
      : Math.max(RADIUS[radius].base, 0.375);
}

const rem = (n: number) => `${Number(n.toFixed(4))}rem`;

/**
 * `min` on a 360px screen, growing linearly to `max` at 1280px, and never
 * past either.
 */
function fluid(min: number, max: number): string {
  if (Math.abs(max - min) < 0.001) {
    return rem(max);
  }
  const slope = (max - min) / (80 - 22.5);
  return `clamp(${rem(min)}, ${rem(min - slope * 22.5)} + ${Number(
    (slope * 100).toFixed(4),
  )}vw, ${rem(max)})`;
}

/**
 * The type scale: step 0 is body text, each step up is `ratio` times the one
 * below. Large steps shrink on small screens — by 40% of what they have over
 * body size — so a dramatic display heading still fits a phone.
 */
function typeScale(ratio: number, base = 1): Record<string, string> {
  const steps: Record<string, string> = {};
  for (let step = -1; step <= 6; step++) {
    const max = Math.pow(ratio, step) * base;
    const min = step >= 2 ? shrunk(max) : max;
    const name = step < 0 ? `--step-minus-${-step}` : `--step-${step}`;
    steps[name] = fluid(min, max);
  }
  return steps;
}

/** An exact heading size above this, in rem, is smaller on a phone. */
export const HEADING_SHRINKS_ABOVE = 1.4;

/** A large size on a phone: 40% less of what it has over body size. */
function shrunk(max: number): number {
  return max > 1 ? 1 + (max - 1) * 0.6 : max;
}

/** A string safe inside a CSS `"..."` that sits inside a `<style>` element. */
function cssString(value: string): string {
  return `"${value.replace(/[\\"\n\r<>]/g, (ch) => `\\${ch.charCodeAt(0).toString(16)} `)}"`;
}

function fontStack(choice: FontChoice, customFamily: string): string {
  if (choice.type === "bundled") {
    const font = BUNDLED_FONTS[choice.font];
    return `${cssString(font.family)}, ${FALLBACK_STACKS[font.fallback]}`;
  }
  return `${cssString(customFamily)}, ${FALLBACK_STACKS[choice.fallback]}`;
}

function fontFaces(choice: FontChoice, family: string): string[] {
  if (choice.type === "bundled") {
    return [];
  }
  return choice.files.map(
    (file) =>
      `@font-face{font-family:${cssString(family)};src:url(${cssString(file.url)}) format("woff2");font-weight:${file.weight};font-style:${file.style};font-display:swap}`,
  );
}

function rampVars(name: string, ramp: Ramp): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const step of RAMP_STEPS) {
    vars[`--${name}-${step}`] = ramp[step];
  }
  return vars;
}

/** The family name a custom font of a role is declared under. */
const FAMILY: Record<FontRole | "heading" | "body", string> = {
  heading: "Theme Heading",
  body: "Theme Body",
  mono: "Theme Mono",
  eyebrow: "Theme Eyebrow",
  button: "Theme Button",
  nav: "Theme Nav",
};

const em = (n: number) => `${Number(n.toFixed(4))}em`;

/**
 * The variables a custom theme sets over the Clean preset. Only what
 * is overridden is written: anything else keeps its value, and a variable
 * that only a custom theme sets (`--theme-font-mono`, `--heading-lg-size`…)
 * falls back in `theme.css` or in the component to what it was before.
 */
function overrideVariables(theme: Theme): Record<string, string> {
  const o = theme.overrides;
  const vars: Record<string, string> = {};
  const set = (name: string, value: string | null) => {
    if (value !== null) vars[name] = value;
  };
  if (o.type.ratio !== null || o.type.base !== null) {
    Object.assign(
      vars,
      typeScale(
        o.type.ratio ?? SCALE_RATIO[theme.typography.scale],
        o.type.base ?? 1,
      ),
    );
  }
  set("--body-leading", o.type.bodyLeading?.toString() ?? null);

  set("--heading-weight", o.heading.weight?.toString() ?? null);
  set(
    "--heading-tracking",
    o.heading.tracking === null ? null : em(o.heading.tracking),
  );
  for (const [size, value] of Object.entries(o.heading.sizes)) {
    if (value.size !== null) {
      // As a preset's: from step 2 up (1.44rem at the least), a heading is
      // smaller on a phone; up to step 1 (1.333rem at the most), it is not.
      vars[`--heading-${size}-size`] = fluid(
        value.size > HEADING_SHRINKS_ABOVE ? shrunk(value.size) : value.size,
        value.size,
      );
    }
    set(`--heading-${size}-leading`, value.leading?.toString() ?? null);
  }
  for (const part of ["eyebrow", "button"] as const) {
    set(`--${part}-weight`, o[part].weight?.toString() ?? null);
    set(
      `--${part}-tracking`,
      o[part].tracking === null ? null : em(o[part].tracking),
    );
  }

  set("--radius", o.shape.radius === null ? null : rem(o.shape.radius));
  set(
    "--radius-lg",
    o.shape.radiusLarge === null ? null : rem(o.shape.radiusLarge),
  );
  if (o.shape.buttonRadius !== null) {
    vars["--button-radius"] = rem(o.shape.buttonRadius);
  } else if (
    o.shape.radius !== null &&
    theme.atoms.button.shape === "rounded"
  ) {
    // A rounded button follows the radius, as it does the dial's.
    vars["--button-radius"] = rem(Math.max(o.shape.radius, 0.375));
  }

  const density = DENSITY[theme.base.density];
  const { sectionMin, sectionMax, gapMin, gapMax } = o.space;
  if (sectionMin !== null || sectionMax !== null) {
    vars["--space-section"] = fluid(
      sectionMin ?? density.section[0],
      sectionMax ?? density.section[1],
    );
  }
  if (gapMin !== null || gapMax !== null) {
    vars["--space-gap"] = fluid(
      gapMin ?? density.gap[0],
      gapMax ?? density.gap[1],
    );
  }

  for (const [role, choice] of Object.entries(o.fonts)) {
    vars[`--theme-font-${role}`] = fontStack(choice, FAMILY[role as FontRole]);
  }
  return vars;
}

/** Every variable the theme sets, by name. Exported for the tests. */
export function themeVariables(theme: Theme): Record<string, string> {
  const neutral = neutralRamp(theme.colors.neutral);
  const { brand, accent } = theme.colors;
  const radius = RADIUS[theme.base.radius];
  const density = DENSITY[theme.base.density];
  const { typography, atoms } = theme;
  const onBrand = onColor(brand, neutral[950]);
  const uppercaseTracking = "0.04em";
  return {
    "--brand": brand,
    "--on-brand": onBrand,
    "--brand-shade": awayFrom(onBrand),
    ...rampVars("brand", colorRamp(brand)),
    "--accent": accent,
    "--on-accent": onColor(accent, neutral[950]),
    ...rampVars("accent", colorRamp(accent)),
    ...rampVars("n", neutral),

    "--theme-font-heading": fontStack(typography.heading, FAMILY.heading),
    "--theme-font-body": fontStack(typography.body, FAMILY.body),
    "--heading-weight": String(HEADING_WEIGHT[typography.headingWeight]),
    "--heading-case":
      typography.headingCase === "uppercase" ? "uppercase" : "none",
    "--heading-tracking":
      typography.headingCase === "uppercase"
        ? "0.01em"
        : typography.headingWeight === "black"
          ? "-0.03em"
          : "-0.015em",
    "--eyebrow-case":
      typography.eyebrowCase === "uppercase" ? "uppercase" : "none",
    "--eyebrow-tracking":
      typography.eyebrowCase === "uppercase" ? "0.12em" : "0",
    ...typeScale(SCALE_RATIO[typography.scale]),

    "--button-radius":
      atoms.button.shape === "pill"
        ? "999px"
        : atoms.button.shape === "square"
          ? "0"
          : rem(Math.max(radius.base, 0.375)),
    "--button-case": atoms.button.case === "uppercase" ? "uppercase" : "none",
    "--button-tracking":
      atoms.button.case === "uppercase" ? uppercaseTracking : "0",

    "--radius": rem(radius.base),
    "--radius-lg": rem(radius.large),
    "--space-section": fluid(...density.section),
    "--space-gap": fluid(...density.gap),
    "--shadow-raised":
      "0 1px 2px light-dark(rgb(0 0 0/0.06),rgb(0 0 0/0.4)),0 8px 24px light-dark(rgb(0 0 0/0.08),rgb(0 0 0/0.5))",
    ...overrideVariables(theme),
  };
}

const COLOR_SCHEME: Record<Theme["mode"], string> = {
  system: "light dark",
  light: "light",
  dark: "dark",
};

/** The `<style>` the site renders. */
export function themeCss(theme: Theme): string {
  const declarations = Object.entries(themeVariables(theme))
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
  return [
    `:root{color-scheme:${COLOR_SCHEME[theme.mode]};${declarations}}`,
    surfaceCss(theme.overrides.surfaces),
    ...fontFaces(theme.typography.heading, FAMILY.heading),
    ...fontFaces(theme.typography.body, FAMILY.body),
    ...Object.entries(theme.overrides.fonts).flatMap(([role, choice]) =>
      fontFaces(choice, FAMILY[role as FontRole]),
    ),
  ].join("\n");
}

/** The attributes for the element the site renders inside. */
export function themeAttributes(theme: Theme): Record<string, string> {
  return {
    "data-button-style": theme.atoms.button.style,
    "data-link-underline": theme.atoms.link.underline,
    "data-card-style": theme.base.card.style,
  };
}
