#!/usr/bin/env node
/*
 * Checks that a template's MCP endpoint works on Val Build's hosting with no
 * setup: deployed with no variables, `/.well-known/oauth-protected-resource`
 * names Val's authorization server, and `/api/mcp` asks for a token (401 with
 * a `WWW-Authenticate` challenge) rather than failing (500).
 *
 *   node scripts/hosted-mcp-check.mjs tanstack/full      # after `pnpm install` in it
 *   VAL_CHECKOUT=../val node scripts/hosted-mcp-check.mjs tanstack/minimal
 *
 * What it runs is the template as the platform serves it:
 *
 * - the MIRROR's config: `files: { remote: true }` added by `app-config.mjs`,
 *   because a site in the Val app refuses to start without it;
 * - the environment the platform gives a project nobody has configured:
 *   `VAL_ENV=app` (set by `@valbuild/tanstack-build` on every hosted build),
 *   production, the content service's credentials, and NOT `VAL_OAUTH_ISSUER`,
 *   `VAL_MCP_RESOURCE` or `VAL_MCP`;
 * - the template's own `src/val/mcp.server.ts`, which the two routes call.
 *
 * Requests are made at three addresses a hosted site answers on -- its
 * `valstart.dev` address, a proposal's and a custom domain -- because the
 * resource is the address a request came to, and each has to name itself.
 * Then once more with `VAL_MCP=off`, which has to answer 404 with
 * `Val-Mcp: off`.
 *
 * `VAL_CHECKOUT` points `@valbuild/*` at a built checkout of valbuild/val
 * (`pnpm run build` there) instead of the installed release, to try a change
 * to Val before it is released.
 *
 * TanStack only: Next.js templates are not served by Val Build, and their
 * README says which two variables to set where they are deployed.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const templatePath = process.argv[2];
if (!templatePath || !templatePath.startsWith("tanstack/")) {
  console.error("Usage: node scripts/hosted-mcp-check.mjs tanstack/<template>");
  process.exit(2);
}
const template = path.join(ROOT, templatePath);
const server = path.join(template, "src/val/mcp.server.ts");
if (!fs.existsSync(server)) {
  console.error(`${templatePath} has no src/val/mcp.server.ts`);
  process.exit(1);
}
if (!fs.existsSync(path.join(template, "node_modules"))) {
  console.error(`${templatePath} is not installed: run pnpm install in it`);
  process.exit(1);
}

// A copy beside the template rather than in the system's temp directory, so
// Node resolves the copy's packages the way it does the template's.
const work = fs.mkdtempSync(path.join(ROOT, ".hosted-mcp-"));
const cleanUp = () => fs.rmSync(work, { recursive: true, force: true });
process.on("exit", cleanUp);

for (const entry of fs.readdirSync(template)) {
  if (entry === "node_modules") continue;
  fs.cpSync(path.join(template, entry), path.join(work, entry), {
    recursive: true,
  });
}
linkNodeModules(
  path.join(template, "node_modules"),
  path.join(work, "node_modules"),
);
execFileSync(
  process.execPath,
  [path.join(ROOT, "scripts/app-config.mjs"), work],
  {
    stdio: "inherit",
  },
);

// Loaded through Vite, which every TanStack template has, as its dev server
// loads it: TypeScript, JSON imports and `#/` imports resolve as in the app.
// No config file, so none of the app's plugins: only this one module graph.
const PROBE = `
import { createServer } from "vite";

const vite = await createServer({
  configFile: false,
  root: process.cwd(),
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
const { valMcpMetadata, valMcpRoute } = await vite.ssrLoadModule(
  "/src/val/mcp.server.ts",
);

const addresses = [
  "https://5415389.valstart.dev",
  "https://c110109f8a3f--5415389.valstart.dev",
  "https://www.example.com",
];
const results = [];
for (const address of addresses) {
  const host = new URL(address).host;
  const metadata = valMcpMetadata
    ? valMcpMetadata.GET(
        new Request(address + "/.well-known/oauth-protected-resource", {
          headers: { host },
        }),
      )
    : new Response("Not found", { status: 404 });
  const mcp = await valMcpRoute(
    new Request(address + "/api/mcp", {
      method: "POST",
      headers: {
        host,
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    }),
  );
  results.push({
    address,
    metadata: {
      status: metadata.status,
      header: metadata.headers.get("val-mcp"),
      body: metadata.status === 200 ? await metadata.json() : await metadata.text(),
    },
    mcp: {
      status: mcp.status,
      header: mcp.headers.get("val-mcp"),
      challenge: mcp.headers.get("www-authenticate"),
      body: await mcp.text(),
    },
  });
}
await vite.close();
console.log("RESULT " + JSON.stringify(results));
`;
fs.writeFileSync(path.join(work, "hosted-mcp-probe.mjs"), PROBE);

/** The environment of a hosted project with no variables set. */
function hostedEnv(extra = {}) {
  const env = { ...process.env };
  for (const name of Object.keys(env)) {
    if (name.startsWith("VAL_")) delete env[name];
  }
  return {
    ...env,
    NODE_ENV: "production",
    VAL_ENV: "app",
    VAL_API_KEY: "hosted-mcp-check",
    VAL_SECRET: "0".repeat(32),
    VAL_PROJECT: "hosted-mcp-check/site",
    VAL_GIT_COMMIT: "0".repeat(40),
    VAL_GIT_BRANCH: "main",
    ...extra,
  };
}

