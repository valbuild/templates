import { s, type t } from "../../../val.config";
import { linkButtonSchema } from "../atoms/linkButton.val";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";
import { sectionHeaderFields } from "./sectionHeader.val";

export const planSchema = s.object({
  name: s.string().minLength(1).maxLength(40),
  price: s
    .string()
    .minLength(1)
    .maxLength(16)
    .describe("As it should read: “€29”, “Free”, “Custom”."),
  period: s
    .string()
    .maxLength(24)
    .nullable()
    .describe(
      "After the price, in small type: “per month”. Empty for “Free” or “Custom”.",
    ),
  description: s
    .string()
    .maxLength(160)
    .nullable()
    .describe("Who the plan is for, in one line."),
  features: s
    .array(s.string().minLength(1).maxLength(80))
    .validate(countBetween(0, 12, "features")),
  button: linkButtonSchema.nullable(),
  highlight: s
    .string()
    .maxLength(24)
    .nullable()
    .describe(
      "A badge such as “Most popular”. Setting it highlights the plan: at most one per section.",
    ),
});

/** Pricing: one to four plans side by side, one of them highlighted. */
export const pricingSection = s.object({
  type: s.literal("pricing"),
  ...sectionHeaderFields,
  plans: s
    .array(
      planSchema.preview(({ val }) => ({
        title: val.name,
        subtitle: [val.price, val.period].filter(Boolean).join(" "),
      })),
    )
    .validate(
      (plans) =>
        countBetween(1, 4, "plans")(plans) ||
        (plans.filter((plan) => plan.highlight).length > 1
          ? "Highlight at most one plan."
          : false),
    ),
  note: s
    .string()
    .maxLength(200)
    .nullable()
    .describe("Small print under the plans: “Prices exclude VAT.”"),
  surface: surfaceSchema,
});

export type PricingSectionSchema = t.inferSchema<typeof pricingSection>;
