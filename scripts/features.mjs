#!/usr/bin/env node
/*
 * Takes optional features out of a project made from a template.
 *
 *   import { removeFeatures, memoryProject } from "./features.mjs";
 *   removeFeatures(project, catalogTemplate, ["blog", "docs"]);
 *
 * No dependencies and nothing from Node, so it runs in Node, a server or a
 * browser: `project` is any object that lists, reads, writes and removes the
 * project's files. `features-node.mjs` has one for a directory on disk, and the
 * command line:
 *
 *   node scripts/features-node.mjs list <template>
 *   node scripts/features-node.mjs remove <project dir> <template> <id>...
 *
 * A template is made with EVERY feature switched on, and a project is made by
 * taking back the ones that were not wanted. What a feature is made of is the
 * template's to say, in catalog.json, and it is said declaratively, so the same
 * removal runs the same wherever it runs (`npm create @valbuild`, the content
 * server when admin.val.build/new makes a project, the platform's builder):
 *
 *   paths         files, directories and globs (`*`, `**`) to delete
 *   dependencies  package names to drop from package.json (and allowBuilds)
 *   scripts       package.json scripts to drop
 *   regions       files with marked regions to cut: every line from a
 *                 `val:<id>:start` marker line to its `val:<id>:end` line
 *   requires      the features this one cannot exist without
 *
 * A marker is a line of its own, in whatever comment the file speaks:
 *
 *   // val:blog:start            {/* val:blog:start *\/}
 *   <!-- val:blog:start -->      # val:blog:start
 *
 * Regions of different features may nest; a line inside two goes when either
 * feature does. Markers of the features KEPT stay, so a feature can still be
 * removed from the project later, the same way.
 *
 * Every removal is a whole file, a whole directory, a named dependency or
 * script, or a marked region: never a line matched by its shape. That is what
 * makes it safe to run on a checklist someone ticked, and why the catalog is
 * checked against the template on every push (`scripts/catalog.mjs --check`).
 *
 * The two features that came first keep the shape released CLIs read:
 * `mcp.docs` is mcp's regions, and `imageUploads` REPLACES one file with an
 * "off" version instead of deleting it.
 *
 * This file is the reference implementation. `@valbuild/create` carries the
 * same function; a change to what the catalog can say changes both.
 */

