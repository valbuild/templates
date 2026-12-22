import { s, c, tanstackRouter } from "../../val.config";
import {
  homeSection,
  homeSectionPreview,
} from "../components/home/homeSection.val";
import { metaPreview, metaSchema } from "../shared/meta.val";
import { footerView, headerView } from "../components/layout/views.val";

const mainPageSchema = s.object({
  header: headerView,
  meta: metaSchema,
  // Every section type, and the front page's own (`homeSection.val.ts`).
  // The preview lives on the SECTION, the value being previewed - not on the
  // array around it, which would preview the whole list as one value.
  sections: s.array(homeSection.preview(homeSectionPreview)),
  footer: footerView,
});

/*
 * The content of `src/routes/_site.index.tsx`.
 *
 * A route module is named after the route file it sits beside — the `.tsx`
 * becomes `.val.ts` — and its keys are the URLs that route serves. For the
 * index route that is just "/".
 */
export default c.define(
  "/src/routes/_site.index.val.ts",
  s.router(
    tanstackRouter,
    // The preview lives on the PAGE (the value being previewed), not on the
    // router: the router's rows, search and references all read it from there.
    mainPageSchema.preview(({ val }) => {
      return metaPreview(val.meta);
    }),
  ),
  {
    "/": {
      header: { view: "/src/content/header.val.ts" },
      footer: { view: "/src/content/footer.val.ts" },
      meta: {
        title: "Home",
        description:
          "This page is built with Val Build - the lightweight CMS where content is code.",
      },
      sections: [
        {
          type: "hero",
          eyebrow: "Val + TanStack Start",
          title: "Content as code, edited like a website",
          intro:
            "Everything on this page lives in your repository, and every word, image and colour can be changed in Val Studio without touching a line of it.",
          buttons: [
            {
              type: "external",
              label: "Open Val Studio",
              href: "/val/~/src/routes/_site.index.val.ts?p=%22%2F%22&canvas=1",
              variant: "primary",
            },
            {
              type: "external",
              label: "Read Val's docs",
              href: "https://val.build/docs",
              variant: "secondary",
            },
          ],
          background: {
            type: "video",
            video: { path: "/public/val/videos/dusk.mp4" },
          },
          surface: "default",
        },
        {
          type: "logo-strip",
          eyebrow: null,
          title: "Sample logos: put your customers' here",
          intro: null,
          logos: [
            {
              name: "Northwind",
              logo: { path: "/public/val/icons/logo-northwind.svg" },
              href: null,
            },
            {
              name: "Fjord",
              logo: { path: "/public/val/icons/logo-fjord.svg" },
              href: null,
            },
            {
              name: "Lumen",
              logo: { path: "/public/val/icons/logo-lumen.svg" },
              href: null,
            },
            {
              name: "Kvarts",
              logo: { path: "/public/val/icons/logo-kvarts.svg" },
              href: null,
            },
            {
              name: "Solberg",
              logo: { path: "/public/val/icons/logo-solberg.svg" },
              href: null,
            },
          ],
          surface: "default",
        },
        // val:blog:start
        {
          type: "latest-posts",
          eyebrow: "From the blog",
          title: "Latest posts",
          intro: null,
          count: 3,
          surface: "muted",
        },
        // val:blog:end
        {
          type: "card-grid",
          eyebrow: "Why Val",
          title: "A CMS that lives where your code does",
          intro: null,
          columns: "3",
          cards: [
            {
              image: { path: "/public/val/images/card-local.svg" },
              tag: "Local first",
              title: "Your content is in your repository",
              text: "Typed by schemas, reviewed in pull requests, and versioned with Git. No signup to start.",
              link: {
                type: "file",
                label: "Download the guide (PDF)",
                file: { path: "/public/val/files/getting-started.pdf" },
              },
            },
            {
              image: { path: "/public/val/images/card-visual.svg" },
              tag: "Visual editing",
              title: "Click the page to change it",
              text: "Editors change text and images on the page itself, and see the result before anyone else does.",
              link: {
                type: "external",
                label: "Open Val Studio",
                href: "/val/~/src/routes/_site.index.val.ts?p=%22%2F%22&canvas=1",
              },
            },
            {
              image: { path: "/public/val/images/card-theme.svg" },
              tag: "Themeable",
              title: "The look is content too",
              text: "Pick a preset, then change colours, fonts and shapes in the Studio. Text stays readable whatever you choose.",
              link: {
                type: "external",
                label: "Change the theme",
                href: "/val",
              },
            },
          ],
          surface: "default",
        },
        {
          type: "stats",
          eyebrow: null,
          title: null,
          intro: null,
          stats: [
            {
              value: "14",
              label: "Section types to build pages from",
              detail: null,
            },
            {
              value: "4",
              label: "Surfaces, each readable in light and dark",
              detail: null,
            },
            {
              value: "1",
              label: "Repository for code and content",
              detail: null,
            },
            {
              value: "0",
              label: "Databases to run",
              detail: null,
            },
          ],
          surface: "inverse",
        },
        {
          type: "image-text",
          image: { path: "/public/val/images/coast.svg" },
          imageSide: "right",
          surface: "muted",
          title: "How Val works",
          text: [
            {
              tag: "p",
              children: [
                "Val runs in two modes: ",
                { tag: "span", styles: ["bold"], children: ["development"] },
                " when you run the site locally, and ",
                { tag: "span", styles: ["bold"], children: ["production"] },
                " when it is deployed. Both preview changes as drafts before they go live.",
              ],
            },
            {
              tag: "p",
              children: [
                "Locally, Val Studio at ",
                { tag: "span", styles: ["italic"], children: ["/val"] },
                " writes your changes straight into the content files, and you commit them like any other change. Deployed, editors publish from the Studio and Val makes the commit.",
              ],
            },
          ],
        },
        {
          type: "steps",
          eyebrow: "How it works",
          title: "From template to live site",
          intro: null,
          layout: "row",
          steps: [
            {
              title: "Run it locally",
              text: "Install, start the dev server, and the site and Val Studio run on your machine.",
              icon: null,
            },
            {
              title: "Edit in the Studio",
              text: "Change any text, image or colour at /val. Locally, it writes straight into the content files.",
              icon: null,
            },
            {
              title: "Deploy",
              text: "Push the repository. Editors then publish from the Studio, and every change is a commit.",
              icon: null,
            },
          ],
          surface: "default",
        },
        {
          type: "testimonials",
          eyebrow: null,
          title: "What people say",
          intro: null,
          layout: "grid",
          testimonials: [
            {
              quote:
                "A sentence or two from someone who uses what you make. Replace it with a real quote, with their permission.",
              name: "Your customer",
              role: "Their role",
              company: "Their company",
              photo: null,
            },
          ],
          surface: "muted",
        },
        {
          type: "media-carousel",
          eyebrow: "Gallery",
          title: "Images from the Studio",
          intro:
            "Upload an image, set its focal point, and it stays in frame however the layout crops it.",
          slides: [
            {
              image: { path: "/public/val/images/forest.svg" },
              caption: "Morning, inland.",
            },
            {
              image: { path: "/public/val/images/desert.svg" },
              caption: "Afternoon in the dunes.",
            },
            {
              image: { path: "/public/val/images/night.svg" },
              caption: "Night over the ridge.",
            },
            {
              image: { path: "/public/val/images/coast.svg" },
              caption: "Back to the coast.",
            },
          ],
          surface: "default",
        },
        // val:docs:start
        {
          type: "title-text",
          surface: "muted",
          title: "Start with the docs",
          text: [
            {
              tag: "p",
              children: [
                "Every page of the docs is content in this repository. The sidebar is worked out from the pages themselves, so a new page is in it as soon as it exists.",
              ],
            },
          ],
          buttons: [
            {
              type: "internal",
              href: "/docs",
              label: "Read the docs",
              variant: "primary",
            },
          ],
        },
        // val:docs:end
        {
          type: "team",
          eyebrow: "Team",
          title: "The people behind it",
          intro: "Sample people: replace them with your own.",
          columns: "4",
          people: [
            {
              name: "Ada Hansen",
              role: "Editor",
              photo: { path: "/public/val/images/person-1.svg" },
              bio: null,
              links: [],
            },
            {
              name: "Linus Berg",
              role: "Developer",
              photo: { path: "/public/val/images/person-2.svg" },
              bio: null,
              links: [],
            },
            {
              name: "Maja Lind",
              role: "Designer",
              photo: { path: "/public/val/images/person-3.svg" },
              bio: null,
              links: [],
            },
            {
              name: "Jonas Eide",
              role: "Support",
              photo: null,
              bio: null,
              links: [],
            },
          ],
          surface: "default",
        },
        {
          type: "pricing",
          eyebrow: null,
          title: "Plans",
          intro: "Sample plans and prices: replace them with your own.",
          plans: [
            {
              name: "Starter",
              price: "Free",
              period: null,
              description: "For one person and a side project.",
              features: ["One editor", "Unlimited pages"],
              button: {
                type: "internal",
                href: "/",
                label: "Choose Starter",
                variant: "secondary",
              },
              highlight: null,
            },
            {
              name: "Team",
              price: "€29",
              period: "per month",
              description: "For a team that publishes every week.",
              features: [
                "Ten editors",
                "Review before publishing",
                "Your own domain",
              ],
              button: {
                type: "internal",
                href: "/",
                label: "Choose Team",
                variant: "primary",
              },
              highlight: "Most popular",
            },
            {
              name: "Enterprise",
              price: "Custom",
              period: null,
              description: "For many sites and many teams.",
              features: ["Single sign-on", "Support agreement"],
              button: {
                type: "internal",
                href: "/",
                label: "Talk to us",
                variant: "secondary",
              },
              highlight: null,
            },
          ],
          note: "Prices exclude VAT.",
          surface: "muted",
        },
        {
          type: "accordion",
          eyebrow: "Questions",
          title: "Before you start",
          intro: null,
          oneAtATime: true,
          items: [
            {
              question: "Do I need an account to try Val?",
              answer: [
                {
                  tag: "p",
                  children: [
                    "No. Val runs on your machine against the files in this repository. You only need an account when you deploy and want other people to edit.",
                  ],
                },
              ],
            },
            {
              question: "Where is the content stored?",
              answer: [
                {
                  tag: "p",
                  children: [
                    "In ",
                    { tag: "span", styles: ["italic"], children: [".val.ts"] },
                    " files next to the code that shows it. Publishing a change is a Git commit, so your content has the same history, review and rollback as your code.",
                  ],
                },
              ],
            },
            {
              question: "Can people who do not write code edit the site?",
              answer: [
                {
                  tag: "p",
                  children: [
                    "Yes. Val Studio is an editor for the whole site, and anything on a page can be clicked to edit it there.",
                  ],
                },
              ],
            },
            {
              question: "How do I change how the site looks?",
              answer: [
                {
                  tag: "p",
                  children: [
                    "Open the theme in Val Studio. Pick one of four presets, then override what you like: colours, fonts, button shape, spacing.",
                    // val:styleguide:start
                    " The style guide at ",
                    {
                      tag: "span",
                      styles: ["italic"],
                      children: ["/styleguide"],
                    },
                    " shows every component in the current theme.",
                    // val:styleguide:end
                  ],
                },
              ],
            },
          ],
          surface: "default",
        },
        {
          type: "contact",
          eyebrow: null,
          title: "Get in touch",
          intro: "Sample details: replace them with yours.",
          address: "Example Street 1\n0001 Oslo\nNorway",
          mapLink: null,
          email: "hello@example.com",
          phone: "+47 00 00 00 00",
          hours: [
            { days: "Mon–Fri", time: "09–17" },
            { days: "Sat–Sun", time: "Closed" },
          ],
          image: null,
          surface: "muted",
        },
        {
          type: "call-to-action",
          title: "Make it yours",
          text: "Every section on this page can be changed, moved or removed in Val Studio.",
          buttons: [
            {
              type: "external",
              label: "Open Val Studio",
              href: "/val/~/src/routes/_site.index.val.ts?p=%22%2F%22&canvas=1",
              variant: "primary",
            },
          ],
          layout: "centered",
          surface: "inverse",
        },
        // val:products:start
        {
          type: "title-text",
          surface: "brand",
          title: "See a page with its own route",
          text: [
            {
              tag: "p",
              children: [
                "The product pages show how one route serves many pages, each with its own content. Delete them when you no longer need the example.",
              ],
            },
          ],
          buttons: [
            {
              type: "internal",
              href: "/products/product-1",
              label: "View an example product",
              variant: "primary",
            },
          ],
        },
        // val:products:end
      ],
    },
  },
);
