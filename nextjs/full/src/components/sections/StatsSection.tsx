import type { StatsSectionSchema } from "./statsSection.val";
import { Section } from "../base/Section";
import { SectionHeader } from "../base/SectionHeader";
import { Stack } from "../base/Stack";
import { cn } from "../../utils/cn";
import { Text } from "../typography/Text";
import { Caption } from "../typography/Caption";

export function StatsSection({
  eyebrow,
  title,
  intro,
  stats,
  surface,
}: StatsSectionSchema) {
  return (
    <Section surface={surface}>
      <Stack gap="lg">
        {title && (
          <SectionHeader eyebrow={eyebrow} title={title} intro={intro} />
        )}
        <dl>
          {/* Two by two on a phone: a number is narrow, a column of them is long. */}
          <div
            className={cn(
              "grid grid-cols-2 gap-x-gap gap-y-[calc(var(--space-gap)*2)]",
              { 2: "", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" }[stats.length],
            )}
          >
            {stats.map((stat, index) => (
              // The number comes first to the eye, the label first to a screen reader.
              <div
                key={index}
                className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-5"
              >
                <dt>
                  <Text className="font-semibold">{stat.label}</Text>
                  {stat.detail && (
                    <Caption className="mt-1">{stat.detail}</Caption>
                  )}
                </dt>
                <dd className="font-heading text-(length:--step-5) leading-none [font-weight:var(--heading-weight)] [letter-spacing:var(--heading-tracking)]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </div>
        </dl>
      </Stack>
    </Section>
  );
}