/** A marker line: `val:<id>:start` or `:end`, alone in a comment. */
const MARKER =
  /^\s*(?:\/\/|\{\/\*|\/\*|<!--|#)\s*val:([A-Za-z][\w-]*):(start|end)\s*(?:\*\/\}|\*\/|-->)?\s*\r?$/;

/**
 * What `imageUploads` leaves behind when declined: the tools file, with no
 * tools in it and the way back written down.
 */
export const IMAGE_TOOLS_OFF = `import type { ValToolImpl } from "@valbuild/mcp";

/**
 * Image uploads are off for this project.
 *
 * To turn them on, install \`sharp\` and replace this file with:
 *
 * \`\`\`ts
 * import { createValImageTools } from "@valbuild/mcp";
 * import { sharpImageProcessor } from "@valbuild/mcp/sharp";
 * import sharp from "sharp";
 *
 * export const valImageTools = createValImageTools(sharpImageProcessor(sharp));
 * \`\`\`
 *
 * \`sharp\` is a separate install because it ships a compiled binary per
 * platform, and Val does not put one in every project that installs it.
 */
export const valImageTools: ValToolImpl[] = [];
`;

/**
 * Every optional feature of a catalog template, in one shape.
 *
 * @param {object} template a template entry of catalog.json
 * @returns {Array<{id: string, name: string, description: string, removes: string, requires: string[], paths: string[], dependencies: string[], scripts: string[], regions: string[], replace: Record<string, string>}>}
 */
export function featuresOf(template) {
  const out = [];
  for (const [id, raw] of Object.entries(template.features ?? {})) {
    const feature = {
      id,
      name: raw.name ?? id,
      description: raw.description ?? "",
      removes: raw.removes ?? "",
      requires: [...(raw.requires ?? [])],
      paths: [...(raw.paths ?? [])],
      dependencies: [...(raw.dependencies ?? [])],
      scripts: [...(raw.scripts ?? [])],
      regions: [...(raw.regions ?? []), ...(raw.docs ?? [])],
      replace: {},
    };
    if (id === "mcp" && template.features.imageUploads?.file) {
      // The image tools file goes with the endpoint even where the catalog
      // names it only under `imageUploads`: left behind, it imports packages
      // that go with MCP.
      if (!feature.paths.includes(template.features.imageUploads.file)) {
        feature.paths.push(template.features.imageUploads.file);
      }
    }
    if (id === "imageUploads") {
      // Released CLIs know this one by its `file`, replaced rather than
      // deleted, and by needing the endpoint that serves it.
      if (raw.file) feature.replace[raw.file] = IMAGE_TOOLS_OFF;
      if (!feature.requires.includes("mcp")) feature.requires.push("mcp");
    }
    out.push(feature);
  }
  return out;
}

/**
 * The features that go when `ids` are removed: those, and every feature that
 * requires one of them, however indirectly. In catalog order.
 *
 * @returns {{ ids: string[], unknown: string[] }}
 */
export function resolveRemoval(template, ids) {
  const features = featuresOf(template);
  const known = new Set(features.map((feature) => feature.id));
  const unknown = ids.filter((id) => !known.has(id));
  const removed = new Set(ids.filter((id) => known.has(id)));
  let grew = true;
  while (grew) {
    grew = false;
    for (const feature of features) {
      if (
        !removed.has(feature.id) &&
        feature.requires.some((id) => removed.has(id))
      ) {
        removed.add(feature.id);
        grew = true;
      }
    }
  }
  return {
    ids: features.map((feature) => feature.id).filter((id) => removed.has(id)),
    unknown,
  };
}

/** `*` within a segment, `**` across them. */
export function globToRegExp(glob) {
  const escaped = glob
    .replace(/[.+^$()|[\]\\{}]/g, "\\$&")
    .replace(/\*\*\//g, "\u0000")
    .replace(/\*\*/g, "\u0001")
    .replace(/\*/g, "[^/]*")
    .replace(/\?/g, "[^/]")
    // Split and joined, not replaced with a regex: no control characters in
    // a regex (`no-control-regex`), as in the port in @valbuild/create.
    .split("\u0000")
    .join("(?:.*/)?")
    .split("\u0001")
    .join(".*");
  return new RegExp(`^${escaped}$`);
}

/** The files of `files` that `entry` (a file, a directory or a glob) names. */
export function filesMatching(files, entry) {
  if (/[*?]/.test(entry)) {
    const pattern = globToRegExp(entry);
    return files.filter((file) => pattern.test(file));
  }
  return files.filter((file) => file === entry || file.startsWith(`${entry}/`));
}

/**
 * Cut the regions of `ids` out of a text.
 *
 * Returns the text unchanged, with a problem, when its markers do not pair up:
 * a region that cannot be told apart from the rest is not cut at a guess.
 *
 * @param {string} text
 * @param {Set<string> | string[]} ids
 * @returns {{ text: string, cut: boolean, problems: string[] }}
 */
export function cutRegions(text, ids) {
  const removed = ids instanceof Set ? ids : new Set(ids);
  const lines = text.split("\n");
  const open = [];
  const problems = [];
  const keep = [];
  // Whether the line before a cut was blank (or the file's start), so a cut
  // between two blank lines does not leave two.
  let cutting = false;
  let blankBeforeCut = false;
  for (const [index, line] of lines.entries()) {
    const marker = MARKER.exec(line);
    let drop = open.some((id) => removed.has(id));
    if (marker) {
      const [, id, edge] = marker;
      if (edge === "start") {
        if (open.includes(id)) {
          problems.push(`line ${index + 1}: val:${id}:start inside itself`);
        }
        open.push(id);
        drop = drop || removed.has(id);
      } else {
        if (open.at(-1) !== id) {
          problems.push(
            `line ${index + 1}: val:${id}:end ${open.length === 0 ? "with nothing open" : `closes val:${open.at(-1)}`}`,
          );
        }
        drop = drop || removed.has(id);
        open.splice(open.lastIndexOf(id), 1);
      }
    }
    if (drop) {
      if (!cutting) {
        cutting = true;
        blankBeforeCut = keep.length === 0 || keep.at(-1).trim() === "";
      }
      continue;
    }
    if (cutting) {
      cutting = false;
      if (blankBeforeCut && line.trim() === "") continue;
    }
    keep.push(line);
  }
  if (open.length > 0) {
    problems.push(`val:${open.join(", val:")} never ends`);
  }
  if (problems.length > 0) return { text, cut: false, problems };
  // A cut at the end of the file leaves it ending in exactly one newline.
  while (keep.length > 1 && keep.at(-1) === "" && keep.at(-2).trim() === "") {
    keep.pop();
  }
  const next = keep.join("\n");
  return { text: next, cut: next !== text, problems };
}

/** The ids of every region marked in a text, start or end. */
export function markedIds(text) {
  const ids = new Set();
  for (const line of text.split("\n")) {
    const marker = MARKER.exec(line);
    if (marker) ids.add(marker[1]);
  }
  return ids;
}

/** package.json without the named dependencies and scripts. */
function editPackageJson(text, dependencies, scripts) {
  const pkg = JSON.parse(text);
  for (const block of [
    "dependencies",
    "devDependencies",
    "optionalDependencies",
    "peerDependencies",
  ]) {
    if (pkg[block] && typeof pkg[block] === "object") {
      for (const name of dependencies) delete pkg[block][name];
    }
  }
  if (pkg.scripts && typeof pkg.scripts === "object") {
    for (const name of scripts) delete pkg.scripts[name];
  }
  // pnpm before 11 read its build allowlist here.
  const allowed = pkg.pnpm?.onlyBuiltDependencies;
  if (Array.isArray(allowed)) {
    pkg.pnpm.onlyBuiltDependencies = allowed.filter(
      (name) => !dependencies.includes(name),
    );
  }
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

/**
 * pnpm 11's build allowlist, `allowBuilds` in pnpm-workspace.yaml, one
 * `name: true` line per package. Edited as lines, so the rest of the file stays
 * exactly as the template wrote it.
 */
function editWorkspace(text, dependencies) {
  let inAllowBuilds = false;
  return text
    .split("\n")
    .filter((line) => {
      if (/^\S/.test(line)) {
        inAllowBuilds = line.startsWith("allowBuilds:");
        return true;
      }
      if (!inAllowBuilds) return true;
      const entry = /^\s+["']?([^"':]+)["']?\s*:/.exec(line);
      return !(entry && dependencies.includes(entry[1]));
    })
    .join("\n");
}

/**
 * Take features out of a project.
 *
 * @param {{ list(): string[], read(path: string): string | null, write(path: string, text: string): void, remove(path: string): void }} project
 *   the project's files, by path relative to its root with forward slashes
 * @param {object} template the project's template entry in catalog.json
 * @param {string[]} ids the features to remove; those that require them go too
 * @param {{ dropDependencies?: boolean }} [options]
 *   `dropDependencies`: also take the removed features' `dependencies` and
 *   `scripts` out of package.json (and `allowBuilds`). Off by default, so
 *   package.json and pnpm-workspace.yaml stay exactly the template's: a host
 *   that reuses the template's lockfile and installed dependencies (the
 *   platform behind admin.val.build/new does, when package.json matches) keeps
 *   doing so, and what is left behind is a few dependencies nothing imports,
 *   which cost nothing at run time. `npm create @valbuild`, which installs
 *   fresh anyway, turns it on.
 * @returns {{ removed: string[], unknown: string[], changed: string[], deleted: string[], regenerate: boolean, problems: string[], keptDependencies: string[], keptScripts: string[] }}
 *   `keptDependencies` and `keptScripts` are what `dropDependencies` would
 *   have taken out: nothing uses them any more.
 *   `regenerate` is whether the template's generated files (`template.regenerate`)
 *   must be brought up to date: run its script where there is Node, or leave it
 *   to the build. `problems` are regions that could not be cut; the rest of the
 *   removal still happened.
 */
export function removeFeatures(project, template, ids, options = {}) {
  const dropDependencies = options.dropDependencies === true;
  const { ids: removedIds, unknown } = resolveRemoval(template, ids);
  const features = featuresOf(template).filter((feature) =>
    removedIds.includes(feature.id),
  );
  const result = {
    removed: removedIds,
    unknown,
    changed: [],
    deleted: [],
    regenerate: false,
    problems: [],
    keptDependencies: [],
    keptScripts: [],
  };
  if (features.length === 0) return result;
  const removedSet = new Set(removedIds);
  const all = project.list();

  const doomed = new Set();
  for (const feature of features) {
    for (const entry of feature.paths) {
      for (const file of filesMatching(all, entry)) doomed.add(file);
    }
  }

  const changed = new Set();
  const regionFiles = new Set(features.flatMap((feature) => feature.regions));
  for (const file of regionFiles) {
    if (doomed.has(file)) continue;
    const text = project.read(file);
    if (text === null) continue;
    const cut = cutRegions(text, removedSet);
    for (const problem of cut.problems) {
      result.problems.push(`${file}: ${problem}`);
    }
    if (cut.cut) {
      project.write(file, cut.text);
      changed.add(file);
    }
  }

  for (const feature of features) {
    for (const [file, text] of Object.entries(feature.replace)) {
      if (doomed.has(file) || project.read(file) === null) continue;
      project.write(file, text);
      changed.add(file);
    }
  }

  const dependencies = [
    ...new Set(features.flatMap((feature) => feature.dependencies)),
  ];
  const scripts = [...new Set(features.flatMap((feature) => feature.scripts))];
  if (!dropDependencies) {
    result.keptDependencies = dependencies;
    result.keptScripts = scripts;
  } else if (dependencies.length > 0 || scripts.length > 0) {
    const pkg = project.read("package.json");
    if (pkg !== null) {
      const next = editPackageJson(pkg, dependencies, scripts);
      if (next !== pkg) {
        project.write("package.json", next);
        changed.add("package.json");
      }
    }
    const workspace = project.read("pnpm-workspace.yaml");
    if (workspace !== null && dependencies.length > 0) {
      const next = editWorkspace(workspace, dependencies);
      if (next !== workspace) {
        project.write("pnpm-workspace.yaml", next);
        changed.add("pnpm-workspace.yaml");
      }
    }
  }

  for (const file of [...doomed].sort()) project.remove(file);

  result.deleted = [...doomed].sort();
  result.changed = [...changed].filter((file) => !doomed.has(file)).sort();
  result.regenerate =
    template.regenerate !== undefined &&
    (result.deleted.length > 0 || result.changed.length > 0);
  return result;
}

/** A project held in memory: a Map of path to text. For tests and browsers. */
export function memoryProject(files) {
  const map = files instanceof Map ? files : new Map(Object.entries(files));
  return {
    files: map,
    list: () => [...map.keys()].sort(),
    read: (file) => (map.has(file) ? map.get(file) : null),
    write: (file, text) => void map.set(file, text),
    remove: (file) => void map.delete(file),
  };
}
