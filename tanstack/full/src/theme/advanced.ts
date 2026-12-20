import { describeFailure, overrideContrastFailures } from "./contrast";
import { RAMP_STEPS } from "./ramp";
import { resolveTheme, type ThemeInput } from "./resolveTheme";
import { SURFACE_TOKENS } from "./surfaces";

/*
 * The checks `theme.val.ts` runs on `advanced` that a schema cannot say: which
 * keys a record of colours takes, and whether an override has made text hard
 * to read. Each returns a message for the Studio, or `false` when all is well.
 */

function unknownKeys(
  value: Record<string, unknown> | null,
  allowed: readonly string[],
  what: string,
): false | string {
  if (value === null) return false;
  const unknown = Object.keys(value).filter((key) => !allowed.includes(key));
  return unknown.length === 0
    ? false
    : `Not a ${what}: ${unknown.join(", ")}. A ${what} is one of ${allowed.join(", ")}.`;
}

const STEPS = RAMP_STEPS.map(String);

export const ADVANCED_KEYS = {
  tokens: (value: Record<string, unknown> | null) =>
    unknownKeys(value, SURFACE_TOKENS, "token"),
  steps: (value: Record<string, unknown> | null) =>
    unknownKeys(value, STEPS, "step"),
};

/**
 * The pairs of text and background colours that `advanced` has put under
 * WCAG AA, named by mode, surface and token; `false` when there are none, or
 * when the theme says `contrast: "allow-low"`.
 */
export function advancedProblems(theme: unknown): false | string {
  const input = theme as ThemeInput | null;
  if (!input || !input.advanced) return false;
  const failures = overrideContrastFailures(resolveTheme(input));
  if (failures.length === 0) return false;
  const shown = failures.slice(0, 6).map(describeFailure);
  const more =
    failures.length > shown.length
      ? ` (and ${failures.length - shown.length} more)`
      : "";
  return `Text that is hard to read: ${shown.join("; ")}${more}. Change these colours in advanced, or set advanced.contrast to allow-low to keep them.`;
}
