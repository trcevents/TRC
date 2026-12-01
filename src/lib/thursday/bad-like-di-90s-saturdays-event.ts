// Bad Like Di 90's Fourth Saturdays: an Artist Meet & Greet on the fourth
// Saturday of each month in 2027. No asset imports, so vite.config.ts and
// scripts/thursday-ics.ts can read it too. After changing the schedule, venue
// or description, run: node scripts/thursday-ics.ts
//
// Every fact comes from the owner's 12 flyers (folder "Saturdays"): "Prestige
// Promotions Presents", Saint Patrick's Place, free entry, 9:00 PM – 1:30 AM,
// dancehall / reggae / Afrobeats / amapiano. Each guest is marked "Proposed
// guest / Booking pending" on the flyer: keep that wording until confirmed.
// The flyers don't mention bottle service, so these pages don't either.
import type { WeeklyNight } from "./types";

export const BL90_SATURDAYS: WeeklyNight = {
  slug: "bad-like-di-90s/saturdays",
  name: ["Bad Like Di 90's", "Artist Meet & Greet"],
  presenter: "Prestige Promotions",
  description:
    "Bad Like Di 90's Artist Meet & Greet: meet a 90s dancehall artist in person on the fourth Saturday of every month, 9 PM to 1:30 AM at Saint Patrick's Place in Dolton. Free entry, with dancehall, reggae, Afrobeats and amapiano.",
  // Same venue as the Thursdays (bad-like-di-90s-event.ts). Written out, not
  // imported, so Node can run scripts/thursday-ics.ts without a bundler.
  venue: {
    name: "Saint Patrick's Place",
    shortName: "Saint Patrick's",
    street: "15022 Lincoln Ave",
    city: "Dolton",
    region: "IL",
    postalCode: "60419",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Saint+Patrick%27s+Place+15022+Lincoln+Ave+Dolton+IL+60419",
  },
  schedule: {
    startDate: "2027-01-23",
    startTime: "21:00",
    endTime: "01:30",
    timeZone: "America/Chicago",
    utcOffset: "-06:00",
    timeLabel: "9 PM – 1:30 AM",
    repeat: {
      rrule: "FREQ=MONTHLY;BYDAY=4SA",
      frequency: "P1M",
      byDay: "https://schema.org/Saturday",
      byMonthWeek: 4,
    },
  },
  admission: "Free entry",
  holidays: [],
  allEventsHref: "/bad-like-di-90s/saturdays",
  icsHref: "/bad-like-di-90s-saturdays.ics",
  ogImage: "https://trcevent.com/og-bad-like-di-90s-saturdays/2027-01-23.jpg",
};

export type Bl90Saturday = {
  date: string;
  /** The proposed guest, as the flyer reads. */
  name: string;
  /** The flyer's background as OKLCH [lightness, chroma, hue]; the page's palette is built from it. */
  bg: readonly [number, number, number];
  /** The flyer's accent colour (its "Artist Meet & Greet" bar). */
  accent: string;
  /** What the picture on the flyer is. */
  picture: "archival" | "record";
};

/** The fourth Saturday of every month in 2027, as each flyer reads. */
export const SATURDAYS: readonly Bl90Saturday[] = [
  {
    date: "2027-01-23",
    name: "Spragga Benz",
    bg: [0.21, 0.085, 303],
    accent: "oklch(0.70 0.220 352)",
    picture: "archival",
  },
  {
    date: "2027-02-27",
    name: "Tanya Stephens",
    bg: [0.24, 0.055, 26],
    accent: "oklch(0.72 0.181 41)",
    picture: "record",
  },
  {
    date: "2027-03-27",
    name: "Lady Saw",
    bg: [0.2, 0.059, 335],
    accent: "oklch(0.68 0.209 16)",
    picture: "archival",
  },
  {
    date: "2027-04-24",
    name: "Mad Cobra",
    bg: [0.21, 0.026, 32],
    accent: "oklch(0.82 0.168 77)",
    picture: "record",
  },
  {
    date: "2027-05-22",
    name: "Lady Saw",
    bg: [0.25, 0.11, 292],
    accent: "oklch(0.94 0.208 121)",
    picture: "archival",
  },
  {
    date: "2027-06-26",
    name: "Terror Fabulous",
    bg: [0.19, 0.042, 300],
    accent: "oklch(0.67 0.216 27)",
    picture: "record",
  },
  {
    date: "2027-07-24",
    name: "Sister Nancy",
    bg: [0.26, 0.039, 164],
    accent: "oklch(0.95 0.194 117)",
    picture: "record",
  },
  {
    date: "2027-08-28",
    name: "Jigsy King",
    bg: [0.22, 0.085, 276],
    accent: "oklch(0.77 0.134 295)",
    picture: "record",
  },
  {
    date: "2027-09-25",
    name: "Mr. Vegas",
    bg: [0.27, 0.072, 254],
    accent: "oklch(0.83 0.124 222)",
    picture: "record",
  },
  {
    date: "2027-10-23",
    name: "Round Head",
    bg: [0.23, 0.048, 272],
    accent: "oklch(0.92 0.219 128)",
    picture: "record",
  },
  {
    date: "2027-11-27",
    name: "Mr. Easy",
    bg: [0.26, 0.032, 23],
    accent: "oklch(0.79 0.119 24)",
    picture: "record",
  },
  {
    date: "2027-12-25",
    name: "Wayne Wonder",
    bg: [0.21, 0.019, 266],
    accent: "oklch(0.96 0.181 116)",
    picture: "record",
  },
];

const DAY_MS = 86_400_000;
const FIRST = SATURDAYS[0].date;
const LAST = SATURDAYS[SATURDAYS.length - 1].date;

/**
 * The Saturday the page is about: the next one on the list whose night hasn't
 * ended (it runs until 1:30 AM Sunday). Clamped to the 2027 flyers.
 */
export function currentBl90Saturday(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  let day = Date.UTC(get("year"), get("month") - 1, get("day"));
  // Sunday before 1:30 AM still belongs to Saturday's party.
  if (new Date(day).getUTCDay() === 0 && get("hour") * 60 + get("minute") < 90) day -= DAY_MS;
  const today = new Date(day).toISOString().slice(0, 10);
  if (today < FIRST) return FIRST;
  return SATURDAYS.find((s) => s.date >= today)?.date ?? LAST;
}

export const findBl90Saturday = (date: unknown): Bl90Saturday | undefined =>
  typeof date === "string" ? SATURDAYS.find((s) => s.date === date) : undefined;

/** The Saturday before or after, or undefined past either end of the year. */
export function neighbourSaturday(date: string, step: -1 | 1): string | undefined {
  const i = SATURDAYS.findIndex((s) => s.date === date);
  return i < 0 ? undefined : SATURDAYS[i + step]?.date;
}
