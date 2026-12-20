import type { BundledFont, FontFallback } from "./fonts";
import type { NeutralTone, RampStep } from "./ramp";
import type { Surface, SurfaceToken } from "./surfaces";

/*
 * The theme, fully decided: every choice has a value.
 *
 * `theme.val.ts` is the same shape with every field nullable — null meaning
 * "what the preset says" — and `resolveTheme` turns one into the other. Nothing
 * below this file ever sees a null.
 */

export type PresetName = "clean" | "editorial" | "bold" | "soft";
export type Mode = "system" | "light" | "dark";
export type Scale = "compact" | "default" | "dramatic";
export type TextCase = "normal" | "uppercase";
export type HeadingWeight = "regular" | "semibold" | "black";
export type ButtonShape = "square" | "rounded" | "pill";
export type ButtonStyle = "solid" | "outline" | "soft";
export type LinkUnderline = "always" | "hover" | "never";
export type Radius = "square" | "tight" | "default" | "soft";
export type Density = "compact" | "default" | "airy";
export type CardStyle = "flat" | "outlined" | "raised";

export type CustomFontFile = {
  url: string;
  weight: number;
  style: "normal" | "italic";
};

export type FontChoice =
  | { type: "bundled"; font: BundledFont }
  | { type: "custom"; fallback: FontFallback; files: CustomFontFile[] };

export type Theme = {
  mode: Mode;
  toggle: boolean;
  colors: {
    /** A hex colour. */
    brand: string;
    /** A hex colour. */
    accent: string;
    neutral: NeutralTone;
  };
  typography: {
    heading: FontChoice;
    body: FontChoice;
    scale: Scale;
    headingCase: TextCase;
    headingWeight: HeadingWeight;
    eyebrowCase: TextCase;
  };
  atoms: {
    button: { shape: ButtonShape; style: ButtonStyle; case: TextCase };
    link: { underline: LinkUnderline };
  };
  base: {
    radius: Radius;
    density: Density;
    card: { style: CardStyle };
  };
  /** Exact values over everything above: `advanced` in `theme.val.ts`. */
  overrides: Overrides;
};

/** Fonts for the roles that otherwise use the body font (or, for mono, the system's). */
export type FontRole = "mono" | "eyebrow" | "button" | "nav";
export type HeadingSize = "display" | "xl" | "lg" | "md" | "sm" | "xs";
export type RampName = "brand" | "accent" | "neutral";

/** A colour for light and for dark mode; `null` keeps what the theme works out. */
export type ColorPair = { light: string | null; dark: string | null };

/**
 * `advanced` resolved: every value checked, and nothing set means nothing
 * changes. A number is in the unit the schema says (rem, em, a ratio, a
 * weight); `null` keeps what the preset and the dials make.
 */
export type Overrides = {
  surfaces: Record<Surface, Partial<Record<SurfaceToken, ColorPair>>>;
  ramps: Record<RampName, Partial<Record<RampStep, string>>>;
  fonts: Partial<Record<FontRole, FontChoice>>;
  type: {
    ratio: number | null;
    base: number | null;
    bodyLeading: number | null;
  };
  heading: {
    weight: number | null;
    tracking: number | null;
    sizes: Partial<
      Record<HeadingSize, { size: number | null; leading: number | null }>
    >;
  };
  eyebrow: { weight: number | null; tracking: number | null };
  button: { weight: number | null; tracking: number | null };
  shape: {
    radius: number | null;
    radiusLarge: number | null;
    buttonRadius: number | null;
  };
  space: {
    sectionMin: number | null;
    sectionMax: number | null;
    gapMin: number | null;
    gapMax: number | null;
  };
  contrast: "check" | "allow-low";
};

/** What a preset decides: everything except how the site opens. */
export type Preset = Omit<Theme, "mode" | "toggle" | "overrides">;
