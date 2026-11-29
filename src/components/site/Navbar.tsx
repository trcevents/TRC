// The site-wide top bar. It looks the same in structure everywhere and takes on
// the page's colours:
//   - by path, via data-vibe (VIBES below + src/styles.css), or
//   - from the page itself, by rendering <NavVibe> (themed Thursday and holiday pages).
// The Reggae Wednesdays pages are static HTML with their own copy of this bar
// (public/blaqs/**, public/trc-nav.css) -- keep the links there in step.
import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { MapPin, Menu, X } from "lucide-react";
import logo from "@/assets/logo.png";

type NavLink = {
  to: string;
  label: string;
  /** Paths that light this link up. */
  match: string[];
  /** A static page in public/, so a full page load rather than a router link. */
  staticPage?: boolean;
};

// The week in order, then lunch, then everything else.
const NAV_LINKS: NavLink[] = [
  { to: "/blaqs/", label: "Reggae Wednesdays", match: ["/blaqs"], staticPage: true },
  {
    to: "/irie-jerk-and-juggling",
    label: "Jerk & Juggling Thursdays",
    match: ["/irie-jerk-and-juggling"],
  },
  { to: "/friday-lime", label: "Friday Lime", match: ["/friday-lime"] },
  { to: "/sing-ova-sundays/chicago", label: "Sing Ova Sundays", match: ["/sing-ova"] },
  { to: "/lunch", label: "The Lunch", match: ["/lunch"] },
  { to: "/events", label: "Events", match: ["/events"] },
  { to: "/dinner-in-jamaica", label: "Dinner in Jamaica", match: ["/dinner-in-jamaica"] },
  { to: "/past-events", label: "Past Events", match: ["/past-events"] },
];

const VIBES: [prefix: string, vibe: string][] = [
  ["/friday-lime", "lime"],
  ["/sing-ova", "sing-ova"],
];

const DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=Irie+Jerk+Bar+and+Grill+1413+W+127th+St+Calumet+Park+IL+60827";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const vibe = VIBES.find(([prefix]) => pathname.startsWith(prefix))?.[1];

  // Close the menu after moving to another page (including with Back).
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const renderLink = (link: NavLink, className: string) => {
    // "/" shows this week's Irie Jerk & Juggling page.
    const current =
      link.match.some((prefix) => pathname.startsWith(prefix)) ||
      (pathname === "/" && link.to === "/irie-jerk-and-juggling");
    const shared = {
      className,
      "aria-current": current ? ("page" as const) : undefined,
      onClick: () => setOpen(false),
    };
    return link.staticPage ? (
      <a key={link.to} href={link.to} {...shared}>
        {link.label}
      </a>
    ) : (
      <Link key={link.to} to={link.to} {...shared}>
        {link.label}
      </Link>
    );
  };

  return (
    <header className="site-nav sticky top-0 z-50" data-vibe={vibe}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link to="/" className="flex shrink-0 items-center" aria-label="TRC Events home">
            <img
              src={logo}
              alt="TRC Events"
              width={75}
              height={48}
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* The links need about 1150px, so narrower screens get the menu button. */}
          <nav aria-label="Main" className="hidden items-center gap-4 xl:flex">
            {NAV_LINKS.map((link) =>
              renderLink(link, "site-nav-link whitespace-nowrap text-sm font-medium"),
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={DIRECTIONS_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Get Directions"
            className="site-nav-cta inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-md px-3 text-sm font-semibold"
          >
            <MapPin className="size-4" />
            <span className="hidden sm:inline">Get Directions</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="site-nav-toggle flex size-11 items-center justify-center rounded-md xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="site-menu"
          aria-label="Main"
          className="site-nav-menu max-h-[calc(100dvh-4rem)] overflow-y-auto px-4 py-2 sm:px-6 xl:hidden"
        >
          {NAV_LINKS.map((link) =>
            renderLink(link, "site-nav-link block py-3.5 text-base font-medium"),
          )}
        </nav>
      )}
    </header>
  );
}
