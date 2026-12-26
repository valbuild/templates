import { cn } from "../../utils/cn";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "display" | "xl" | "lg" | "md" | "sm" | "xs";

/*
 * A step of the type scale and a line height each, unless the theme's
 * custom theme sets an exact one (`typography.headingSizes`, written out as
 * `--heading-<size>-size`).
 */
const SIZE: Record<HeadingSize, string> = {
  display:
    "text-[length:var(--heading-display-size,var(--step-6))] leading-[var(--heading-display-leading,1.02)]",
  xl: "text-[length:var(--heading-xl-size,var(--step-5))] leading-[var(--heading-xl-leading,1.05)]",
  lg: "text-[length:var(--heading-lg-size,var(--step-4))] leading-[var(--heading-lg-leading,1.1)]",
  md: "text-[length:var(--heading-md-size,var(--step-3))] leading-[var(--heading-md-leading,1.15)]",
  sm: "text-[length:var(--heading-sm-size,var(--step-2))] leading-[var(--heading-sm-leading,1.25)]",
  xs: "text-[length:var(--heading-xs-size,var(--step-1))] leading-[var(--heading-xs-leading,1.3)]",
};

const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = {
  1: "xl",
  2: "lg",
  3: "md",
  4: "sm",
  5: "xs",
  6: "xs",
};

/**
 * A heading in the site's type: its font, weight, case and scale all come from
 * the theme.
 *
 * `level` is what the heading IS in the page outline (h1–h6); `size` is how
 * big it LOOKS. They are separate because the same card title is an h3 on one
 * page and an h2 on another, and must look the same on both. Leave `size` out
 * and it follows the level.
 */
export function Heading({
  level,
  size = DEFAULT_SIZE[level],
  className,
  children,
}: {
  level: HeadingLevel;
  size?: HeadingSize;
  className?: string;
  children: React.ReactNode;
}) {
  const Tag: `h${HeadingLevel}` = `h${level}`;
  return (
    <Tag
      className={cn(
        "font-heading [font-weight:var(--heading-weight)] [letter-spacing:var(--heading-tracking)] [text-transform:var(--heading-case)] text-balance",
        SIZE[size],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
