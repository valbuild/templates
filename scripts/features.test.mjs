/*
 * The removal runner's behaviour, case by case. A port of `features.mjs`
 * (`@valbuild/create`) passes the same cases.
 *
 *   node --test scripts/
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  IMAGE_TOOLS_OFF,
  cutRegions,
  filesMatching,
  memoryProject,
  removeFeatures,
  resolveRemoval,
} from "./features.mjs";

const template = {
  id: "t",
  regenerate: { script: "generate-routes", files: ["src/routeTree.gen.ts"] },
  features: {
    blog: {
      name: "Blog",
      description: "A blog",
      removes: "The blog",
      requires: [],
      paths: ["src/blog", "src/routes/_site.blog.*", "public/avatar-*.svg"],
      dependencies: [],
      scripts: [],
      regions: ["src/nav.tsx", "README.md"],
    },
    storybook: {
      name: "Storybook",
      description: "Storybook",
      removes: "Storybook",
      requires: [],
      paths: [".storybook", "src/**/*.stories.tsx"],
      dependencies: ["storybook"],
      scripts: ["storybook"],
      regions: [],
    },
    mcp: {
      name: "MCP",
      description: "MCP",
      removes: "MCP",
      requires: [],
      paths: ["src/mcp.ts"],
      dependencies: ["sharp", "mcp-handler"],
      docs: ["README.md"],
    },
    imageUploads: {
      name: "Image uploads",
      description: "Uploads",
      removes: "Uploads",
      requires: ["mcp"],
      file: "src/images.ts",
      dependencies: ["sharp"],
    },
  },
};

const files = () => ({
  "package.json": `${JSON.stringify(
    {
      scripts: { dev: "vite", storybook: "storybook dev" },
      dependencies: { react: "^19", sharp: "^0.35", "mcp-handler": "^2" },
      devDependencies: { storybook: "^10" },
    },
    null,
    2,
  )}\n`,
  "pnpm-workspace.yaml":
    'allowBuilds:\n  "esbuild": true\n  "sharp": true\n\noverrides:\n  "sharp": "1"\n',
  "src/blog/Post.tsx": "export const Post = 1;\n",
  "src/blog/Post.stories.tsx": "export default {};\n",
  "src/routes/_site.blog.index.tsx": "x\n",
  "src/routes/_site.index.tsx": "x\n",
  "src/Button.stories.tsx": "export default {};\n",
  ".storybook/main.ts": "x\n",
  "public/avatar-ada.svg": "<svg/>",
  "src/mcp.ts": "x\n",
  "src/images.ts": "import sharp from 'sharp';\n",
  "src/nav.tsx": [
    "<nav>",
    "  <a>Home</a>",
    "  {/* val:blog:start */}",
    "  <a>Blog</a>",
    "  {/* val:blog:end */}",
    "</nav>",
    "",
  ].join("\n"),
  "README.md": [
    "# Site",
    "",
    "<!-- val:blog:start -->",
    "",
    "## The blog",
    "",
    "<!-- val:blog:end -->",
    "",
    "## Running it",
    "",
    "<!-- val:mcp:start -->",
    "",
    "## MCP",
    "",
    "<!-- val:mcp:end -->",
    "",
  ].join("\n"),
});

test("a region is cut from its start line to its end line", () => {
  const { text, cut, problems } = cutRegions(files()["src/nav.tsx"], ["blog"]);
  assert.deepEqual(problems, []);
  assert.equal(cut, true);
  assert.equal(text, "<nav>\n  <a>Home</a>\n</nav>\n");
});

test("a kept feature's markers stay, so it can be removed later", () => {
  const source = files()["src/nav.tsx"];
  assert.deepEqual(cutRegions(source, ["docs"]), {
    text: source,
    cut: false,
    problems: [],
  });
});

test("every comment syntax is a marker", () => {
  const text = [
    "a",
    "// val:x:start",
    "b",
    "// val:x:end",
    "/* val:x:start */",
    "c",
    "/* val:x:end */",
    "# val:x:start",
    "d",
    "# val:x:end",
    "e",
  ].join("\n");
  assert.equal(cutRegions(text, ["x"]).text, "a\ne");
});

test("nested regions go when either feature does", () => {
  const text = [
    "a",
    "// val:x:start",
    "b",
    "// val:y:start",
    "c",
    "// val:y:end",
    "// val:x:end",
    "d",
  ].join("\n");
  assert.equal(
    cutRegions(text, ["y"]).text,
    "a\n// val:x:start\nb\n// val:x:end\nd",
  );
  assert.equal(cutRegions(text, ["x"]).text, "a\nd");
});

test("a cut between two blank lines leaves one", () => {
  assert.equal(
    cutRegions(files()["README.md"], ["blog", "mcp"]).text,
    "# Site\n\n## Running it\n",
  );
});

test("markers that do not pair up are not cut at a guess", () => {
  for (const text of [
    "// val:x:start\na",
    "a\n// val:x:end",
    "// val:x:start\n// val:y:start\n// val:x:end\n// val:y:end",
  ]) {
    const result = cutRegions(text, ["x"]);
    assert.equal(result.text, text);
    assert.equal(result.cut, false);
    assert.notEqual(result.problems.length, 0);
  }
});

