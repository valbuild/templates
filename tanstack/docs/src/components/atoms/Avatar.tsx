import { ValImage, type Image } from "../../framework";
import { val } from "../../../val.config";
import { cn } from "../../utils/cn";

export type AvatarSize = "sm" | "md" | "lg";

const SIZE: Record<AvatarSize, string> = {
  sm: "size-10 text-(length:--step-minus-1)",
  md: "size-16 text-(length:--step-0)",
  lg: "size-24 text-(length:--step-2)",
};

/** "Ada Hansen" → "AH". */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/**
 * A person's photo in a circle, or their initials when there is none. The
 * name is said next to it, so the avatar itself is decorative.
 */
export function Avatar({
  name,
  photo,
  size = "md",
  className,
}: {
  name: string;
  photo: Image | null;
  size?: AvatarSize;
  className?: string;
}) {
  const classes = cn("shrink-0 rounded-full", SIZE[size], className);
  return photo ? (
    <ValImage
      src={photo}
      alt=""
      className={cn(classes, "bg-subtle object-cover")}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        classes,
        "inline-flex items-center justify-center bg-tint font-heading font-semibold text-on-tint",
      )}
    >
      {initials(val.raw(name))}
    </span>
  );
}
