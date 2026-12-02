import Image from "next/image";
import Link from "next/link";

// The real HomeWODRx logo (1200 × 312). The black-and-red version sits on light
// backgrounds; the white version on dark ones. globals.css shows the right one for the
// current theme.
const RATIO = 1200 / 312;

/** `height` is the image size; `className` can size it per screen (the header does). */
export function Wordmark({ onDark = false, height = 28, className = "" }: { onDark?: boolean; height?: number; className?: string }) {
  const width = Math.round(height * RATIO);
  return (
    <Link href="/" aria-label="HomeWODRx home" className="flex shrink-0 items-center no-underline">
      {onDark ? (
        <Image src="/brand/logo-on-dark.png" alt="HomeWODRx" width={width} height={height} className={className} />
      ) : (
        <>
          <Image src="/brand/logo-on-light.png" alt="HomeWODRx" width={width} height={height} priority className={`logo-for-light ${className}`} />
          <Image src="/brand/logo-on-dark.png" alt="HomeWODRx" width={width} height={height} priority className={`logo-for-dark ${className}`} />
        </>
      )}
    </Link>
  );
}
