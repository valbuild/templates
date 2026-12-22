import type { TeamSectionSchema } from "./teamSection.val";
import { Section } from "../base/Section";
import { SectionHeader } from "../base/SectionHeader";
import { Stack } from "../base/Stack";
import { Grid } from "../base/Grid";
import { Cluster } from "../base/Cluster";
import { Avatar } from "../atoms/Avatar";
import { hrefOf } from "../atoms/hrefOf";
import { Heading } from "../typography/Heading";
import { Text } from "../typography/Text";
import { TextLink } from "../typography/TextLink";

export function TeamSection({
  eyebrow,
  title,
  intro,
  columns,
  people,
  surface,
  priority,
}: TeamSectionSchema & {
  /**
   * In view when the page opens -- the page's first section -- so its images
   * load first instead of lazily. See `Media`.
   */
  priority?: boolean;
}) {
  return (
    <Section surface={surface}>
      <Stack gap="lg">
        <SectionHeader eyebrow={eyebrow} title={title} intro={intro} />
        <ul>
          <Grid columns={columns === "4" ? 4 : 3} gap="lg">
            {people.map((person, index) => (
              <li key={index} className="flex flex-col gap-4">
                <Avatar
                  name={person.name}
                  photo={person.photo}
                  size="lg"
                  priority={priority}
                />
                <div className="flex flex-col gap-1">
                  <Heading level={3} size="xs">
                    {person.name}
                  </Heading>
                  {person.role && (
                    <Text size="sm" tone="muted">
                      {person.role}
                    </Text>
                  )}
                </div>
                {person.bio && <Text size="sm">{person.bio}</Text>}
                {person.links.length > 0 && (
                  <Cluster gap="sm" className="text-(length:--step-minus-1)">
                    {person.links.map((link, linkIndex) => (
                      <TextLink key={linkIndex} href={hrefOf(link)}>
                        {link.label}
                      </TextLink>
                    ))}
                  </Cluster>
                )}
              </li>
            ))}
          </Grid>
        </ul>
      </Stack>
    </Section>
  );
}
