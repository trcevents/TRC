// Bad Like Di 90's pages. Shared by:
//   src/routes/bad-like-di-90s.tsx                "/bad-like-di-90s" (this week's flyer)
//   src/routes/bad-like-di-90s_.$week.tsx         "/bad-like-di-90s/<date>" (one week)
//   src/routes/bad-like-di-90s_.calendar.tsx      "/bad-like-di-90s/calendar" (all 52 weeks)
// The "-" prefix excludes this file from route generation (src/routes/README.md).
//
// Facts and the week-by-week themes live in src/lib/thursday/bad-like-di-90s-event.ts;
// flyer pictures in src/lib/thursday/bad-like-di-90s.ts. Colours follow the
// flyers: plum-black, cream type, tan labels and the red of the 90's logo.
import { Link, useRouterState } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { NavVibe } from "@/components/site/NavVibe";
import { eventJsonLd, googleCalendarUrl, pageUrl, venueLine } from "@/lib/thursday/calendar";
import {
  BAD_LIKE_DI_90S as EVENT,
  BL90_LOGO,
  BOTTLE_SERVICE,
  type Bl90Week,
  bl90Flyer,
  bl90ShareImage,
  currentBl90Week,
  findBl90Week,
  GENRES,
  neighbourWeek,
  WEEKS,
  weekNumber,
  weekTitle,
} from "@/lib/thursday/bad-like-di-90s";
import { longDate } from "@/lib/thursday/schedule";

const PAGE_URL = pageUrl(EVENT);
const NAME = "Bad Like Di 90's";
const NAV = {
  bg: "oklch(0.16 0.014 10)",
  text: "oklch(0.83 0.05 80)",
  accent: "oklch(0.93 0.03 85)",
  line: "oklch(0.34 0.03 30)",
};