test("a marker is a line of its own, not a mention", () => {
  const text = 'const s = "// val:x:start";\n// see val:x:end\n';
  assert.deepEqual(cutRegions(text, ["x"]).problems, []);
  assert.equal(cutRegions(text, ["x"]).text, text);
});

test("globs: * within a segment, ** across them", () => {
  const all = Object.keys(files());
  assert.deepEqual(filesMatching(all, "src/**/*.stories.tsx").sort(), [
    "src/Button.stories.tsx",
    "src/blog/Post.stories.tsx",
  ]);
  assert.deepEqual(filesMatching(all, "src/routes/_site.blog.*"), [
    "src/routes/_site.blog.index.tsx",
  ]);
  assert.deepEqual(filesMatching(all, "src/blog"), [
    "src/blog/Post.tsx",
    "src/blog/Post.stories.tsx",
  ]);
  assert.deepEqual(filesMatching(all, "src/bl"), []);
});

test("removing a feature removes what requires it", () => {
  assert.deepEqual(resolveRemoval(template, ["mcp"]), {
    ids: ["mcp", "imageUploads"],
    unknown: [],
  });
  assert.deepEqual(resolveRemoval(template, ["imageUploads", "nope"]), {
    ids: ["imageUploads"],
    unknown: ["nope"],
  });
});

test("blog: its files and regions go, nothing else", () => {
  const project = memoryProject(files());
  const result = removeFeatures(project, template, ["blog"]);
  assert.deepEqual(result.removed, ["blog"]);
  assert.deepEqual(result.deleted, [
    "public/avatar-ada.svg",
    "src/blog/Post.stories.tsx",
    "src/blog/Post.tsx",
    "src/routes/_site.blog.index.tsx",
  ]);
  assert.deepEqual(result.changed, ["README.md", "src/nav.tsx"]);
  assert.equal(result.regenerate, true);
  assert.equal(project.read("package.json"), files()["package.json"]);
  assert.ok(project.read(".storybook/main.ts"));
});

test("storybook: globbed files, a dependency and a script", () => {
  const project = memoryProject(files());
  removeFeatures(project, template, ["storybook"], { dropDependencies: true });
  const pkg = JSON.parse(project.read("package.json"));
  assert.deepEqual(pkg.scripts, { dev: "vite" });
  assert.deepEqual(pkg.devDependencies, {});
  assert.equal(project.read("src/Button.stories.tsx"), null);
  assert.equal(project.read(".storybook/main.ts"), null);
  assert.ok(project.read("src/blog/Post.tsx"));
});

test("imageUploads: the file is replaced, sharp goes from both lists", () => {
  const project = memoryProject(files());
  removeFeatures(project, template, ["imageUploads"], {
    dropDependencies: true,
  });
  assert.equal(project.read("src/images.ts"), IMAGE_TOOLS_OFF);
  assert.deepEqual(JSON.parse(project.read("package.json")).dependencies, {
    react: "^19",
    "mcp-handler": "^2",
  });
  assert.equal(
    project.read("pnpm-workspace.yaml"),
    'allowBuilds:\n  "esbuild": true\n\noverrides:\n  "sharp": "1"\n',
  );
});

test("mcp: takes imageUploads with it, and its docs region", () => {
  const project = memoryProject(files());
  const result = removeFeatures(project, template, ["mcp"]);
  assert.deepEqual(result.removed, ["mcp", "imageUploads"]);
  assert.equal(project.read("src/mcp.ts"), null);
  assert.ok(!project.read("README.md").includes("## MCP"));
  assert.ok(project.read("README.md").includes("## The blog"));
});

test("mcp: the image tools file goes too, even listed only under imageUploads", () => {
  const project = memoryProject(files());
  const result = removeFeatures(project, template, ["mcp"]);
  assert.equal(project.read("src/images.ts"), null);
  assert.ok(result.deleted.includes("src/images.ts"));
});

test("by default package.json and allowBuilds stay the template's", () => {
  const project = memoryProject(files());
  const result = removeFeatures(project, template, ["storybook", "mcp"]);
  assert.equal(project.read("package.json"), files()["package.json"]);
  assert.equal(
    project.read("pnpm-workspace.yaml"),
    files()["pnpm-workspace.yaml"],
  );
  assert.equal(project.read(".storybook/main.ts"), null);
  assert.equal(project.read("src/mcp.ts"), null);
  assert.deepEqual(result.keptDependencies, [
    "storybook",
    "sharp",
    "mcp-handler",
  ]);
  assert.deepEqual(result.keptScripts, ["storybook"]);
  assert.ok(!result.changed.includes("package.json"));
});

test("nothing to remove changes nothing", () => {
  const project = memoryProject(files());
  const result = removeFeatures(project, template, []);
  assert.deepEqual(result, {
    removed: [],
    unknown: [],
    changed: [],
    deleted: [],
    regenerate: false,
    problems: [],
    keptDependencies: [],
    keptScripts: [],
  });
  assert.deepEqual(Object.fromEntries(project.files), files());
});
