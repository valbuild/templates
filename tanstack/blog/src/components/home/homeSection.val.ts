import type { SelectorOfSchema } from "@valbuild/core";
import { s, type t } from "../../../val.config";
import { accordionSection } from "../sections/accordionSection.val";
import { sectionListPreview } from "../sections/anySection.val";
import { cardGridSection } from "../sections/cardGridSection.val";
import { heroSection } from "../sections/heroSection.val";
import { imageTextSection } from "../sections/imageTextSection.val";
import { mediaCarouselSection } from "../sections/mediaCarouselSection.val";
import { titleTextSection } from "../sections/titleTextSection.val";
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
  // val:blog:start
  latestPostsSection,
  // val:blog:end
  titleTextSection,
  imageTextSection,
  cardGridSection,
  mediaCarouselSection,
  accordionSection,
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
