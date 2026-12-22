import type { Meta, StoryObj } from "@storybook/react";
import { sampleImage, text } from "../../stories/fixtures";
import { SiteFooter } from "./SiteFooter";
import type { SiteFooterSchema } from "./siteFooter.val";
import { SiteHeader } from "./SiteHeader";
import type { SiteHeaderSchema } from "./siteHeader.val";

const meta = {
  title: "Layout",
  parameters: { pad: false },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The toolbar's light or dark, which the logo follows like the page. */
const modeOf = (globals: Record<string, unknown>) =>
  globals.mode === "dark" ? "dark" : "light";

const logo: SiteHeaderSchema["logo"] = {
  light: sampleImage("logo.svg", 160, 40, "Northwind"),
  dark: sampleImage("logo-dark.svg", 160, 40, "Northwind"),
  showName: false,
};

const menu: SiteHeaderSchema["menu"] = [
  { type: "internal", label: text("Home"), href: text("/") },
  {
    type: "group",
    label: text("Product"),
    items: [
      { type: "internal", label: text("Features"), href: text("/features") },
      { type: "internal", label: text("Pricing"), href: text("/pricing") },
      {
        type: "external",
        label: text("Changelog"),
        href: text("https://val.build"),
      },
    ],
  },
  { type: "internal", label: text("Blog"), href: text("/blog") },
  { type: "internal", label: text("Docs"), href: text("/docs") },
];

const plainHeader: SiteHeaderSchema = {
  logo: null,
  menu: [
    { type: "internal", label: text("Home"), href: text("/") },
    { type: "internal", label: text("Blog"), href: text("/blog") },
    { type: "internal", label: text("Docs"), href: text("/docs") },
  ],
  action: null,
  announcement: null,
  align: "left",
  sticky: false,
};

const fullHeader: SiteHeaderSchema = {
  logo,
  menu,
  action: {
    type: "internal",
    label: text("Get started"),
    href: text("/docs"),
    variant: "primary",
  },
  announcement: {
    text: text("Version 2 is out: faster, and with a new editor."),
    link: {
      type: "internal",
      label: text("Read more"),
      href: text("/blog"),
    },
  },
  align: "left",
  sticky: false,
};

/** The template's own: the site's name as text, a few links. */
export const Header: Story = {
  render: (_, { globals }) => (
    <SiteHeader
      name={text("Your site")}
      header={plainHeader}
      mode={modeOf(globals)}
    />
  ),
};

/** Everything on: a logo with a dark version, a dropdown, a button, a bar. */
export const HeaderWithEverything: Story = {
  render: (_, { globals }) => (
    <SiteHeader
      name={text("Northwind")}
      header={fullHeader}
      mode={modeOf(globals)}
    />
  ),
};

/** The logo in the middle, the menu on a row below it. */
export const HeaderCentred: Story = {
  render: (_, { globals }) => (
    <SiteHeader
      name={text("Northwind")}
      header={{ ...fullHeader, announcement: null, align: "centre" }}
      mode={modeOf(globals)}
    />
  ),
};

const emptyContact: SiteFooterSchema["contact"] = {
  email: null,
  phone: null,
  address: null,
  companyNumber: null,
};

/** No columns and no tagline: one row. */
export const FooterSimple: Story = {
  render: (_, { globals }) => (
    <SiteFooter
      name={text("Your site")}
      logo={null}
      mode={modeOf(globals)}
      builtWith="Built with Val"
      footer={{
        tagline: null,
        columns: [],
        social: [
          { platform: "github", href: text("https://github.com/valbuild/val") },
          { platform: "linkedin", href: text("https://www.linkedin.com") },
        ],
        contact: emptyContact,
        copyright: null,
        legal: [
          {
            type: "internal",
            label: text("Privacy"),
            href: text("/privacy"),
          },
        ],
        poweredBy: true,
      }}
    />
  ),
};

/** Logo and tagline, columns, contact and social links, a bottom row. */
export const FooterFull: Story = {
  render: (_, { globals }) => (
    <SiteFooter
      name={text("Northwind")}
      logo={logo}
      mode={modeOf(globals)}
      builtWith="Built with Val"
      footer={{
        tagline: text("Tools for teams who ship every day."),
        columns: [
          {
            heading: text("Product"),
            links: [
              {
                type: "internal",
                label: text("Features"),
                href: text("/features"),
              },
              {
                type: "internal",
                label: text("Pricing"),
                href: text("/pricing"),
              },
            ],
          },
          {
            heading: text("Company"),
            links: [
              { type: "internal", label: text("About"), href: text("/about") },
              { type: "internal", label: text("Blog"), href: text("/blog") },
              {
                type: "internal",
                label: text("Careers"),
                href: text("/careers"),
              },
            ],
          },
          {
            heading: text("Help"),
            links: [
              { type: "internal", label: text("Docs"), href: text("/docs") },
              {
                type: "external",
                label: text("Status"),
                href: text("https://val.build"),
              },
            ],
          },
        ],
        social: [
          { platform: "github", href: text("https://github.com/valbuild/val") },
          { platform: "x", href: text("https://x.com") },
          { platform: "youtube", href: text("https://youtube.com") },
          { platform: "bluesky", href: text("https://bsky.app") },
        ],
        contact: {
          email: text("hello@example.com"),
          phone: text("+47 22 00 00 00"),
          address: text("Storgata 1, 0155 Oslo"),
          companyNumber: text("Org. no. 912 345 678"),
        },
        copyright: text("Northwind AS"),
        legal: [
          {
            type: "internal",
            label: text("Privacy"),
            href: text("/privacy"),
          },
          {
            type: "internal",
            label: text("Cookies"),
            href: text("/cookies"),
          },
        ],
        poweredBy: true,
      }}
    />
  ),
};