const CSS = `
.bl90{--bg:oklch(0.16 0.014 10);--surface:oklch(0.21 0.02 10);--fg:oklch(0.93 0.03 85);--tan:oklch(0.83 0.05 80);--muted:oklch(0.76 0.03 70);--line:oklch(0.34 0.03 30);--red:oklch(0.6 0.21 27);background:var(--bg);color:var(--fg);font:1rem/1.6 var(--font-sans)}
.bl90 h1,.bl90 h2,.bl90 h3,.bl90 p,.bl90 figure,.bl90 ul,.bl90 ol{margin:0}
.bl90 a{color:inherit;text-underline-offset:.25em}
.bl90 a:focus-visible{outline:3px solid var(--tan);outline-offset:4px}
.bl90 .wrap{width:min(92%,76rem);margin-inline:auto}
.bl90 .label{font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tan)}
.bl90 .serif{font-family:var(--font-display);font-weight:500}
.bl90 .muted{color:var(--muted)}
.bl90 .weeknav{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;border-bottom:1px solid var(--line);background:var(--surface)}
.bl90 .weeknav>a,.bl90 .weeknav>.off{padding:.75rem 1rem;font-size:.875rem;font-weight:700;text-decoration:none;white-space:nowrap}
.bl90 .weeknav>:first-child{border-right:1px solid var(--line)}
.bl90 .weeknav>:last-child{border-left:1px solid var(--line)}
.bl90 .weeknav>a:hover{color:var(--tan)}
.bl90 .weeknav>.off{opacity:.4}
.bl90 .weeknav p{padding:.6rem 1rem;text-align:center;font-size:.875rem;color:var(--muted)}
.bl90 .weeknav p strong{color:var(--fg)}
.bl90 .hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:clamp(2rem,5vw,5rem);padding-block:clamp(2.2rem,6vw,5rem)}
.bl90 h1{font-family:var(--font-display);font-weight:500;font-size:clamp(3rem,7vw,6rem);line-height:.95;letter-spacing:-.02em;margin:.2em 0 .25em}
.bl90 .logo{display:block;width:min(75%,18rem);height:auto;margin-top:-.2em}
.bl90 .theme{margin-top:1.6rem;padding:1.1rem 1.25rem;border-left:3px solid var(--red);background:var(--surface)}
.bl90 .theme .serif{font-size:clamp(1.9rem,3.5vw,2.6rem);line-height:1.05;margin-top:.3rem}
.bl90 .theme .look{font-family:var(--font-display);font-style:italic;color:var(--tan);margin-top:.2rem}
.bl90 .theme .pending{margin-top:.5rem;font-size:.9rem;color:var(--muted)}
.bl90 .facts{display:flex;flex-wrap:wrap;gap:.35rem 1.1rem;margin:1.4rem 0 .4rem;padding:.7rem 0;border-block:1px solid var(--line);font-size:.8rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.bl90 .facts strong{color:var(--red)}
.bl90 .genres{color:var(--muted);margin-bottom:.9rem}
.bl90 address{font-style:normal;color:var(--muted)}
.bl90 address strong{color:var(--fg);font-family:var(--font-display);font-weight:500;font-size:1.2rem}
.bl90 .actions{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1rem;margin-top:1.25rem}
.bl90 .btn{display:inline-block;padding:.65rem 1.05rem;font-weight:700;text-decoration:none;background:var(--fg);color:var(--bg);border:1px solid var(--fg)}
.bl90 .btn.ghost{background:transparent;color:var(--fg)}
.bl90 .btn:hover{filter:brightness(1.1)}
.bl90 .textlink{font-weight:600;font-size:.92rem}
.bl90 .flyer{width:min(100%,34rem);justify-self:center}
.bl90 .flyer img{display:block;width:100%;height:auto;border:1px solid var(--line);box-shadow:0 30px 80px oklch(0 0 0 / .55)}
.bl90 .band{border-top:1px solid var(--line);padding-block:clamp(2.4rem,5vw,4.5rem)}
.bl90 .band.alt{background:var(--surface)}
.bl90 h2{font-family:var(--font-display);font-weight:500;font-size:clamp(1.9rem,4vw,3.2rem);line-height:1.05}
.bl90 .bottles{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.5rem 4rem;align-items:center}
.bl90 .offer{font-size:clamp(1.5rem,3vw,2.2rem);font-weight:700;margin-top:.6rem}
.bl90 .bottle-list{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
.bl90 .bottle-list li{padding:.8rem 1rem;border:1px solid var(--line);font-family:var(--font-display);font-size:1.1rem}
.bl90 .two{display:grid;grid-template-columns:1fr 1fr;gap:2rem 4rem}
.bl90 .two p{margin-top:.8rem;max-width:52ch;color:var(--muted)}
.bl90 .head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.5rem 2rem}
.bl90 .guests{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.8rem;margin-top:1.4rem}
.bl90 .guests a{display:block;padding:1rem 1.1rem;background:var(--bg);border-top:3px solid var(--red);text-decoration:none;height:100%}
.bl90 .guests a:hover .serif{text-decoration:underline}
.bl90 .guests .serif{font-size:1.35rem;margin-top:.25rem}
.bl90 .guests [aria-current]{outline:1px solid var(--tan)}
.bl90 .grid52{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(11rem,1fr));gap:1.4rem 1rem;margin-top:1.6rem}
.bl90 .grid52 a{display:block;text-decoration:none}
.bl90 .grid52 img{display:block;width:100%;height:auto;border:1px solid var(--line)}
.bl90 .grid52 a:hover img{border-color:var(--tan)}
.bl90 .grid52 .when{margin-top:.55rem;font-size:.75rem}
.bl90 .grid52 .serif{font-size:1.1rem;line-height:1.2;margin-top:.15rem}
.bl90 .grid52 .past{opacity:.45}
.bl90 .grid52 .now{outline:2px solid var(--red);outline-offset:4px}
@media(max-width:760px){
.bl90 .weeknav>a span,.bl90 .weeknav>.off span{display:none}
.bl90 .weeknav>a,.bl90 .weeknav>.off{padding-inline:.7rem}
.bl90 .hero-grid,.bl90 .bottles,.bl90 .two{grid-template-columns:1fr}
.bl90 .bottle-list{grid-template-columns:1fr}
}
`;

