import type { Overrides } from "./types";

/** Nothing overridden: what every preset resolves with. */
export function noOverrides(): Overrides {
  return {
    surfaces: { default: {}, muted: {}, brand: {}, inverse: {} },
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
