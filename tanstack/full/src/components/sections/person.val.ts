import { s } from "../../../val.config";
import imagesVal from "../../media/images.val";

/**
 * A person, typed the same way wherever a section shows one (testimonials,
 * team). Spread into the section's own object for that person.
 */
export const personFields = {
  name: s.string().minLength(1).maxLength(60),
  role: s
    .string()
    .maxLength(60)
    .nullable()
    .describe("A few words under the name, like “Head of design”."),
  photo: s
    .image(imagesVal)
    .nullable()
    .describe("Square works best. Empty: their initials."),
};