/** The Bad Like Di 90's stylesheet and navbar colours (also used by the Saturday pages). */
export function Bl90Styles() {
  return (
    <>
      <style>{CSS}</style>
      <NavVibe {...NAV} />
    </>
  );
}

// ---------------------------------------------------------------- heads

export function bl90Head(opts: {
  title: string;
  shareTitle: string;
  description: string;
  url: string;
  image: string;
  alt: string;
}) {
  return {
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:title", content: opts.shareTitle },
      { property: "og:description", content: opts.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: opts.url },
      { property: "og:image", content: opts.image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: opts.alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: opts.shareTitle },
      { name: "twitter:description", content: opts.description },
      { name: "twitter:image", content: opts.image },
    ],
    links: [{ rel: "canonical", href: opts.url }],
  };
}

export const badLikeDi90sLoader = () => ({ loadedAt: new Date().toISOString() });

/** The main page shares this week's flyer (the site rebuilds every Friday morning). */
export function badLikeDi90sHead(loadedAt?: string) {
  const week = findBl90Week(currentBl90Week(loadedAt ? new Date(loadedAt) : new Date()))!;
  return bl90Head({
    title: `${NAME} | Chicago's Hottest Dancehall Party, Thursdays | TRC Events`,
    shareTitle: `${NAME} · Every Thursday · Free entry`,
    description: EVENT.description,
    url: PAGE_URL,
    image: bl90ShareImage(week.date),
    alt: bl90Flyer(week).alt,
  });
}

export function badLikeDi90sWeekHead(date: string) {
  const week = findBl90Week(date);
  if (!week) return {};
  const theme = week.kind === "guest" ? `Meet & Greet: ${week.name}` : weekTitle(week);
  return bl90Head({
    title: `${NAME}: ${theme}, ${longDate(date)} | TRC Events`,
    shareTitle: `${NAME} · ${theme} · ${longDate(date)}`,
    description: `${theme}${week.kind === "guest" ? " (proposed guest, booking pending)" : ""}. ${EVENT.description}`,
    url: `${PAGE_URL}${date}/`,
    image: bl90ShareImage(date),
    alt: bl90Flyer(week).alt,
  });
}

export function badLikeDi90sCalendarHead() {
  const first = WEEKS[0];
  return bl90Head({
    title: `All 52 Weeks of 2027 | ${NAME} | TRC Events`,
    shareTitle: `${NAME}: all 52 Thursdays of 2027`,
    description:
      "Every Bad Like Di 90's Thursday in 2027: the Meet & Greet guest or the 90s gear of the week, with each flyer.",
    url: `${PAGE_URL}calendar/`,
    image: bl90ShareImage(first.date),
    alt: bl90Flyer(first).alt,
  });
}

// ---------------------------------------------------------------- pages

/** "/bad-like-di-90s": this week, or the week picked with Last week / Next week. */
export function BadLikeDi90sPage({ loadedAt }: { loadedAt: string }) {
  // "?week=" is read only after loading, so the first render matches the built HTML.
  const picked: unknown = useRouterState({
    select: (s) => (s.location.search as { week?: unknown }).week,
  });
  const [today, setToday] = useState<string>();
  useEffect(() => setToday(currentBl90Week()), []);
  const date = !today ? currentBl90Week(new Date(loadedAt)) : (findBl90Week(picked)?.date ?? today);
  const week = findBl90Week(date)!;
  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd(EVENT, bl90Flyer(week))).replace(/</g, "\\u003c"),
        }}
      />
      <WeekView key={week.date} week={week} isThisWeek={date === today} />
    </>
  );
}

/** "/bad-like-di-90s/<date>": one week on its own page, for sharing that flyer. */
export function BadLikeDi90sWeekPage({ week }: { week: Bl90Week }) {
  return <WeekView week={week} isThisWeek={false} />;
}

function WeekLink({ date, children }: { date: string | undefined; children: ReactNode }) {
  if (!date) {
    return (
      <span className="off" aria-disabled="true">
        {children}
      </span>
    );
  }
  return (
    <Link to="/bad-like-di-90s" search={{ week: date }}>
      {children}
    </Link>
  );
}

