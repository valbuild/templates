import { val } from "../../../val.config";

/*
 * Which optional feature a front-page section belongs to, for the setup
 * assistant's preview: it hides a feature's sections while a person is
 * deciding whether to keep it (`src/theme/setupPreview.tsx`).
 *
 * A section that only the feature's own code renders (Latest posts) is marked
 * where it is rendered. One that is an ordinary section in the content, as the
 * docs' and the product pages' are, belongs to the feature its buttons lead
 * to: every internal button goes into that feature's pages. Each row is in
 * its feature's region, so taking the feature out takes its row with it.
 */
const FEATURE_ROUTES: [feature: string, path: string][] = [
  // Where each feature's pages are, as `/<path>` or under `/<path>/`.
  // val:docs:start
  ["docs", "/docs"],
  // val:docs:end
  // val:products:start
  ["products", "/products"],
  // val:products:end
];

type Button = { type: string; href?: string };

/** The feature whose pages every internal button leads to, if there is one. */
export function sectionFeature(section: {
  buttons?: readonly Button[] | null;
}): string | null {
  const internal = (section.buttons ?? [])
    .filter((button) => button.type === "internal")
    .map((button) => val.raw(button.href ?? ""));
  if (internal.length === 0) return null;
  for (const [feature, root] of FEATURE_ROUTES) {
    if (
      internal.every((href) => href === root || href.startsWith(`${root}/`))
    ) {
      return feature;
    }
  }
  return null;
}
