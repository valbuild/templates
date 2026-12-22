import type { CallToActionSectionSchema } from "./callToActionSection.val";
import { Section } from "../base/Section";
import { Cluster } from "../base/Cluster";
import { Heading } from "../typography/Heading";
import { Text } from "../typography/Text";
import { LinkButton } from "../atoms/LinkButton";
import { hrefOf } from "../atoms/hrefOf";
import { cn } from "../../utils/cn";

export function CallToActionSection({
  title,
  text,
  buttons,
  layout,
  surface,
}: CallToActionSectionSchema) {
  const split = layout === "split";
  return (
    <Section surface={surface} compact={split}>
      <div
        className={cn(
          "flex flex-col gap-6",
          split
            ? "sm:flex-row sm:items-center sm:justify-between"
            : "items-center text-center",
        )}
      >
        <div
          className={cn(
            "flex max-w-[40rem] flex-col gap-2",
            !split && "items-center",
          )}
        >
          <Heading level={2} size={split ? "md" : "lg"}>
            {title}
          </Heading>
          {text && (
            <Text size={split ? "md" : "lg"} tone="muted">
              {text}
            </Text>
          )}
        </div>
        <Cluster justify={split ? "start" : "center"} className="shrink-0">
          {buttons.map((button, index) => (
            <LinkButton
              key={index}
              href={hrefOf(button)}
              variant={button.variant}
              size={split ? "md" : "lg"}
            >
              {button.label}
            </LinkButton>
          ))}
        </Cluster>
      </div>
    </Section>
  );
}
