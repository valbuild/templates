import type { PricingSectionSchema } from "./pricingSection.val";
import { Section } from "../base/Section";
import { SectionHeader } from "../base/SectionHeader";
import { Stack } from "../base/Stack";
import { Grid, type GridColumns } from "../base/Grid";
import { Card, CardBody } from "../base/Card";
import { Heading } from "../typography/Heading";
import { Text } from "../typography/Text";
import { Caption } from "../typography/Caption";
import { Tag } from "../atoms/Tag";
import { LinkButton } from "../atoms/LinkButton";
import { hrefOf } from "../atoms/hrefOf";
import { cn } from "../../utils/cn";

export function PricingSection({
  eyebrow,
  title,
  intro,
  plans,
  note,
  surface,
}: PricingSectionSchema) {
  const columns = Math.min(Math.max(plans.length, 1), 4) as GridColumns;
  return (
    <Section surface={surface}>
      <Stack gap="lg">
        <SectionHeader eyebrow={eyebrow} title={title} intro={intro} />
        <Grid
          columns={columns}
          className={cn(plans.length === 1 && "max-w-[26rem]")}
        >
          {plans.map((plan, index) => (
            // The highlighted plan is drawn on the brand surface: its text,
            // tag and button all switch to what reads there.
            <Card key={index} surface={plan.highlight ? "brand" : undefined}>
              <CardBody className="gap-5">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Heading level={3} size="xs">
                      {plan.name}
                    </Heading>
                    {plan.highlight && <Tag>{plan.highlight}</Tag>}
                  </div>
                  {plan.description && (
                    <Text size="sm" tone="muted">
                      {plan.description}
                    </Text>
                  )}
                </div>
                <p className="flex items-baseline gap-2">
                  <span className="font-heading text-(length:--step-4) leading-none [font-weight:var(--heading-weight)]">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-(length:--step-minus-1) text-fg-muted">
                      {plan.period}
                    </span>
                  )}
                </p>
                {plan.features.length > 0 && (
                  <ul className="flex flex-col gap-2 border-t border-border pt-5">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex gap-2">
                        <span aria-hidden className="text-link">
                          ✓
                        </span>
                        <Text size="sm">{feature}</Text>
                      </li>
                    ))}
                  </ul>
                )}
                {plan.button && (
                  <LinkButton
                    href={hrefOf(plan.button)}
                    variant={plan.button.variant}
                    className="mt-auto w-full"
                  >
                    {plan.button.label}
                  </LinkButton>
                )}
              </CardBody>
            </Card>
          ))}
        </Grid>
        {note && <Caption>{note}</Caption>}
      </Stack>
    </Section>
  );
}
