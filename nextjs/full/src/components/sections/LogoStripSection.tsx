import type { LogoStripSectionSchema } from "./logoStripSection.val";
import { Section } from "../base/Section";
import { Stack } from "../base/Stack";
import { Cluster } from "../base/Cluster";
import { Logo } from "../atoms/Logo";
import { Link } from "../atoms/Link";
import { Eyebrow } from "../typography/Eyebrow";
import { Text } from "../typography/Text";

export function LogoStripSection({
  eyebrow,
  title,
  intro,
  logos,
  surface,
}: LogoStripSectionSchema) {
  return (
    <Section surface={surface}>
      <Stack gap="md" className="items-center text-center">
        {(eyebrow || title || intro) && (
          <div className="flex max-w-[40rem] flex-col items-center gap-2">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            {title && (
              // A label rather than a headline: the logos are the content.
              <h2 className="font-body text-(length:--step-0) font-semibold text-fg-muted">
                {title}
              </h2>
            )}
            {intro && (
              <Text size="sm" tone="muted">
                {intro}
              </Text>
            )}
          </div>
        )}
        <Cluster
          as="ul"
          gap="lg"
          justify="center"
          className="gap-y-6 text-fg-muted"
        >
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
      </Stack>
    </Section>
  );
}
