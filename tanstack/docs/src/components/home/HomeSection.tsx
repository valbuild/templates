import { AnySection } from "../sections/AnySection";
import type { HomeSectionSchema } from "./homeSection.val";

/** `priority` for the page's first section; see `AnySection`. */
export function HomeSection({
  section,
  priority = false,
}: {
  section: HomeSectionSchema;
  priority?: boolean;
}) {
  return <AnySection section={section} priority={priority} />;
}
