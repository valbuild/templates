/**
 * The order of the docs: the nav on /docs, read as it is written.
 *
 * The nav (`_site.docs.index.val.ts`) is a list of groups, each a heading and
 * a list of pages. The sidebar is that list; reading order is the pages one
 * after another, top to bottom, and Previous and Next are the pages either
 * side of this one in it. Nothing else is stored.
 *
 * Two things the nav cannot prevent are handled here, so the site keeps
 * working while an editor fixes them:
 *
 * - A page listed twice is listed where it first appears. `docsNavProblems`
 *   reports it in the Studio.
 * - A page the nav does not list is not lost: such pages come last, in URL
 *   order, under `UNLISTED_LABEL`. The nav cannot see the pages module, so
 *   this is the only place that notices.
 *
 * Plain strings in, plain data out, and no import of Val: the nav's validation
 * runs `docsNavProblems` on raw source, and the site runs `docsOrder` on what
 * the hooks return, after `val.raw`.
 */

export type DocsNavGroup = { label: string; pages: string[] };

export type DocsGroup = { label: string; urls: string[] };

export type DocsOrder = {
  /** Every page, in reading order. */
  sequence: string[];
  /** The sidebar: groups in order, each with its pages in order. */
  groups: DocsGroup[];
  /** The heading each page is listed under. */
  groupOf: Map<string, string>;
  /** The page before this one in reading order. */
  previous: Map<string, string>;
  /** The page after this one in reading order. */
  next: Map<string, string>;
};

/** The heading of the pages the nav does not list. */
export const UNLISTED_LABEL = "More";

const byUrl = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * @param nav The groups of the nav, in order.
 * @param urls Every page there is: the keys of the docs module.
 */
export function docsOrder(nav: DocsNavGroup[], urls: string[]): DocsOrder {
  const exists = new Set(urls);
  const listed = new Set<string>();
  const groups: DocsGroup[] = [];
  for (const { label, pages } of nav) {
    // A page that no longer exists, or that is already listed, in this group
    // or an earlier one, is left out.
    const own: string[] = [];
    for (const url of pages) {
      if (!exists.has(url) || listed.has(url)) continue;
      listed.add(url);
      own.push(url);
    }
    if (own.length > 0) groups.push({ label, urls: own });
  }
  const unlisted = urls.filter((url) => !listed.has(url)).sort(byUrl);
  if (unlisted.length > 0) {
    groups.push({ label: UNLISTED_LABEL, urls: unlisted });
  }

  const sequence = groups.flatMap((group) => group.urls);
  const groupOf = new Map(
    groups.flatMap((group) => group.urls.map((url) => [url, group.label])),
  );
  const previous = new Map<string, string>();
  const next = new Map<string, string>();
  sequence.forEach((url, i) => {
    if (i > 0) previous.set(url, sequence[i - 1]);
    if (i < sequence.length - 1) next.set(url, sequence[i + 1]);
  });
  return { sequence, groups, groupOf, previous, next };
}

/**
 * What is wrong with the nav, in words an editor can act on: a page listed
 * more than once. Empty when there is nothing to fix.
 */
export function docsNavProblems(nav: DocsNavGroup[]): string[] {
  const seen = new Map<string, string>();
  const problems: string[] = [];
  for (const { label, pages } of nav) {
    for (const url of pages) {
      const first = seen.get(url);
      if (first === undefined) {
        seen.set(url, label);
      } else {
        problems.push(
          `${url} is listed twice (under “${first}” and “${label}”). A page is listed once; remove one.`,
        );
      }
    }
  }
  return problems;
}
