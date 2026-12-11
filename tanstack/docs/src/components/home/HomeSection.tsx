import { AnySection } from "../sections/AnySection";
import type { HomeSectionSchema } from "./homeSection.val";
import { sectionFeature } from "./sectionFeature";

/** `priority` for the page's first section; see `AnySection`. */
export function HomeSection({
  section,
  priority = false,
}: {
  section: HomeSectionSchema;
  priority?: boolean;
}) {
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
