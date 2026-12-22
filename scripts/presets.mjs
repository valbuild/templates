#!/usr/bin/env node
/*
 * Pre-made sites ("presets"): a template with some features already removed
 * and a look already set, built ahead of time as a seed that /new clones.
 *
 *   node scripts/presets.mjs --check          # what CI runs, in seconds
 *   node scripts/presets.mjs make <dir> <preset id> [--template tanstack-full]
 *
 * A preset is a recipe under its template in catalog.json, next to `features`:
 *
 *   "presets": {
 *     "landing": {
 *       "name": "Landing page",
 *       "pitch": "One page that says what you do, with sections you can rearrange",
 *       "remove": ["blog", "docs", "products", "styleguide", "storybook"],
 *       "theme": { "preset": "bold" },
 *       "order": 1
 *     }
 *   }
 *
 * and the template names the module its look lives in (`themeModule`). The ids
 * are a contract, like the feature ids: valbuild/home seeds `preset-<id>` from
 * each one, and the setup assistant picks by them.
 *
 * Nothing here needs the template installed. The theme's options are read
 * from `theme.val.ts`'s schema as text (`themeOptions`), so `--check` can say
 * a value is not one the schema allows without a build. The build that proves
 * it against the real schema is `removal-check.mjs <template> --preset <id>`,
 * whose `val validate` reads the module itself.
 *
 * Exported, and free of `fs`, so valbuild/home's reseed imports it from the
 * commit of this repository a mirror was made from (as it does
 * `features.mjs`): the recipe, the schema reading and the code then all come
 * from one commit.
 */
import { createHash } from "node:crypto";
import { removeFeatures, resolveRemoval } from "./features.mjs";

/** A preset id: also the end of a project name (`preset-<id>`) on the platform. */
export const PRESET_ID = /^[a-z][a-z0-9-]{0,23}$/;

const PRESET_KEYS = new Set([
  "name",
  "pitch",
  "remove",
  "theme",
  "settings",
  "screenshots",
  "order",
]);

/**
 * Every preset of a catalog template, in picker order (`order`, then id).
 *
 * @param {object} template a template entry of catalog.json
 * @returns {Array<{id: string, name: string, pitch: string, remove: string[], theme: object, settings: object, screenshots: string[], order: number}>}
 */
