import { c } from "../../val.config";
import { siteHeaderSchema } from "../components/layout/siteHeader.val";

/*
 * The header of every page: the menu, the logo, a button and an announcement
 * bar (the schema says what each one is). The site's name is in `site.val.ts`.
 * Each page's screen in the Studio links here (`headerView`).
 */
export default c.define("/src/content/header.val.ts", siteHeaderSchema, {
  logo: null,
  menu: [
    {
      type: "internal",
      label: "Home",
      href: "/",
    },
    {
      type: "internal",
      label: "Example product",
      href: "/products/product-1",
    },
  ],
  action: null,
  announcement: null,
  align: "left",
  sticky: true,
});
