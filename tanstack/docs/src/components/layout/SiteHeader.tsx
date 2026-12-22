import { val } from "../../../val.config";
import type { Mode } from "../../theme/types";
import { cn } from "../../utils/cn";
import { hrefOf } from "../atoms/hrefOf";
import { Link } from "../atoms/Link";
import { LinkButton } from "../atoms/LinkButton";
import { Container } from "../base/Container";
import { DesktopMenu, MobileMenu } from "./MainMenu";
import type { SiteHeaderSchema } from "./siteHeader.val";
import { SiteLogo } from "./SiteLogo";

/** The bar above the header: one line, and a link if it has one. */
function Announcement({
  announcement,
}: {
  announcement: NonNullable<SiteHeaderSchema["announcement"]>;
}) {
  return (
    <div data-surface="brand">
      <Container className="py-2 text-center font-body text-(length:--step-minus-1)">
        <span>{announcement.text}</span>
        {announcement.link !== null && (
          <>
            {" "}
            <Link
              href={hrefOf(announcement.link)}
              className="font-semibold underline underline-offset-2"
            >
              {announcement.link.label} →
            </Link>
          </>
        )}
      </Container>
    </div>
  );
}

/**
 * The header of every page, from `src/content/header.val.ts`: the logo or
 * name, the menu (a button and a panel on a phone), the header's button and
 * `toggle` (the light/dark switch, or nothing), and the announcement bar.
 *
 * The framework's own `Header.tsx` reads the content and renders this.
 */
export function SiteHeader({
  name,
  header,
  mode,
  toggle,
}: {
  name: string;
  header: SiteHeaderSchema;
  mode: Mode;
  toggle?: React.ReactNode;
}) {
  const centred = val.raw(header.align) === "centre";
  const action = header.action && (
    <LinkButton href={hrefOf(header.action)} variant={header.action.variant}>
      {header.action.label}
    </LinkButton>
  );
  const logo = <SiteLogo name={name} logo={header.logo} mode={mode} />;
  const tools = (
    <div className="ml-auto flex items-center gap-3">
      {action && <div className="hidden md:block">{action}</div>}
      {toggle}
      <MobileMenu items={header.menu} extra={action} />
    </div>
  );
  return (
    <>
      {header.announcement !== null && (
        <Announcement announcement={header.announcement} />
      )}
      <header
        className={cn(
          "z-50 border-b border-border bg-bg/85 backdrop-blur-lg",
          val.raw(header.sticky) ? "sticky top-0" : "relative",
        )}
      >
        {centred ? (
          <Container className="py-3">
            <div className="flex items-center gap-x-6 md:grid md:grid-cols-[1fr_auto_1fr]">
              <div className="hidden md:block" />
              {logo}
              {tools}
            </div>
            <DesktopMenu items={header.menu} className="justify-center pt-3" />
          </Container>
        ) : (
          <Container className="flex items-center gap-x-8 py-3">
            {logo}
            <DesktopMenu items={header.menu} />
            {tools}
          </Container>
        )}
      </header>
    </>
  );
}