export function presetsOf(template) {
  return Object.entries(template.presets ?? {})
    .map(([id, raw]) => ({
      id,
      name: raw.name ?? id,
      pitch: raw.pitch ?? "",
      remove: [...(raw.remove ?? [])],
      theme: raw.theme ?? {},
      settings: raw.settings ?? {},
      screenshots: [...(raw.screenshots ?? [])],
      order: typeof raw.order === "number" ? raw.order : 0,
    }))
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

/**
 * What a preset's seed is made from, in one canonical shape: the removal
 * expanded by `requires` and in catalog order, and the theme and settings as
 * written. Its `hash` changes exactly when the seed would: valbuild/home
 * reseeds a preset whose recorded hash differs.
 */
export function recipeOf(template, id) {
  const preset = presetsOf(template).find((entry) => entry.id === id);
  if (!preset) return null;
  const { ids: remove, unknown } = resolveRemoval(template, preset.remove);
  const recipe = {
    base: template.id,
    remove,
    theme: preset.theme,
    settings: preset.settings,
  };
  return {
    ...recipe,
    unknown,
    hash: createHash("sha256").update(canonicalJson(recipe)).digest("hex"),
  };
}

/** JSON with object keys sorted, so equal recipes hash equal. */
export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value !== null && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

// ---------------------------------------------------------------- the theme

/**
 * What each field of the theme module accepts, read from its schema as text,
 * and the module's Source as the template ships it.
 *
 * Reads the `s.object({ ... })` passed to `c.define` (directly, or through a
 * `const` it names), field by field: `s.enum(...)`, `s.color()`,
 * `s.boolean()`, `s.number()`, a nested `s.object`, a
 * `s.discriminatedUnion("type", ...)` of objects, and `.nullable()` on any of
 * them. A field it cannot read is `{ kind: "unknown" }`, which `--check`
 * reports: the reading has to learn it before a preset may set it.
 *
 * @param {string} text the theme module's file
 * @returns {{ modulePath: string, options: object, source: object } | null}
 */
export function themeOptions(text) {
  const define = defineOf(text);
  if (define === null) return null;
  let schemaText = define.schema;
  const named = /^[A-Za-z_$][\w$]*$/.exec(schemaText);
  if (named) {
    const resolved = constOf(text, named[0]);
    if (resolved === null) return null;
    schemaText = resolved;
  }
  const options = recipeOptions(schemaOf(text, schemaText));
  const parsed = parseLiteral(text, define.open);
  if (options.kind !== "object" || parsed === null || !isObject(parsed.value)) {
    return null;
  }
  return { modulePath: define.modulePath, options, source: parsed.value };
}

/**
 * The options a recipe can write, for a theme whose schema is a union of
 * branches (`s.discriminatedUnion("preset", ...)` in the Full template): the
 * branches that hold the same fields fold into the one object they share,
 * its key an enum of their names, which is what a recipe, valbuild/home's
 * `ThemePatch` and its `themeProblems` read. A branch with fields of its own
 * (`custom`, every value written out) is left out: a recipe merges a few
 * values into the module, and never writes a whole theme.
 */
function recipeOptions(options) {
  if (options.kind !== "union" || !options.key) return options;
  const fieldsOf = (variant) => {
    const { [options.key]: _tag, ...rest } = variant.fields ?? {};
    return rest;
  };
  const groups = new Map();
  for (const [name, variant] of Object.entries(options.variants)) {
    if (variant.kind !== "object") continue;
    const shape = JSON.stringify(fieldsOf(variant));
    groups.set(shape, [...(groups.get(shape) ?? []), [name, variant]]);
  }
  const shared = [...groups.values()].sort((a, b) => b.length - a.length)[0];
  if (!shared || shared.length < 2) return options;
  return {
    kind: "object",
    fields: {
      [options.key]: {
        kind: "enum",
        values: shared.map(([name]) => name),
        nullable: options.nullable,
      },
      ...fieldsOf(shared[0][1]),
    },
    nullable: options.nullable,
  };
}

/**
 * What is wrong with `theme` as values for a module whose options are
 * `options`, as sentences. Empty when it is fine.
 */
export function themeProblems(theme, options, where = "theme") {
  return valueProblems(theme, options, where, false);
}

/**
 * `base` with `over` on top: objects merged key by key, anything else
 * replaced. An object with a `type` key is one variant of a union (a font),
 * and replaces rather than merges: a bundled font over a custom one must not
 * keep the custom one's files.
 */
export function mergeTheme(base, over) {
  const out = { ...base };
  for (const [key, value] of Object.entries(over)) {
    const current = out[key];
    out[key] =
      isObject(current) && isObject(value) && !("type" in value)
        ? mergeTheme(current, value)
        : value;
  }
  return out;
}

/**
 * The theme module's file with `theme` merged into its Source, printed the
 * way prettier prints an object written across lines. `null` when the module
 * is not one this can read.
 */
export function withTheme(text, theme) {
  const define = defineOf(text);
  if (define === null) return null;
  const parsed = parseLiteral(text, define.open);
  if (parsed === null || !isObject(parsed.value)) return null;
  const merged = mergeTheme(parsed.value, theme);
  const printed = printObject(merged, indentOf(text, define.open));
  return text.slice(0, define.open) + printed + text.slice(parsed.end);
}

/**
 * Make a preset in `project` (a `ProjectFiles`, as `removeFeatures` takes):
 * the removals, then the theme. Dependencies are kept, as on the platform.
 *
 * @returns the result of `removeFeatures`, plus `theme: boolean` (whether the
 *   theme module changed) and `problems` from both.
 */
export function applyPreset(project, template, id) {
  const preset = presetsOf(template).find((entry) => entry.id === id);
  if (!preset) throw new Error(`${template.id} has no preset ${id}`);
  const result = removeFeatures(project, template, preset.remove);
  let theme = false;
  if (Object.keys(preset.theme).length > 0) {
    const file = template.themeModule;
    const text = file ? project.read(file) : null;
    const next = text === null ? null : withTheme(text, preset.theme);
    if (next === null) {
      result.problems.push(
        `${template.id}: the theme module ${file ?? "(no themeModule)"} could not be edited`,
      );
    } else if (next !== text) {
      project.write(file, next);
      theme = true;
      if (!result.changed.includes(file)) result.changed.push(file);
    }
  }
  return { ...result, theme };
}

/**
 * Every problem with the presets of one template, as sentences.
 *
 * @param {object} template its catalog entry
 * @param {(file: string) => string | null} read a file of the template
 * @param {(file: string) => boolean} exists a file of this repository
 * @param {Set<string>} [takenIds] preset ids seen in other templates
 */
export function presetProblems(template, read, exists, takenIds = new Set()) {
  const problems = [];
  const where = `catalog.json ${template.id}`;
  const presets = template.presets;
  if (presets === undefined) return problems;
  if (!isObject(presets)) return [`${where}: presets must be an object`];
  const ids = Object.keys(presets);
  if (ids.length === 0) return problems;

  let theme = null;
  if (typeof template.themeModule !== "string") {
    problems.push(`${where}: a template with presets names its themeModule`);
  } else {
    const text = read(template.themeModule);
    if (text === null) {
      problems.push(
        `${where}: themeModule ${template.themeModule} does not exist`,
      );
    } else {
      theme = themeOptions(text);
      if (theme === null) {
        problems.push(
          `${where}: ${template.themeModule} is not a module this can read (c.define(path, schema, { ... }) with a plain object literal)`,
        );
      } else {
        for (const field of unknownFields(theme.options, "")) {
          problems.push(
            `${where}: ${template.themeModule}'s field ${field} is a kind presets.mjs cannot read; teach schemaOf before a preset sets it`,
          );
        }
      }
    }
  }

  // Where the site's name lives, which /new writes as content at create.
  if (template.siteModule !== undefined) {
    const text =
      typeof template.siteModule === "string"
        ? read(template.siteModule)
        : null;
    if (text === null) {
      problems.push(
        `${where}: siteModule ${template.siteModule} does not exist`,
      );
    } else if (withTheme(text, {}) === null) {
      problems.push(
        `${where}: ${template.siteModule} is not a module /new can write a name into (c.define(path, schema, { name: ... }) with a plain object literal)`,
      );
    } else if (typeof themeOptions(text)?.source.name !== "string") {
      problems.push(`${where}: ${template.siteModule} has no name to set`);
    }
  }

  for (const id of ids) {
    const at = `${where} preset ${id}`;
    const raw = presets[id];
    if (!PRESET_ID.test(id)) {
      problems.push(
        `${at}: the id must be lowercase letters, digits and dashes, at most 24, starting with a letter`,
      );
    }
    if (takenIds.has(id))
      problems.push(`${at}: another template has a preset with this id`);
    takenIds.add(id);
    if (!isObject(raw)) {
      problems.push(`${at}: must be an object`);
      continue;
    }
    for (const key of Object.keys(raw)) {
      if (!PRESET_KEYS.has(key)) problems.push(`${at}: unknown key ${key}`);
    }
    if (typeof raw.name !== "string" || raw.name.trim() === "") {
      problems.push(`${at}: needs a name`);
    }
    if (typeof raw.pitch !== "string" || raw.pitch.trim() === "") {
      problems.push(
        `${at}: needs a pitch, one line for someone who does not write code`,
      );
    } else if (raw.pitch.length > 100) {
      problems.push(`${at}: the pitch is one line: at most 100 characters`);
    }
    if (
      !Array.isArray(raw.remove) ||
      raw.remove.some((x) => typeof x !== "string")
    ) {
      problems.push(`${at}: remove is a list of feature ids`);
    } else {
      const { unknown } = resolveRemoval(template, raw.remove);
      for (const missing of unknown) {
        problems.push(
          `${at}: removes ${missing}, which is not a feature of ${template.id}`,
        );
      }
    }
    if (raw.theme !== undefined) {
      if (!isObject(raw.theme)) problems.push(`${at}: theme must be an object`);
      else if (theme !== null) {
        problems.push(
          ...themeProblems(raw.theme, theme.options, `${at} theme`),
        );
      }
    }
    if (raw.settings !== undefined && !isSettings(raw.settings)) {
      problems.push(
        `${at}: settings is an object of sections, each an object of settings`,
      );
    }
    if (raw.screenshots !== undefined) {
      if (!Array.isArray(raw.screenshots))
        problems.push(`${at}: screenshots is a list of files`);
      else {
        for (const shot of raw.screenshots) {
          if (typeof shot !== "string" || !exists(shot)) {
            problems.push(`${at}: screenshot ${shot} does not exist`);
          }
        }
      }
    }
    if (raw.order !== undefined && typeof raw.order !== "number") {
      problems.push(`${at}: order is a number`);
    }
  }

  // Two presets that make the same seed are one preset with two names.
  const seen = new Map();
  for (const id of ids) {
    const recipe = recipeOf(template, id);
    if (!recipe) continue;
    const other = seen.get(recipe.hash);
    if (other)
      problems.push(`${where}: presets ${other} and ${id} are the same recipe`);
    seen.set(recipe.hash, id);
  }
  return problems;
}

function isSettings(value) {
  return isObject(value) && Object.values(value).every(isObject);
}

// ------------------------------------------------------ reading the schema

/** `c.define("/path", <schema>, {`: the path, the schema's text, the `{`. */
function defineOf(text) {
  const start = /\.define\(\s*(["'])(\/[^"'\n]+)\1\s*,/g;
  const found = [...text.matchAll(start)];
  if (found.length !== 1) return null;
  const match = found[0];
  const schemaStart = match.index + match[0].length;
  const schemaEnd = expressionEnd(text, schemaStart);
  if (schemaEnd === -1 || text[schemaEnd] !== ",") return null;
  let open = schemaEnd + 1;
  while (/\s/.test(text[open] ?? "")) open++;
  if (text[open] !== "{") return null;
  return {
    modulePath: match[2],
    schema: text.slice(schemaStart, schemaEnd).trim(),
    open,
  };
}

/** The expression a top-level `const <name> =` holds, up to its `;`. */
function constOf(text, name) {
  const match = new RegExp(
    `(?:^|\\n)\\s*(?:export\\s+)?const\\s+${name}\\s*=`,
  ).exec(text);
  if (!match) return null;
  const start = match.index + match[0].length;
  const end = expressionEnd(text, start, ";");
  return end === -1 ? null : text.slice(start, end).trim();
}

/**
 * Where the expression starting at `at` ends: the first `,` (or `stop`), `)`,
 * `}` or `]` outside brackets and strings. With `stop` a closing bracket, a
 * comma does not end it: that reads a whole argument list.
 */
function expressionEnd(text, at, stop = ",") {
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    const char = text[i];
    if (char === '"' || char === "'" || char === "`") {
      i = stringEnd(text, i);
      if (i === -1) return -1;
    } else if (char === "/" && text[i + 1] === "/") {
      i = text.indexOf("\n", i);
      if (i === -1) return -1;
    } else if (char === "/" && text[i + 1] === "*") {
      i = text.indexOf("*/", i) + 1;
      if (i === 0) return -1;
    } else if (char === "(" || char === "{" || char === "[") depth++;
    else if (char === ")" || char === "}" || char === "]") {
      if (depth === 0) return i;
      depth--;
    } else if (
      depth === 0 &&
      (char === stop || (char === "," && stop !== ")" && stop !== "}"))
    ) {
      return i;
    }
  }
  return depth === 0 && stop === ";" ? text.length : -1;
}

/**
 * The entries of an object literal in a schema, with `...name` replaced by
 * the entries of the object literal the const `name` holds (fields shared
 * by the branches of a union, written once).
 */
function objectEntriesWithSpreads(file, text, open, seen = new Set()) {
  return objectEntries(text, open).flatMap(([key, value]) => {
    if (key !== "...") return [[key, value]];
    const held = seen.has(value) ? null : constOf(file, value);
    const at = held?.indexOf("{") ?? -1;
    return held && at !== -1
      ? objectEntriesWithSpreads(file, held, at, new Set([...seen, value]))
      : [[`...${value}`, "unknown"]];
  });
}

/** The top-level arguments of the call whose arguments start at `at`. */
function argumentsOf(expression, at) {
  const args = [];
  for (;;) {
    const end = expressionEnd(expression, at);
    if (end === -1) break;
    const arg = expression.slice(at, end).trim();
    if (arg) args.push(arg);
    if (expression[end] !== ",") break;
    at = end + 1;
  }
  return args;
}

/** The entries of the object literal whose `{` is at `open`: key → expression. */
function objectEntries(text, open) {
  const entries = [];
  let i = open + 1;
  for (;;) {
    while (i < text.length) {
      if (/\s|,/.test(text[i])) i++;
      else if (text.startsWith("//", i))
        i = text.indexOf("\n", i) + 1 || text.length;
      else if (text.startsWith("/*", i)) i = text.indexOf("*/", i) + 2;
      else break;
    }
    if (text[i] === "}" || i >= text.length) return entries;
    const spread = /^\.\.\.\s*([A-Za-z_$][\w$]*)/.exec(text.slice(i));
    if (spread) {
      entries.push(["...", spread[1]]);
      i += spread[0].length;
      continue;
    }
    const key = /^(?:([A-Za-z_$][\w$]*)|"([^"]*)"|'([^']*)')\s*:/.exec(
      text.slice(i),
    );
    if (!key) return entries;
    const start = i + key[0].length;
    const end = expressionEnd(text, start);
    if (end === -1) return entries;
    entries.push([key[1] ?? key[2] ?? key[3], text.slice(start, end).trim()]);
    i = end;
  }
}

/** What one schema expression accepts. `file` resolves the names it uses. */
function schemaOf(file, expression) {
  const nullable = /\.\s*nullable\(\s*\)/.test(topLevelChain(expression));
  const head = /^s\s*\.\s*(\w+)\s*\(/.exec(expression);
  if (!head) {
    const named = /^([A-Za-z_$][\w$]*)\b/.exec(expression);
    const resolved = named ? constOf(file, named[1]) : null;
    if (resolved === null) return { kind: "unknown", nullable };
    const inner = schemaOf(file, resolved);
    return { ...inner, nullable: nullable || inner.nullable };
  }
  const argsAt = head[0].length;
  switch (head[1]) {
    case "enum":
      return {
        kind: "enum",
        values: stringsIn(
          expression.slice(argsAt, expressionEnd(expression, argsAt, ")")),
        ),
        nullable,
      };
    case "literal":
      return {
        kind: "literal",
        value: stringsIn(expression.slice(argsAt))[0],
        nullable,
      };
    case "color":
      return { kind: "color", nullable };
    case "boolean":
      return { kind: "boolean", nullable };
    case "number":
      return { kind: "number", nullable };
    case "string":
      return { kind: "string", nullable };
    case "object": {
      const open = expression.indexOf("{", argsAt);
      const fields = {};
      for (const [key, value] of objectEntriesWithSpreads(
        file,
        expression,
        open,
      )) {
        fields[key] = schemaOf(file, value);
      }
      return { kind: "object", fields, nullable };
    }
    case "array": {
      const end = expressionEnd(expression, argsAt, ")");
      return {
        kind: "array",
        items: schemaOf(file, expression.slice(argsAt, end).trim()),
        nullable,
      };
    }
    case "image":
    case "file":
    case "font":
    case "video":
    case "richtext":
      // A file in the project, or rich text: content an editor makes, never
      // a value a recipe can write.
      return { kind: "media", nullable };
    case "discriminatedUnion": {
      // `s.discriminatedUnion("<key>", branch, branch, ...)`: a branch is an
      // `s.object(...)` or the name of a const holding one.
      const args = argumentsOf(expression, argsAt);
      const key = stringsIn(args[0] ?? "")[0];
      const variants = {};
      for (const arg of args.slice(1)) {
        const variant = schemaOf(file, arg);
        const tag = key ? variant.fields?.[key] : undefined;
        if (tag?.kind === "literal") variants[tag.value] = variant;
      }
      return { kind: "union", key, variants, nullable };
    }
    default:
      return { kind: "unknown", nullable };
  }
}

/** The expression with every bracketed argument list emptied: its call chain. */
function topLevelChain(expression) {
  let out = "";
  let depth = 0;
  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];
    if (char === '"' || char === "'" || char === "`") {
      i = stringEnd(expression, i);
      if (i === -1) break;
      continue;
    }
    if (char === "(" || char === "{" || char === "[") {
      if (depth === 0) out += char;
      depth++;
    } else if (char === ")" || char === "}" || char === "]") {
      depth--;
      if (depth === 0) out += char;
    } else if (depth === 0) out += char;
  }
  return out;
}

