import { s, c, type t } from "../../val.config";
import { linkSchema, externalHrefSchema } from "../components/atoms/link.val";

const linkWithPreview = linkSchema.preview(({ val }) => ({
  title: val.label,
  subtitle: val.type === "file" ? val.file.path : val.href,
}));

export const footerSchema = s.object({
  tagline: s
    .string()
    .maxLength(160)
    .nullable()
    .describe("One sentence under the logo. Leave empty for none."),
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
          subtitle: `${val.links.length} links`,
        })),
    )
    .describe("Up to four columns of links. With none, the footer is one row."),
  social: s
    .array(
      s.object({
        platform: s
          .enum(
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
          )
          .describe("Picks the icon and what screen readers say."),
        href: externalHrefSchema.describe("The full address of the profile."),
      }),
    )
    .describe("Icons that link to your profiles."),
  contact: s
    .object({
      email: s
        .string()
        .nullable()
        .describe("Shown as a link that opens a new email."),
      phone: s
        .string()
        .nullable()
        .describe("Shown as a link that calls it on phones."),
      address: s
        .string()
        .nullable()
        .describe("The postal or visiting address, on one line."),
      companyNumber: s
        .string()
        .nullable()
        .describe("As it should read, e.g. 'Org. no. 912 345 678'."),
    })
    .describe("Fill in only what you want shown."),
  copyright: s
    .string()
    .nullable()
    .describe(
      "Who holds the copyright. Empty: the site's name. The year is added for you.",
    ),
  legal: s
    .array(linkWithPreview)
    .describe("Privacy, cookies, terms: small links in the bottom row."),
  poweredBy: s.boolean().describe("Show 'Built with Val'."),
});

export type FooterSchema = t.inferSchema<typeof footerSchema>;

export default c.define("/src/content/footer.val.ts", footerSchema, {
  tagline: "Content as code, edited like a website.",
  columns: [
    {
      heading: "Explore",
      links: [
        { type: "internal", label: "Home", href: "/" },
        // val:blog:start
        { type: "internal", label: "Blog", href: "/blog" },
        // val:blog:end
        // val:docs:start
        { type: "internal", label: "Docs", href: "/docs" },
        // val:docs:end
      ],
    },
    {
      heading: "Val",
      links: [
        {
          type: "external",
          label: "Documentation",
          href: "https://val.build/docs",
        },
        {
          type: "external",
          label: "GitHub",
          href: "https://github.com/valbuild/val",
        },
      ],
    },
  ],
  social: [{ platform: "github", href: "https://github.com/valbuild/val" }],
  contact: { email: null, phone: null, address: null, companyNumber: null },
  copyright: null,
  legal: [],
  poweredBy: true,
});
