#!/usr/bin/env node
/*
 * The feature removals of `features.mjs`, on a project on disk.
 *
 *   node scripts/features-node.mjs list <template path or id>
 *   node scripts/features-node.mjs remove <project dir> <template path or id> <id>... [--drop-dependencies]
 *
 * `remove` reads the template's entry from this repository's catalog.json. It
 * does not run the template's `regenerate` script: run it after, where the
 * project's dependencies are installed (`pnpm run generate-routes`).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { featuresOf, removeFeatures } from "./features.mjs";

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  ".output",
  ".next",
  ".nitro",
  ".val",
  ".tanstack",
  "dist",
  "storybook-static",
]);

/**
 * A project on disk. Removing a file also removes the directories it leaves
 * empty, never the project's own.
 */
export function nodeProject(dir) {
  const root = path.resolve(dir);
  const walk = (relative) => {
    const out = [];
    for (const entry of fs.readdirSync(path.join(root, relative), {
      withFileTypes: true,
    })) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      const child = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory()) out.push(...walk(child));
      else out.push(child);
    }
    return out;
  };
  const inside = (file) => {
    const full = path.resolve(root, file);
    if (full !== root && !full.startsWith(root + path.sep)) {
      throw new Error(`${file} is outside the project`);
    }
    return full;
  };
  return {
    list: () => walk("").sort(),
    read: (file) => {
      try {
        return fs.readFileSync(inside(file), "utf8");
      } catch {
        return null;
      }
    },
    write: (file, text) => fs.writeFileSync(inside(file), text),
    remove: (file) => {
      const full = inside(file);
      fs.rmSync(full, { force: true });
      let parent = path.dirname(full);
      while (parent !== root && parent.startsWith(root)) {
        if (fs.readdirSync(parent).length > 0) return;
        fs.rmdirSync(parent);
        parent = path.dirname(parent);
      }
    },
  };
}

/* ------------------------------------------------------------------------
 * CLI
 * --------------------------------------------------------------------- */

function main(argv) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const catalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"),
  );
  const find = (templatePath) => {
    const template = catalog.templates.find(
      (entry) => entry.path === templatePath || entry.id === templatePath,
    );
    if (!template) {
      console.error(`No template ${templatePath} in catalog.json`);
      process.exit(2);
    }
    return template;
  };
  const [command, ...rest] = argv;
  if (command === "list" && rest.length === 1) {
    for (const feature of featuresOf(find(rest[0]))) {
      console.log(
        `${feature.id}${feature.requires.length > 0 ? ` (requires ${feature.requires.join(", ")})` : ""}: ${feature.description}`,
      );
    }
    return;
  }
  const dropDependencies = rest.includes("--drop-dependencies");
  const positional = rest.filter((arg) => arg !== "--drop-dependencies");
  if (command === "remove" && positional.length >= 2) {
    const [dir, templatePath, ...ids] = positional;
    const template = find(templatePath);
    const result = removeFeatures(nodeProject(dir), template, ids, {
      dropDependencies,
    });
    if (result.unknown.length > 0) {
      console.error(
        `${template.id} has no feature ${result.unknown.join(", ")}`,
      );
      process.exit(1);
    }
    console.log(
      `Removed ${result.removed.join(", ") || "nothing"}: ${result.deleted.length} files deleted, ${result.changed.length} changed.`,
    );
    if (result.keptDependencies.length > 0) {
      console.log(
        `Left in package.json, unused now: ${result.keptDependencies.join(", ")} (--drop-dependencies takes them out).`,
      );
    }
    if (result.problems.length > 0) {
      console.error(result.problems.join("\n"));
      process.exit(1);
    }
    return;
  }
  console.error(
    "Usage: node scripts/features-node.mjs list <template>\n       node scripts/features-node.mjs remove <project dir> <template> <feature id>... [--drop-dependencies]",
  );
  process.exit(2);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2));
}