function probe(extra) {
  const output = execFileSync(process.execPath, ["hosted-mcp-probe.mjs"], {
    cwd: work,
    env: hostedEnv(extra),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
  const line = output.split("\n").find((l) => l.startsWith("RESULT "));
  if (!line) throw new Error(`the probe printed no result:\n${output}`);
  return JSON.parse(line.slice("RESULT ".length));
}

const failures = [];
const expect = (ok, message) => {
  if (!ok) failures.push(message);
};

for (const { address, metadata, mcp } of probe({})) {
  const resource = `${address}/api/mcp`;
  expect(
    metadata.status === 200,
    `${address}: /.well-known/oauth-protected-resource answered ${metadata.status}, not 200: ${JSON.stringify(metadata.body)}`,
  );
  if (metadata.status === 200) {
    expect(
      JSON.stringify(metadata.body.authorization_servers) ===
        JSON.stringify(["https://admin.val.build"]),
      `${address}: the metadata names ${JSON.stringify(metadata.body.authorization_servers)}, not https://admin.val.build`,
    );
    expect(
      metadata.body.resource === resource,
      `${address}: the metadata names the resource ${metadata.body.resource}, not ${resource}`,
    );
  }
  expect(
    mcp.status === 401,
    `${address}: /api/mcp with no token answered ${mcp.status}, not 401: ${mcp.body}`,
  );
  expect(
    mcp.challenge?.includes(
      `resource_metadata="${address}/.well-known/oauth-protected-resource"`,
    ) && mcp.challenge?.includes('scope="val:read val:write"'),
    `${address}: /api/mcp's WWW-Authenticate is ${JSON.stringify(mcp.challenge)}`,
  );
}

for (const { address, metadata, mcp } of probe({ VAL_MCP: "off" })) {
  expect(
    mcp.status === 404 && mcp.header === "off",
    `${address}, VAL_MCP=off: /api/mcp answered ${mcp.status} with Val-Mcp: ${mcp.header}, not 404 and off`,
  );
  expect(
    metadata.status === 404 && metadata.header === "off",
    `${address}, VAL_MCP=off: the metadata answered ${metadata.status} with Val-Mcp: ${metadata.header}, not 404 and off`,
  );
}

if (failures.length > 0) {
  console.error(
    `${templatePath}: MCP does not work on Val Build's hosting with no setup:`,
  );
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(
  `${templatePath}: on Val Build's hosting with no variables, MCP asks for a token from admin.val.build at every address, and VAL_MCP=off turns it off`,
);

/**
 * The template's packages, as links, with `@valbuild/*` from `VAL_CHECKOUT`
 * when it is set.
 */
function linkNodeModules(from, to) {
  fs.mkdirSync(to);
  const checkout = process.env.VAL_CHECKOUT
    ? path.resolve(process.env.VAL_CHECKOUT)
    : null;
  for (const entry of fs.readdirSync(from)) {
    if (entry === "@valbuild" && checkout) {
      fs.mkdirSync(path.join(to, entry));
      for (const name of fs.readdirSync(path.join(from, entry))) {
        const fromCheckout = path.join(checkout, "packages", name);
        fs.symlinkSync(
          fs.existsSync(fromCheckout)
            ? fromCheckout
            : fs.realpathSync(path.join(from, entry, name)),
          path.join(to, entry, name),
        );
      }
      continue;
    }
    fs.symlinkSync(
      fs.realpathSync(path.join(from, entry)),
      path.join(to, entry),
    );
  }
}
