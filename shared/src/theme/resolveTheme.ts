import { parseHex } from "./color";
import { BUNDLED_FONTS, type FontFallback, type BundledFont } from "./fonts";
import { PRESETS } from "./presets";
import { RAMP_STEPS, type NeutralTone, type RampStep } from "./ramp";
import { SURFACE_NAMES, SURFACE_TOKENS, type SurfaceToken } from "./surfaces";
import type {
  ButtonShape,
  ButtonStyle,
  CardStyle,
  Density,
  ColorPair,
  FontChoice,
  FontRole,
  HeadingSize,
  HeadingWeight,
  LinkUnderline,
  Mode,
  PresetName,
  Radius,
  Scale,
  Overrides,
  RampName,
  TextCase,
  Theme,
} from "./types";

/**
 * `theme.val.ts` as read, with the stega encoding taken off (`val.raw`):
 * the same shape as {@link Theme}, plus a preset, with every choice nullable.
 *
 * Written out rather than imported from the schema so this file — and the
 * tests — need nothing from Val. The call site passes the module's value, so
 * the compiler still checks that the two agree.
 */
export type ThemeInput = {
  preset: PresetName;
  appearance: { mode: Mode | null; toggle: boolean | null };
  colors: {
    brand: string | null;
    accent: string | null;
    neutral: NeutralTone | null;
  };
  typography: {
    heading: FontInput | null;
    body: FontInput | null;
    scale: Scale | null;
    headingCase: TextCase | null;
    headingWeight: HeadingWeight | null;
    eyebrowCase: TextCase | null;
  };
  atoms: {
    button: {
      shape: ButtonShape | null;
      style: ButtonStyle | null;
      case: TextCase | null;
    };
    link: { underline: LinkUnderline | null };
  };
  base: {
    radius: Radius | null;
    density: Density | null;
    card: { style: CardStyle | null };
  };
  /**
   * Exact values over the preset and the dials. Absent, or `null`, is none:
   * a theme written before `advanced` existed resolves as it always did.
   * Every key in it may be missing too, as Val lets a patch leave out a
   * nullable field.
   */
  advanced?: AdvancedInput | null;
};

type Maybe<T> = T | null | undefined;
type Numbers<K extends string> = Maybe<{ [key in K]?: Maybe<number> }>;

/** `advanced` as read: anything may be missing, and a draft may be invalid. */
export type AdvancedInput = {
  surfaces?: Maybe<{
    [surface: string]: Maybe<{
      [token: string]: Maybe<{ light?: Maybe<string>; dark?: Maybe<string> }>;
    }>;
  }>;
  ramps?: Maybe<{ [ramp: string]: Maybe<{ [step: string]: Maybe<string> }> }>;
  fonts?: Maybe<{ [role: string]: Maybe<FontInput> }>;
  type?: Numbers<"ratio" | "base" | "bodyLeading">;
  heading?: Maybe<{
    weight?: Maybe<number>;
    tracking?: Maybe<number>;
    sizes?: Maybe<{
      [size: string]: Maybe<{ size?: Maybe<number>; leading?: Maybe<number> }>;
    }>;
  }>;
  eyebrow?: Numbers<"weight" | "tracking">;
  button?: Numbers<"weight" | "tracking">;
  shape?: Numbers<"radius" | "radiusLarge" | "buttonRadius">;
  space?: Numbers<"sectionMin" | "sectionMax" | "gapMin" | "gapMax">;
  contrast?: Maybe<string>;
};

type FontInput =
  | { type: "bundled"; font: BundledFont }
  | {
      type: "custom";
      fallback: FontFallback;
      files: readonly {
        file: { readonly url: string };
        weight: number;
        style: "normal" | "italic";
      }[];
    };

