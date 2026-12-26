import { s, type t } from "../../../val.config";
import imagesVal from "../../media/images.val";
import {
  externalLink,
  fileLink,
  internalLink,
  linkSchema,
} from "../atoms/link.val";
import { linkButtonSchema } from "../atoms/linkButton.val";

const linkPreview = ({ val }: { val: t.inferSchema<typeof linkSchema> }) => ({
  title: val.label,
  subtitle: val.type === "file" ? val.file.path : val.href,
});

/**
 * One entry of the menu: a link (a page, a URL or a file, as `linkSchema`),
 * or a group that opens a dropdown of links. One level only: a group holds
 * links, never groups.
 */
export const menuItemSchema = s.discriminatedUnion(
  "type",
  internalLink,
  externalLink,
  fileLink,
  s.object({
    type: s.literal("group"),
    label: s
      .string()
      .maxLength(40)
      .describe("The menu entry that opens the dropdown."),
    items: s
      .array(linkSchema.preview(linkPreview))
      .describe("The links in the dropdown."),
  }),
);

export type MenuItemSchema = t.inferSchema<typeof menuItemSchema>;

/**
 * The header of every page: the logo or the site's name, the menu, a button,
 * and a bar above it all. The name itself is in `src/content/site.val.ts`.
 */
export const siteHeaderSchema = s.object({
  logo: s
    .object({
      light: s
        .image(imagesVal)
        .describe(
          "The logo: an SVG, or a PNG with a transparent background. It is shown about 40px tall.",
        ),
      dark: s
        .image(imagesVal)
        .nullable()
        .describe(
          "A version for dark mode. Leave it empty to use the one above.",
        ),
      showName: s
        .boolean()
        .describe(
          "Show the site's name next to the logo. Turn it off when the logo already spells it out.",
        ),
    })
    .nullable()
    .describe("Leave it empty to show the site's name as text."),
  menu: s
    .array(
      menuItemSchema.preview(({ val }) => ({
        title: val.label,
        subtitle:
          val.type === "group"
            ? `Dropdown: ${val.items.map((item) => item.label).join(", ")}`
            : val.type === "file"
              ? val.file.path
              : val.href,
      })),
    )
    .describe(
      "The main menu, in order. On phones it folds into a menu button.",
    ),
  action: linkButtonSchema
    .nullable()
    .describe(
      "A button at the right, such as 'Get started'. Leave it empty for none.",
    ),
  announcement: s
    .object({
      text: s
        .string()
        .maxLength(120)
        .describe("One short line, above the header on every page."),
      link: linkSchema
        .nullable()
        .describe("Where the bar's link goes. Leave it empty for no link."),
    })
    .nullable()
    .describe("A bar above the header. Leave it empty for none."),
  align: s
    .enum("left", "centre")
    .describe(
      "Left: the logo and the menu on one row. Centre: the logo in the middle, the menu on a row below it.",
    ),
  sticky: s
    .boolean()
    .describe("Keep the header at the top of the screen while scrolling."),
});

export type SiteHeaderSchema = t.inferSchema<typeof siteHeaderSchema>;
