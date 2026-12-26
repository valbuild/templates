import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { oklchToHex } from "./color";
import { contrastFailures, describeFailure, tokenColor } from "./contrast";
import { customFromPreset, HEADING_STEP, type CustomInput } from "./custom";
import { customProblems } from "./themeCheck";
import { SURFACE_NAMES, SURFACE_TOKENS } from "./surfaces";
import { PRESET_NAMES } from "./presets";
import { presetTheme, resolveTheme, type PresetInput } from "./resolveTheme";
import { themeAttributes, themeCss, themeVariables } from "./themeCss";
import type { PresetName, Theme } from "./types";

/*
 * The promise the theme makes: whatever brand and accent colour an editor
 * picks, every piece of text on every surface clears WCAG AA, in light and in
 * dark. The surfaces and the pairs that carry text both come from
 * `surfaces.ts`, the same table the CSS is written from (`contrast.ts`).
 *
 * A custom theme writes every colour out, so it can break that promise; the
 * tests below check that the theme then says which pair broke.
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

/** The theme module's content as it ships: a preset, every choice empty. */
function emptyInput(preset: PresetName = "clean"): PresetInput {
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

test("every preset writes exactly the CSS it did before custom themes", () => {
  // Written from the code as it was before a theme could be custom. A
  // change to a preset's look that is meant: `UPDATE_PINNED=1 pnpm test`.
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
    const theme = resolveTheme(emptyInput(name));
    assert.equal(themeCss(theme), pinned[name]!.css, name);
    assert.deepEqual(themeAttributes(theme), pinned[name]!.attributes, name);
    assert.equal(themeCss(presetTheme(name)), pinned[name]!.css, name);
  }
});

test("presets.custom.json is every preset written out as a custom theme", () => {
  // What an agent copies to start a custom theme from a preset's look.
  // After a change to a preset: `UPDATE_PINNED=1 pnpm test` rewrites it.
  const file = new URL("./presets.custom.json", import.meta.url);
  const next = Object.fromEntries(
    PRESET_NAMES.map((name) => [name, customFromPreset(name)]),
  );
  if (process.env["UPDATE_PINNED"]) {
    writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
  }
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), next);
});

test("a preset written out as a custom theme looks the same", () => {
  for (const name of PRESET_NAMES) {
    const preset = presetTheme(name);
    const custom = resolveTheme(customFromPreset(name));
    for (const surface of SURFACE_NAMES) {
      for (const token of SURFACE_TOKENS) {
        for (const mode of ["light", "dark"] as const) {
          assert.equal(
            tokenColor(custom, surface, token, mode),
            tokenColor(preset, surface, token, mode),
            `${name} ${mode} ${surface} ${token}`,
          );
        }
      }
    }
    const a = themeVariables(preset);
    const b = themeVariables(custom);
    // Numbers as the browser reads them: "0", "0em" and "0rem" are one value.
    const value = (v: string | undefined) =>
      v?.replace(/(^|[^\d.])0(?:em|rem)\b/g, "$10").replace("999px", "100rem");
    for (const step of ["minus-1", "0", "1", "2", "3", "4", "5", "6"]) {
      assert.equal(
        b[`--step-${step}`],
        a[`--step-${step}`],
        `${name} step ${step}`,
      );
    }
    // Written out to four decimals, so a size can differ in the last one.
    const near = (x: string | undefined, y: string | undefined) => {
      const numbers = (v = "") => (v.match(/-?\d*\.?\d+/g) ?? []).map(Number);
      const shape = (v = "") => v.replace(/-?\d*\.?\d+/g, "#");
      return (
        shape(x) === shape(y) &&
        numbers(x).every((n, i) => Math.abs(n - numbers(y)[i]!) < 0.001)
      );
    };
    for (const [size, step] of Object.entries(HEADING_STEP)) {
      const got = b[`--heading-${size}-size`];
      const want = a[`--step-${step}`];
      assert.ok(near(got, want), `${name} ${size}: ${got} is not ${want}`);
    }
    for (const v of [
      "--theme-font-heading",
      "--theme-font-body",
      "--heading-weight",
      "--heading-case",
      "--heading-tracking",
      "--eyebrow-case",
      "--eyebrow-tracking",
      "--button-radius",
      "--button-case",
      "--button-tracking",
      "--radius",
      "--radius-lg",
      "--space-section",
      "--space-gap",
    ]) {
      assert.equal(value(b[v]), value(a[v]), `${name} ${v}`);
    }
    assert.deepEqual(themeAttributes(custom), themeAttributes(preset), name);
    assert.deepEqual(contrastFailures(custom), [], name);
  }
});

