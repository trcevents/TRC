// The site-wide top bar. It looks the same in structure everywhere and takes on
// the page's colours:
//   - by path, via data-vibe (VIBES below + src/styles.css), or
//   - from the page itself, by rendering <NavVibe> (themed Thursday and holiday pages).
// The Reggae Wednesdays pages are static HTML with their own copy of this bar
// (public/blaqs/**, public/trc-nav.css) -- keep the links there in step.
import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo.png";

type NavLink = {
  to: string;
  label: string;
  /** Paths that light this link up. */
  match: string[];
  /** Paths under `match` that belong to another link instead. */
  except?: string[];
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
  {
    to: "/bad-like-di-90s",
    label: "Bad Like Di 90's Thursdays",
    match: ["/bad-like-di-90s"],
    except: ["/bad-like-di-90s/saturdays"],
  },
  { to: "/friday-lime", label: "Friday Lime", match: ["/friday-lime"] },
  {
    to: "/bad-like-di-90s/saturdays",
    label: "Bad Like Di 90's Saturdays",
    match: ["/bad-like-di-90s/saturdays"],
  },
  { to: "/riddim-and-blues", label: "Riddim & Blues Sundays", match: ["/riddim-and-blues"] },
  { to: "/lunch", label: "The Lunch", match: ["/lunch"] },
  { to: "/events", label: "Events", match: ["/events"] },
  { to: "/dinner-in-jamaica", label: "Dinner in Jamaica", match: ["/dinner-in-jamaica"] },
  { to: "/past-events", label: "Past Events", match: ["/past-events"] },
];

const VIBES: [prefix: string, vibe: string][] = [
  ["/friday-lime", "lime"],
  ["/sing-ova", "sing-ova"],
];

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
      (link.match.some((prefix) => pathname.startsWith(prefix)) &&
        !link.except?.some((prefix) => pathname.startsWith(prefix))) ||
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
      // exact: the router would otherwise also mark a link current on every page
      // under it (e.g. Thursdays on /bad-like-di-90s/saturdays); `current` decides.
      <Link key={link.to} to={link.to} activeOptions={{ exact: true }} {...shared}>
        {link.label}
      </Link>
    );
  };

  return (
    <header className="site-nav sticky top-0 z-50" data-vibe={vibe}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 2xl:max-w-[96rem]">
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

          {/* The links need about 1150px at the smaller size (1280px screens) and
              about 1330px at full size (1536px+, where the bar is wider), so
              narrower screens get the menu button. public/trc-nav.css matches. */}
          <nav aria-label="Main" className="hidden items-center gap-2.5 xl:flex 2xl:gap-4">
            {NAV_LINKS.map((link) =>
              renderLink(
                link,
                "site-nav-link whitespace-nowrap text-[0.8125rem] font-medium 2xl:text-sm",
              ),
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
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
