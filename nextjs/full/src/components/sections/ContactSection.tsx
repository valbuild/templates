import { val } from "../../../val.config";
import type { ContactSectionSchema } from "./contactSection.val";
import { Section } from "../base/Section";
import { SectionHeader } from "../base/SectionHeader";
import { Stack } from "../base/Stack";
import { Media } from "../atoms/Media";
import { Text } from "../typography/Text";
import { TextLink } from "../typography/TextLink";
import { cn } from "../../utils/cn";

function Block({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-body text-(length:--step-minus-1) font-semibold text-fg-muted">
        {label}
      </h3>
      {children}
    </div>
  );
}

export function ContactSection({
  eyebrow,
  title,
  intro,
  address,
  mapLink,
  email,
  phone,
  hours,
  image,
  surface,
  priority,
}: ContactSectionSchema & {
  /**
   * In view when the page opens -- the page's first section -- so its images
   * load first instead of lazily. See `Media`.
   */
  priority?: boolean;
}) {
  const details = (
    <div
      className={cn(
        "grid gap-8",
        image ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
      )}
    >
      {address && (
        <Block label="Address">
          <address className="whitespace-pre-line not-italic">
            {address}
          </address>
          {mapLink && (
            <TextLink href={mapLink} className="text-(length:--step-minus-1)">
              Open in maps →
            </TextLink>
          )}
        </Block>
      )}
      {(email || phone) && (
        <Block label="Contact">
          {email && (
            <TextLink href={`mailto:${val.raw(email)}`}>{email}</TextLink>
          )}
          {phone && (
            <TextLink href={`tel:${val.raw(phone).replace(/[^+\d]/g, "")}`}>
              {phone}
            </TextLink>
          )}
        </Block>
      )}
      {hours.length > 0 && (
        <Block label="Opening hours">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
            {hours.map((row, index) => (
              <div key={index} className="contents">
                <dt>
                  <Text>{row.days}</Text>
                </dt>
                <dd>
                  <Text tone="muted">{row.time}</Text>
                </dd>
              </div>
            ))}
          </dl>
        </Block>
      )}
    </div>
  );
  return (
    <Section surface={surface}>
      <Stack gap="lg">
        <SectionHeader eyebrow={eyebrow} title={title} intro={intro} />
        {image ? (
          <div className="grid items-start gap-gap lg:grid-cols-2">
            {details}
            <Media
              media={{ type: "image", image }}
              aspect="landscape"
              priority={priority}
            />
          </div>
        ) : (
          details
        )}
      </Stack>
    </Section>
  );
}
