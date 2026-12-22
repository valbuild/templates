import { s } from "../../../val.config";
import headerVal from "../../content/header.val";
import footerVal from "../../content/footer.val";

/*
 * The header and footer, shown on each page's screen in the Studio: a row an
 * editor follows to `src/content/header.val.ts` or `footer.val.ts`. They stay
 * one module each; a page holds only a pointer, which the Studio writes into
 * a page it creates.
 *
 * Every page's schema starts with `header: headerView` and ends with
 * `footer: footerView`, and every page's content has
 * `header: { view: "/src/content/header.val.ts" }` and the footer's.
 */
export const headerView = s
  .view(headerVal)
  .describe("Shared by every page: a change here changes it everywhere.");

export const footerView = s
  .view(footerVal)
  .describe("Shared by every page: a change here changes it everywhere.");
