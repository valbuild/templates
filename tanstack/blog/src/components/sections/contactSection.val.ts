import { s, type t } from "../../../val.config";
import imagesVal from "../../media/images.val";
import { externalHrefSchema } from "../atoms/link.val";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";
import { sectionHeaderFields } from "./sectionHeader.val";

/**
 * Contact: where and how to reach you. No form — that needs a backend — and
 * no embedded map, which sets third-party cookies: a link opens the map.
 */
export const contactSection = s
  .object({
    type: s.literal("contact"),
    ...sectionHeaderFields,
    address: s
      .string()
      .multiline()
      .maxLength(200)
      .nullable()
      .describe("As it should read on an envelope, one line per line."),
    mapLink: externalHrefSchema
      .nullable()
      .describe(
        "The address on a map, shown as “Open in maps”. Empty: no link.",
      ),
    email: s
      .string()
      .maxLength(120)
      .nullable()
      .validate((email) =>
        email && !/^[^\s@]+@[^\s@]+$/.test(email)
          ? "That does not look like an email address."
          : false,
      ),
    phone: s
      .string()
      .maxLength(30)
      .nullable()
      .validate((phone) =>
        phone && !/^[+\d][\d\s()-]*$/.test(phone)
          ? "Digits, spaces, + ( ) and - only."
          : false,
      )
      .describe(
        "As it should read: “+47 22 00 00 00”. It becomes a link that calls the number.",
      ),
    hours: s
      .array(
        s
          .object({
            days: s
              .string()
              .minLength(1)
              .maxLength(40)
              .describe("“Mon–Fri”, “Saturday”, “Holidays”."),
            time: s
              .string()
              .minLength(1)
              .maxLength(40)
              .describe("“09–17”, “Closed”."),
          })
          .preview(({ val }) => ({ title: val.days, subtitle: val.time })),
      )
      .validate(countBetween(0, 8, "rows")),
    image: s
      .image(imagesVal)
      .nullable()
      .describe(
        "A photo of the place, or a map made into an image. Beside the details on a laptop.",
      ),
    surface: surfaceSchema,
  })
  .validate((contact) =>
    !contact.address && !contact.email && !contact.phone
      ? "Fill in at least an address, an email or a phone number."
      : false,
  );

export type ContactSectionSchema = t.inferSchema<typeof contactSection>;
