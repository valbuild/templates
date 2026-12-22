import { tokenColor } from "./contrast";
import type { BundledFont, FontFallback } from "./fonts";
import { noOverrides } from "./overrides";
import { PRESETS } from "./presets";
import {
  SURFACE_NAMES,
  SURFACE_TOKENS,
  type Surface,
  type SurfaceToken,
} from "./surfaces";
import {
  BUTTON_TRACKING,
  buttonRadius,
  DENSITY,
  EYEBROW_TRACKING,
  HEADING_WEIGHT,
  headingTracking,
  RADIUS,
  SCALE_RATIO,
} from "./themeCss";
import type {
  ButtonStyle,
  CardStyle,
  HeadingSize,
  LinkUnderline,
  Mode,
  PresetName,
  TextCase,
} from "./types";

/*
 * A custom theme (`preset: "custom"` in `theme.val.ts`): every value written
 * out. `customFromPreset` writes a preset out this way, so a custom theme can
 * start as a copy of one; `presets.custom.json` holds all four.
 */

/** A font as the module holds it: bundled, or files from the font library. */
export type FontInput =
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

export type ColorPairInput = { light: string; dark: string };

/** A custom theme, as `theme.val.ts` holds it (with `val.raw`). */
export type CustomInput = {
  preset: "custom";
  appearance: { mode: Mode | null; toggle: boolean | null };
  surfaces: Record<Surface, Record<SurfaceToken, ColorPairInput>>;
  typography: {
    heading: FontInput;
    body: FontInput;
    mono: FontInput | null;
    eyebrow: FontInput | null;
    button: FontInput | null;
    nav: FontInput | null;
    base: number;
    ratio: number;
    bodyLeading: number | null;
    headingCase: TextCase;
    headingWeight: number;
    headingTracking: number;
    headingSizes: Record<HeadingSize, { size: number; leading: number }>;
    eyebrowCase: TextCase;
    eyebrowWeight: number;
    eyebrowTracking: number;
  };
  atoms: {
    button: {
      style: ButtonStyle;
      case: TextCase;
      radius: number;
      weight: number;
      tracking: number;
    };
    link: { underline: LinkUnderline };
  };
  base: {
    radius: number;
    radiusLarge: number;
    sectionMin: number;
    sectionMax: number;
    gapMin: number;
    gapMax: number;
    card: { style: CardStyle };
  };
  contrast: "check" | "allow-low";
};

/** The step of the type scale each heading size is, in a preset. */
export const HEADING_STEP: Record<HeadingSize, number> = {
  display: 6,
  xl: 5,
  lg: 4,
  md: 3,
  sm: 2,
  xs: 1,
};

/** The line height of each heading size, in a preset: `SIZE` in `Heading.tsx`. */
export const HEADING_LEADING: Record<HeadingSize, number> = {
  display: 1.02,
  xl: 1.05,
  lg: 1.1,
  md: 1.15,
  sm: 1.25,
  xs: 1.3,
};

/** The weight of eyebrows and buttons in a preset (`font-semibold`). */
const SEMIBOLD = 600;

const round = (n: number) => Number(n.toFixed(4));

/** A preset, with nothing over it, written out as a custom theme. */
export function customFromPreset(name: PresetName): CustomInput {
  const preset = PRESETS[name];
  const theme = {
    ...preset,
    mode: "system" as const,
    toggle: true,
    overrides: noOverrides(),
  };
  const surfaces = {} as CustomInput["surfaces"];
  for (const surface of SURFACE_NAMES) {
    surfaces[surface] = {} as Record<SurfaceToken, ColorPairInput>;
    for (const token of SURFACE_TOKENS) {
      surfaces[surface][token] = {
        light: tokenColor(theme, surface, token, "light"),
        dark: tokenColor(theme, surface, token, "dark"),
      };
    }
  }
  const { typography, atoms, base } = preset;
  const ratio = SCALE_RATIO[typography.scale];
  const headingSizes = {} as CustomInput["typography"]["headingSizes"];
  for (const size of Object.keys(HEADING_STEP) as HeadingSize[]) {
    headingSizes[size] = {
      size: round(Math.pow(ratio, HEADING_STEP[size])),
      leading: HEADING_LEADING[size],
    };
  }
  const density = DENSITY[base.density];
  return {
    preset: "custom",
    appearance: { mode: null, toggle: null },
    surfaces,
    typography: {
      heading: typography.heading as FontInput,
      body: typography.body as FontInput,
      mono: null,
      eyebrow: null,
      button: null,
      nav: null,
      base: 1,
      ratio,
      bodyLeading: null,
      headingCase: typography.headingCase,
      headingWeight: HEADING_WEIGHT[typography.headingWeight],
      headingTracking: headingTracking(typography),
      headingSizes,
      eyebrowCase: typography.eyebrowCase,
      eyebrowWeight: SEMIBOLD,
      eyebrowTracking: EYEBROW_TRACKING[typography.eyebrowCase],
    },
    atoms: {
      button: {
        style: atoms.button.style,
        case: atoms.button.case,
        radius: buttonRadius(atoms.button.shape, base.radius),
        weight: SEMIBOLD,
        tracking: BUTTON_TRACKING[atoms.button.case],
      },
      link: { underline: atoms.link.underline },
    },
    base: {
      radius: RADIUS[base.radius].base,
      radiusLarge: RADIUS[base.radius].large,
      sectionMin: density.section[0],
      sectionMax: density.section[1],
      gapMin: density.gap[0],
      gapMax: density.gap[1],
      card: { style: base.card.style },
    },
    contrast: "check",
  };
}
