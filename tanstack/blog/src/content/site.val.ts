import { s, c, type t } from "../../val.config";

/**
 * The site's own name: what the header shows beside the menu, and what a
 * visitor knows the site by.
 *
 * Content, not code, so an editor renames the site in the Studio, and
 * admin.val.build/new writes the name a person gave when the site was made
 * (it edits this module's object as text, so keep it a plain literal).
 */
export const siteSchema = s.object({
  name: s
    .string()
    .minLength(1)
    .maxLength(60)
    .describe("The site's name, as the header shows it."),
});

export type SiteSchema = t.inferSchema<typeof siteSchema>;

export default c.define("/src/content/site.val.ts", siteSchema, {
  name: "Your site",
});
