import { s, type t } from "../../../val.config";
import { linkSchema } from "../atoms/link.val";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";
import { personFields } from "./person.val";
import { sectionHeaderFields } from "./sectionHeader.val";

/** Team: the people behind it, with photo, role and a few links. */
export const teamSection = s.object({
  type: s.literal("team"),
  ...sectionHeaderFields,
  columns: s
    .enum("3", "4")
    .describe(
      "On a laptop. Four suits photos and names; three suits people with a bio.",
    ),
  people: s
    .array(
      s
        .object({
          ...personFields,
          bio: s.string().multiline().maxLength(200).nullable(),
          links: s
            .array(linkSchema)
            .validate(countBetween(0, 3, "links"))
            .describe("Small links under the name: LinkedIn, a personal site."),
        })
        .preview(({ val }) => ({
          title: val.name,
          subtitle: val.role,
          image: val.photo,
        })),
    )
    .validate(countBetween(1, 24, "people")),
  surface: surfaceSchema,
});

export type TeamSectionSchema = t.inferSchema<typeof teamSection>;
