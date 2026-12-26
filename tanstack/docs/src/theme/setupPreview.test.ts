import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hiddenFeaturesCss,
  parsePreviewMessage,
  siteNameOf,
  withSetupPreview,
} from "./setupPreview";
import { customFromPreset } from "./custom";
import type { PresetInput, ThemeInput } from "./resolveTheme";

/*
 * The setup assistant's preview bridge: what admin.val.build may change in a
 * pre-made site's page while a person picks, and nothing more.
 */

const theme: PresetInput = {
  preset: "clean",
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

test("the setup screen's choices go over theme.val.ts's value", () => {
  const preview = parsePreviewMessage({
    type: "val-setup-preview",
    version: 1,
    theme: {
      preset: "soft",
      appearance: { mode: "dark" },
      colors: { brand: "#3AD89C", neutral: "cool" },
      typography: { heading: { type: "bundled", font: "fraunces" } },
      atoms: { button: { shape: "pill" } },
      base: { radius: "soft", density: "airy", card: { style: "raised" } },
    },
    hide: ["docs"],
  });
  const merged = withSetupPreview(theme, preview);
  assert.equal(merged.preset, "soft");
  assert.equal(merged.appearance.mode, "dark");
  assert.equal(merged.appearance.toggle, null);
  assert.deepEqual(merged.colors, {
    brand: "#3AD89C",
    accent: null,
    neutral: "cool",
  });
  assert.deepEqual(merged.typography.heading, {
    type: "bundled",
    font: "fraunces",
  });
  assert.equal(merged.atoms.button.shape, "pill");
  assert.equal(merged.atoms.button.style, null);
  assert.equal(merged.base.radius, "soft");
  assert.equal(merged.base.density, "airy");
  assert.equal(merged.base.card.style, "raised");
  assert.deepEqual(preview?.hide, ["docs"]);
});

test("null is a value: back to what the preset says", () => {
  const set = { ...theme, colors: { ...theme.colors, brand: "#112233" } };
  const preview = parsePreviewMessage({
    type: "val-setup-preview",
    version: 1,
    theme: { colors: { brand: null } },
    hide: [],
  });
  assert.equal(
    (withSetupPreview(set, preview) as PresetInput).colors.brand,
    null,
  );
});

test("anything else in a message is dropped, not applied", () => {
  const preview = parsePreviewMessage({
    type: "val-setup-preview",
    version: 1,
    theme: {
      preset: "neon",
      colors: { brand: "red; background: url(x)", accent: "#12345" },
      typography: { body: { type: "custom", files: [] } },
      base: { radius: "blob", extra: "x" },
      unknown: { a: 1 },
    },
    hide: ["blog", 'a"]{}', 42],
  });
  assert.deepEqual(preview?.theme, {});
  assert.deepEqual(withSetupPreview(theme, preview), theme);
  assert.deepEqual(preview?.hide, ["blog"]);
});

test("the site's name is shown as given, trimmed, and only when it is one", () => {
  const named = (name: unknown) =>
    parsePreviewMessage({ type: "val-setup-preview", version: 1, name })?.name;
  assert.equal(named("  Nordlys studio "), "Nordlys studio");
  assert.equal(named("Ø".repeat(60)), "Ø".repeat(60));
  assert.equal(named(""), undefined);
  assert.equal(named("   "), undefined);
  assert.equal(named("x".repeat(61)), undefined);
  assert.equal(named("Two\nlines"), undefined);
  assert.equal(named("Bell\u0007"), undefined);
  assert.equal(named(42), undefined);
  assert.equal(siteNameOf(undefined), null);
  // No name: the message is the same as before names.
  assert.equal(
    "name" in
      (parsePreviewMessage({ type: "val-setup-preview", version: 1 }) ?? {}),
    false,
  );
});

test("not a preview message: nothing", () => {
  assert.equal(parsePreviewMessage({ type: "other", version: 1 }), null);
  assert.equal(
    parsePreviewMessage({ type: "val-setup-preview", version: 2 }),
    null,
  );
  assert.equal(parsePreviewMessage("val-setup-preview"), null);
  assert.deepEqual(withSetupPreview(theme, null), theme);
});

test("a removed feature's links and marked sections are hidden", () => {
  assert.equal(
    hiddenFeaturesCss(["blog", "mcp"]),
    'a[href="/blog"],\na[href^="/blog/"],\na[href="/rss.xml"],\n[data-val-feature~="blog"],\n[data-val-feature~="mcp"] { display: none !important; }',
  );
  assert.equal(hiddenFeaturesCss([]), "");
});

test("a custom theme is shown as it is: the choices are a preset's", () => {
  const custom: ThemeInput = customFromPreset("bold");
  const preview = parsePreviewMessage({
    type: "val-setup-preview",
    version: 1,
    theme: { preset: "soft", colors: { brand: "#112233" } },
    hide: [],
  });
  assert.equal(withSetupPreview(custom, preview), custom);
});
