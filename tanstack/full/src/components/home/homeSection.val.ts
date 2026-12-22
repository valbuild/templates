import type { SelectorOfSchema } from "@valbuild/core";
import { s, type t } from "../../../val.config";
import { accordionSection } from "../sections/accordionSection.val";
import { sectionListPreview } from "../sections/anySection.val";
import { cardGridSection } from "../sections/cardGridSection.val";
import { heroSection } from "../sections/heroSection.val";
import { imageTextSection } from "../sections/imageTextSection.val";
import { mediaCarouselSection } from "../sections/mediaCarouselSection.val";
import { titleTextSection } from "../sections/titleTextSection.val";
import { logoStripSection } from "../sections/logoStripSection.val";
import { statsSection } from "../sections/statsSection.val";
import { stepsSection } from "../sections/stepsSection.val";
import { testimonialsSection } from "../sections/testimonialsSection.val";
import { teamSection } from "../sections/teamSection.val";
import { pricingSection } from "../sections/pricingSection.val";
import { contactSection } from "../sections/contactSection.val";
import { callToActionSection } from "../sections/callToActionSection.val";
// val:blog:start
import { latestPostsSection } from "../blog/latestPostsSection.val";
// val:blog:end

/*
 * The front page's sections: every shared section, and the ones only this
 * site has, which read its own content (Latest posts reads the blog). The
 * shared list (`anySection`) is left as it is — it is the same file in every
 * template — and this one is built beside it.
 */
export const homeSection = s.discriminatedUnion(
  "type",
  heroSection,
  logoStripSection,
  // val:blog:start
  latestPostsSection,
  // val:blog:end
  titleTextSection,
  imageTextSection,
  statsSection,
  cardGridSection,
  stepsSection,
  testimonialsSection,
  mediaCarouselSection,
  teamSection,
  pricingSection,
  accordionSection,
  contactSection,
  callToActionSection,
);

export type HomeSectionSchema = t.inferSchema<typeof homeSection>;

export const homeSectionPreview = ({
  val,
}: {
  val: SelectorOfSchema<typeof homeSection>;
}) => {
  // val:blog:start
  if (val.type === "latest-posts") {
    return {
      title: val.title,
      subtitle: `The ${val.count} newest posts`,
      image: null,
    };
  }
  // val:blog:end
  return sectionListPreview({ val });
};