function font<P extends FontChoice | null>(
  input: FontInput | null,
  preset: P,
): FontChoice | P {
  if (input === null) {
    return preset;
  }
  if (input.type === "bundled") {
    // Checked, as `advanced`'s fonts reach here before they validate.
    return input.font in BUNDLED_FONTS ? input : preset;
  }
  if (input.type !== "custom" || !Array.isArray(input.files)) {
    return preset;
  }
  if (input.files.length === 0) {
    // An empty list validates as an error, but the site still has to render
    // while an editor is halfway through adding one.
    return preset;
  }
  return {
    type: "custom",
    fallback: input.fallback,
    files: input.files.map(({ file, weight, style }) => ({
      url: file.url,
      weight,
      style,
    })),
  };
}

/**
 * The colour if it is a hex colour, otherwise `null`.
 *
 * The schema validates the format, but a draft renders before it validates —
 * and this string ends up inside a `<style>` element.
 */
function hex(value: string | null): string | null {
  return value !== null && parseHex(value) ? value : null;
}

/**
 * The range each number of `advanced` may take, as `[min, max]`: the same as
 * the schema in `theme.val.ts`. A draft renders before it validates, so a
 * number outside it is dropped here rather than written into the CSS.
 */
export const OVERRIDE_RANGES = {
  ratio: [1, 2],
  base: [0.75, 1.5],
  bodyLeading: [1, 2.5],
  weight: [100, 900],
  tracking: [-0.1, 0.3],
  headingSize: [0.75, 10],
  headingLeading: [0.8, 2],
  radius: [0, 4],
  buttonRadius: [0, 100],
  section: [0, 16],
  gap: [0, 8],
} as const satisfies Record<string, readonly [number, number]>;

type Range = keyof typeof OVERRIDE_RANGES;

function num(value: Maybe<number>, range: Range): number | null {
  const [min, max] = OVERRIDE_RANGES[range];
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
    ? value
    : null;
}

const FONT_ROLES: FontRole[] = ["mono", "eyebrow", "button", "nav"];
const HEADING_SIZES: HeadingSize[] = ["display", "xl", "lg", "md", "sm", "xs"];
const RAMP_NAMES: RampName[] = ["brand", "accent", "neutral"];

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Nothing overridden: what a theme without `advanced` resolves to. */
export function noOverrides(): Overrides {
  return {
    surfaces: { default: {}, muted: {}, brand: {}, inverse: {} },
    ramps: { brand: {}, accent: {}, neutral: {} },
    fonts: {},
    type: { ratio: null, base: null, bodyLeading: null },
    heading: { weight: null, tracking: null, sizes: {} },
    eyebrow: { weight: null, tracking: null },
    button: { weight: null, tracking: null },
    shape: { radius: null, radiusLarge: null, buttonRadius: null },
    space: { sectionMin: null, sectionMax: null, gapMin: null, gapMax: null },
    contrast: "check",
  };
}

