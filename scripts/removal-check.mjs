#!/usr/bin/env node
/*
 * Makes a project from a template with features removed, and runs every check
 * on it that the template itself passes.
 *
 *   node scripts/removal-check.mjs <template> [<feature id>...] [--drop-dependencies] [--dir <dir>] [--only <step,...>]
 *
 *   node scripts/removal-check.mjs tanstack/full blog docs
 *   node scripts/removal-check.mjs tanstack/full --all     # every feature removed
 *   node scripts/removal-check.mjs tanstack/full --preset landing
 *
 * `--preset <id>` makes the pre-made site instead (`presets.mjs`): its
 * removals and its theme, as valbuild/home seeds it. `val validate` is then
 * what proves the theme values against the real schema.
 *
 * What CI's removal matrix runs, once per combination (.github/workflows/check.yml).
 * `catalog.mjs --check` already proves, for every subset and in seconds, that
 * nothing left imports what is gone; this proves the project then builds,
 * typechecks, lints, is formatted, passes its tests and `val validate`, and
 * its AGENTS.md names only files it has.
 *
 * Two forms, because there are two kinds of host:
 *
 * - by default the removed features' dependencies STAY, as on the platform
 *   behind admin.val.build/new, which reuses the template's lockfile and
 *   installed dependencies while package.json matches. The install is
 *   `--frozen-lockfile`: the template's lockfile must still be right, and the
 *   checks must pass with dependencies nothing imports any more;
 * - `--drop-dependencies` takes them out too, as `npm create @valbuild` does,
 *   and installs without `--frozen-lockfile`, since the lockfile is then the
 *   template's minus what went.
 *
 * Either way from the store CI caches (`--prefer-offline`), with the
 * template's files only (no node_modules).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { featuresOf, removeFeatures } from "./features.mjs";
import { nodeProject } from "./features-node.mjs";
import { applyPreset, presetsOf } from "./presets.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  const [value] = args.splice(index, 2).slice(1);
  return value;
};
const dirOption = option("--dir");
const presetId = option("--preset");
const only = option("--only")?.split(",");
const all = args.includes("--all");
const dropDependencies = args.includes("--drop-dependencies");
const [templatePath, ...ids] = args.filter(
  (arg) => arg !== "--all" && arg !== "--drop-dependencies",
);
if (!templatePath) {
  console.error(
    "Usage: node scripts/removal-check.mjs <template> [<feature id>... | --all] [--dir <dir>] [--only <step,...>]",
  );
  process.exit(2);
}
const catalog = JSON.parse(
  fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"),
);
const template = catalog.templates.find(
  (entry) => entry.path === templatePath || entry.id === templatePath,
);
if (!template) {
  console.error(`No template ${templatePath} in catalog.json`);
  process.exit(2);
}
if (presetId && (all || ids.length > 0 || dropDependencies)) {
  console.error("--preset takes no feature ids, --all or --drop-dependencies");
  process.exit(2);
}
const chosen = all ? featuresOf(template).map((feature) => feature.id) : ids;

// Everything that can be refused is refused before a file is touched.
const known = new Set(featuresOf(template).map((feature) => feature.id));
const unknownIds = chosen.filter((id) => !known.has(id));
if (unknownIds.length > 0) {
  console.error(`${template.id} has no feature ${unknownIds.join(", ")}`);
  process.exit(2);
}
if (presetId && !presetsOf(template).some((preset) => preset.id === presetId)) {
  console.error(`${template.id} has no preset ${presetId}`);
  process.exit(2);
}

/*
 * The project's directory. A fresh temporary one unless `--dir` names one,
 * which is used only if it is empty or one this script made before (it leaves
 * MARK in it), and then emptied: never a checkout, a home directory or
 * anything else that happens to be at the path.
 */
const MARK = ".val-removal-check";
let dir;
if (dirOption === undefined) {
  dir = fs.mkdtempSync(
    path.join(
      os.tmpdir(),
      presetId
        ? `val-${template.id}-preset-${presetId}-`
        : `val-${template.id}-without-${chosen.join("-") || "nothing"}-`,
    ),
  );
} else {
  dir = path.resolve(dirOption);
  if (fs.existsSync(dir)) {
    const entries = fs.readdirSync(dir);
    if (entries.length > 0 && !entries.includes(MARK)) {
      console.error(
        `${dir} is not empty, and not a project this script made: give an empty or new directory`,
      );
      process.exit(2);
    }
    for (const entry of entries) {
      fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
    }
  }
  fs.mkdirSync(dir, { recursive: true });
}
fs.writeFileSync(
  path.join(dir, MARK),
  "Made by valbuild/templates scripts/removal-check.mjs, which may empty this directory.\n",
);

// The template's own files, as degit would download them.
const source = nodeProject(path.join(ROOT, template.path));
for (const file of source.list()) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.copyFileSync(path.join(ROOT, template.path, file), path.join(dir, file));
}

let result;
try {
  result = presetId
    ? applyPreset(nodeProject(dir), template, presetId)
    : removeFeatures(nodeProject(dir), template, chosen, { dropDependencies });
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
if (result.unknown.length > 0) {
  console.error(`${template.id} has no feature ${result.unknown.join(", ")}`);
  process.exit(2);
}
if (result.problems.length > 0) {
  console.error(result.problems.join("\n"));
  process.exit(1);
}
const form = presetId
  ? `preset ${presetId}`
  : dropDependencies
    ? "dependencies dropped"
    : "dependencies kept";
console.log(
  `${dir}: ${template.id} without ${result.removed.join(", ") || "nothing"}, ${form} (${result.deleted.length} files deleted, ${result.changed.length} changed)`,
);
if (result.keptDependencies.length > 0) {
  console.log(`  unused, and kept: ${result.keptDependencies.join(", ")}`);
}

const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
const has = (script) => script in (pkg.scripts ?? {});
const run = (label, command, commandArgs, cwd = dir) => {
  if (only && !only.includes(label)) return;
  console.log(`\n$ ${[command, ...commandArgs].join(" ")}`);
  const started = Date.now();
  execFileSync(command, commandArgs, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, CI: "true" },
  });
  console.log(
    `  ${label}: ok (${((Date.now() - started) / 1000).toFixed(1)}s)`,
  );
};

try {
  run("install", "pnpm", [
    "install",
    "--prefer-offline",
    dropDependencies ? "--no-frozen-lockfile" : "--frozen-lockfile",
  ]);
  if (result.regenerate && template.regenerate) {
    run("regenerate", "pnpm", ["run", template.regenerate.script]);
  }
  run(
    "agents",
    "node",
    [path.join(ROOT, "scripts/codemap.mjs"), "--project", dir],
    ROOT,
  );
  run("typecheck", "pnpm", ["run", "typecheck"]);
  run("lint", "pnpm", ["run", "lint"]);
  run("format", "pnpm", ["exec", "prettier", "--check", "."]);
  if (has("test")) run("test", "pnpm", ["test"]);
  run("build", "pnpm", ["run", "build"]);
  run("validate", "pnpm", ["exec", "val", "validate"]);
  // With dependencies kept, the script outlives Storybook's config: it is
  // run only where Storybook is still there.
  if (has("build-storybook") && fs.existsSync(path.join(dir, ".storybook"))) {
    run("storybook", "pnpm", ["run", "build-storybook"]);
  }
} catch {
  console.error(`\nFailed in ${dir}`);
  process.exit(1);
}
console.log(
  `\n${template.id} without ${result.removed.join(", ") || "nothing"}, ${form}: every check passes.`,
);
