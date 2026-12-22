import type { LogoStripSectionSchema } from "./logoStripSection.val";
import { Section } from "../base/Section";
import { Stack } from "../base/Stack";
import { Cluster } from "../base/Cluster";
import { Logo } from "../atoms/Logo";
import { Link } from "../atoms/Link";

export function LogoStripSection({
  title,
  logos,
  surface,
}: LogoStripSectionSchema) {
  return (
    <Section surface={surface}>
      <Stack gap="md" className="items-center text-center">
        {title && (
          // A label rather than a headline: the logos are the content.
          <h2 className="font-body text-(length:--step-0) font-semibold text-fg-muted">
            {title}
          </h2>
        )}
        <ul aria-label={title ? undefined : "Logos"}>
          <Cluster gap="lg" justify="center" className="gap-y-6 text-fg-muted">
            {logos.map((logo, index) => (
              <li key={index} className="flex">
                {logo.href ? (
                  <Link
                    href={logo.href}
                    className="transition-colors hover:text-fg"
                  >
                    <Logo logo={logo.logo} label={logo.name} />
                  </Link>
                ) : (
                  <Logo logo={logo.logo} label={logo.name} />
                )}
              </li>
            ))}
          </Cluster>
        </ul>
      </Stack>
    </Section>
  );
}