function WeekView({ week, isThisWeek }: { week: Bl90Week; isThisWeek: boolean }) {
  const flyer = bl90Flyer(week);
  const v = EVENT.venue;
  const guests = WEEKS.filter((w) => w.kind === "guest");

  return (
    <div className="bl90">
      <Bl90Styles />
      <nav className="weeknav" aria-label="Weeks">
        <WeekLink date={neighbourWeek(week.date, -1)}>
          ← Last<span> week</span>
        </WeekLink>
        <p>
          <strong>{longDate(week.date)}</strong> · Week {weekNumber(week.date)} of {WEEKS.length}
          {isThisWeek ? " · This week" : ""} ·{" "}
          <a href="/bad-like-di-90s/calendar">All 52 weeks →</a>
        </p>
        <WeekLink date={neighbourWeek(week.date, 1)}>
          Next<span> week</span> →
        </WeekLink>
      </nav>

      <section aria-labelledby="bl90-title">
        <div className="wrap hero-grid">
          <div>
            <p className="label">{EVENT.presenter} presents · Every Thursday</p>
            {/* The logo's big "90's" finishes the name on screen; the hidden text
                keeps the full name for screen readers and search engines. */}
            <h1 id="bl90-title">
              Bad Like Di <span className="sr-only">90's</span>
            </h1>
            <img
              className="logo"
              src={BL90_LOGO.src}
              srcSet={BL90_LOGO.srcSet}
              sizes="16rem"
              width={BL90_LOGO.width}
              height={BL90_LOGO.height}
              alt={BL90_LOGO.alt}
            />

            <div className="theme">
              {week.kind === "guest" ? (
                <>
                  <p className="label">Meet &amp; Greet</p>
                  <p className="serif">{week.name}</p>
                  <p className="pending">Proposed guest · Booking pending</p>
                </>
              ) : (
                <>
                  <p className="label">Remember Di Gear?</p>
                  <p className="serif">{week.name}</p>
                  <p className="look">{week.look}</p>
                </>
              )}
            </div>

            <p className="facts">
              <span>Thursdays · {EVENT.schedule.timeLabel}</span>
              <strong>{EVENT.admission}</strong>
              <span>Every Thursday from Jan 7, 2027</span>
            </p>
            <p className="genres">{GENRES.join(" · ")}</p>
            <address>
              <strong>{v.name}</strong>
              <br />
              {venueLine(EVENT)}
            </address>
            <div className="actions">
              <a className="btn" href={v.mapsUrl} target="_blank" rel="noreferrer">
                Get directions
              </a>
              <a className="btn ghost" href={EVENT.icsHref}>
                Add to calendar
              </a>
              <a
                className="textlink"
                href={googleCalendarUrl(EVENT)}
                target="_blank"
                rel="noreferrer"
              >
                Google Calendar
              </a>
            </div>
          </div>
          <figure className="flyer">
            <img
              src={flyer.src}
              srcSet={flyer.srcSet}
              sizes={flyer.sizes}
              width={flyer.width}
              height={flyer.height}
              alt={flyer.alt}
              decoding="async"
              fetchPriority="high"
            />
          </figure>
        </div>
      </section>

      <section className="band alt" aria-labelledby="bl90-bottles">
        <div className="wrap bottles">
          <div>
            <p className="label">Bottle service</p>
            <h2 id="bl90-bottles">Two bottles. One table.</h2>
            <p className="offer">{BOTTLE_SERVICE.offer}</p>
            <p className="muted">{BOTTLE_SERVICE.note}</p>
          </div>
          <ul className="bottle-list" aria-label="Bottles on the offer">
            {BOTTLE_SERVICE.bottles.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-label="What to expect">
        <div className="wrap two">
          <div>
            <h2>Remember di gear?</h2>
            <p>
              Most weeks the flyer pulls one piece of 90s wardrobe out of the closet: Polo Sport
              rugbys, Versace silk, Clarks, Avirex leather, Cross Colours, Kangol and more. This
              week it's{" "}
              {week.kind === "gear" ? (
                <strong>{weekTitle(week)}</strong>
              ) : (
                <>a Meet &amp; Greet with {week.name}</>
              )}
              .
            </p>
          </div>
          <div>
            <h2>Free from nine.</h2>
            <p>
              Doors at 9 PM, music until 1:30 AM, and no cover. {GENRES.slice(0, -1).join(", ")} and{" "}
              {GENRES[GENRES.length - 1].toLowerCase()} at {v.name} on Lincoln Avenue in Dolton.
            </p>
          </div>
        </div>
      </section>

      <section className="band alt" aria-labelledby="bl90-guests">
        <div className="wrap">
          <div className="head">
            <h2 id="bl90-guests">Meet &amp; Greet nights</h2>
            <a className="textlink" href="/bad-like-di-90s/calendar">
              Every week of 2027 →
            </a>
          </div>
          <p className="muted" style={{ marginTop: ".6rem" }}>
            The first Thursday of every month. Every guest is proposed and the booking is pending.
          </p>
          <ul className="guests">
            {guests.map((g) => (
              <li key={g.date}>
                <a
                  href={`/bad-like-di-90s/${g.date}`}
                  aria-current={g.date === week.date ? "true" : undefined}
                >
                  <p className="label">
                    <time dateTime={g.date}>{longDate(g.date).replace(/^Thursday, /, "")}</time>
                  </p>
                  <p className="serif">{g.name}</p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="bl90-saturdays">
        <div className="wrap head">
          <div>
            <p className="label">Once a month</p>
            <h2 id="bl90-saturdays">Fourth Saturdays: Artist Meet &amp; Greet</h2>
            <p className="muted" style={{ marginTop: ".6rem", maxWidth: "52ch" }}>
              Meet a 90s dancehall artist in person on the fourth Saturday of every month. Same
              place, same hours, free entry.
            </p>
          </div>
          <a className="btn ghost" href="/bad-like-di-90s/saturdays">
            See the Saturdays →
          </a>
        </div>
      </section>
    </div>
  );
}

/** "/bad-like-di-90s/calendar": all 52 flyers. */
export function BadLikeDi90sCalendarPage() {
  // Past weeks are dimmed once the browser knows today's date.
  const [today, setToday] = useState("");
  useEffect(() => setToday(currentBl90Week()), []);
  return (
    <div className="bl90">
      <Bl90Styles />
      <section className="band" style={{ borderTop: 0 }}>
        <div className="wrap">
          <p className="label">
            {EVENT.presenter} presents · {EVENT.venue.name}, Dolton
          </p>
          <h1>{NAME}: 2027</h1>
          <p className="muted" style={{ maxWidth: "60ch" }}>
            All 52 Thursdays, {EVENT.schedule.timeLabel}, {EVENT.admission.toLowerCase()}. Meet
            &amp; Greet guests are proposed and their bookings are pending.
          </p>
          <div className="actions">
            <a className="btn" href="/bad-like-di-90s">
              This week
            </a>
            <a className="btn ghost" href={EVENT.icsHref}>
              Add to calendar
            </a>
          </div>
          <ol className="grid52">
            {WEEKS.map((w) => {
              const img = bl90Flyer(w, "11rem");
              return (
                <li key={w.date} className={today && w.date < today ? "past" : undefined}>
                  <a href={`/bad-like-di-90s/${w.date}`}>
                    <img
                      className={w.date === today ? "now" : undefined}
                      src={img.srcSet.split(" ")[0]}
                      width={560}
                      height={700}
                      alt={img.alt}
                      loading="lazy"
                      decoding="async"
                    />
                    <p className="label when">
                      <time dateTime={w.date}>{longDate(w.date).replace(/^Thursday, /, "")}</time>
                      {w.kind === "guest" ? " · Meet & Greet" : ""}
                    </p>
                    <p className="serif">{w.kind === "guest" ? w.name : weekTitle(w)}</p>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </div>
  );
}
