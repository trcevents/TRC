// Shared by src/routes/drinks.tsx. The "-" prefix excludes this file from route
// generation. Content: src/lib/drink-specials.ts.
import {
  BEER_PRICE,
  JAMAICAN_BEERS,
  MARGARITA_PRICE,
  NIGHTS,
  RUM_PRICE,
  SPECIAL_HOURS,
} from "@/lib/drink-specials";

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
              <p className="eyebrow mb-2">{n.day}</p>
              <h2 className="font-display text-2xl font-bold">
                <a href={n.href} className="hover:text-gold">
                  {n.name}
                </a>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {n.venue} · {n.admission}
              </p>
              <dl className="mt-5 space-y-3">
                {[
                  { kind: "Rum special", drink: n.rum, price: RUM_PRICE },
                  { kind: "Margarita special", drink: n.margarita, price: MARGARITA_PRICE },
                ].map((d) => (
                  <div key={d.kind} className="flex items-baseline justify-between gap-4">
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                        {d.kind}
                      </dt>
                      <dd className="font-semibold">{d.drink}</dd>
                    </div>
                    <dd className="font-display text-xl font-bold text-gold">${d.price}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full"
                  style={{ background: n.light.color, boxShadow: `0 0 10px 2px ${n.light.color}` }}
                />
                Rum punch steady light: {n.light.label}
              </p>
              {n.beer && (
                <a href="#beers" className="mt-3 block text-sm font-medium text-gold hover:underline">
                  ${BEER_PRICE} beers →
                </a>
              )}
            </section>
          ))}
        </div>

        <section id="beers" className="mt-14 scroll-mt-20">
          <h2 className="font-display text-3xl font-extrabold">
            ${BEER_PRICE} Beers at Irie Jerk, {SPECIAL_HOURS}
          </h2>
          <p className="mt-2 text-muted-foreground">
            Thursday, Friday and Sunday. The bottles Jamaicans love to reach for; ask the bartender
            what’s cold tonight.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {JAMAICAN_BEERS.map((beer) => (
              <li key={beer.name} className="rounded-lg border border-border p-4">
                <p className="font-display text-lg font-bold">{beer.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{beer.note}</p>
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
