import { s, type t } from "../../../val.config";
import { externalHrefSchema, linkSchema } from "../atoms/link.val";

const linkWithPreview = linkSchema.preview(({ val }) => ({
  title: val.label,
  subtitle: val.type === "file" ? val.file.path : val.href,
}));

/** The platforms a social link can be to: each has its icon in `SocialIcon`. */
export const SOCIAL_PLATFORMS = [
  "github",
  "linkedin",
  "x",
  "bluesky",
  "mastodon",
  "instagram",
  "facebook",
  "youtube",
  "tiktok",
  "discord",
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

/**
 * The footer of every page. With no columns and no tagline it is one row;
 * with either, the logo and tagline, the columns, and a bottom row.
 */
export const siteFooterSchema = s.object({
  tagline: s
    .string()
    .maxLength(160)
    .nullable()
    .describe(
      "One sentence under the logo, about what the site is. Leave it empty for none.",
    ),
  columns: s
    .array(
      s
        .object({
          heading: s
            .string()
            .maxLength(40)
            .describe("The column's heading, such as 'Company'."),
          links: s.array(linkWithPreview).describe("The links under it."),
        })
        .preview(({ val }) => ({
          title: val.heading,
          subtitle: val.links.map((link) => link.label).join(", "),
        })),
    )
    .validate((columns) =>
      columns.length > 4 ? "At most four columns." : false,
    )
    .describe(
      "Up to four columns of links. With none (and no tagline), the footer is one row.",
    ),
  social: s
    .array(
      s
        .object({
          platform: s
            .enum(...SOCIAL_PLATFORMS)
            .describe("Picks the icon, and what screen readers say."),
          href: externalHrefSchema.describe(
            "The whole address of the profile, starting with https://",
          ),
        })
        .preview(({ val }) => ({ title: val.platform, subtitle: val.href })),
    )
    .describe("Icons that link to your profiles elsewhere."),
  contact: s
    .object({
      email: s
        .string()
        .nullable()
        .describe("Shown as a link that starts an email."),
      phone: s
        .string()
        .nullable()
        .describe("Shown as a link that calls it, on a phone."),
      address: s
        .string()
        .nullable()
        .describe("The postal or visiting address, on one line."),
      companyNumber: s
        .string()
        .nullable()
        .describe("Written as it should read, such as 'Org. no. 912 345 678'."),
    })
    .describe("Fill in only what you want shown; each one is optional."),
  copyright: s
    .string()
    .nullable()
    .describe(
      "Who holds the copyright. Leave it empty to use the site's name. The year is added for you.",
    ),
  legal: s
    .array(linkWithPreview)
    .validate((links) => (links.length > 4 ? "At most four links." : false))
    .describe("Privacy policy, cookies, terms: small links in the bottom row."),
  poweredBy: s.boolean().describe("Show 'Built with Val' in the bottom row."),
});

export type SiteFooterSchema = t.inferSchema<typeof siteFooterSchema>;
