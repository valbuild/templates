import { val } from "../../../val.config";
import type { Mode } from "../../theme/types";
import { cn } from "../../utils/cn";
import { hrefOf } from "../atoms/hrefOf";
import { Link } from "../atoms/Link";
import { Container } from "../base/Container";
import type { SiteFooterSchema } from "./siteFooter.val";
import type { SiteHeaderSchema } from "./siteHeader.val";
import { SiteLogo } from "./SiteLogo";
import { SOCIAL_LABEL, SocialIcon } from "./SocialIcon";

const SMALL = "font-body text-(length:--step-minus-1) text-fg-muted";
const SMALL_LINK = "text-fg-muted no-underline hover:text-fg";

function SocialLinks({ social }: { social: SiteFooterSchema["social"] }) {
  if (social.length === 0) return null;
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {social.map((profile, index) => {
        const platform = val.raw(profile.platform);
        return (
          <li key={index}>
            <a
              href={val.raw(profile.href)}
              {...val.attrs(profile)}
              aria-label={SOCIAL_LABEL[platform]}
              rel="me noopener"
              className="block text-fg-muted transition-colors hover:text-fg"
            >
              <SocialIcon platform={platform} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Email and phone as links, the rest as text; only what is filled in. */
function Contact({ contact }: { contact: SiteFooterSchema["contact"] }) {
  const { email, phone, address, companyNumber } = contact;
  if (!email && !phone && !address && !companyNumber) return null;
  return (
    <address className={cn(SMALL, "flex flex-col gap-1 not-italic")}>
      {email && (
        <Link href={`mailto:${val.raw(email)}`} className={SMALL_LINK}>
          {email}
        </Link>
      )}
      {phone && (
        <Link
          href={`tel:${val.raw(phone).replace(/[^+\d]/g, "")}`}
          className={SMALL_LINK}
        >
          {phone}
        </Link>
      )}
      {address && <span>{address}</span>}
      {companyNumber && <span>{companyNumber}</span>}
    </address>
  );
}

/** The bottom row: ©, the legal links, `end` (if any) and "Built with". */
function BottomRow({
  holder,
  legal,
  builtWith,
  end,
}: {
  holder: string;
  legal: SiteFooterSchema["legal"];
  builtWith: string | null;
  end?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        SMALL,
        "flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:flex-wrap sm:items-center",
      )}
    >
      <p>
        &copy; {new Date().getFullYear()} {holder}
      </p>
      {legal.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {legal.map((link, index) => (
            <li key={index}>
              <Link href={hrefOf(link)} className={SMALL_LINK}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:ml-auto">
        {end}
        {builtWith !== null && (
          <p>
            <a href="https://val.build" className={SMALL_LINK}>
              {builtWith}
            </a>
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * The footer of every page, from `src/content/footer.val.ts`.
 *
 * One row when it has no columns and no tagline; otherwise the logo, tagline,
 * contact and social links beside the columns, over the bottom row. The logo
 * is the header's (`logo`), and the copyright falls back to the site's name.
 * `builtWith` is the "Built with Val + …" line for the framework.
 */
export function SiteFooter({
  name,
  footer,
  logo,
  mode,
  builtWith,
}: {
  name: string;
  footer: SiteFooterSchema;
  logo: SiteHeaderSchema["logo"];
  mode: Mode;
  builtWith: string;
}) {
  const holder = footer.copyright ?? name;
  const poweredBy = val.raw(footer.poweredBy) ? builtWith : null;
  const full = footer.columns.length > 0 || footer.tagline !== null;
  if (!full) {
    return (
      <footer data-surface="muted" className="mt-auto border-t border-border">
        <Container className="flex flex-col gap-4 py-10">
          <Contact contact={footer.contact} />
          <BottomRow
            holder={holder}
            legal={footer.legal}
            builtWith={poweredBy}
            end={<SocialLinks social={footer.social} />}
          />
        </Container>
      </footer>
    );
  }
  return (
    <footer data-surface="muted" className="mt-auto border-t border-border">
      <Container className="flex flex-col gap-10 py-14">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div className="flex flex-col gap-4">
            <SiteLogo name={name} logo={logo} mode={mode} />
            {footer.tagline !== null && (
              <p className="max-w-sm font-body text-(length:--step-0) text-fg-muted">
                {footer.tagline}
              </p>
            )}
            <Contact contact={footer.contact} />
            <SocialLinks social={footer.social} />
          </div>
          {footer.columns.length > 0 && (
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
              {footer.columns.map((column, index) => (
                <nav key={index} aria-label={val.raw(column.heading)}>
                  <p className="mb-3 font-body text-(length:--step-minus-1) font-semibold text-fg">
                    {column.heading}
                  </p>
                  <ul className="flex flex-col gap-2">
                    {column.links.map((link, linkIndex) => (
                      <li key={linkIndex}>
                        <Link
                          href={hrefOf(link)}
                          className={cn(SMALL, SMALL_LINK)}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          )}
        </div>
        <div className="border-t border-border pt-6">
          <BottomRow
            holder={holder}
            legal={footer.legal}
            builtWith={poweredBy}
          />
        </div>
      </Container>
    </footer>
  );
}
