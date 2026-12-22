import { s, c, tanstackRouter } from "../../val.config";
import { metaPreview, metaSchema } from "../shared/meta.val";
import { footerView, headerView } from "../components/layout/views.val";

/*
 * The content of `_site.blog.index.tsx`: the words above the list of posts.
 * The list itself is not content — it is every post, newest first.
 */
const blogIndexSchema = s.object({
  header: headerView,
  meta: metaSchema,
  title: s.string().minLength(1).maxLength(120),
  intro: s.string().multiline().maxLength(400).nullable(),
  footer: footerView,
});

export default c.define(
  "/src/routes/_site.blog.index.val.ts",
  s.router(
    tanstackRouter,
    blogIndexSchema.preview(({ val }) => metaPreview(val.meta)),
  ),
  {
    "/blog": {
      header: { view: "/src/content/header.val.ts" },
      footer: { view: "/src/content/footer.val.ts" },
      meta: {
        title: "Blog",
        description: "Everything we have written, newest first.",
      },
      title: "Blog",
      intro: "Everything we have written, newest first.",
    },
  },
);
