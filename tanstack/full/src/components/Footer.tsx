import footerVal from "../content/footer.val";
import headerVal from "../content/header.val";
import { useVal } from "../val/val.hooks";
import type { Mode } from "../theme/types";
import { SiteFooter } from "./layout/SiteFooter";

/**
 * The footer of every page: `SiteFooter` with this site's content
 * (`src/content/footer.val.ts`, and the header's logo).
 */
export default function Footer({ name, mode }: { name: string; mode: Mode }) {
  const footer = useVal(footerVal);
  const { logo } = useVal(headerVal);
  return (
    <SiteFooter
      name={name}
      footer={footer}
      logo={logo}
      mode={mode}
      builtWith="Built with Val + TanStack Start"
    />
  );
}