/** `advanced`, with every value checked and every unknown key dropped. */
export function resolveOverrides(input: Maybe<AdvancedInput>): Overrides {
  const out = noOverrides();
  if (!isObject(input)) return out;

  const surfaces = isObject(input.surfaces) ? input.surfaces : {};
  for (const surface of SURFACE_NAMES) {
    const given = surfaces[surface];
    if (!isObject(given)) continue;
    for (const token of SURFACE_TOKENS) {
      const pair = given[token];
      if (!isObject(pair)) continue;
      const value: ColorPair = {
        light: hex(typeof pair.light === "string" ? pair.light : null),
        dark: hex(typeof pair.dark === "string" ? pair.dark : null),
      };
      if (value.light !== null || value.dark !== null) {
        out.surfaces[surface][token as SurfaceToken] = value;
      }
    }
  }

  const ramps = isObject(input.ramps) ? input.ramps : {};
  for (const ramp of RAMP_NAMES) {
    const given = ramps[ramp];
    if (!isObject(given)) continue;
    for (const step of RAMP_STEPS) {
      const value = given[String(step)];
      const color = hex(typeof value === "string" ? value : null);
      if (color !== null) out.ramps[ramp][step as RampStep] = color;
    }
  }

  const fonts = isObject(input.fonts) ? input.fonts : {};
  for (const role of FONT_ROLES) {
    const given = fonts[role];
    if (!isObject(given)) continue;
    const choice = font(given as FontInput, null);
    if (choice !== null) out.fonts[role] = choice;
  }

  const type = isObject(input.type) ? input.type : {};
  out.type = {
    ratio: num(type.ratio, "ratio"),
    base: num(type.base, "base"),
    bodyLeading: num(type.bodyLeading, "bodyLeading"),
  };

  const heading = isObject(input.heading) ? input.heading : {};
  out.heading.weight = num(heading.weight, "weight");
  out.heading.tracking = num(heading.tracking, "tracking");
  const sizes = isObject(heading.sizes) ? heading.sizes : {};
  for (const size of HEADING_SIZES) {
    const given = sizes[size];
    if (!isObject(given)) continue;
    const value = {
      size: num(given.size, "headingSize"),
      leading: num(given.leading, "headingLeading"),
    };
    if (value.size !== null || value.leading !== null) {
      out.heading.sizes[size] = value;
    }
  }

  for (const part of ["eyebrow", "button"] as const) {
    const given = isObject(input[part]) ? input[part] : {};
    out[part] = {
      weight: num(given.weight, "weight"),
      tracking: num(given.tracking, "tracking"),
    };
  }

  const shape = isObject(input.shape) ? input.shape : {};
  out.shape = {
    radius: num(shape.radius, "radius"),
    radiusLarge: num(shape.radiusLarge, "radius"),
    buttonRadius: num(shape.buttonRadius, "buttonRadius"),
  };

  const space = isObject(input.space) ? input.space : {};
  out.space = {
    sectionMin: num(space.sectionMin, "section"),
    sectionMax: num(space.sectionMax, "section"),
    gapMin: num(space.gapMin, "gap"),
    gapMax: num(space.gapMax, "gap"),
  };

  out.contrast = input.contrast === "allow-low" ? "allow-low" : "check";
  return out;
}

/** Fills every empty choice from the preset. */
export function resolveTheme(input: ThemeInput): Theme {
  const preset = PRESETS[input.preset] ?? PRESETS.clean;
  const { colors, typography, atoms, base } = input;
  return {
    mode: input.appearance.mode ?? "system",
    toggle: input.appearance.toggle ?? true,
    colors: {
      brand: hex(colors.brand) ?? preset.colors.brand,
      accent: hex(colors.accent) ?? preset.colors.accent,
      neutral: colors.neutral ?? preset.colors.neutral,
    },
    typography: {
      heading: font(typography.heading, preset.typography.heading),
      body: font(typography.body, preset.typography.body),
      scale: typography.scale ?? preset.typography.scale,
      headingCase: typography.headingCase ?? preset.typography.headingCase,
      headingWeight:
        typography.headingWeight ?? preset.typography.headingWeight,
      eyebrowCase: typography.eyebrowCase ?? preset.typography.eyebrowCase,
    },
    atoms: {
      button: {
        shape: atoms.button.shape ?? preset.atoms.button.shape,
        style: atoms.button.style ?? preset.atoms.button.style,
        case: atoms.button.case ?? preset.atoms.button.case,
      },
      link: { underline: atoms.link.underline ?? preset.atoms.link.underline },
    },
    base: {
      radius: base.radius ?? preset.base.radius,
      density: base.density ?? preset.base.density,
      card: { style: base.card.style ?? preset.base.card.style },
    },
    overrides: resolveOverrides(input.advanced),
  };
}

/** A preset exactly as it ships — for Storybook and tests. */
export function presetTheme(name: PresetName, mode: Mode = "system"): Theme {
  return { ...PRESETS[name], mode, toggle: true, overrides: noOverrides() };
}
