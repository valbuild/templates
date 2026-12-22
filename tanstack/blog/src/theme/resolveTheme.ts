import { parseHex } from "./color";
import { customFromPreset, type CustomInput, type FontInput } from "./custom";
import { BUNDLED_FONTS } from "./fonts";
import { noOverrides } from "./overrides";
import { PRESETS } from "./presets";
import type { NeutralTone } from "./ramp";
import { SURFACE_NAMES, SURFACE_TOKENS } from "./surfaces";
import type {
  ButtonShape,
  ButtonStyle,
  CardStyle,
  Density,
  FontChoice,
  FontRole,
  HeadingSize,
  HeadingWeight,
  LinkUnderline,
  Mode,
  Overrides,
  PresetName,
  Radius,
  Scale,
  TextCase,
  Theme,
} from "./types";

export type { CustomInput, FontInput } from "./custom";

/**
 * `theme.val.ts` as read, with the stega encoding taken off (`val.raw`): a
 * preset with its choices, or a custom theme.
 *
 * Written out rather than imported from the schema so this file — and the
 * tests — need nothing from Val. The call site passes the module's value, so
 * the compiler still checks that the two agree.
 */
export type ThemeInput = PresetInput | CustomInput;

/** A preset and the choices over it: {@link Theme}'s shape, every choice nullable. */
export type PresetInput = {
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
};

