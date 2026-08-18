import { useState } from "react";
import { cn } from "@/lib/utils";
import yerhLogo from "@/assets/yerh-logo.png";

interface AppImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  /** Wrapper classes; the fallback logo is centred inside this box. */
  className?: string;
}

/**
 * Renders an image, falling back to the YERH logo whenever the source is
 * missing, empty, or fails to load — so a venture without a logo or a listing
 * without a photo never shows a broken-image icon.
 */
export function AppImage({ src, alt, className, ...rest }: AppImageProps) {
  const [failed, setFailed] = useState(false);
  const showFallback = !src || failed;

  if (showFallback) {
    return (
      <div className={cn("grid place-items-center bg-muted/40", className)} aria-label={alt}>
        <img
          src={yerhLogo}
          alt=""
          aria-hidden
          className="max-h-[55%] max-w-[55%] object-contain opacity-45"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={cn("object-cover", className)}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
