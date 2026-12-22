import { cn } from "../../utils/cn";
import { GAP, type Space } from "./Stack";

/**
 * Things side by side that wrap onto the next line when they run out of room:
 * a row of buttons, tags, logos.
 */
export function Cluster({
  gap = "sm",
  justify = "start",
  as: Tag = "div",
  className,
  children,
}: {
  gap?: Space;
  justify?: "start" | "center" | "end" | "between";
  /** The element it is: a list's `ul` or `ol` when its children are `li`. */
  as?: "div" | "ul" | "ol";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag
      className={cn(
        "flex flex-wrap items-center",
        GAP[gap],
        {
          start: "justify-start",
          center: "justify-center",
          end: "justify-end",
          between: "justify-between",
        }[justify],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
