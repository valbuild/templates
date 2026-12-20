import { AA_TEXT, contrast, mixOklab } from "./color";
import { awayFrom, colorRamp, neutralRamp, onColor, type Ramp } from "./ramp";
import {
  overridesOn,
  SURFACES,
  TEXT_PAIRS,
  type Surface,
  type SurfaceToken,
  type TokenValue,
} from "./surfaces";
import type { Theme } from "./types";

/*
 * The contrast of every pair of colours that carries text, worked out the way
 * the browser will: the same variables `themeCss` writes, the same table of
 * surfaces, and the overrides of `advanced` on top.
 *
 * `theme.test.ts` uses it to hold the promise of the preset and the dials
 * (any brand colour reads, on every surface, in both modes), and the schema
 * in `theme.val.ts` to say which pair an override has made hard to read.
 */

export type Mode = "light" | "dark";

export type ContrastFailure = {
  mode: Mode;
  surface: Surface;
  text: SurfaceToken;
  background: SurfaceToken;
  textColor: string;
  backgroundColor: string;
  ratio: number;
};

/** Every colour variable the theme sets, by name without the `--`, as hex. */
export function colorVariables(theme: Theme): Record<string, string> {
  const pins = theme.overrides.ramps;
  const n: Ramp = { ...neutralRamp(theme.colors.neutral), ...pins.neutral };
  // As `themeCss`: the text on brand is worked out from the unpinned 950.
  const darkest = neutralRamp(theme.colors.neutral)[950];
  const onBrand = onColor(theme.colors.brand, darkest);
  const vars: Record<string, string> = {
    brand: theme.colors.brand,
    "on-brand": onBrand,
    "brand-shade": awayFrom(onBrand),
    accent: theme.colors.accent,
    "on-accent": onColor(theme.colors.accent, darkest),
  };
  const ramps: [string, Ramp][] = [
    ["n", n],
    ["brand", { ...colorRamp(theme.colors.brand), ...pins.brand }],
    ["accent", { ...colorRamp(theme.colors.accent), ...pins.accent }],
  ];
  for (const [name, ramp] of ramps) {
    for (const [step, hex] of Object.entries(ramp)) {
      vars[`${name}-${step}`] = hex;
    }
  }
  return vars;
}

function resolve(
  value: TokenValue,
  vars: Record<string, string>,
  mode: Mode,
): string {
  const get = (ref: string) => {
    const hex = vars[ref];
    if (!hex) throw new Error(`no variable --${ref}`);
    return hex;
  };
  switch (value.kind) {
    case "ref":
      return get(value.ref);
    case "lightDark":
      return get(mode === "light" ? value.light : value.dark);
    case "mix":
      return mixOklab(get(value.a), get(value.b), value.aPercent);
  }
}

/** A token's colour on a surface in a mode, overrides included, as hex. */
export function tokenColor(
  theme: Theme,
  surface: Surface,
  token: SurfaceToken,
  mode: Mode,
  vars: Record<string, string> = colorVariables(theme),
): string {
  const override = overridesOn(theme.overrides.surfaces, surface)[token];
  return override?.[mode] ?? resolve(SURFACES[surface][token], vars, mode);
}

/** Every text/background pair under WCAG AA (4.5:1), in either mode. */
export function contrastFailures(theme: Theme): ContrastFailure[] {
  const vars = colorVariables(theme);
  const out: ContrastFailure[] = [];
  for (const mode of ["light", "dark"] as const) {
    for (const surface of Object.keys(SURFACES) as Surface[]) {
      for (const [text, background] of TEXT_PAIRS) {
        const textColor = tokenColor(theme, surface, text, mode, vars);
        const backgroundColor = tokenColor(
          theme,
          surface,
          background,
          mode,
          vars,
        );
        const ratio = contrast(textColor, backgroundColor);
        if (ratio < AA_TEXT) {
          out.push({
            mode,
            surface,
            text,
            background,
            textColor,
            backgroundColor,
            ratio,
          });
        }
      }
    }
  }
  return out;
}

/** One failure as a sentence: "light, brand surface: on-action on action…". */
export function describeFailure(f: ContrastFailure): string {
  return `${f.mode}, ${f.surface} surface: ${f.text} on ${f.background} is ${f.textColor} on ${f.backgroundColor}, ${f.ratio.toFixed(2)}:1 (AA needs ${AA_TEXT}:1)`;
}

/**
 * The pairs that `advanced` made hard to read: failing with the overrides,
 * and not without them. Empty when nothing is overridden, and when the
 * theme says `contrast: "allow-low"`.
 */
export function overrideContrastFailures(theme: Theme): ContrastFailure[] {
  if (theme.overrides.contrast === "allow-low") return [];
  const key = (f: ContrastFailure) =>
    `${f.mode} ${f.surface} ${f.text} ${f.background}`;
  const without = new Set(
    contrastFailures({
      ...theme,
      overrides: {
        ...theme.overrides,
        surfaces: { default: {}, muted: {}, brand: {}, inverse: {} },
        ramps: { brand: {}, accent: {}, neutral: {} },
      },
    }).map(key),
  );
  return contrastFailures(theme).filter((f) => !without.has(key(f)));
}
