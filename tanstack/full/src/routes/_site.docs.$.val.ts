import { s, c, tanstackRouter } from "../../val.config";
import { footerView, headerView } from "../components/layout/views.val";
import { docPagePreview, docPageFields } from "../components/docs/doc.val";

/*
 * Every docs page, one entry per URL: the content of `_site.docs.$.tsx`.
 *
 * `$` is a splat, so a key can be as deep as the docs need —
 * `/docs/guides/deploy/vercel` is as good a key as `/docs/introduction`. The
 * sidebar and the reading order are not here: they are the `nav` of /docs
 * (`_site.docs.index.val.ts`).
 */
export default c.define(
  "/src/routes/_site.docs.$.val.ts",
  s.router(
    tanstackRouter,
    s
      .object({ header: headerView, ...docPageFields, footer: footerView })
      .preview(docPagePreview),
  ),
  {
    "/docs/introduction": {
      header: { view: "/src/content/header.val.ts" },
      footer: { view: "/src/content/footer.val.ts" },
      title: "Introduction",
      description: "What these docs are, and how they are put together.",
      blocks: [
        {
          type: "text",
          text: [
            {
              tag: "p",
              children: [
                "These docs are content in the repository, edited in Val Studio. Every page is an entry in one module, and the sidebar on the left is a list on the Documentation page.",
              ],
            },
            { tag: "h2", children: ["How the sidebar is made"] },
            {
              tag: "ul",
              children: [
                {
                  tag: "li",
                  children: [
                    {
                      tag: "p",
                      children: [
                        "The Documentation page's ",
                        { tag: "span", styles: ["bold"], children: ["Nav"] },
                        " is a list of groups, each a heading and its pages. Drag them in Val Studio to reorder the sidebar.",
                      ],
                    },
                  ],
                },
                {
                  tag: "li",
                  children: [
                    {
                      tag: "p",
                      children: [
                        "Previous and Next at the bottom of a page are the pages either side of it in that list, from the top of the first group to the end of the last.",
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Start here",
          text: [
            {
              tag: "p",
              children: [
                "Open Val Studio and change this page. What you type shows up here as you type it.",
              ],
            },
          ],
        },
      ],
    },
    "/docs/getting-started/installation": {
      header: { view: "/src/content/header.val.ts" },
      footer: { view: "/src/content/footer.val.ts" },
      title: "Installation",
      description: "Get the site running on your own machine.",
      blocks: [
        {
          type: "text",
          text: [
            {
              tag: "p",
              children: [
                "Install the dependencies and start the development server:",
              ],
            },
          ],
        },
        {
          type: "code",
          filename: "Terminal",
          code: "pnpm install\npnpm dev",
        },
        {
          type: "text",
          text: [
            {
              tag: "p",
              children: [
                "The site is at http://localhost:3000, and Val Studio at http://localhost:3000/val.",
              ],
            },
          ],
        },
      ],
    },
    "/docs/getting-started/first-page": {
      header: { view: "/src/content/header.val.ts" },
      footer: { view: "/src/content/footer.val.ts" },
      title: "Your first page",
      description: "Add a page and put it in the sidebar.",
      blocks: [
        {
          type: "text",
          text: [
            {
              tag: "ol",
              children: [
                {
                  tag: "li",
                  children: [
                    {
                      tag: "p",
                      children: [
                        "In Val Studio, open Pages and choose New page under /docs.",
                      ],
                    },
                  ],
                },
                {
                  tag: "li",
                  children: [
                    {
                      tag: "p",
                      children: [
                        "Open the Documentation page and add the new page to a group of its Nav, or add a group: a new group is a new heading in the sidebar.",
                      ],
                    },
                  ],
                },
                {
                  tag: "li",
                  children: [
                    {
                      tag: "p",
                      children: [
                        "Drag it to where it should be read. Previous and Next follow.",
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          tone: "note",
          title: null,
          text: [
            {
              tag: "p",
              children: [
                "A page the Nav does not list is not lost: it is in the sidebar after the listed pages, under More, until it is given a place.",
              ],
            },
          ],
        },
      ],
    },
    "/docs/writing/blocks": {
      header: { view: "/src/content/header.val.ts" },
      footer: { view: "/src/content/footer.val.ts" },
      title: "Text, code and callouts",
      description: "The three kinds of block a page is made of.",
      blocks: [
        {
          type: "text",
          text: [
            {
              tag: "p",
              children: [
                "A page is a list of blocks. Text holds headings, lists, links and images. Code holds code, with an optional file name and a copy button.",
              ],
            },
          ],
        },
        {
          type: "code",
          filename: "src/routes/_site.docs.$.val.ts",
          code: '"/docs/my-page": {\n  title: "My page",\n  description: null,\n  blocks: [],\n},',
        },
        {
          type: "callout",
          tone: "warning",
          title: "List a page once",
          text: [
            {
              tag: "p",
              children: [
                "If the Nav lists a page twice, the Studio says so. The site keeps working and shows the page where it is first listed.",
              ],
            },
          ],
        },
      ],
    },
  },
);
