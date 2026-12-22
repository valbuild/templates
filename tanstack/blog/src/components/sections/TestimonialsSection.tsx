import type { TestimonialsSectionSchema } from "./testimonialsSection.val";
import { Section } from "../base/Section";
import { SectionHeader } from "../base/SectionHeader";
import { Stack } from "../base/Stack";
import { Grid } from "../base/Grid";
import { Card, CardBody } from "../base/Card";
import { Carousel } from "../base/Carousel";
import { Avatar } from "../atoms/Avatar";
import { Text } from "../typography/Text";
import { cn } from "../../utils/cn";

type Testimonial = TestimonialsSectionSchema["testimonials"][number];

/** The quote, then who said it: `<figure>`, `<blockquote>`, `<figcaption>`. */
function Quote({
  testimonial,
  large = false,
  priority = false,
}: {
  testimonial: Testimonial;
  large?: boolean;
  priority?: boolean;
}) {
  const { quote, name, role, company, photo } = testimonial;
  const about = [role, company].filter(Boolean).join(", ");
  return (
    <figure
      className={cn(
        "flex h-full flex-col gap-6",
        large && "mx-auto max-w-[48rem] items-center text-center",
      )}
    >
      <blockquote
        className={cn(
          "flex-1 font-heading text-pretty before:content-['“'] after:content-['”']",
          large
            ? "text-(length:--step-3) leading-[1.25]"
            : "text-(length:--step-1) leading-[1.45]",
        )}
      >
        {quote}
      </blockquote>
      <figcaption
        className={cn("flex items-center gap-3", large && "flex-col")}
      >
        <Avatar
          name={name}
          photo={photo}
          size={large ? "md" : "sm"}
          priority={priority}
        />
        <div>
          <Text size="sm" className="font-semibold">
            {name}
          </Text>
          {about && (
            <Text size="sm" tone="muted">
              {about}
            </Text>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection({
  eyebrow,
  title,
  intro,
  layout,
  testimonials,
  surface,
  priority,
}: TestimonialsSectionSchema & {
  /**
   * In view when the page opens -- the page's first section -- so its images
   * load first instead of lazily. See `Media`.
   */
  priority?: boolean;
}) {
  const [first] = testimonials;
  return (
    <Section surface={surface}>
      <Stack gap="lg">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          intro={intro}
          align={testimonials.length === 1 ? "center" : "start"}
        />
        {testimonials.length === 1 && first ? (
          <Quote testimonial={first} large priority={priority} />
        ) : layout === "carousel" ? (
          <Carousel label={title}>
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="h-full">
                <CardBody>
                  <Quote
                    testimonial={testimonial}
                    // Only the first slides are in view; the rest are scrolled to.
                    priority={priority && index < 2}
                  />
                </CardBody>
              </Card>
            ))}
          </Carousel>
        ) : (
          <Grid
            columns={
              testimonials.length % 2 === 0 && testimonials.length < 6 ? 2 : 3
            }
          >
            {testimonials.map((testimonial, index) => (
              <Card key={index}>
                <CardBody>
                  <Quote testimonial={testimonial} priority={priority} />
                </CardBody>
              </Card>
            ))}
          </Grid>
        )}
      </Stack>
    </Section>
  );
}
