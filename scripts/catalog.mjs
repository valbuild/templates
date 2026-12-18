#!/usr/bin/env node
/*
 * Checks catalog.json against the templates it describes.
 *
 *   node scripts/catalog.mjs --check
 *
 * The catalog is read at run time by `npm create @valbuild` and by
 * admin.val.build/new, so a mistake in it is not caught by any template's own
 * build: it shows up as a project that was created wrong. Every claim it makes
 * is checked here instead:
 *
 * - each template's folder exists, and its icon and screenshots do;
 * - every path a feature removes exists, and stays inside the template;
 * - every dependency it removes is one the template declares;
 * - every doc it cuts has exactly one pair of `val:<feature>` markers, and no
 *   Markdown file mentions MCP outside them;
 * - the script it regenerates with exists, and so do the files it rewrites;
 * - and, the one that matters most, nothing LEFT after a feature is removed
 *   still imports what was removed — a file or a dependency. That is the
 *   project that would not build.
 *
 * For every feature (`features.mjs` says what the catalog can say), also:
 * - it has a name and a description, and what it `requires` exists;
 * - every path and glob matches something, every script exists, and every
 *   region file has its `val:<id>` markers, paired — and no file outside
 *   `regions` has any, nor a marker for a feature that does not exist;
 * - and, for EVERY subset of the template's features, the removal is run on
 *   the template in memory, with `features.mjs` itself: it must cut every
 *   region cleanly, and leave no import of a file or package that is gone and
 *   no Markdown naming a deleted file. The build matrix in CI then builds the
 *   subsets that matter; this catches the rest in seconds.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  featuresOf,
  filesMatching,
  markedIds,
  removeFeatures,
} from "./features.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FRAMEWORKS = ["tanstack", "nextjs"];
const SOURCE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];
const TEXT_EXTENSIONS = new Set([
  ...SOURCE_EXTENSIONS,
  ".md",
  ".json",
  ".yaml",
  ".yml",
  ".css",
]);
const isText = (file) => TEXT_EXTENSIONS.has(path.extname(file));
const IGNORED_DIRS = new Set([
  "node_modules",
  ".output",
  ".next",
  ".val",
  ".tanstack",
  "dist",
  "storybook-static",
]);

const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

const catalog = JSON.parse(
  fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"),
);

if (catalog.version !== 1) {
  fail("catalog.json", `unknown version ${JSON.stringify(catalog.version)}`);
}

/** Relative, forward slashes, and never climbing out of where it is resolved. */
function isSafeRelativePath(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    !value.startsWith("/") &&
    !value.includes("\\") &&
    !value.split("/").some((segment) => segment === ".." || segment === "")
  );
}

/** Every source file under `dir`, relative to it. */
function sourceFiles(dir, relative = "") {
  const out = [];
  for (const entry of fs.readdirSync(path.join(dir, relative), {
    withFileTypes: true,
  })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const child = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...sourceFiles(dir, child));
    } else if (SOURCE_EXTENSIONS.includes(path.extname(entry.name))) {
      out.push(child);
    }
  }
  return out;
}

/** Every Markdown file under `dir`, relative to it. */
function markdownFiles(dir, relative = "") {
  const out = [];
  for (const entry of fs.readdirSync(path.join(dir, relative), {
    withFileTypes: true,
  })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const child = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...markdownFiles(dir, child));
    } else if (entry.name.endsWith(".md")) {
      out.push(child);
    }
  }
  return out;
}

/** The module specifiers a file imports, statically or dynamically. */
function importsOf(source) {
  const specifiers = [];
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g;
  for (const match of source.matchAll(pattern)) {
    specifiers.push(match[1]);
  }
  return specifiers;
}

