// Shared by src/routes/friday-lime.tsx. The "-" prefix excludes this file from
// route generation (TanStack Router convention) — see src/routes/README.md.
//
// Every fact on this page comes from the three Friday Lime at Room 43 flyers
// (see src/lib/friday-lime.ts). They give no time, cover or food, so the page
// doesn't either.
import { Briefcase, CalendarDays, ExternalLink, MapPin, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FRIDAY_LIME } from "@/lib/friday-lime";
import room43Logo from "@/assets/bad-like-di-90s/logo-room-43.webp";
import loungeSmall from "@/assets/friday-lime-room43-lounge-560.webp";
import loungeLarge from "@/assets/friday-lime-room43-lounge-1122.webp";
import vinylSmall from "@/assets/friday-lime-room43-vinyl-560.webp";
import vinylLarge from "@/assets/friday-lime-room43-vinyl-1122.webp";
import citrusSmall from "@/assets/friday-lime-room43-citrus-560.webp";
import citrusLarge from "@/assets/friday-lime-room43-citrus-1122.webp";

const SITE_URL = "https://trcevent.com";
const PAGE_URL = `${SITE_URL}${FRIDAY_LIME.path}/`;
const OG_IMAGE = `${SITE_URL}/og-friday-lime.jpg?v=3`;
const TITLE = "Friday Lime at Room 43 | Chicago's Friday Afterwork Caribbean Party";

const VENUE = FRIDAY_LIME.venue;

const FLYERS = [
  {
    small: loungeSmall,
    large: loungeLarge,
    alt: "Friday Lime at Room 43 flyer: friends dancing in a green velvet lounge with the Chicago skyline at sunset. Chicago's Friday afterwork Caribbean party, 1001 E. 43rd St.",
  },
  {
    small: vinylSmall,
    large: vinylLarge,
    alt: "Friday Lime at Room 43 retro flyer: a vinyl record with a lime slice for a label, a hibiscus and the Chicago skyline. Soca, reggae, Afrobeats, amapiano.",
  },
  {
    small: citrusSmall,
    large: citrusLarge,
    alt: "Friday Lime at Room 43 flyer: a bursting lime slice on deep blue. Chicago's Friday afterwork Caribbean party, 1001 E. 43rd St., Chicago, IL 60653.",
  },
];
const [HERO_FLYER] = FLYERS;

