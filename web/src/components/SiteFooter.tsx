import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { CookieChoicesButton } from "@/components/ConsentBanner";

const LINKS = [
  { href: "/free-account", label: "Free account" },
  { href: "/help", label: "Help" },
  { href: "/contact", label: "Contact" },
  { href: "/shop", label: "Gear" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cookies", label: "Cookies" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function SiteFooter() {
  return (
    <footer className="bg-footer text-footer-ink">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-sm">
        <Wordmark onDark height={32} />
        <p className="m-0">
          The training platform for functional fitness athletes, at the box, the health club, or
          at home.
        </p>
        <nav aria-label="Site information" className="flex flex-wrap gap-x-4 gap-y-1">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="font-semibold text-footer-ink">{l.label}</Link>
          ))}
          <CookieChoicesButton className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-footer-ink" />
        </nav>
        {/* Rob, Dec 10 2026: the site names CrossFit workouts, so say plainly we're independent. */}
        <p className="m-0 text-xs opacity-75">
          HomeWODRx is independent and not affiliated with or endorsed by CrossFit, LLC. CrossFit is a
          registered trademark of CrossFit, LLC.
        </p>
      </div>
    </footer>
  );
}
