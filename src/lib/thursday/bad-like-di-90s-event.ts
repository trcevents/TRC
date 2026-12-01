// Bad Like Di 90's: the event facts and the week-by-week theme of every 2027
// flyer. No asset imports, so vite.config.ts and scripts/thursday-ics.ts can
// read it too. After changing the schedule, venue or description, run:
//   node scripts/thursday-ics.ts
//
// Every fact here comes from the owner's 52 flyers for 2027 (folder
// "BL90's Newest"): Saint Patrick's Place, 15022 Lincoln Ave, Dolton; every
// Thursday 9:00 PM – 1:30 AM; free entry; bottle service 2 for $250. Each week is
// either a Meet & Greet with a guest artist or a "Remember Di Gear?" week built
// around a 90s brand. The flyers mark every guest "Proposed guest · Booking
// pending": keep that wording until the owner confirms a booking.
import type { WeeklyNight } from "./types";

export const BAD_LIKE_DI_90S: WeeklyNight = {
  slug: "bad-like-di-90s",
  name: ["Bad Like", "Di 90's"],
  presenter: "Prestige Promotions",
  description:
    "Bad Like Di 90's is Chicago's hottest dancehall party: every Thursday, 9 PM to 1:30 AM, at Saint Patrick's Place in Dolton. Free entry, with dancehall, reggae, Afrobeats and amapiano.",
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
    startDate: "2027-01-07",
    startTime: "21:00",
    endTime: "01:30",
    timeZone: "America/Chicago",
    utcOffset: "-06:00",
    timeLabel: "9 PM – 1:30 AM",
  },
  admission: "Free entry",
  holidays: [],
  allEventsHref: "/bad-like-di-90s/calendar",
  icsHref: "/bad-like-di-90s.ics",
  ogImage: "https://trcevent.com/og-bad-like-di-90s/2027-01-07.jpg",
};

export const GENRES = ["Dancehall", "Reggae", "Afrobeats", "Amapiano"] as const;

export const BOTTLE_SERVICE = {
  offer: "2 bottles for $250",
  note: "Ask the venue which bottles qualify.",
  bottles: ["Don Julio 1942", "Don Julio Reposado", "Casamigos Añejo", "Clase Azul"],
} as const;

export type Bl90Week =
  /** A Meet & Greet night with a proposed guest artist. */
  | { date: string; kind: "guest"; name: string }
  /** A "Remember Di Gear?" night: a 90s brand and the look on the flyer. */
  | { date: string; kind: "gear"; name: string; look: string };

const guest = (date: string, name: string): Bl90Week => ({ date, kind: "guest", name });
const gear = (date: string, name: string, look: string): Bl90Week => ({
  date,
  kind: "gear",
  name,
  look,
});

