import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { oklchToHex } from "./color";
import {
  contrastFailures,
  describeFailure,
  overrideContrastFailures,
} from "./contrast";
import { advancedProblems } from "./advanced";
import { PRESET_NAMES } from "./presets";
import { presetTheme, resolveTheme, type ThemeInput } from "./resolveTheme";
import { themeAttributes, themeCss, themeVariables } from "./themeCss";
import type { Theme } from "./types";

/*
 * The promise the theme makes: whatever brand and accent colour an editor
 * picks, every piece of text on every surface clears WCAG AA, in light and in
 * dark. The surfaces and the pairs that carry text both come from
 * `surfaces.ts`, the same table the CSS is written from (`contrast.ts`).
 *
 * `advanced` can break that promise on purpose; the tests below it check that
 * the theme then says which pair broke.
 */

function failures(theme: Theme): string[] {
  return contrastFailures(theme).map(describeFailure);
}

test("every preset clears AA in both modes", () => {
  for (const name of PRESET_NAMES) {
    assert.deepEqual(failures(presetTheme(name)), [], name);
  }
});

test("any brand and accent colour clears AA", () => {
  const problems: string[] = [];
  for (const neutral of ["cool", "neutral", "warm"] as const) {
    for (let h = 0; h < 360; h += 10) {
      for (const [l, c] of [
        [0.3, 0.1],
        [0.5, 0.2],
        [0.62, 0.25],
        [0.75, 0.15],
        [0.85, 0.12],
        [0.95, 0.05],
      ]) {
        const color = oklchToHex({ l, c, h });
        const theme = presetTheme("clean");
        theme.colors = { brand: color, accent: color, neutral };
        problems.push(
          ...failures(theme).map((f) => `${color} (${neutral}): ${f}`),
        );
      }
    }
  }
  assert.deepEqual(problems.slice(0, 20), []);
});

test("empty fields follow the preset; set fields win", () => {
  const theme = resolveTheme({
    preset: "editorial",
    appearance: { mode: "dark", toggle: null },
    colors: { brand: "#ff0000", accent: null, neutral: null },
    typography: {
      heading: null,
      body: { type: "bundled", font: "inter" },
      scale: null,
      headingCase: null,
      headingWeight: null,
      eyebrowCase: null,
    },
    atoms: {
      button: { shape: "pill", style: null, case: null },
      link: { underline: null },
    },
    base: { radius: null, density: null, card: { style: null } },
  });
  assert.equal(theme.mode, "dark");
  assert.equal(theme.toggle, true);
  assert.equal(theme.colors.brand, "#ff0000");
  assert.equal(theme.colors.neutral, "warm");
  assert.deepEqual(theme.typography.heading, {
    type: "bundled",
    font: "fraunces",
  });
  assert.deepEqual(theme.typography.body, { type: "bundled", font: "inter" });
  assert.equal(theme.atoms.button.shape, "pill");
  assert.equal(theme.atoms.button.style, "outline");
});

