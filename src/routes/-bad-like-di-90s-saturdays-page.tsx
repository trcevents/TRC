// Bad Like Di 90's Fourth Saturdays pages. Shared by:
//   src/routes/bad-like-di-90s_.saturdays.tsx           "/bad-like-di-90s/saturdays" (the next one)
//   src/routes/bad-like-di-90s_.saturdays_.$date.tsx    "/bad-like-di-90s/saturdays/<date>"
// The "-" prefix excludes this file from route generation (src/routes/README.md).
//
// Facts and dates: src/lib/thursday/bad-like-di-90s-saturdays-event.ts. Styles
// come from the Thursday pages; each flyer's own accent colour replaces the red.
import { Link, useRouterState } from "@tanstack/react-router";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { NavVibe } from "@/components/site/NavVibe";
import { eventJsonLd, googleCalendarUrl, pageUrl, venueLine } from "@/lib/thursday/calendar";
import { BL90_LOGO, GENRES } from "@/lib/thursday/bad-like-di-90s";
import {
  BL90_SATURDAYS as EVENT,
  type Bl90Saturday,
  currentBl90Saturday,
  findBl90Saturday,
  neighbourSaturday,
  SATURDAYS,
  saturdayFlyer,
  saturdayShareImage,
} from "@/lib/thursday/bad-like-di-90s-saturdays";
import { longDate } from "@/lib/thursday/schedule";
import { Bl90Styles, bl90Head } from "./-bad-like-di-90s-page";

const PAGE_URL = pageUrl(EVENT);
const NAME = "Bad Like Di 90's";

const shortDate = (iso: string) => longDate(iso).replace(/^Saturday, /, "");

/**
 * Each Saturday page takes its flyer's colours: the flyer's background for the
 * page, lighter steps of it for panels and rules, and the flyer's accent for
 * labels, borders and the Meet & Greet banner.
 */
function flyerTheme(sat: Bl90Saturday) {
  const [l, c, h] = sat.bg;
  const tone = (dl: number, dc = 1) => `oklch(${(l + dl).toFixed(2)} ${(c * dc).toFixed(3)} ${h})`;
  return {
    vars: {
      "--bg": tone(0),
      "--surface": tone(0.05),
      "--line": tone(0.16, 0.8),
      "--muted": `oklch(0.8 0.03 ${h})`,
      "--tan": sat.accent,
      "--red": sat.accent,
    } as CSSProperties,
    nav: { bg: tone(0), text: `oklch(0.85 0.03 ${h})`, accent: sat.accent, line: tone(0.16, 0.8) },
  };
}

// The Meet & Greet is the point of the Saturdays, so it leads: a banner in the
// flyer's accent colour under the month bar, and the artist's name as the
// biggest line in the hero. "Booking pending" stays next to the name.
const MG_CSS = `
.bl90 .mg-banner{background:var(--red);color:var(--bg);text-align:center;padding:.85rem 1rem}
.bl90 .mg-banner p{font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:clamp(.8rem,1.6vw,1rem)}
.bl90 .mg-banner p span{font-weight:600;letter-spacing:.04em;text-transform:none;opacity:.85}
.bl90 .mg{margin-top:1.4rem;padding:1.3rem 1.4rem 1.4rem;border:2px solid var(--red);background:var(--surface)}
.bl90 .mg .tag{display:inline-block;padding:.3rem .7rem;background:var(--red);color:var(--bg);font-size:.8rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
.bl90 .mg .meet{margin-top:.8rem;font-family:var(--font-display);font-size:clamp(1.1rem,2vw,1.4rem);color:var(--tan)}
.bl90 .mg .who{font-family:var(--font-display);font-weight:600;font-size:clamp(2.6rem,6vw,4.4rem);line-height:1;letter-spacing:-.02em}
.bl90 .mg .in-person{margin-top:.7rem;font-weight:700}
.bl90 .mg .pending{margin-top:.35rem;font-size:.9rem;color:var(--muted)}
.bl90 .grid52 .mg-label{color:var(--red)}
`;

export const bl90SaturdaysLoader = () => ({ loadedAt: new Date().toISOString() });

export function bl90SaturdaysHead(loadedAt?: string) {
  const s = findBl90Saturday(currentBl90Saturday(loadedAt ? new Date(loadedAt) : new Date()))!;
  return bl90Head({
    title: `Artist Meet & Greet: Meet ${s.name} in Person | ${NAME} Saturdays | TRC Events`,
    shareTitle: `Artist Meet & Greet: meet ${s.name} in person · ${NAME} · Free entry`,
    description: EVENT.description,
    url: PAGE_URL,
    image: saturdayShareImage(s.date),
    alt: saturdayFlyer(s).alt,
  });
}

export function bl90SaturdayHead(date: string) {
  const s = findBl90Saturday(date);
  if (!s) return {};
  return bl90Head({
    title: `Artist Meet & Greet: Meet ${s.name} in Person, ${longDate(date)} | ${NAME} | TRC Events`,
    shareTitle: `Artist Meet & Greet: meet ${s.name} in person · ${NAME} · ${longDate(date)}`,
    description: `Artist Meet & Greet with ${s.name} (proposed guest, booking pending). ${EVENT.description}`,
    url: `${PAGE_URL}${date}/`,
    image: saturdayShareImage(date),
    alt: saturdayFlyer(s).alt,
  });
}

