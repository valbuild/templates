import headerVal from "../content/header.val";
import { useVal } from "../val/val.hooks";
import type { Mode } from "../theme/types";
import { SiteHeader } from "./layout/SiteHeader";
import ThemeToggle from "./ThemeToggle";

/**
 * The header of every page: `SiteHeader` with this site's content
 * (`src/content/header.val.ts`) and the light/dark switch.
 *
 * `name` is the site's name from `src/content/site.val.ts`, as `useVal` gives
 * it: rendered as text, so an editor clicks it to rename the site.
 */
export default function Header({
  name,
  mode,
  toggle,
}: {
  name: string;
  mode: Mode;
  toggle: boolean;
}) {
  const header = useVal(headerVal);
  return (
    <SiteHeader
      name={name}
      header={header}
      mode={mode}
      toggle={toggle ? <ThemeToggle /> : null}
    />
  );
}
