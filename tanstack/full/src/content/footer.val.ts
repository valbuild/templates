import { c } from "../../val.config";
import { siteFooterSchema } from "../components/layout/siteFooter.val";

/*
 * The footer of every page: columns of links, social links, contact and legal
 * details (the schema says what each one is). Each page's screen in the
 * Studio links here (`footerView`).
 */
export default c.define("/src/content/footer.val.ts", siteFooterSchema, {
  tagline: "Content as code, edited like a website.",
  columns: [
    {
      heading: "Explore",
      links: [
        {
          type: "internal",
          label: "Home",
          href: "/",
        },
        // val:blog:start
        {
          type: "internal",
          label: "Blog",
          href: "/blog",
        },
        // val:blog:end
        // val:docs:start
        {
          type: "internal",
          label: "Docs",
          href: "/docs",
        },
        // val:docs:end
        // val:products:start
        {
          type: "internal",
          label: "Example product",
          href: "/products/product-1",
        },
        // val:products:end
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
