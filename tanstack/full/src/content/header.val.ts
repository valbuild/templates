import { s, c, type t } from "../../val.config";
import imagesVal from "../media/images.val";
import { linkSchema } from "../components/atoms/link.val";
import { linkButtonSchema } from "../components/atoms/linkButton.val";
import { externalHrefSchema } from "../components/atoms/link.val";

const label = s.string().maxLength(40);

const menuItemSchema = s.discriminatedUnion(
  "type",
  s.object({ type: s.literal("internal"), label, href: s.route() }),
  s.object({ type: s.literal("external"), label, href: externalHrefSchema }),
  s.object({
    type: s.literal("group"),
    label: label.describe("The menu entry that opens the group."),
    items: s
      .array(linkSchema)
      .describe("The links in the dropdown. One level only."),
  }),
);

export const headerSchema = s.object({
  logo: s
    .object({
      light: s.image(imagesVal).describe("The logo, about 40px tall."),
      dark: s
        .image(imagesVal)
        .nullable()
        .describe("A version for dark mode. Leave empty to use the one above."),
      showName: s.boolean().describe("Show the site's name next to the logo."),
    })
    .nullable()
    .describe("Leave empty to show the site's name as text."),
  menu: s
    .array(
      menuItemSchema.preview(({ val }) => ({
        title: val.label,
        subtitle: val.type === "group" ? `${val.items.length} links` : val.href,
      })),
    )
    .describe(
      "The main menu, in order. On phones it moves into a menu button.",
    ),
  action: linkButtonSchema
    .nullable()
    .describe(
      "A button on the right, such as 'Get started'. Leave empty for none.",
    ),
  announcement: s
    .object({
      text: s
        .string()
        .maxLength(120)
        .describe("One short line above the header."),
      link: linkSchema.nullable().describe("Where 'Read more' goes."),
    })
    .nullable()
    .describe("A bar above the header, on every page. Leave empty for none."),
  align: s
    .enum("left", "centre")
    .describe(
      "Left: logo and menu on one row. Centre: logo in the middle, menu below.",
    ),
  sticky: s.boolean().describe("Keep the header at the top while scrolling."),
});

export type HeaderSchema = t.inferSchema<typeof headerSchema>;

export default c.define("/src/content/header.val.ts", headerSchema, {
  logo: null,
  menu: [
    { type: "internal", label: "Home", href: "/" },
    // val:blog:start
    { type: "internal", label: "Blog", href: "/blog" },
    // val:blog:end
    // val:docs:start
    { type: "internal", label: "Docs", href: "/docs" },
    // val:docs:end
    // val:products:start
    {
      type: "group",
      label: "Products",
      items: [
        {
          type: "internal",
          label: "Example product",
          href: "/products/product-1",
        },
      ],
    },
    // val:products:end
  ],
  action: null,
  announcement: null,
  align: "left",
  sticky: true,
});
