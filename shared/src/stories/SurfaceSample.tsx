import { Heading } from "../components/typography/Heading";
import { Text } from "../components/typography/Text";
import { Eyebrow } from "../components/typography/Eyebrow";
import { TextLink } from "../components/typography/TextLink";
import { Button } from "../components/atoms/Button";
import { Tag } from "../components/atoms/Tag";
import type { Surface } from "../components/base/Section";
import { Stack } from "../components/base/Stack";
import { Cluster } from "../components/base/Cluster";

/**
 * One surface with text, a link, buttons and a tag on it: what the style guide
 * and the Button stories show each surface with. Here rather than in either,
 * so a project can drop the style guide or Storybook and keep the other.
 */
export function SurfaceSample({ surface }: { surface: Surface }) {
  return (
    <div data-surface={surface} className="rounded-theme-lg p-6 sm:p-8">
      <Stack gap="sm" align="start">
        <Eyebrow>{surface} surface</Eyebrow>
        <Heading level={3} size="sm">
          Legible wherever it lands
        </Heading>
        <Text tone="muted">
          Muted text, and <TextLink href="#">a link</TextLink> in running text.
        </Text>
        <Cluster>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Tag>New</Tag>
        </Cluster>
      </Stack>
    </div>
  );
}
