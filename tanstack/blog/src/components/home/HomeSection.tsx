import { AnySection } from "../sections/AnySection";
import type { HomeSectionSchema } from "./homeSection.val";
// val:blog:start
import { LatestPostsSection } from "../blog/LatestPostsSection";
// val:blog:end

/** `priority` for the page's first section; see `AnySection`. */
export function HomeSection({
  section,
  priority = false,
}: {
  section: HomeSectionSchema;
  priority?: boolean;
}) {
  // val:blog:start
  if (section.type === "latest-posts") {
    return <LatestPostsSection {...section} priority={priority} />;
  }
  // val:blog:end
  return <AnySection section={section} priority={priority} />;
}
