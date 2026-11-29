// Shared by src/routes/drinks.tsx. The "-" prefix excludes this file from route
// generation. Content: src/lib/drink-specials.ts.
import {
  BEER_PRICE,
  JAMAICAN_BEERS,
  MARGARITA_PRICE,
  NIGHTS,
  RUDE_BOY,
  RUM_PRICE,
  SPECIAL_HOURS,
} from "@/lib/drink-specials";
import irieJerkLogo from "@/assets/irie-jerk-logo-720.webp";

// The owner's drink and beer artwork, by file name.
const files = import.meta.glob<string>("@/assets/drinks/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const PICTURES = new Map(
  Object.entries(files).map(([path, url]) => [path.split("/").pop()!.replace(".webp", ""), url]),
);

// Each special shows the logo of the venue that serves it.
const VENUE_LOGOS: Record<string, { src: string; width: number; height: number; size: string }> = {
  "Blaqs Lounge": { src: "/blaqs/logo.svg", width: 1091, height: 561, size: "h-20 w-auto" },
  "Irie Jerk Bar and Grill": { src: irieJerkLogo, width: 720, height: 114, size: "h-auto w-full" },
};

function VenueLogo({ venue, className }: { venue: string; className?: string }) {
  const logo = VENUE_LOGOS[venue];
  return (
    <img
      src={logo.src}
      alt={venue}
      width={logo.width}
      height={logo.height}
      className={`${logo.size} ${className ?? ""}`}
    />
  );
}

const PAGE_URL = "https://trcevent.com/drinks/";
const TITLE = "Drink Specials | TRC Events";
const DESCRIPTION = `$${RUM_PRICE} rum punch, $${MARGARITA_PRICE} margaritas ${SPECIAL_HOURS} on Wednesday, Thursday, Friday and Sunday, plus $${BEER_PRICE} beers at Irie Jerk.`;

export function drinksHead() {
  return {
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
  };
}

export function DrinksPage() {
  return (
    <div>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
          <p className="eyebrow mb-4">Drink specials · {SPECIAL_HOURS}</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Happy Hour <span className="text-gradient-gold">Drink List</span>
          </h1>
          <p className="mt-5 font-display text-xl font-bold text-gold">
            ${RUM_PRICE} Rum Punch · ${MARGARITA_PRICE} Margaritas · ${BEER_PRICE} Beers at Irie Jerk
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {NIGHTS.map((n) => (
            <section
              key={n.key}
              id={n.key}
              className="scroll-mt-20 rounded-xl border border-border bg-card p-6 target:border-gold"
            >
              <div className="mb-5 border-b border-gold/30 pb-4 text-center">
                <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
                  Available at
                </p>
                <div className="flex h-20 items-center justify-center">
                  <VenueLogo venue={n.venue} />
                </div>
              </div>
              <p className="eyebrow mb-2">{n.day}</p>
              <h2 className="font-display text-2xl font-bold">
                <a href={n.href} className="hover:text-gold">
                  {n.name}
                </a>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {n.venue} · {n.admission}
              </p>
              <div className="mt-5 space-y-3">
                {[
                  { kind: "Rum special", drink: n.rum, price: RUM_PRICE, picture: `${n.key}-rum` },
                  {
                    kind: "Margarita special",
                    drink: n.margarita,
                    price: MARGARITA_PRICE,
                    picture: `${n.key}-margarita`,
                  },
                ].map((d) => (
                  <figure
                    key={d.kind}
                    className="overflow-hidden rounded-xl border border-gold/30 bg-background"
                  >
                    <img
                      src={PICTURES.get(d.picture)}
                      alt={d.drink}
                      width={768}
                      height={512}
                      loading="lazy"
                      className="block h-auto w-full"
                    />
                    <figcaption className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 px-4 pb-4 pt-3">
                      <span className="col-span-2 text-xs uppercase tracking-wide text-muted-foreground">
                        {d.kind}
                      </span>
                      <span className="font-display text-xl font-bold">{d.drink}</span>
                      <span className="font-display text-xl font-bold text-gold">${d.price}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full"
                  style={{ background: n.light.color, boxShadow: `0 0 10px 2px ${n.light.color}` }}
                />
                Rum punch steady light: {n.light.label}
              </p>
              {n.beer && (
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-gold">
                  <a href="#beers" className="hover:underline">
                    ${BEER_PRICE} beers →
                  </a>
                  <a href="#rude-boy" className="hover:underline">
                    ${RUDE_BOY.price} Rude Boy →
                  </a>
                </p>
              )}
            </section>
          ))}
        </div>

        <section
          id="rude-boy"
          className="mt-14 scroll-mt-20 overflow-hidden rounded-xl border border-border bg-card target:border-gold"
        >
          {/* Add the artwork as src/assets/drinks/rude-boy.webp and it appears here. */}
          {PICTURES.has("rude-boy") && (
            <img
              src={PICTURES.get("rude-boy")}
              alt={`${RUDE_BOY.name} bottle`}
              loading="lazy"
              className="block h-auto w-full"
            />
          )}
          <div className="p-6">
            <VenueLogo venue="Irie Jerk Bar and Grill" className="mb-5 max-w-md" />
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-3xl font-extrabold">{RUDE_BOY.name}</h2>
              <p className="font-display text-3xl font-bold text-gold">${RUDE_BOY.price}</p>
            </div>
            <p className="mt-2 text-muted-foreground">
              {RUDE_BOY.note} Thursday, Friday and Sunday, {SPECIAL_HOURS} at Irie Jerk.
            </p>
          </div>
        </section>

        <section id="beers" className="mt-14 scroll-mt-20">
          <VenueLogo venue="Irie Jerk Bar and Grill" className="mb-5 max-w-md" />
          <h2 className="font-display text-3xl font-extrabold">
            ${BEER_PRICE} Beers at Irie Jerk, {SPECIAL_HOURS}
          </h2>
          <p className="mt-2 text-muted-foreground">
            Thursday, Friday and Sunday. The bottles Jamaicans love to reach for; ask the bartender
            what’s cold tonight.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {JAMAICAN_BEERS.map((beer) => (
              <li key={beer.key} className="overflow-hidden rounded-xl border border-border bg-card">
                <img
                  src={PICTURES.get(`beer-${beer.key}`)}
                  alt={`${beer.name} bottle`}
                  width={512}
                  height={512}
                  loading="lazy"
                  className="block h-auto w-full"
                />
                <div className="p-4">
                  <p className="font-display text-lg font-bold">{beer.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{beer.note}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-muted-foreground">
            No drink specials at the Christmas Eve and New Year’s Eve parties. 21+ to drink. Please
            drink responsibly.
          </p>
        </section>
      </div>
    </div>
  );
}