/** "/bad-like-di-90s/saturdays": the next Saturday, or the one picked with ?date=. */
export function Bl90SaturdaysPage({ loadedAt }: { loadedAt: string }) {
  // "?date=" is read only after loading, so the first render matches the built HTML.
  const picked: unknown = useRouterState({
    select: (s) => (s.location.search as { date?: unknown }).date,
  });
  const [next, setNext] = useState<string>();
  useEffect(() => setNext(currentBl90Saturday()), []);
  const date = !next
    ? currentBl90Saturday(new Date(loadedAt))
    : (findBl90Saturday(picked)?.date ?? next);
  const s = findBl90Saturday(date)!;
  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd(EVENT, saturdayFlyer(s))).replace(/</g, "\\u003c"),
        }}
      />
      <SaturdayView key={s.date} sat={s} isNext={date === next} />
    </>
  );
}

/** "/bad-like-di-90s/saturdays/<date>": one Saturday on its own page. */
export function Bl90SaturdayPage({ sat }: { sat: Bl90Saturday }) {
  return <SaturdayView sat={sat} isNext={false} />;
}

function SatLink({ date, children }: { date: string | undefined; children: ReactNode }) {
  if (!date) {
    return (
      <span className="off" aria-disabled="true">
        {children}
      </span>
    );
  }
  return (
    <Link to="/bad-like-di-90s/saturdays" search={{ date }}>
      {children}
    </Link>
  );
}

function SaturdayView({ sat, isNext }: { sat: Bl90Saturday; isNext: boolean }) {
  const flyer = saturdayFlyer(sat);
  const theme = flyerTheme(sat);
  const v = EVENT.venue;
  const [today, setToday] = useState("");
  useEffect(() => setToday(currentBl90Saturday()), []);

  return (
    <div className="bl90" style={theme.vars}>
      <Bl90Styles />
      {/* After Bl90Styles, so the flyer's navbar colours win. */}
      <NavVibe {...theme.nav} />
      <style>{MG_CSS}</style>
      <nav className="weeknav" aria-label="Saturdays">
        <SatLink date={neighbourSaturday(sat.date, -1)}>
          ← Last<span> month</span>
        </SatLink>
        <p>
          <strong>{longDate(sat.date)}</strong> · Fourth Saturday
          {isNext ? " · Next up" : ""} · <a href="/bad-like-di-90s">Thursdays →</a>
        </p>
        <SatLink date={neighbourSaturday(sat.date, 1)}>
          Next<span> month</span> →
        </SatLink>
      </nav>
      <div className="mg-banner">
        <p>
          ★ Artist Meet &amp; Greet ★{" "}
          <span>
            Meet {sat.name} in person at {v.name}
          </span>
        </p>
      </div>

      <section aria-labelledby="sat-title">
        <div className="wrap hero-grid">
          <div>
            <p className="label">{EVENT.presenter} presents · Fourth Saturday of every month</p>
            <h1 id="sat-title">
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
            <div className="mg">
              <p className="tag">★ Artist Meet &amp; Greet</p>
              <p className="meet">Meet the artist in person</p>
              <p className="who">{sat.name}</p>
              <p className="in-person">
                Live in the venue: {v.name}, {longDate(sat.date)}
              </p>
              <p className="pending">Proposed guest · Booking pending</p>
            </div>
            <p className="facts">
              <span>Saturdays · {EVENT.schedule.timeLabel}</span>
              <strong>{EVENT.admission}</strong>
              <span>Fourth Saturday from Jan 23, 2027</span>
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

      <section className="band alt" aria-labelledby="sat-all">
        <div className="wrap">
          <div className="head">
            <h2 id="sat-all">All 12 Meet &amp; Greets of 2027</h2>
            <a className="textlink" href={EVENT.icsHref}>
              Add them all to your calendar →
            </a>
          </div>
          <p className="muted" style={{ marginTop: ".6rem" }}>
            Every guest is proposed and the booking is pending.
          </p>
          <ol className="grid52">
            {SATURDAYS.map((s) => (
              <li key={s.date} className={today && s.date < today ? "past" : undefined}>
                <a href={`/bad-like-di-90s/saturdays/${s.date}`}>
                  <img
                    className={s.date === sat.date ? "now" : undefined}
                    src={saturdayFlyer(s).srcSet.split(" ")[0]}
                    width={560}
                    height={700}
                    alt={saturdayFlyer(s).alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <p className="label when">
                    <time dateTime={s.date}>{shortDate(s.date)}</time>
                    <span className="mg-label"> · Meet &amp; Greet</span>
                  </p>
                  <p className="serif">{s.name}</p>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band" aria-labelledby="sat-thursdays">
        <div className="wrap head">
          <div>
            <p className="label">Every week</p>
            <h2 id="sat-thursdays">Bad Like Di 90's Thursdays</h2>
            <p className="muted" style={{ marginTop: ".6rem", maxWidth: "52ch" }}>
              Every Thursday at {v.name}, 9 PM to 1:30 AM, free entry, with bottle service.
            </p>
          </div>
          <a className="btn ghost" href="/bad-like-di-90s">
            See this Thursday →
          </a>
        </div>
      </section>
    </div>
  );
}
