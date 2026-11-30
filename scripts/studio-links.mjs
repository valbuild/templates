#!/usr/bin/env node
/*
 * Checks that a template's "Open Val Studio" opens the Studio ON THE PAGE it
 * was pressed on, with that page in the preview.
 *
 *   node scripts/studio-links.mjs --check
 *
 * Plain `/val` is the Studio's start: "Pick something to edit", no page and
 * no preview. Pressed on a site's home page, that read as the Studio having
 * lost the page the person came from, and the first edit they asked for
 * changed a page they could not see (valbuild/home, docs/journeys, finding
 * 5). The link names the page's module, as the Studio's own on-site button
 * does (`/val/~<module>`), and `canvas=1` opens the preview beside it.
 *
 * It checks the address against the file it is written in, so a module that
 * is moved or renamed without its link fails here rather than on a person.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
if (args.length !== 1 || args[0] !== "--check") {
  console.error("usage: node scripts/studio-links.mjs --check");
  process.exit(2);
}

/**
 * Where each template's "Open Val Studio" is, and the module it opens. A
 * page router's home page is `?p="/"`; the Minimal templates' content is a
 * module of its own.
 */
const LINKS = [
  [
    "tanstack/full",
    "src/routes/_site.index.val.ts",
    "src/routes/_site.index.val.ts",
    true,
  ],
  [
    "tanstack/blog",
    "src/routes/_site.index.val.ts",
    "src/routes/_site.index.val.ts",
    true,
  ],
  [
    "tanstack/docs",
    "src/routes/_site.index.val.ts",
    "src/routes/_site.index.val.ts",
    true,
  ],
  [
    "nextjs/full",
    "src/app/(main)/page.val.ts",
    "src/app/(main)/page.val.ts",
    true,
  ],
  [
    "tanstack/minimal",
    "src/routes/_site.index.tsx",
    "src/content/home.val.ts",
    false,
  ],
  [
    "nextjs/minimal",
    "src/app/(main)/page.tsx",
    "src/content/home.val.ts",
    false,
  ],
];

const problems = [];
for (const [template, file, module, routerHome] of LINKS) {
  const at = path.join(ROOT, template, file);
  if (!fs.existsSync(at)) {
    problems.push(`${template}/${file}: not found`);
    continue;
  }
  if (!fs.existsSync(path.join(ROOT, template, module))) {
    problems.push(`${template}: the link's module ${module} does not exist`);
  }
  const want =
    `/val/~/${module}` + (routerHome ? `?p=%22%2F%22&canvas=1` : `?canvas=1`);
  const text = fs.readFileSync(at, "utf8");
  // In content: `label: "Open Val Studio", href: "…"`. In JSX: the href of
  // the anchor whose text is "Open Val Studio".
  const hrefs = [
    ...text.matchAll(/label:\s*"Open Val Studio",\s*href:\s*"([^"]*)"/g),
    ...text.matchAll(/href="([^"]*)"[^>]*>\s*Open Val Studio/g),
  ].map((m) => m[1]);
  if (hrefs.length === 0) {
    problems.push(`${template}/${file}: no "Open Val Studio" link found`);
  }
  for (const href of hrefs) {
    if (href !== want) {
      problems.push(
        `${template}/${file}: "Open Val Studio" goes to ${href}, not ${want}`,
      );
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `studio-links: ${LINKS.length} templates open the Studio on the page`,
);
