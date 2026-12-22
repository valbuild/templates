import type { StepsSectionSchema } from "./stepsSection.val";
import { Section } from "../base/Section";
import { SectionHeader } from "../base/SectionHeader";
import { Stack } from "../base/Stack";
import { Icon } from "../atoms/Icon";
import { Heading } from "../typography/Heading";
import { Text } from "../typography/Text";
import { cn } from "../../utils/cn";

const ROW: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

export function StepsSection({
  eyebrow,
  title,
  intro,
  layout,
  steps,
  surface,
}: StepsSectionSchema) {
  const row = layout === "row";
  return (
    <Section surface={surface}>
      <Stack gap="lg">
        <SectionHeader eyebrow={eyebrow} title={title} intro={intro} />
        <ol
          className={cn(
            "grid",
            row
              ? cn(
                  "gap-gap",
                  ROW[steps.length] ?? "sm:grid-cols-2 lg:grid-cols-3",
                )
              : "max-w-[44rem]",
          )}
        >
          {steps.map((step, index) => (
            <li
              key={index}
              className={cn(
                "relative flex gap-4",
                row ? "flex-col" : "pb-8 last:pb-0",
              )}
            >
              {!row && index < steps.length - 1 && (
                // The line down to the next step, behind the markers.
                <span
                  aria-hidden
                  className="absolute top-12 bottom-1 left-5 w-px -translate-x-1/2 bg-border"
                />
              )}
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-action font-heading font-semibold text-on-action">
                {step.icon ? (
                  <Icon icon={step.icon} label={`Step ${index + 1}`} />
                ) : (
                  index + 1
                )}
              </span>
              <div className="flex flex-col gap-2 pt-1.5">
                <Heading level={3} size="xs">
                  {step.title}
                </Heading>
                {step.text && (
                  <Text size="sm" tone="muted">
                    {step.text}
                  </Text>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Stack>
    </Section>
  );
}