function font<P extends FontChoice | null>(
  input: FontInput | null,
  preset: P,
): FontChoice | P {
  if (input === null) {
    return preset;
  }
  if (input.type === "bundled") {
    // Checked: a custom theme's fonts reach here before they validate.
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
 * The range each number of a custom theme may take, as `[min, max]`: the
 * same as the schema in `theme.val.ts`. A draft renders before it
 * validates, so a value outside it is replaced, not written into the CSS.
 */
export const CUSTOM_RANGES = {
  base: [0.75, 1.5],
  ratio: [1, 2],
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

type Range = keyof typeof CUSTOM_RANGES;

/** `value` if it is a number in `range`, otherwise `fallback`. */
function num<F extends number | null>(
  value: unknown,
  range: Range,
  fallback: F,
): number | F {
  const [min, max] = CUSTOM_RANGES[range];
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
    ? value
    : fallback;
}

function among<T extends string>(
  value: unknown,
  options: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" &&
    (options as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whatever is at `key`, if `value` is an object. */
const at = (value: unknown, key: string): unknown =>
  isObject(value) ? value[key] : undefined;

const CASES = ["normal", "uppercase"] as const;

let clean: CustomInput | null = null;
/** The Clean preset written out: what an invalid value of a custom theme falls back to. */
function cleanCustom(): CustomInput {
  return (clean ??= customFromPreset("clean"));
}

/**
 * A custom theme as a {@link Theme}: the Clean preset, with every value
 * the custom theme writes out set over it. Every value is checked, as a
 * draft renders before it validates; one that is not valid is Clean's.
 */
function resolveCustom(input: CustomInput): Theme {
  const d = cleanCustom();
  const t = input.typography as Partial<CustomInput["typography"]> | undefined;
  const button = at(input.atoms, "button");
  const base = input.base as Partial<CustomInput["base"]> | undefined;
  const overrides: Overrides = noOverrides();

  for (const surface of SURFACE_NAMES) {
    for (const token of SURFACE_TOKENS) {
      const pair = at(at(input.surfaces, surface), token);
      const light = at(pair, "light");
      const dark = at(pair, "dark");
      overrides.surfaces[surface][token] = {
        light:
          hex(typeof light === "string" ? light : null) ??
          d.surfaces[surface][token].light,
        dark:
          hex(typeof dark === "string" ? dark : null) ??
          d.surfaces[surface][token].dark,
      };
    }
  }
  for (const role of ["mono", "eyebrow", "button", "nav"] as FontRole[]) {
    const given = at(t, role);
    const choice = isObject(given) ? font(given as FontInput, null) : null;
    if (choice !== null) overrides.fonts[role] = choice;
  }
  overrides.type = {
    ratio: num(t?.ratio, "ratio", d.typography.ratio),
    base: num(t?.base, "base", d.typography.base),
    bodyLeading: num(t?.bodyLeading, "bodyLeading", null),
  };
  overrides.heading.weight = num(
    t?.headingWeight,
    "weight",
    d.typography.headingWeight,
  );
  overrides.heading.tracking = num(
    t?.headingTracking,
    "tracking",
    d.typography.headingTracking,
  );
  for (const size of Object.keys(d.typography.headingSizes) as HeadingSize[]) {
    const given = at(t?.headingSizes, size);
    overrides.heading.sizes[size] = {
      size: num(
        at(given, "size"),
        "headingSize",
        d.typography.headingSizes[size].size,
      ),
      leading: num(
        at(given, "leading"),
        "headingLeading",
        d.typography.headingSizes[size].leading,
      ),
    };
  }
  overrides.eyebrow = {
    weight: num(t?.eyebrowWeight, "weight", d.typography.eyebrowWeight),
    tracking: num(t?.eyebrowTracking, "tracking", d.typography.eyebrowTracking),
  };
  overrides.button = {
    weight: num(at(button, "weight"), "weight", d.atoms.button.weight),
    tracking: num(at(button, "tracking"), "tracking", d.atoms.button.tracking),
  };
  overrides.shape = {
    radius: num(base?.radius, "radius", d.base.radius),
    radiusLarge: num(base?.radiusLarge, "radius", d.base.radiusLarge),
    buttonRadius: num(
      at(button, "radius"),
      "buttonRadius",
      d.atoms.button.radius,
    ),
  };
  overrides.space = {
    sectionMin: num(base?.sectionMin, "section", d.base.sectionMin),
    sectionMax: num(base?.sectionMax, "section", d.base.sectionMax),
    gapMin: num(base?.gapMin, "gap", d.base.gapMin),
    gapMax: num(base?.gapMax, "gap", d.base.gapMax),
  };
  overrides.contrast = input.contrast === "allow-low" ? "allow-low" : "check";

  const cleanPreset = PRESETS.clean;
  const appearance: Record<string, unknown> = isObject(input.appearance)
    ? input.appearance
    : {};
  return {
    ...cleanPreset,
    mode: among(appearance.mode, ["system", "light", "dark"], "system"),
    toggle: typeof appearance.toggle === "boolean" ? appearance.toggle : true,
    typography: {
      ...cleanPreset.typography,
      heading: font(
        (t?.heading ?? null) as FontInput | null,
        cleanPreset.typography.heading,
      ),
      body: font(
        (t?.body ?? null) as FontInput | null,
        cleanPreset.typography.body,
      ),
      headingCase: among(t?.headingCase, CASES, d.typography.headingCase),
      eyebrowCase: among(t?.eyebrowCase, CASES, d.typography.eyebrowCase),
    },
    atoms: {
      button: {
        ...cleanPreset.atoms.button,
        style: among(
          at(button, "style"),
          ["solid", "outline", "soft"],
          d.atoms.button.style,
        ),
        case: among(at(button, "case"), CASES, d.atoms.button.case),
      },
      link: {
        underline: among(
          at(at(input.atoms, "link"), "underline"),
          ["always", "hover", "never"],
          d.atoms.link.underline,
        ),
      },
    },
    base: {
      ...cleanPreset.base,
      card: {
        style: among(
          at(base?.card, "style"),
          ["flat", "outlined", "raised"],
          d.base.card.style,
        ),
      },
    },
    overrides,
  };
}

/** Fills every empty choice from the preset. */
export function resolveTheme(input: ThemeInput): Theme {
  if (input.preset === "custom") {
    return resolveCustom(input);
  }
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
    overrides: noOverrides(),
  };
}

/** A preset exactly as it ships — for Storybook and tests. */
export function presetTheme(name: PresetName, mode: Mode = "system"): Theme {
  return { ...PRESETS[name], mode, toggle: true, overrides: noOverrides() };
}
