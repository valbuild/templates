import { contrastFailures, describeFailure } from "./contrast";
import { resolveTheme, type ThemeInput } from "./resolveTheme";

/*
 * What `theme.val.ts` checks that a schema cannot say: whether a custom
 * theme's colours keep text readable. A preset needs no check: every colour
 * its choices can make clears WCAG AA, and `theme.test.ts` holds that.
 */

/**
 * Every pair of text and background colours of a custom theme under WCAG
 * AA, named by mode, surface and token; `false` when there are none, for a
 * preset, and for a custom theme that says `contrast: "allow-low"`.
 */
export function customProblems(theme: unknown): false | string {
  const input = theme as ThemeInput | null;
  if (!input || input.preset !== "custom" || input.contrast === "allow-low") {
    return false;
  }
  const failures = contrastFailures(resolveTheme(input));
  if (failures.length === 0) return false;
  const shown = failures.slice(0, 6).map(describeFailure);
  const more =
    failures.length > shown.length
      ? ` (and ${failures.length - shown.length} more)`
      : "";
  return `Text that is hard to read: ${shown.join("; ")}${more}. Change these colours in surfaces, or set contrast to allow-low to keep them.`;
}
