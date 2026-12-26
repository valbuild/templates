import { val } from "../../../val.config";
import { RouterLink, ValImage } from "../../framework";
import type { Mode } from "../../theme/types";
import { cn } from "../../utils/cn";
import type { SiteHeaderSchema } from "./siteHeader.val";

/*
 * Which of the two logos shows, by the site's mode and a visitor's toggle
 * (`data-theme` on <html>, which wins). Written out whole so Tailwind finds
 * every class; a variant's selector is more specific than the base class, so
 * the order of the rules does not matter.
 */
const LIGHT_LOGO: Record<Mode, string> = {
  light: "block [:root[data-theme=dark]_&]:hidden",
  dark: "hidden [:root[data-theme=light]_&]:block",
  system:
    "block dark:[:root:not([data-theme=light])_&]:hidden [:root[data-theme=dark]_&]:hidden",
};
const DARK_LOGO: Record<Mode, string> = {
  light: "hidden [:root[data-theme=dark]_&]:block",
  dark: "block [:root[data-theme=light]_&]:hidden",
  system:
    "hidden dark:[:root:not([data-theme=light])_&]:block [:root[data-theme=dark]_&]:block",
};

const NAME_CLASS =
  "font-heading text-(length:--step-1) [font-weight:var(--heading-weight)] [letter-spacing:var(--heading-tracking)] [text-transform:var(--heading-case)] text-fg";

/**
 * The site's logo, its name, or both, linking to the front page.
 *
 * `name` is the site's name as `useVal` or `fetchVal` gives it: rendered as
 * text, so an editor clicks it to rename the site. `mode` is the theme's, so
 * a dark-mode logo shows exactly when the page is dark.
 */
export function SiteLogo({
  name,
  logo,
  mode,
  className,
}: {
  name: string;
  logo: SiteHeaderSchema["logo"];
  mode: Mode;
  className?: string;
}) {
  const showName = logo === null || val.raw(logo.showName);
  return (
    <RouterLink
      href="/"
      className={cn("flex shrink-0 items-center gap-3 no-underline", className)}
    >
      {logo !== null && (
        <>
          <ValImage
            src={logo.light}
            className={cn(
              "h-10 w-auto",
              logo.dark !== null ? LIGHT_LOGO[mode] : "block",
            )}
            alt={showName ? "" : val.raw(name)}
            loading="eager"
          />
          {logo.dark !== null && (
            <ValImage
              src={logo.dark}
              className={cn("h-10 w-auto", DARK_LOGO[mode])}
              alt={showName ? "" : val.raw(name)}
              loading="eager"
            />
          )}
        </>
      )}
      {showName && <span className={NAME_CLASS}>{name}</span>}
    </RouterLink>
  );
}