test("content cannot break out of the <style> element", () => {
  const theme = resolveTheme({
    preset: "clean",
    appearance: { mode: null, toggle: null },
    colors: {
      brand: "</style><script>alert(1)</script>",
      accent: null,
      neutral: null,
    },
    typography: {
      heading: {
        type: "custom",
        fallback: "sans",
        files: [
          {
            file: { url: '/x.woff2"</style><script>' },
            weight: 400,
            style: "normal",
          },
        ],
      },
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
  });
  const css = themeCss(theme);
  assert.equal(css.includes("<"), false);
  assert.equal(theme.colors.brand, "#2563eb");
});

/** The theme module's content as it ships: every choice empty. */
function emptyInput(preset: ThemeInput["preset"] = "clean"): ThemeInput {
  return {
    preset,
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
  };
}

test("every preset writes exactly the CSS it did before advanced", () => {
  // Written from the code as it was before `advanced` existed. A change to a
  // preset's look that is meant: `UPDATE_PINNED=1 pnpm test` rewrites it.
  const file = new URL("./presets.pinned.json", import.meta.url);
  if (process.env["UPDATE_PINNED"]) {
    const next = Object.fromEntries(
      PRESET_NAMES.map((name) => {
        const theme = presetTheme(name);
        return [
          name,
          { css: themeCss(theme), attributes: themeAttributes(theme) },
        ];
      }),
    );
    writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
  }
  const pinned = JSON.parse(readFileSync(file, "utf8")) as Record<
    string,
    { css: string; attributes: Record<string, string> }
  >;
  for (const name of PRESET_NAMES) {
    for (const input of [
      emptyInput(name),
      { ...emptyInput(name), advanced: null },
      // Every part present and empty, as the Studio writes it.
      {
        ...emptyInput(name),
        advanced: {
          surfaces: { default: {}, muted: null, brand: {}, inverse: null },
          ramps: { brand: {}, accent: null, neutral: null },
          fonts: { mono: null, eyebrow: null, button: null, nav: null },
          type: { ratio: null, base: null, bodyLeading: null },
          heading: { weight: null, tracking: null, sizes: null },
          eyebrow: null,
          button: { weight: null, tracking: null },
          shape: null,
          space: null,
          contrast: null,
        },
      },
    ]) {
      const theme = resolveTheme(input);
      assert.equal(themeCss(theme), pinned[name]!.css, name);
      assert.deepEqual(themeAttributes(theme), pinned[name]!.attributes, name);
    }
    assert.equal(themeCss(presetTheme(name)), pinned[name]!.css, name);
  }
});

test("advanced sets exact values over the preset and the dials", () => {
  const theme = resolveTheme({
    ...emptyInput("clean"),
    base: { radius: "soft", density: null, card: { style: null } },
    advanced: {
      surfaces: { default: { link: { light: "#0b5cff", dark: null } } },
      ramps: { brand: { "600": "#1d4ed8" } },
      fonts: { mono: { type: "bundled", font: "archivo" } },
      type: { ratio: 1.5 },
      heading: { weight: 650, sizes: { display: { size: 5, leading: 1 } } },
      eyebrow: { tracking: 0.2 },
      shape: { radiusLarge: 2 },
      space: { sectionMax: 10 },
    },
  });
  const vars = themeVariables(theme);
  assert.equal(vars["--brand-600"], "#1d4ed8");
  assert.equal(vars["--heading-weight"], "650");
  assert.equal(vars["--heading-display-leading"], "1");
  assert.equal(
    vars["--heading-display-size"],
    "clamp(3.4rem, 2.7739rem + 2.7826vw, 5rem)",
  );
  assert.equal(vars["--step-1"], "1.5rem");
  assert.equal(vars["--eyebrow-tracking"], "0.2em");
  assert.equal(
    vars["--radius"],
    "1rem",
    "the dial still sets what is not overridden",
  );
  assert.equal(vars["--radius-lg"], "2rem");
  assert.match(vars["--space-section"]!, /, 10rem\)$/);
  assert.match(vars["--theme-font-mono"]!, /^"Archivo Variable"/);
  const css = themeCss(theme);
  assert.ok(css.includes("--link:light-dark(#0b5cff,var(--brand-300))"));
  // Muted takes default's link, as it takes default's link from the table.
  assert.ok(
    css.includes('[data-surface="muted"]{') &&
      css
        .split('[data-surface="muted"]')[1]!
        .includes("--link:light-dark(#0b5cff,"),
  );
  assert.ok(
    !css
      .split('[data-surface="inverse"]')[1]!
      .split("\n")[0]!
      .includes("#0b5cff"),
  );
});

test("an invalid draft of advanced changes nothing", () => {
  const theme = resolveTheme({
    ...emptyInput("bold"),
    advanced: {
      surfaces: {
        default: {
          link: { light: "red;}</style>", dark: null },
          nope: { light: "#000000" },
        },
      },
      ramps: { brand: { "650": "#000000", "600": "blue" } },
      fonts: { nav: { type: "bundled", font: "comic-sans" as never } },
      type: { ratio: 9, base: Number.NaN },
      heading: { weight: 1200 },
    },
  });
  assert.equal(themeCss(theme), themeCss(presetTheme("bold")));
});

test("an override that breaks contrast is named; allow-low keeps it", () => {
  const input: ThemeInput = {
    ...emptyInput("clean"),
    advanced: {
      surfaces: { brand: { "on-action": { light: "#ffffff", dark: null } } },
    },
  };
  const failing = overrideContrastFailures(resolveTheme(input));
  assert.deepEqual(
    failing.map((f) => `${f.mode} ${f.surface} ${f.text} ${f.background}`),
    ["light brand on-action action"],
  );
  const message = advancedProblems(input);
  assert.ok(
    message && message.includes("light, brand surface: on-action on action"),
  );
  assert.equal(
    advancedProblems({
      ...input,
      advanced: { ...input.advanced, contrast: "allow-low" },
    }),
    false,
  );
  assert.equal(advancedProblems(emptyInput()), false);
  // A pinned shade is checked everywhere it is used.
  const pinned = overrideContrastFailures(
    resolveTheme({
      ...emptyInput("clean"),
      advanced: { ramps: { neutral: { "600": "#dddddd" } } },
    }),
  );
  assert.ok(pinned.some((f) => f.mode === "light" && f.text === "fg-muted"));
});
