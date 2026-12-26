/*
 * Presets: the recipe, reading the theme's options, checking values against
 * them, and editing the theme module. valbuild/home's TypeScript edit of the
 * same module (`withThemeInFiles`) passes the `withTheme` cases.
 *
 *   node --test scripts/presets.test.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { memoryProject } from "./features.mjs";
import {
  applyPreset,
  canonicalJson,
  mergeTheme,
  presetProblems,
  presetsOf,
  recipeOf,
  themeOptions,
  themeProblems,
  withTheme,
} from "./presets.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const THEME = `import { s, c } from "../../val.config";

const caseSchema = s.enum("normal", "uppercase");

const fontSchema = s.discriminatedUnion(
  "type",
  s.object({
    type: s.literal("bundled"),
    font: s.enum("inter", "fraunces").describe("A font, no upload."),
  }),
  s.object({
    type: s.literal("custom"),
    files: s.array(s.object({ file: s.font(fonts), weight: s.number() })),
  }),
);

export const themeSchema = s.object({
  preset: s
    .enum("clean", "bold")
    .describe("Where it starts. Clean: plain, docs."),
  appearance: s.object({
    mode: s.enum("system", "light", "dark").nullable(),
  }),
  colors: s.object({
    // A comment, with a comma, in the schema
    brand: s.color({ format: "hex" }).nullable().describe(\`Main. \${X}\`),
  }),
  heading: fontSchema.nullable(),
  headingCase: caseSchema.nullable(),
  button: s.object({ style: s.enum("solid", "outline").nullable() }),
  card: s.object({ style: s.enum("flat", "raised").nullable() }),
});

export default c.define("/src/theme/theme.val.ts", themeSchema, {
  preset: "clean",
  appearance: { mode: null },
  colors: { brand: null },
  heading: null,
  headingCase: null,
  button: { style: null },
  card: { style: null },
});
`;

const template = {
  id: "t",
  themeModule: "src/theme/theme.val.ts",
  features: {
    blog: { name: "Blog", paths: ["src/blog"], regions: [] },
    mcp: { name: "MCP", paths: ["src/mcp.ts"], dependencies: [] },
    imageUploads: { name: "Images", file: "src/images.ts", requires: ["mcp"] },
  },
  presets: {
    lean: {
      name: "Lean",
      pitch: "Nothing extra",
      remove: ["blog", "mcp"],
      theme: { preset: "bold", appearance: { mode: "dark" } },
      order: 2,
    },
    plain: {
      name: "Plain",
      pitch: "Only the blog gone",
      remove: ["blog"],
      order: 1,
    },
  },
};

test("presets come in picker order, with defaults filled in", () => {
  const presets = presetsOf(template);
  assert.deepEqual(
    presets.map((p) => p.id),
    ["plain", "lean"],
  );
  assert.deepEqual(presets[0].theme, {});
  assert.deepEqual(presets[0].settings, {});
});

test("a recipe expands requires, and its hash ignores key order", () => {
  const recipe = recipeOf(template, "lean");
  assert.deepEqual(recipe.remove, ["blog", "mcp", "imageUploads"]);
  const reordered = {
    ...template,
    presets: {
      lean: {
        ...template.presets.lean,
        theme: { appearance: { mode: "dark" }, preset: "bold" },
      },
    },
  };
  assert.equal(recipeOf(reordered, "lean").hash, recipe.hash);
  assert.notEqual(recipeOf(template, "plain").hash, recipe.hash);
  assert.equal(recipeOf(template, "nope"), null);
  assert.equal(
    canonicalJson({ b: 1, a: [2, { d: 1, c: 0 }] }),
    '{"a":[2,{"c":0,"d":1}],"b":1}',
  );
});

test("the theme's options are read from its schema, nested and named", () => {
  const { modulePath, options, source } = themeOptions(THEME);
  assert.equal(modulePath, "/src/theme/theme.val.ts");
  assert.deepEqual(options.fields.preset.values, ["clean", "bold"]);
  assert.equal(options.fields.preset.nullable, false);
  assert.deepEqual(options.fields.appearance.fields.mode.values, [
    "system",
    "light",
    "dark",
  ]);
  assert.equal(options.fields.colors.fields.brand.kind, "color");
  assert.equal(options.fields.colors.fields.brand.nullable, true);
  assert.equal(options.fields.heading.kind, "union");
  assert.equal(options.fields.heading.nullable, true);
  assert.deepEqual(options.fields.heading.variants.bundled.fields.font.values, [
    "inter",
    "fraunces",
  ]);
  assert.deepEqual(options.fields.headingCase.values, ["normal", "uppercase"]);
  // Same key, different objects.
  assert.deepEqual(options.fields.button.fields.style.values, [
    "solid",
    "outline",
  ]);
  assert.deepEqual(options.fields.card.fields.style.values, ["flat", "raised"]);
  assert.equal(source.preset, "clean");
});

test("theme values are checked against the options", () => {
  const { options } = themeOptions(THEME);
  assert.deepEqual(
    themeProblems(
      {
        preset: "bold",
        colors: { brand: "#7c3aed" },
        heading: { type: "bundled", font: "fraunces" },
        headingCase: null,
        card: { style: "raised" },
      },
      options,
    ),
    [],
  );
  assert.deepEqual(
    themeProblems(
      {
        preset: null,
        colors: { brand: "purple", accent: "#000000" },
        heading: { type: "bundled" },
        card: { style: "outline" },
      },
      options,
    ),
    [
      "theme.preset cannot be empty (null)",
      "theme.colors.brand is a colour written #rrggbb",
      "theme.colors has no field accent",
      "theme.heading needs font",
      'theme.card.style is "outline"; it is one of flat, raised',
    ],
  );
  assert.deepEqual(
    themeProblems(
      { heading: { type: "custom", files: [{ file: "x", weight: 400 }] } },
      options,
    ),
    [
      "theme.heading.files[0].file is a file or rich text in the project, which a preset does not set",
    ],
  );
});

test("merging a font replaces it whole; anything else merges", () => {
  assert.deepEqual(
    mergeTheme(
      {
        heading: { type: "custom", files: [1] },
        colors: { brand: null, accent: "#000000" },
      },
      {
        heading: { type: "bundled", font: "inter" },
        colors: { brand: "#111111" },
      },
    ),
    {
      heading: { type: "bundled", font: "inter" },
      colors: { brand: "#111111", accent: "#000000" },
    },
  );
});

test("withTheme merges into the Source and leaves the rest of the file", () => {
  const next = withTheme(THEME, {
    preset: "bold",
    appearance: { mode: "dark" },
  });
  assert.ok(next.startsWith(THEME.slice(0, THEME.indexOf("export default"))));
  assert.match(
    next,
    /preset: "bold",\n  appearance: \{\n    mode: "dark",\n  \},/,
  );
  assert.match(next, /\n\}\);\n$/);
  assert.deepEqual(themeOptions(next).source.appearance, { mode: "dark" });
  // Idempotent.
  assert.equal(withTheme(next, { preset: "bold" }), next);
  assert.equal(withTheme("export const x = 1;", { preset: "bold" }), null);
});

test("applyPreset removes, then sets the look", () => {
  const project = memoryProject({
    "src/blog/index.ts": "x",
    "src/mcp.ts": "x",
    "src/images.ts": "x",
    "src/theme/theme.val.ts": THEME,
  });
  const result = applyPreset(project, template, "lean");
  assert.deepEqual(result.problems, []);
  assert.equal(result.theme, true);
  assert.deepEqual(project.list(), ["src/theme/theme.val.ts"]);
  assert.equal(
    themeOptions(project.read("src/theme/theme.val.ts")).source.preset,
    "bold",
  );
  assert.throws(() => applyPreset(project, template, "nope"), /no preset nope/);
});

test("presetProblems says what is wrong with a recipe", () => {
  const read = (file) => (file === "src/theme/theme.val.ts" ? THEME : null);
  const exists = (file) => file === "catalog/shot.png";
  assert.deepEqual(presetProblems(template, read, exists), []);
  const bad = {
    ...template,
    presets: {
      Bad_Id: {
        name: "",
        remove: ["nope"],
        theme: { preset: "loud" },
        colour: 1,
        screenshots: ["x.png"],
      },
      a: { name: "A", pitch: "a", remove: ["blog"] },
      b: { name: "B", pitch: "b", remove: ["blog"] },
    },
  };
  const problems = presetProblems(bad, read, exists, new Set(["a"]));
  for (const expected of [
    /Bad_Id: the id must be/,
    /Bad_Id: unknown key colour/,
    /Bad_Id: needs a name/,
    /Bad_Id: needs a pitch/,
    /Bad_Id: removes nope, which is not a feature of t/,
    /Bad_Id theme.preset is "loud"/,
    /Bad_Id: screenshot x.png does not exist/,
    /preset a: another template has a preset with this id/,
    /presets a and b are the same recipe/,
  ]) {
    assert.ok(
      problems.some((p) => expected.test(p)),
      `${expected} in:\n${problems.join("\n")}`,
    );
  }
  const noTheme = { ...template, themeModule: undefined };
  assert.match(
    presetProblems(noTheme, read, exists)[0],
    /names its themeModule/,
  );
});

test("the catalog's presets are readable, and Full's theme has nothing unread", () => {
  const catalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"),
  );
  const full = catalog.templates.find((t) => t.id === "tanstack-full");
  const text = fs.readFileSync(
    path.join(ROOT, full.path, full.themeModule),
    "utf8",
  );
  const read = (file) => {
    const at = path.join(ROOT, full.path, file);
    return fs.existsSync(at) ? fs.readFileSync(at, "utf8") : null;
  };
  assert.deepEqual(
    presetProblems(full, read, (f) => fs.existsSync(path.join(ROOT, f))),
    [],
  );
  assert.ok(themeOptions(text));
  assert.ok(presetsOf(full).length >= 4);
});

test("a theme that is a union of branches, with shared fields spread in", () => {
  const text = `import { s, c } from "../../val.config";
const look = {
  colors: s.object({ brand: s.color({ format: "hex" }).nullable() }),
};
const custom = s.object({
  preset: s.literal("custom"),
  surfaces: s.object({ bg: s.color({ format: "hex" }) }),
});
export const themeSchema = s
  .discriminatedUnion(
    "preset",
    s.object({ preset: s.literal("clean"), ...look }).describe("Quiet."),
    s.object({ preset: s.literal("bold"), ...look }),
    custom.describe("Every value."),
  )
  .validate(() => false);
export default c.define("/src/theme/theme.val.ts", themeSchema, {
  preset: "clean",
  colors: { brand: null },
});
`;
  const { options, source } = themeOptions(text);
  // What a recipe can write: the preset branches as the one object they
  // share, as valbuild/home reads it. `custom` is not a recipe's to write.
  assert.deepEqual(options, {
    kind: "object",
    fields: {
      preset: { kind: "enum", values: ["clean", "bold"], nullable: false },
      colors: {
        kind: "object",
        fields: { brand: { kind: "color", nullable: true } },
        nullable: false,
      },
    },
    nullable: false,
  });
  assert.equal(source.preset, "clean");
  assert.deepEqual(themeProblems({ preset: "bold" }, options), []);
  assert.deepEqual(
    themeProblems({ colors: { brand: "#7c3aed" } }, options),
    [],
  );
  assert.deepEqual(themeProblems({ preset: "custom" }, options), [
    'theme.preset is "custom"; it is one of clean, bold',
  ]);
});

test("Full's theme reads as it did before it was a union", () => {
  // valbuild/home records these options and checks every look against
  // them (`themeProblems`, `ThemePatch`): the union must not change them.
  const text = fs.readFileSync(
    path.join(ROOT, "tanstack/full/src/theme/theme.val.ts"),
    "utf8",
  );
  const { options } = themeOptions(text);
  assert.equal(options.kind, "object");
  assert.deepEqual(Object.keys(options.fields), [
    "preset",
    "appearance",
    "colors",
    "typography",
    "atoms",
    "base",
  ]);
  assert.deepEqual(options.fields.preset.values, [
    "clean",
    "editorial",
    "bold",
    "soft",
  ]);
  assert.equal(options.fields.typography.fields.heading.kind, "union");
  assert.deepEqual(
    Object.keys(options.fields.typography.fields.heading.variants),
    ["bundled", "custom"],
  );
});