function stringsIn(text) {
  return [...text.matchAll(/"([^"]*)"|'([^']*)'/g)].map((m) => m[1] ?? m[2]);
}

function unknownFields(schema, path) {
  if (schema.kind === "unknown") return [path || "(root)"];
  if (schema.kind === "object") {
    return Object.entries(schema.fields).flatMap(([key, field]) =>
      unknownFields(field, path ? `${path}.${key}` : key),
    );
  }
  if (schema.kind === "union") {
    return Object.values(schema.variants).flatMap((variant) =>
      unknownFields(variant, path),
    );
  }
  if (schema.kind === "array") return unknownFields(schema.items, `${path}[]`);
  return [];
}

function valueProblems(value, schema, path, whole) {
  if (value === null) {
    return schema.nullable ? [] : [`${path} cannot be empty (null)`];
  }
  switch (schema.kind) {
    case "unknown":
      return [`${path}: this field is not one presets.mjs can check`];
    case "media":
      return [
        `${path} is a file or rich text in the project, which a preset does not set`,
      ];
    case "array":
      return Array.isArray(value)
        ? value.flatMap((item, i) =>
            valueProblems(item, schema.items, `${path}[${i}]`, true),
          )
        : [`${path} is a list`];
    case "enum":
      return schema.values.includes(value)
        ? []
        : [
            `${path} is ${JSON.stringify(value)}; it is one of ${schema.values.join(", ")}`,
          ];
    case "literal":
      return value === schema.value
        ? []
        : [`${path} is ${JSON.stringify(schema.value)}`];
    case "color":
      return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)
        ? []
        : [`${path} is a colour written #rrggbb`];
    case "boolean":
    case "number":
    case "string":
      return typeof value === schema.kind
        ? []
        : [`${path} is a ${schema.kind}`];
    case "object": {
      if (!isObject(value)) return [`${path} is an object`];
      const problems = [];
      for (const [key, item] of Object.entries(value)) {
        const field = schema.fields[key];
        if (!field) problems.push(`${path} has no field ${key}`);
        else
          problems.push(...valueProblems(item, field, `${path}.${key}`, false));
      }
      if (whole) {
        for (const key of Object.keys(schema.fields)) {
          if (!(key in value)) problems.push(`${path} needs ${key}`);
        }
      }
      return problems;
    }
    case "union": {
      const key = schema.key ?? "type";
      if (!isObject(value) || typeof value[key] !== "string") {
        return [
          `${path} is an object with a ${key}: ${Object.keys(schema.variants).join(" or ")}`,
        ];
      }
      const variant = schema.variants[value[key]];
      if (!variant) {
        return [
          `${path}.${key} is one of ${Object.keys(schema.variants).join(", ")}`,
        ];
      }
      // A variant replaces what was there, so it has to be whole.
      return valueProblems(value, variant, path, true);
    }
    default:
      return [];
  }
}

