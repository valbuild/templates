import { s, c, tanstackRouter } from "../../val.config";
import { docsNavProblems } from "../components/docs/docsOrder.val";
import { metaPreview, metaSchema } from "../shared/meta.val";
import docsVal from "./_site.docs.$.val";
import { footerView, headerView } from "../components/layout/views.val";

/*
 * The content of `_site.docs.index.tsx`: the words above the table of
 * contents at /docs, and the `nav` that is the table of contents, the sidebar
 * and the reading order (Previous and Next) of every docs page. See
 * `src/components/docs/docsOrder.val.ts`.
 */
export default c.define(
  "/src/routes/_site.docs.index.val.ts",
  s.router(
    tanstackRouter,
    s
      .object({
        header: headerView,
        meta: metaSchema,
        title: s.string().minLength(1).maxLength(120),
        intro: s.string().multiline().maxLength(400).nullable(),
        nav: s
          .array(
            s
              .object({
                label: s
                  .string()
                  .minLength(1)
                  .maxLength(60)
                  .describe("The heading in the sidebar."),
                pages: s.array(s.keyOf(docsVal)),
              })
              .preview(({ val }) => ({
                title: val.label,
                subtitle: `${val.pages.length} pages`,
              })),
          )
          .validate((nav) => {
            const problems = docsNavProblems(nav);
            return problems.length === 0 ? false : problems.join(" ");
          })
          .describe(
            "The sidebar, top to bottom: drag groups and pages to reorder. Previous and Next follow this order. A page not listed here comes last, under “More”.",
          ),
        footer: footerView,
      })
      .preview(({ val }) => metaPreview(val.meta)),
  ),
  {
    "/docs": {
      header: { view: "/src/content/header.val.ts" },
      footer: { view: "/src/content/footer.val.ts" },
      meta: {
        title: "Documentation",
        description: "Everything you need to know, in the order to read it.",
      },
      title: "Documentation",
      intro: "Everything you need to know, in the order to read it.",
      nav: [
        {
          label: "Getting started",
          pages: [
            "/docs/introduction",
            "/docs/getting-started/installation",
            "/docs/getting-started/first-page",
          ],
        },
        { label: "Writing docs", pages: ["/docs/writing/blocks"] },
      ],
    },
  },
);
