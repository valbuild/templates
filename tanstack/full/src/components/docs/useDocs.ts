import { useMemo } from "react";
import { val } from "../../../val.config";
import { useVal } from "../../val/val.hooks";
import docsVal from "../../routes/_site.docs.$.val";
import docsIndexVal from "../../routes/_site.docs.index.val";
import { docsOrder, type DocsOrder } from "./docsOrder.val";

/**
 * Every docs page, and the order they are read in: the `nav` of /docs.
 *
 * Read with the hooks, so the sidebar follows an editor's changes as they make
 * them — a new page, a renamed group or a page dragged elsewhere moves the
 * sidebar without a reload. The order is worked out on `val.raw` values: what
 * the hooks return carries invisible edit tags, which must not decide what
 * equals what.
 */
export function useDocs() {
  const pages = useVal(docsVal);
  const index = useVal(docsIndexVal);
  const nav = Object.entries(index).find(
    ([url]) => val.raw(url) === "/docs",
  )?.[1]?.nav;
  const order = useMemo<DocsOrder>(
    () =>
      docsOrder(
        (nav ?? []).map((group) => ({
          // The label is shown, so it keeps its edit tag; only the URLs,
          // which are compared, are made raw.
          label: group.label,
          pages: group.pages.map((url) => val.raw(url)),
        })),
        Object.keys(pages).map((url) => val.raw(url)),
      ),
    [nav, pages],
  );
  // Keyed by the raw URL, so the order's URLs find their pages.
  const byUrl = useMemo(
    () =>
      new Map(Object.entries(pages).map(([url, page]) => [val.raw(url), page])),
    [pages],
  );
  return { order, byUrl };
}
