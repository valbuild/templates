#!/usr/bin/env node
/*
 * Writes the templates that are another template with features removed.
 *
 *   node scripts/derive.mjs            # rewrite them
 *   node scripts/derive.mjs --check    # what CI runs: fail if one differs
 *
 * `derived` in templates.json names them:
 *
 *   "tanstack/blog": { "from": "tanstack/full", "remove": ["docs", "products"] }
 *
 * The folder is then exactly what `npm create @valbuild` makes from `from`
 * when those features are declined (`features.mjs`), committed so it is still
 * a template of its own: degit downloads it, the catalog lists it, and
 * `mirrors.json` publishes it for admin.val.build/new, as before. Nobody edits
 * it by hand; a change goes into `from`, and this copies it over, like
 * `sync.mjs` does for shared/.
 *
 * Its catalog entry's `features` and `regenerate` are written too: the
 * features `from` has that were not removed, unchanged.
 *
 * The generated files (`regenerate.files`, TanStack's route tree) are not
 * compared in `--check`, because making them needs the template installed: the
 * write runs the template's own generator when it is, and the template's CI
 * job checks they are up to date. A removal
 * that drops a dependency is refused, because the lockfile copied from `from`
 * would then not match.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { memoryProject, removeFeatures } from "./features.mjs";
import { nodeProject } from "./features-node.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const catalogPath = path.join(ROOT, "catalog.json");
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const { derived = {} } = JSON.parse(
  fs.readFileSync(path.join(ROOT, "templates.json"), "utf8"),
);

const errors = [];
let catalogChanged = false;

for (const [target, { from, remove }] of Object.entries(derived)) {
  const source = catalog.templates.find((entry) => entry.path === from);
  const entry = catalog.templates.find((entry) => entry.path === target);
  if (!source || !entry) {
    errors.push(
      `templates.json derived ${target}: ${from} and ${target} must both be in catalog.json`,
    );
    continue;
  }

  // The source's files, in memory, with the features removed.
  const disk = nodeProject(path.join(ROOT, from));
  const files = new Map();
  for (const file of disk.list()) {
    files.set(file, fs.readFileSync(path.join(ROOT, from, file)));
  }
  // Text where it is text: the runner edits strings.
  const project = memoryProject(
    new Map(
      [...files].map(([file, bytes]) => [
        file,
        isText(bytes) ? bytes.toString("utf8") : bytes,
      ]),
    ),
  );
  const result = removeFeatures(project, source, remove);
  if (result.unknown.length > 0) {
    errors.push(
      `${target}: ${from} has no feature ${result.unknown.join(", ")}`,
    );
    continue;
  }
  for (const problem of result.problems) errors.push(`${target}: ${problem}`);
  if (result.changed.includes("package.json")) {
    errors.push(
      `${target}: removing ${remove.join(", ")} changes package.json, and the lockfile copied from ${from} would not match it`,
    );
    continue;
  }

  const generated = source.regenerate?.files ?? [];
  const want = project.files;
  const targetDir = path.join(ROOT, target);
  const have = fs.existsSync(targetDir) ? nodeProject(targetDir).list() : [];

  if (check) {
    for (const [file, content] of want) {
      if (generated.includes(file)) continue;
      const full = path.join(targetDir, file);
      if (!fs.existsSync(full)) {
        errors.push(`${target}/${file} is missing`);
      } else if (!fs.readFileSync(full).equals(Buffer.from(content))) {
        errors.push(
          `${target}/${file} differs from ${from} without ${remove.join(", ")}`,
        );
      }
    }
    for (const file of have) {
      if (!want.has(file)) errors.push(`${target}/${file} is not in ${from}`);
    }
  } else {
    for (const file of have) {
      if (!want.has(file)) nodeProject(targetDir).remove(file);
    }
    for (const [file, content] of want) {
      const full = path.join(targetDir, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content);
    }
    if (source.regenerate && result.regenerate) {
      // The copy's own generator, so install it first. Not the source's run
      // in the copy: that one cannot see `@tanstack/react-start` from there,
      // and leaves out the block that registers the router with Start.
      if (fs.existsSync(path.join(targetDir, "node_modules"))) {
        execFileSync("pnpm", ["run", "--silent", source.regenerate.script], {
          cwd: targetDir,
          stdio: "inherit",
        });
      } else {
        console.warn(
          `${target}: not installed, so ${generated.join(", ")} is ${from}'s. Install it (pnpm install) and run this again.`,
        );
      }
    }
  }

  // The catalog entry: what is left of the source's features.
  const features = Object.fromEntries(
    Object.entries(source.features ?? {}).filter(
      ([id]) => !result.removed.includes(id),
    ),
  );
  const next = { ...entry, features };
  if (source.regenerate) next.regenerate = source.regenerate;
  else delete next.regenerate;
  if (JSON.stringify(next) !== JSON.stringify(entry)) {
    if (check) {
      errors.push(
        `catalog.json ${entry.id}: features are not ${from}'s without ${remove.join(", ")}. Run \`node scripts/derive.mjs\`.`,
      );
    } else {
      catalog.templates[catalog.templates.indexOf(entry)] = next;
      catalogChanged = true;
    }
  }
}

function isText(bytes) {
  return (
    !bytes.includes(0) && Buffer.from(bytes.toString("utf8")).equals(bytes)
  );
}

if (catalogChanged) {
  fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
}
if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  check
    ? `Every derived template is what its source makes without its removed features.`
    : `Derived templates written: ${Object.keys(derived).join(", ") || "none"}.`,
);
