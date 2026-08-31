/**
 * Renders either an <img> or a muted autoplay <video> based on the URL extension.
 * Used for hero backgrounds that the CMS may set to either an image or a short video.
 */

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".ogg"];

function isVideoUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return VIDEO_EXTENSIONS.some((ext) => pathname.endsWith(ext));
  } catch {
    return VIDEO_EXTENSIONS.some((ext) => url.toLowerCase().includes(ext));
  }
}

interface HeroMediaProps {
  src: string;
  alt?: string;
  className?: string;
}

export function HeroMedia({ src, alt = "", className = "" }: HeroMediaProps) {
  if (isVideoUrl(src)) {
    return (
      <video
        src={src}
        autoPlay
        muted
        loop
        playsInline
        className={className}
      />
    );
  }

  return <img src={src} alt={alt} className={className} />;
}
