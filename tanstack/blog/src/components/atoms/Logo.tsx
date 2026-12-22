import { val } from "../../../val.config";
import { cn } from "../../utils/cn";

/**
 * A logo from the icon library, drawn like `Icon` — a mask in the text colour,
 * so it follows the theme and the surface — but at a fixed height, with its
 * width from the file's own proportions. Logos are wide; icons are square.
 */
export function Logo({
  logo,
  label,
  className,
}: {
  logo: {
    readonly url: string;
    readonly width?: number;
    readonly height?: number;
  };
  /** The company or product, read aloud in place of the logo. */
  label: string;
  className?: string;
}) {
  const url = `url(${JSON.stringify(val.raw(logo.url))})`;
  const ratio =
    logo.width && logo.height ? `${logo.width} / ${logo.height}` : "3 / 1";
  return (
    <span
      {...val.attrs(logo)}
      role="img"
      aria-label={val.raw(label)}
      className={cn("inline-block h-8 shrink-0 bg-current sm:h-9", className)}
      // The proportions are the file's, known only when the page runs.
      style={{
        aspectRatio: ratio,
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
