import { AnySection } from "../sections/AnySection";
import type { HomeSectionSchema } from "./homeSection.val";
import { sectionFeature } from "./sectionFeature";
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
    return (
      // Marked as the blog's, so the setup assistant's preview can hide it
      // when the blog is taken out (`theme/setupPreview.tsx`). `contents`:
      // the wrapper adds no box of its own.
      <div data-val-feature="blog" className="contents">
        <LatestPostsSection {...section} priority={priority} />
      </div>
    );
  }
  // val:blog:end
  const rendered = <AnySection section={section} priority={priority} />;
  // An ordinary section that leads only into a feature's pages is that
  // feature's, for the preview to hide with it (`sectionFeature.ts`).
  const feature = "buttons" in section ? sectionFeature(section) : null;
  return feature === null ? (
    rendered
  ) : (
    <div data-val-feature={feature} className="contents">
      {rendered}
    </div>
  );
}
