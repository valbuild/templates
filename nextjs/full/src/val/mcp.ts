import "server-only";
import { initValMcp } from "@valbuild/next/server";
import prettier from "prettier";
import { config } from "../../val.config";
import valModules from "../../val.modules";
import prettierOptions from "../../.prettierrc.json";
import { valImageTools } from "./mcp.images";

/**
 * Val's content tools, ready to mount on an MCP transport.
 *
 * Separate from `val.server.ts` because the two share nothing but the modules:
 * the API router serves the Studio in a browser, and this serves an agent that
 * has none. The formatter is passed to both for the same reason — a patch
 * written to disk in local dev should come out formatted the way this repo
 * formats everything else, whichever path wrote it.
 *
 * The transport itself is in `src/app/api/mcp/route.ts`. Everything
 * security-relevant is here and in `@valbuild/mcp`: which requests may reach
 * the tools at all, and whose credential they carry.
 */
const { valMcpAuthorize, valMcpTools, valMcpMetadata } = initValMcp(
  valModules,
  config,
  {
    extraTools: valImageTools,
    formatter: (code: string, filePath: string) => {
      return prettier.format(code, {
        filepath: filePath,
        ...prettierOptions,
      } satisfies prettier.Options);
    },
    // No `oauth` here, on purpose: where to authorize is not this file's to
    // decide. Deployed, the endpoint reads `VAL_OAUTH_ISSUER` and
    // `VAL_MCP_RESOURCE`; with neither -- local development -- it works
    // without auth, on localhost only. `VAL_MCP=off` turns it off. README.md,
    // "Deploying it", has the details.
  },
);

export { valMcpAuthorize, valMcpTools, valMcpMetadata };
