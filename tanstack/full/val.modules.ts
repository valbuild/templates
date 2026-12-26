import { modules } from "@valbuild/tanstack";
import { config } from "./val.config";

export default modules(config, [
  // Add your modules here.
  //
  // A module that holds a page's content is named after the route file it sits
  // beside, and its keys are the URLs that route serves.
  //
  // The project's settings: one per project, at the root of the content tree.
  { def: () => import("./settings.val") },
  { def: () => import("./src/theme/theme.val") },
  // The site's name, and the header and footer of every page.
  { def: () => import("./src/content/site.val") },
  { def: () => import("./src/content/header.val") },
  { def: () => import("./src/content/footer.val") },
  // The media libraries: every image, video and file on the site.
  { def: () => import("./src/media/images.val") },
  { def: () => import("./src/media/videos.val") },
  { def: () => import("./src/media/files.val") },
  { def: () => import("./src/media/icons.val") },
  { def: () => import("./src/media/fonts.val") },
  { def: () => import("./src/routes/_site.index.val") },
  // val:blog:start
  { def: () => import("./src/content/authors.val") },
  { def: () => import("./src/routes/_site.blog.index.val") },
  { def: () => import("./src/routes/_site.blog.$slug.val") },
  // val:blog:end
  // val:docs:start
  { def: () => import("./src/routes/_site.docs.index.val") },
  { def: () => import("./src/routes/_site.docs.$.val") },
  // val:docs:end
  // val:products:start
  { def: () => import("./src/routes/_site.products.$sku.val") },
  // val:products:end
]);