// ------------------------------------------- reading and printing the Source

/** Where a string literal that starts at `at` ends (its closing quote), or -1. */
function stringEnd(text, at) {
  const quote = text[at];
  for (let i = at + 1; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === quote) return i;
    else if (quote === "`" && text[i] === "$" && text[i + 1] === "{") {
      const close = expressionEnd(text, i + 2, "}");
      if (close === -1) return -1;
      i = close;
    } else if (text[i] === "\n" && quote !== "`") return -1;
  }
  return -1;
}

/**
 * A literal value at `at`: what JSON allows, plus unquoted keys, single quotes
 * and trailing commas. Anything else (a comment, a variable, a call) is null.
 */
function parseLiteral(text, at) {
  let i = at;
  const blank = () => {
    while (i < text.length && /\s/.test(text[i])) i++;
  };
  const string = () => {
    const end = stringEnd(text, i);
    if (end === -1 || text[i] === "`") return undefined;
    const raw = text.slice(i + 1, end);
    i = end + 1;
    try {
      return JSON.parse(
        text[end] === '"'
          ? `"${raw}"`
          : `"${raw.replace(/\\'/g, "'").replace(/"/g, '\\"')}"`,
      );
    } catch {
      return undefined;
    }
  };
  const value = () => {
    blank();
    const char = text[i];
    if (char === "{") {
      i++;
      const object = {};
      for (;;) {
        blank();
        if (text[i] === "}") {
          i++;
          return object;
        }
        let key;
        if (text[i] === '"' || text[i] === "'") key = string();
        else {
          const word = /^[A-Za-z_$][\w$]*/.exec(text.slice(i));
          if (!word) return undefined;
          key = word[0];
          i += key.length;
        }
        if (key === undefined || key === "__proto__") return undefined;
        blank();
        if (text[i] !== ":") return undefined;
        i++;
        const item = value();
        if (item === undefined) return undefined;
        object[key] = item;
        blank();
        if (text[i] === ",") i++;
        else if (text[i] !== "}") return undefined;
      }
    }
    if (char === "[") {
      i++;
      const array = [];
      for (;;) {
        blank();
        if (text[i] === "]") {
          i++;
          return array;
        }
        const item = value();
        if (item === undefined) return undefined;
        array.push(item);
        blank();
        if (text[i] === ",") i++;
        else if (text[i] !== "]") return undefined;
      }
    }
    if (char === '"' || char === "'") return string();
    const word =
      /^(?:true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(?![\w$])/.exec(
        text.slice(i),
      );
    if (!word) return undefined;
    i += word[0].length;
    return JSON.parse(word[0]);
  };
  const parsed = value();
  return parsed === undefined ? null : { value: parsed, end: i };
}

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function indentOf(text, at) {
  const lineStart = text.lastIndexOf("\n", at) + 1;
  return /^[ \t]*/.exec(text.slice(lineStart))?.[0] ?? "";
}

function printObject(object, indent) {
  const keys = Object.keys(object);
  if (keys.length === 0) return "{}";
  const inner = `${indent}  `;
  const lines = keys.map(
    (key) => `${inner}${printKey(key)}: ${printValue(object[key], inner)},`,
  );
  return `{\n${lines.join("\n")}\n${indent}}`;
}

function printValue(value, indent) {
  if (Array.isArray(value))
    return `[${value.map((item) => printValue(item, indent)).join(", ")}]`;
  if (isObject(value)) return printObject(value, indent);
  return JSON.stringify(value);
}

function printKey(key) {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

// ------------------------------------------------------------ command line

if (import.meta.url === `file://${process.argv[1]}`) {
  const { default: fs } = await import("node:fs");
  const { default: path } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const catalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"),
  );
  const [command, ...rest] = process.argv.slice(2);

  if (command === "--check") {
    const problems = [];
    const taken = new Set();
    for (const template of catalog.templates) {
      const read = (file) => {
        const full = path.join(ROOT, template.path, file);
        return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null;
      };
      const exists = (file) => fs.existsSync(path.join(ROOT, file));
      problems.push(...presetProblems(template, read, exists, taken));
    }
    if (problems.length > 0) {
      console.error(problems.join("\n"));
      process.exit(1);
    }
    const count = catalog.templates.reduce(
      (n, t) => n + presetsOf(t).length,
      0,
    );
    console.log(`presets: ${count} checked`);
  } else if (command === "make") {
    const templateIndex = rest.indexOf("--template");
    const templateId =
      templateIndex === -1 ? "tanstack-full" : rest.splice(templateIndex, 2)[1];
    const [dir, id] = rest;
    const template = catalog.templates.find(
      (t) => t.id === templateId || t.path === templateId,
    );
    if (!dir || !id || !template) {
      console.error(
        "Usage: node scripts/presets.mjs make <dir> <preset id> [--template <id>]",
      );
      process.exit(2);
    }
    const { nodeProject } = await import("./features-node.mjs");
    const result = applyPreset(nodeProject(path.resolve(dir)), template, id);
    if (result.problems.length > 0) {
      console.error(result.problems.join("\n"));
      process.exit(1);
    }
    console.log(
      `${dir}: ${template.id} as ${id}, without ${result.removed.join(", ") || "nothing"}${result.theme ? ", theme set" : ""}`,
    );
  } else {
    console.error(
      "Usage: node scripts/presets.mjs --check | make <dir> <preset id>",
    );
    process.exit(2);
  }
}
