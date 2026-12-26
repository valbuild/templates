import headerVal from "@/content/header.val";
import siteVal from "@/content/site.val";
import type { Mode } from "@/theme/types";
import { fetchVal } from "@/val/val.rsc";
import { SiteHeader } from "./layout/SiteHeader";
import ThemeToggle from "./ThemeToggle";

/**
 * The header of every page: `SiteHeader` with this site's content
 * (`src/content/header.val.ts`, and the name from `src/content/site.val.ts`)
 * and the light/dark switch.
 */
export default async function Header({
  mode,
  toggle,
}: {
  mode: Mode;
  toggle: boolean;
}) {
  const [header, site] = await Promise.all([
    fetchVal(headerVal),
    fetchVal(siteVal),
  ]);
  return (
    <SiteHeader
      name={site.name}
      header={header}
      mode={mode}
      toggle={toggle ? <ThemeToggle /> : null}
    />
  );
}
