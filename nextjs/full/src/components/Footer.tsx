import footerVal from "@/content/footer.val";
import headerVal from "@/content/header.val";
import siteVal from "@/content/site.val";
import type { Mode } from "@/theme/types";
import { fetchVal } from "@/val/val.rsc";
import { SiteFooter } from "./layout/SiteFooter";

/**
 * The footer of every page: `SiteFooter` with this site's content
 * (`src/content/footer.val.ts`, the header's logo and the site's name).
 */
export default async function Footer({ mode }: { mode: Mode }) {
  const [footer, header, site] = await Promise.all([
    fetchVal(footerVal),
    fetchVal(headerVal),
    fetchVal(siteVal),
  ]);
  return (
    <SiteFooter
      name={site.name}
      footer={footer}
      logo={header.logo}
      mode={mode}
      builtWith="Built with Val + Next.js"
    />
  );
}
