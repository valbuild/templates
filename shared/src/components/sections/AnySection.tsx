import type { AnySectionSchema } from "./anySection.val";
import { HeroSection } from "./HeroSection";
import { TitleTextSection } from "./TitleTextSection";
import { ImageTextSection } from "./ImageTextSection";
import { CardGridSection } from "./CardGridSection";
import { MediaCarouselSection } from "./MediaCarouselSection";
import { AccordionSection } from "./AccordionSection";
import { LogoStripSection } from "./LogoStripSection";
import { StatsSection } from "./StatsSection";
import { StepsSection } from "./StepsSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { TeamSection } from "./TeamSection";
import { PricingSection } from "./PricingSection";
import { ContactSection } from "./ContactSection";
import { CallToActionSection } from "./CallToActionSection";

/**
 * One section of a page, whichever type it is.
 *
 * Pass `priority` for the page's first section: it is in view when the page
 * opens, so its media loads first rather than lazily. Every other section's
 * media waits until it is scrolled near.
 */
export function AnySection({
  section,
  priority = false,
}: {
  section: AnySectionSchema;
  priority?: boolean;
}) {
  if (section.type === "hero") {
    return <HeroSection {...section} />;
  } else if (section.type === "title-text") {
    return <TitleTextSection {...section} />;
  } else if (section.type === "image-text") {
    return <ImageTextSection {...section} priority={priority} />;
  } else if (section.type === "card-grid") {
    return <CardGridSection {...section} priority={priority} />;
  } else if (section.type === "media-carousel") {
    return <MediaCarouselSection {...section} priority={priority} />;
  } else if (section.type === "accordion") {
    return <AccordionSection {...section} />;
  } else if (section.type === "logo-strip") {
    return <LogoStripSection {...section} />;
  } else if (section.type === "stats") {
    return <StatsSection {...section} />;
  } else if (section.type === "steps") {
    return <StepsSection {...section} />;
  } else if (section.type === "testimonials") {
    return <TestimonialsSection {...section} priority={priority} />;
  } else if (section.type === "team") {
    return <TeamSection {...section} priority={priority} />;
  } else if (section.type === "pricing") {
    return <PricingSection {...section} />;
  } else if (section.type === "contact") {
    return <ContactSection {...section} priority={priority} />;
  } else if (section.type === "call-to-action") {
    return <CallToActionSection {...section} />;
  } else {
    const exhaustiveCheck: never = section;
    console.error("Unhandled section type", exhaustiveCheck);
    return null;
  }
}