/** The package a bare specifier names: `@scope/name/sub` -> `@scope/name`. */
function packageOf(specifier) {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

/** Whether `file` (relative to the template) is, or is inside, a removed path. */
function isRemoved(file, removed) {
  return removed.some(
    (entry) => file === entry || file.startsWith(`${entry}/`),
  );
}

/** What a relative import from `fromFile` resolves to, as candidates. */
function candidatesFor(fromFile, specifier) {
  const base = path.posix.normalize(
    path.posix.join(path.posix.dirname(fromFile), specifier),
  );
  return [
    base,
    ...SOURCE_EXTENSIONS.map((ext) => base + ext),
    ...SOURCE_EXTENSIONS.map((ext) => `${base}/index${ext}`),
  ];
}

const ids = new Set();
for (const template of catalog.templates ?? []) {
  const where = `catalog.json ${template.id ?? "(no id)"}`;
  if (typeof template.id !== "string" || !/^[a-z0-9-]+$/.test(template.id)) {
    fail(where, "id must be lower case letters, digits and dashes");
  } else if (ids.has(template.id)) {
    fail(where, "id is used twice");
  }
  ids.add(template.id);
  if (!FRAMEWORKS.includes(template.framework)) {
    fail(where, `framework must be one of ${FRAMEWORKS.join(", ")}`);
  }
  for (const key of ["name", "description"]) {
    if (typeof template[key] !== "string" || template[key].length === 0) {
      fail(where, `${key} is missing`);
    }
  }
  if (
    !isSafeRelativePath(template.path) ||
    !fs.existsSync(path.join(ROOT, template.path, "package.json"))
  ) {
    fail(
      where,
      `path ${JSON.stringify(template.path)} is not a template folder`,
    );
    continue;
  }
  for (const asset of [template.icon, ...(template.screenshots ?? [])]) {
    if (!isSafeRelativePath(asset) || !fs.existsSync(path.join(ROOT, asset))) {
      fail(where, `${JSON.stringify(asset)} does not exist`);
    }
  }

  const dir = path.join(ROOT, template.path);
  const pkg = JSON.parse(
    fs.readFileSync(path.join(dir, "package.json"), "utf8"),
  );
  const declared = { ...pkg.dependencies, ...pkg.devDependencies };
  const files = sourceFiles(dir);

  /*
   * `skipped` are the files whose own imports do not matter: the removed ones,
   * and a file that is about to be replaced whole.
   */
  // Rewritten by the regenerate script once a feature is gone, so what they
  // import today is not what they will import then.
  const generated = template.regenerate?.files ?? [];
  const checkRemoval = (
    feature,
    removedPaths,
    removedDependencies,
    skipped = removedPaths,
  ) => {
    for (const entry of removedPaths) {
      if (!isSafeRelativePath(entry)) {
        fail(
          where,
          `${feature}: ${JSON.stringify(entry)} is not a relative path inside the template`,
        );
      } else if (!fs.existsSync(path.join(dir, entry))) {
        fail(where, `${feature}: ${entry} does not exist`);
      }
    }
    for (const name of removedDependencies) {
      if (!(name in declared)) {
        fail(where, `${feature}: ${name} is not a dependency of the template`);
      }
    }
    for (const file of files) {
      if (isRemoved(file, skipped) || generated.includes(file)) continue;
      for (const specifier of importsOf(
        fs.readFileSync(path.join(dir, file), "utf8"),
      )) {
        if (specifier.startsWith(".")) {
          if (
            candidatesFor(file, specifier).some((candidate) =>
              isRemoved(candidate, removedPaths),
            )
          ) {
            fail(
              where,
              `${feature}: ${file} imports ${specifier}, which is removed`,
            );
          }
        } else if (removedDependencies.includes(packageOf(specifier))) {
          fail(
            where,
            `${feature}: ${file} imports ${specifier}, whose package is removed`,
          );
        }
      }
    }
  };

  const mcp = template.features?.mcp;
  if (mcp) {
    checkRemoval("mcp", mcp.paths ?? [], mcp.dependencies ?? []);
    for (const doc of mcp.docs ?? []) {
      const docPath = path.join(dir, doc);
      if (!isSafeRelativePath(doc) || !fs.existsSync(docPath)) {
        fail(where, `mcp: doc ${JSON.stringify(doc)} does not exist`);
        continue;
      }
      const text = fs.readFileSync(docPath, "utf8");
      const starts = text.split("<!-- val:mcp:start -->").length - 1;
      const ends = text.split("<!-- val:mcp:end -->").length - 1;
      if (
        starts !== 1 ||
        ends !== 1 ||
        text.indexOf("<!-- val:mcp:end -->") <
          text.indexOf("<!-- val:mcp:start -->")
      ) {
        fail(
          where,
          `mcp: ${doc} needs exactly one val:mcp:start, then one val:mcp:end`,
        );
      }
    }
  }
  if (mcp) {
    // What a project reads after MCP is declined: every Markdown file, with
    // the marked sections cut out. A mention left outside them documents an
    // endpoint the project does not have.
    const removedNames = (mcp.paths ?? []).map((entry) => entry);
    for (const doc of markdownFiles(dir)) {
      const text = fs.readFileSync(path.join(dir, doc), "utf8");
      const start = text.indexOf("<!-- val:mcp:start -->");
      const end = text.indexOf("<!-- val:mcp:end -->");
      const outside =
        start === -1 || end === -1
          ? text
          : text.slice(0, start) +
            text.slice(end + "<!-- val:mcp:end -->".length);
      const mention =
        /\bMCP\b|\/api\/mcp/.exec(outside)?.[0] ??
        removedNames.find((name) => outside.includes(name));
      if (mention !== undefined) {
        fail(
          where,
          `mcp: ${doc} mentions ${JSON.stringify(mention)} outside a val:mcp section, so it stays when MCP is declined. ${
            (mcp.docs ?? []).includes(doc)
              ? "Move it into the section."
              : "List the file in features.mcp.docs and mark the mention, or reword it."
          }`,
        );
      }
    }
  }
  const imageUploads = template.features?.imageUploads;
  if (imageUploads) {
    if (!mcp) {
      fail(
        where,
        "imageUploads needs mcp: the tools are served by its endpoint",
      );
    }
    if (
      !isSafeRelativePath(imageUploads.file) ||
      !fs.existsSync(path.join(dir, imageUploads.file))
    ) {
      fail(
        where,
        `imageUploads: ${JSON.stringify(imageUploads.file)} does not exist`,
      );
    }
    // The file is replaced, not removed: importing it stays fine, and only the
    // dependencies it is replaced to be rid of are at risk elsewhere.
    checkRemoval("imageUploads", [], imageUploads.dependencies ?? [], [
      imageUploads.file,
    ]);
  }
  checkFeatures(template, dir, pkg, generated);
  if (template.regenerate !== undefined) {
    if (!(template.regenerate.script in (pkg.scripts ?? {}))) {
      fail(
        where,
        `regenerate: there is no "${template.regenerate.script}" script`,
      );
    }
    for (const file of generated) {
      if (!isSafeRelativePath(file) || !fs.existsSync(path.join(dir, file))) {
        fail(where, `regenerate: ${JSON.stringify(file)} does not exist`);
      }
    }
  }
}

/** Every file under `dir`, relative to it, whatever its kind. */
function allFiles(dir, relative = "") {
  const out = [];
  for (const entry of fs.readdirSync(path.join(dir, relative), {
    withFileTypes: true,
  })) {
    if (IGNORED_DIRS.has(entry.name) || entry.name === ".git") continue;
    const child = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...allFiles(dir, child));
    else out.push(child);
  }
  return out.sort();
}

