import { val } from "../../../val.config";

/**
 * Whether a menu link is for the page a visitor is on: the same path, or a
 * page under it (`/blog` for `/blog/a-post`). The front page only for itself.
 */
export function isCurrent(href: string, path: string): boolean {
  const target = val.raw(href).split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const here = path.replace(/\/+$/, "") || "/";
  if (target === "/") return here === "/";
  return here === target || here.startsWith(`${target}/`);
}