export function fridayLimeHead() {
  return {
    meta: [
      { title: `${TITLE} | TRC Events` },
      { name: "description", content: FRIDAY_LIME.description },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: FRIDAY_LIME.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Three flyers for Friday Lime at Room 43." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: FRIDAY_LIME.description },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
  };
}

function LimeRule({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-4 md:justify-start">
      <span className="h-px w-10 bg-lime/70" aria-hidden />
      {children}
      <span className="h-px w-10 bg-lime/70" aria-hidden />
    </div>
  );
}

export function FridayLimePage() {
  const mapsSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    `${VENUE.name}, ${VENUE.line}`,
  )}&output=embed`;

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-lime/20 bg-lime-deep">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-4 sm:px-6 sm:py-6 md:grid-cols-2">
          <div className="text-center md:text-left">
            <LimeRule>
              <p className="eyebrow">{FRIDAY_LIME.presenter} presents</p>
            </LimeRule>

            <h1 className="mt-5 font-display font-extrabold tracking-tight">
              <span className="block text-6xl leading-none sm:text-8xl">
                <span className="text-gold">Friday</span>{" "}
                <span className="italic text-lime">Lime</span>
              </span>
              <span className="mt-5 flex items-center justify-center gap-4 md:justify-start">
                <span className="font-sans text-xl font-bold tracking-[0.3em] text-foreground">
                  AT
                </span>
                <img
                  src={room43Logo}
                  width={448}
                  height={199}
                  alt="Room 43"
                  className="h-auto w-44 sm:w-56"
                />
              </span>
            </h1>

            <p className="mt-6 font-display text-2xl font-bold uppercase leading-tight text-gold sm:text-3xl">
              Chicago's Friday Afterwork
              <br className="hidden sm:block" /> Caribbean Party
            </p>

            <ul
              className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-2 text-sm font-bold uppercase tracking-[0.2em] text-lime md:justify-start"
              aria-label="Music"
            >
              {FRIDAY_LIME.genres.map((g, i) => (
                <li key={g} className="flex items-center gap-3">
                  {i > 0 && <span aria-hidden>•</span>}
                  {g}
                </li>
              ))}
            </ul>

            <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] text-foreground/90">
              <MapPin className="size-4 shrink-0 text-lime" /> {VENUE.line}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Button asChild variant="gold" size="xl">
                <a href={VENUE.mapsUrl} target="_blank" rel="noreferrer">
                  <MapPin className="size-4" /> Get Directions
                </a>
              </Button>
              <Button asChild variant="goldOutline" size="xl">
                <a href={VENUE.siteUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-4" /> About Room 43
                </a>
              </Button>
            </div>
          </div>

          <img
            src={HERO_FLYER.large}
            srcSet={`${HERO_FLYER.small} 560w, ${HERO_FLYER.large} 1122w`}
            sizes="(min-width: 768px) 480px, 92vw"
            width={1122}
            height={1402}
            alt={HERO_FLYER.alt}
            fetchPriority="high"
            className="mx-auto h-auto w-auto max-w-full rounded-2xl border border-lime/40 shadow-[0_0_60px_-15px_var(--lime)] md:max-h-[calc(100vh-14rem)]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-16 sm:px-6">
        {/* The night */}
        <section className="rounded-2xl border border-lime/40 bg-lime-deep p-6 sm:p-10">
          <p className="eyebrow text-center">Every Friday</p>
          <h2 className="mt-3 text-center font-display text-3xl font-extrabold sm:text-4xl">
            Clock out. <span className="italic text-lime">Lime in.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-muted-foreground">
            Friday Lime is Chicago's afterwork Caribbean party: come straight from the office to
            Room 43 on 43rd Street, find your people and let the week go to soca, reggae, Afrobeats
            and amapiano.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-6">
              <Briefcase className="size-6 text-lime" />
              <h3 className="mt-3 font-display text-xl font-bold">Afterwork</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Start the weekend the Caribbean way.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <Music className="size-6 text-lime" />
              <h3 className="mt-3 font-display text-xl font-bold">The Music</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {FRIDAY_LIME.genres.join(" · ")}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <CalendarDays className="size-6 text-lime" />
              <h3 className="mt-3 font-display text-xl font-bold">Every Friday</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                At {VENUE.name}, {VENUE.street}
              </p>
            </div>
          </div>
        </section>

        {/* Flyers */}
        <section>
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">The Flyers</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {FLYERS.map((flyer) => (
              <a key={flyer.large} href={flyer.large} target="_blank" rel="noreferrer">
                <img
                  src={flyer.large}
                  srcSet={`${flyer.small} 560w, ${flyer.large} 1122w`}
                  sizes="(min-width: 640px) 320px, 92vw"
                  width={1122}
                  height={1402}
                  alt={flyer.alt}
                  loading="lazy"
                  className="h-auto w-full rounded-xl border border-border transition-colors hover:border-lime"
                />
              </a>
            ))}
          </div>
        </section>

        {/* Venue */}
        <section>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Where to Lime</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <address className="space-y-4 rounded-xl border border-border bg-card p-6 not-italic">
              <img
                src={room43Logo}
                width={448}
                height={199}
                alt="Room 43"
                className="h-auto w-36"
              />
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-lime" />
                <div>
                  <p className="font-semibold">{VENUE.name}</p>
                  <p className="text-sm text-muted-foreground">{VENUE.line}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-5 shrink-0 text-lime" />
                <p className="text-sm">Every Friday</p>
              </div>
              <div className="flex flex-wrap gap-4 pt-2 text-sm font-medium">
                <a href={VENUE.mapsUrl} target="_blank" rel="noreferrer" className="text-lime hover:underline">
                  Get directions →
                </a>
                <a href={VENUE.siteUrl} target="_blank" rel="noreferrer" className="text-lime hover:underline">
                  About Room 43 →
                </a>
              </div>
            </address>
            <div className="overflow-hidden rounded-xl border border-border">
              <iframe
                className="aspect-square w-full sm:aspect-video"
                src={mapsSrc}
                title={`Map of ${VENUE.name}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