/** The generic checks of every feature, and every subset of them removed. */
function checkFeatures(template, dir, pkg, generated) {
  const where = `catalog.json ${template.id}`;
  const features = featuresOf(template);
  if (features.length === 0) return;
  const ids = new Set(features.map((feature) => feature.id));
  const files = allFiles(dir);
  const original = new Map();
  const read = (file) => {
    if (!original.has(file)) {
      original.set(file, fs.readFileSync(path.join(dir, file), "utf8"));
    }
    return original.get(file);
  };
  const declared = { ...pkg.dependencies, ...pkg.devDependencies };

  // Which files mark which features.
  const markedIn = new Map();
  for (const file of files.filter(isText)) {
    for (const id of markedIds(read(file))) {
      if (!ids.has(id) && id !== "codemap") {
        fail(where, `${file} marks val:${id}, which is no feature of it`);
      }
      if (!markedIn.has(id)) markedIn.set(id, new Set());
      markedIn.get(id).add(file);
    }
  }

  for (const feature of features) {
    const at = `${where} ${feature.id}`;
    if (!/^[a-z][a-zA-Z0-9]*$/.test(feature.id)) {
      fail(at, "an id is camelCase letters and digits");
    }
    const raw = template.features[feature.id];
    if (feature.id !== "mcp" && feature.id !== "imageUploads") {
      for (const key of ["paths", "dependencies", "scripts", "regions"]) {
        if (!Array.isArray(raw[key])) fail(at, `${key} must be a list`);
      }
    }
    for (const key of ["name", "description", "removes"]) {
      if (typeof raw[key] !== "string" || raw[key].length === 0) {
        fail(at, `${key} is missing: a setup assistant shows it`);
      }
    }
    for (const id of feature.requires) {
      if (!ids.has(id) || id === feature.id) {
        fail(at, `requires ${id}, which is no other feature of it`);
      }
    }
    for (const entry of feature.paths) {
      if (!isSafeRelativePath(entry)) {
        fail(at, `${JSON.stringify(entry)} is not a relative path inside it`);
      } else if (filesMatching(files, entry).length === 0) {
        fail(at, `${entry} matches no file`);
      }
    }
    for (const name of feature.dependencies) {
      if (!(name in declared)) fail(at, `${name} is not a dependency`);
    }
    for (const name of feature.scripts) {
      if (!(name in (pkg.scripts ?? {}))) fail(at, `no "${name}" script`);
    }
    const marked = markedIn.get(feature.id) ?? new Set();
    for (const file of feature.regions) {
      if (!files.includes(file)) {
        fail(at, `region file ${file} does not exist`);
      } else if (!marked.has(file)) {
        fail(at, `${file} has no val:${feature.id} region`);
      }
    }
    for (const file of marked) {
      if (!feature.regions.includes(file)) {
        fail(at, `${file} has val:${feature.id} markers: list it in regions`);
      }
    }
  }

  // Every subset, removed in memory by the runner itself.
  // Smallest subsets first, and each problem said once, for the first
  // subset that shows it.
  const list = [...ids];
  const subsets = [];
  for (let mask = 1; mask < 1 << list.length; mask++) {
    subsets.push(list.filter((_, index) => mask & (1 << index)));
  }
  subsets.sort((a, b) => a.length - b.length);
  const seen = new Set();
  const said = new Set();
  const failOnce = (at, message) => {
    if (said.has(message)) return;
    said.add(message);
    fail(at, message);
  };
  for (const chosen of subsets) {
    const overlay = new Map();
    const gone = new Set();
    const project = {
      list: () => files.filter((file) => !gone.has(file)),
      read: (file) =>
        gone.has(file) || !files.includes(file)
          ? null
          : overlay.has(file)
            ? overlay.get(file)
            : read(file),
      write: (file, text) => void overlay.set(file, text),
      remove: (file) => void gone.add(file),
    };
    // With dependencies dropped, the stricter form: an import of a package
    // that went is caught. Kept, they are only unused, which nothing checks.
    const result = removeFeatures(project, template, chosen, {
      dropDependencies: true,
    });
    // `requires` folds some subsets into others: check each outcome once.
    const key = result.removed.join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    const at = `${where} without ${key}`;
    for (const problem of result.problems) failOnce(at, problem);
    const left = new Set(project.list());
    const removedPackages = new Set(
      features
        .filter((feature) => result.removed.includes(feature.id))
        .flatMap((feature) => feature.dependencies),
    );
    const deletedDirs = new Set();
    for (const file of gone) {
      let parent = path.posix.dirname(file);
      while (parent !== ".") {
        if (![...left].some((other) => other.startsWith(`${parent}/`))) {
          deletedDirs.add(parent);
        }
        parent = path.posix.dirname(parent);
      }
    }
    // A replaced file says in a comment how to put back what it replaced.
    const replaced = features
      .filter((feature) => result.removed.includes(feature.id))
      .flatMap((feature) => Object.keys(feature.replace));
    for (const file of left) {
      if (generated.includes(file) || replaced.includes(file)) continue;
      const ext = path.extname(file);
      if (SOURCE_EXTENSIONS.includes(ext)) {
        for (const specifier of importsOf(project.read(file))) {
          const clean = specifier.replace(/\?.*$/, "");
          if (clean.startsWith(".") || clean.startsWith("#/")) {
            const relative = clean.startsWith("#/")
              ? path.posix.relative(
                  path.posix.dirname(file),
                  `src/${clean.slice(2)}`,
                ) || "."
              : clean;
            const resolved = candidatesFor(file, relative).some((candidate) =>
              left.has(candidate),
            );
            if (!resolved) {
              failOnce(at, `${file} imports ${specifier}, which is gone`);
            }
          } else if (removedPackages.has(packageOf(clean))) {
            failOnce(at, `${file} imports ${specifier}, whose package is gone`);
          }
        }
      } else if (ext === ".md") {
        const text = project.read(file);
        for (const match of text.matchAll(/`([^`\n]+)`|\]\(([^)\s]+)\)/g)) {
          const token = (match[1] ?? match[2]).replace(/\/$/, "");
          if (gone.has(token) || deletedDirs.has(token)) {
            failOnce(at, `${file} names ${token}, which is gone`);
          }
        }
      }
    }
  }
}

if (!process.argv.includes("--check")) {
  console.log("Usage: node scripts/catalog.mjs --check");
  process.exit(2);
}
if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `catalog.json describes ${ids.size} templates, and every one checks out.`,
);
