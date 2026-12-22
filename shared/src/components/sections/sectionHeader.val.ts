import { s } from "../../../val.config";

/**
 * The three lines most sections open with. Spread into a section's object, so
 * the fields sit at the top of the section in the Studio, in this order.
 */
export const sectionHeaderFields = {
  eyebrow: s
    .string()
    .maxLength(40)
    .nullable()
    .describe("A few words above the title: a category, a theme, “New”."),
  title: s.string().maxLength(120),
  intro: s
    .string()
    .multiline()
    .maxLength(400)
    .nullable()
    .describe("One or two sentences under the title."),
};

/**
 * The same three lines for a section that often stands without a heading, as
 * a band between others (a logo strip, a row of numbers): the title may be
 * left empty. The component then names the section for screen readers some
 * other way.
 */
export const optionalTitleHeaderFields = {
  ...sectionHeaderFields,
  title: s
    .string()
    .maxLength(120)
    .nullable()
    .describe("Empty: no heading, the section is a band between others."),
};
