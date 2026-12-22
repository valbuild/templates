import { s, type t } from "../../../val.config";
import filesVal from "../../media/files.val";

/**
 * A link from content: a page of this site, picked from a list; any URL; or a
 * file to download, picked from the file library.
 *
 * Separate shapes because they fail differently. A page link is checked by
 * Val — rename or delete the page and validation says so — a file link must
 * name a file the library has, and a URL is only checked for its form.
 */
export const externalHrefSchema = s.string().validate((href) => {
  // Val runs this on null too where the field is `.nullable()`.
  if (href === null) return false;
  if (!href.startsWith("http") && !href.startsWith("/")) {
    return "A URL starts with http:// or https://, or with / for a path on this site";
  }
  return false;
});

const label = s.string().maxLength(40);

/*
 * The three kinds, one by one, for a union that adds a kind of its own (the
 * header's menu adds a dropdown group). Anything else uses `linkSchema`.
 */
export const internalLink = s.object({
  type: s.literal("internal"),
  label,
  href: s.route(),
});
export const externalLink = s.object({
  type: s.literal("external"),
  label,
  href: externalHrefSchema,
});
export const fileLink = s.object({
  type: s.literal("file"),
  label,
  file: s.file(filesVal),
});

export const linkSchema = s.discriminatedUnion(
  "type",
  internalLink,
  externalLink,
  fileLink,
);

export type LinkSchema = t.inferSchema<typeof linkSchema>;
