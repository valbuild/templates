import { cn } from "../../utils/cn";
import type { Surface } from "../../theme/surfaces";

/**
 * A box around one thing in a set. Flat, outlined or raised is the theme's
 * choice (`base.card.style`), never the card's; see `.card` in `theme.css`.
 */
export function Card({
  surface,
  className,
  children,
}: {
  /**
   * Draws this one card on another surface than the section's, to set it
   * apart: the highlighted plan in a price list. Its text and buttons follow.
   */
  surface?: Surface;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-surface={surface} className={cn("card flex flex-col", className)}>
      {children}
    </div>
  );
}

/** The padded part of a card, under its media. */
export function CardBody({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-1 flex-col gap-3 p-5 sm:p-6", className)}>
      {children}
    </div>
  );
}
