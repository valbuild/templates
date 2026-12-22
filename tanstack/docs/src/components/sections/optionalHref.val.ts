import { s } from "../../../val.config";

/**
 * A URL that may be left empty, checked like `externalHrefSchema` in
 * `atoms/link.val.ts`. Not `externalHrefSchema.nullable()`: its check runs on
 * the empty value too, and fails on it.
 */
export const optionalHrefSchema = s
  .string()
  .nullable()
  .validate((href) =>
    href !== null && !href.startsWith("http") && !href.startsWith("/")
      ? "A URL starts with http:// or https://, or with / for a path on this site"
      : false,
  );