/** Every 2027 Thursday, in date order, exactly as its flyer reads. */
export const WEEKS: readonly Bl90Week[] = [
  guest("2027-01-07", "Spragga Benz"),
  gear("2027-01-14", "Polo Sport", "Rugby After Dark"),
  gear("2027-01-21", "Versace", "Baroque Silk"),
  gear("2027-01-28", "Clarks Originals", "Suede & Pleats"),
  guest("2027-02-04", "Tanya Stephens"),
  gear("2027-02-11", "Avirex", "Flight Leather"),
  gear("2027-02-18", "Cross Colours", "Color Block"),
  gear("2027-02-25", "Kangol", "The Hat Room"),
  guest("2027-03-04", "Lady Saw"),
  gear("2027-03-11", "FUBU", "The Jersey"),
  gear("2027-03-18", "Karl Kani", "Wide-Leg Denim"),
  gear("2027-03-25", "Bally", "Loafer Study"),
  guest("2027-04-01", "Mad Cobra"),
  gear("2027-04-08", "Tommy Hilfiger", "Regatta Stripe"),
  gear("2027-04-15", "Phat Farm", "The Satin Varsity"),
  gear("2027-04-22", "Guess", "Stonewash Studio"),
  gear("2027-04-29", "Wu-Wear", "The Crew Jacket"),
  guest("2027-05-06", "Lady G"),
  gear("2027-05-13", "Nautica", "Sailcloth & Navy"),
  gear("2027-05-20", "Nike", "Air Max 95"),
  gear("2027-05-27", "Sean John", "Tracksuit After Hours"),
  guest("2027-06-03", "Terror Fabulous"),
  gear("2027-06-10", "Ralph Lauren", "Crest & Cable"),
  gear("2027-06-17", "Pelle Pelle", "Leather in Plum"),
  gear("2027-06-24", "Versace", "Silk at Midnight"),
  guest("2027-07-01", "Sister Nancy"),
  gear("2027-07-08", "FUBU", "White on White"),
  gear("2027-07-15", "Cross Colours", "Primary Colors"),
  gear("2027-07-22", "Avirex", "The Flight Patch"),
  gear("2027-07-29", "Bally", "Patent & Pinstripe"),
  guest("2027-08-05", "Jigsy King"),
  gear("2027-08-12", "Karl Kani", "The Two-Piece"),
  gear("2027-08-19", "Coogi", "Knit & Cream"),
  gear("2027-08-26", "Tommy Hilfiger", "Denim & Signal Red"),
  guest("2027-09-02", "Mr. Vegas"),
  gear("2027-09-09", "Phat Farm", "Chocolate Varsity"),
  gear("2027-09-16", "Moschino", "Buckle & Black Denim"),
  gear("2027-09-23", "Nautica", "Harbor Green"),
  gear("2027-09-30", "Wu-Wear", "Black & Yellow"),
  guest("2027-10-07", "Round Head"),
  gear("2027-10-14", "Sean John", "Velour in Wine"),
  gear("2027-10-21", "Timberland", "Boots & Olive"),
  gear("2027-10-28", "Rocawear", "Dark Denim Uniform"),
  guest("2027-11-04", "Mr. Easy"),
  gear("2027-11-11", "Ralph Lauren", "Winter Cable"),
  gear("2027-11-18", "Versace", "Ivory & Gold"),
  gear("2027-11-25", "Clarks Originals", "Chocolate Wallabee"),
  guest("2027-12-02", "Wayne Wonder"),
  gear("2027-12-09", "FUBU", "Red Mesh"),
  gear("2027-12-16", "Avirex", "Cognac Flight"),
  gear("2027-12-23", "Coogi", "Jewel-Tone Knit"),
  gear("2027-12-30", "Moschino", "Black & Gold"),
];

const DAY_MS = 86_400_000;
const FIRST = WEEKS[0].date;
const LAST = WEEKS[WEEKS.length - 1].date;

/**
 * The Thursday the page is about. The night runs until 1:30 AM Friday, so it
 * stays "this week" until then; after that it's the next Thursday. Clamped to
 * the 2027 flyers, since each one has its date printed on it.
 */
export function currentBl90Week(now: Date = new Date()): string {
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
  // Friday before 1:30 AM still belongs to Thursday's party.
  if (new Date(day).getUTCDay() === 5 && get("hour") * 60 + get("minute") < 90) day -= DAY_MS;
  day += ((4 - new Date(day).getUTCDay() + 7) % 7) * DAY_MS;
  const iso = new Date(day).toISOString().slice(0, 10);
  return iso < FIRST ? FIRST : iso > LAST ? LAST : iso;
}

export const findBl90Week = (date: unknown): Bl90Week | undefined =>
  typeof date === "string" ? WEEKS.find((w) => w.date === date) : undefined;

/** The week before or after, or undefined past either end of the year. */
export function neighbourWeek(date: string, step: -1 | 1): string | undefined {
  const i = WEEKS.findIndex((w) => w.date === date);
  return i < 0 ? undefined : WEEKS[i + step]?.date;
}

export const weekNumber = (date: string) => WEEKS.findIndex((w) => w.date === date) + 1;

/** "Spragga Benz" or "Polo Sport: Rugby After Dark". */
export const weekTitle = (w: Bl90Week) => (w.kind === "guest" ? w.name : `${w.name}: ${w.look}`);