test("a custom theme sets exactly what it says", () => {
  const input = customFromPreset("clean");
  input.surfaces.default.link = { light: "#0b5cff", dark: "#9ec1ff" };
  input.typography.mono = { type: "bundled", font: "archivo" };
  input.typography.ratio = 1.5;
  input.typography.headingWeight = 650;
  input.typography.headingSizes.display = { size: 5, leading: 1 };
  input.typography.eyebrowTracking = 0.2;
  input.base.radiusLarge = 2;
  input.base.sectionMax = 10;
  input.appearance.mode = "dark";
  const theme = resolveTheme(input);
  const vars = themeVariables(theme);
  assert.equal(theme.mode, "dark");
  assert.equal(vars["--heading-weight"], "650");
  assert.equal(vars["--heading-display-leading"], "1");
  assert.equal(
    vars["--heading-display-size"],
    "clamp(3.4rem, 2.7739rem + 2.7826vw, 5rem)",
  );
  assert.equal(vars["--step-1"], "1.5rem");
  assert.equal(vars["--eyebrow-tracking"], "0.2em");
  assert.equal(vars["--radius-lg"], "2rem");
  assert.match(vars["--space-section"]!, /, 10rem\)$/);
  assert.match(vars["--theme-font-mono"]!, /^"Archivo Variable"/);
  const css = themeCss(theme);
  assert.ok(css.includes("--link:light-dark(#0b5cff,#9ec1ff)"));
  assert.ok(
    !css.includes("--theme-font-nav"),
    "an empty role keeps the body font",
  );
});

test("an invalid draft of a custom theme falls back, value by value", () => {
  const input = customFromPreset("bold");
  const draft = JSON.parse(JSON.stringify(input)) as CustomInput;
  (draft.surfaces.default.link as { light: unknown }).light = "red;}</style>";
  (draft.typography as { ratio: unknown }).ratio = 9;
  (draft.typography as { headingWeight: unknown }).headingWeight = Number.NaN;
  (draft.typography as { nav: unknown }).nav = {
    type: "bundled",
    font: "comic-sans",
  };
  delete (draft as { base?: unknown }).base;
  const css = themeCss(resolveTheme(draft));
  assert.equal(css.includes("<"), false);
  const clean = themeVariables(resolveTheme(customFromPreset("clean")));
  const vars = themeVariables(resolveTheme(draft));
  assert.equal(vars["--step-1"], clean["--step-1"]);
  assert.equal(vars["--heading-weight"], clean["--heading-weight"]);
  assert.equal(vars["--radius"], clean["--radius"]);
  assert.equal(vars["--theme-font-nav"], undefined);
  const cleanLink = customFromPreset("clean").surfaces.default.link.light;
  assert.ok(
    css.includes(
      `--link:light-dark(${cleanLink},${input.surfaces.default.link.dark})`,
    ),
  );
});

test("a custom theme's hard-to-read pairs are named; allow-low keeps them", () => {
  const input = customFromPreset("clean");
  input.surfaces.brand["on-action"] = {
    light: input.surfaces.brand.action.light,
    dark: input.surfaces.brand["on-action"].dark,
  };
  const failing = contrastFailures(resolveTheme(input));
  assert.deepEqual(
    failing.map((f) => `${f.mode} ${f.surface} ${f.text} ${f.background}`),
    ["light brand on-action action"],
  );
  const message = customProblems(input);
  assert.ok(
    message && message.includes("light, brand surface: on-action on action"),
  );
  assert.equal(customProblems({ ...input, contrast: "allow-low" }), false);
  assert.equal(customProblems(emptyInput()), false);
  assert.equal(customProblems(customFromPreset("editorial")), false);
});
