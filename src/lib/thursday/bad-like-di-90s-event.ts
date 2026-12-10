// Bad Like Di 90's: the event facts and the week-by-week theme of every 2027
// flyer. No asset imports, so vite.config.ts and scripts/thursday-ics.ts can
// read it too. After changing the schedule, venue or description, run:
//   node scripts/thursday-ics.ts
//
// Every fact here comes from the owner's 52 Room 43 flyers for 2027: Room 43
// (Norman's Bistro event venue), 1039-1043 E. 43rd St., Chicago; every Thursday
// 9:00 PM - 1:30 AM; free entry; Prestige Promotions presents. Each week is a
// "Remember Di Gear?" night built around a 90s brand. The flyers name no guest
// artists and no bottle service, so the Thursday pages don't either.
import type { WeeklyNight } from "./types";

export const BAD_LIKE_DI_90S: WeeklyNight = {
  slug: "bad-like-di-90s",
  name: ["Bad Like", "Di 90's"],
  presenter: "Prestige Promotions",
  description:
    "Bad Like Di 90's is Chicago's hottest dancehall party: every Thursday, 9 PM to 1:30 AM, at Room 43, Norman's Bistro event venue in Chicago. Free entry, with dancehall, reggae, Afrobeats and amapiano.",
  venue: {
    name: "Room 43",
    shortName: "Room 43",
    street: "1039–1043 E. 43rd St.",
    city: "Chicago",
    region: "IL",
    postalCode: "60653",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Room+43+1043+E+43rd+St+Chicago+IL+60653",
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

export const VENUE_URL = "https://www.normansbistro.com/room-43";

/** A "Remember Di Gear?" night: a 90s brand and the look on the flyer. */
export type Bl90Week = { date: string; name: string; look: string };

const gear = (date: string, name: string, look: string): Bl90Week => ({ date, name, look });

/** Every 2027 Thursday, in date order, exactly as its flyer reads. */
export const WEEKS: readonly Bl90Week[] = [
  gear("2027-01-07", "Pelle Pelle", "Oxblood Embroidery"),
  gear("2027-01-14", "Polo Sport", "Rugby After Dark"),
  gear("2027-01-21", "Versace", "Baroque Silk"),
  gear("2027-01-28", "Clarks Originals", "Suede & Pleats"),
  gear("2027-02-04", "Moschino", "The Gold Buckle"),
  gear("2027-02-11", "Avirex", "Flight Leather"),
  gear("2027-02-18", "Cross Colours", "Color Block"),
  gear("2027-02-25", "Kangol", "The Hat Room"),
  gear("2027-03-04", "Cross Colours", "Indigo Archive"),
  gear("2027-03-11", "FUBU", "The Jersey"),
  gear("2027-03-18", "Karl Kani", "Wide-Leg Denim"),
  gear("2027-03-25", "Bally", "Loafer Study"),
  gear("2027-04-01", "Coogi", "Knit in Technicolor"),
  gear("2027-04-08", "Tommy Hilfiger", "Regatta Stripe"),
  gear("2027-04-15", "Phat Farm", "The Satin Varsity"),
  gear("2027-04-22", "Guess", "Stonewash Studio"),
  gear("2027-04-29", "Wu-Wear", "The Crew Jacket"),
  gear("2027-05-06", "Timberland", "Wheat Six-Inch"),
  gear("2027-05-13", "Nautica", "Sailcloth & Navy"),
  gear("2027-05-20", "Nike", "Air Max 95"),
  gear("2027-05-27", "Sean John", "Tracksuit After Hours"),
  gear("2027-06-03", "Rocawear", "The Denim Set"),
  gear("2027-06-10", "Ralph Lauren", "Crest & Cable"),
  gear("2027-06-17", "Pelle Pelle", "Leather in Plum"),
  gear("2027-06-24", "Versace", "Silk at Midnight"),
  gear("2027-07-01", "Clarks Originals", "Desert Boot"),
  gear("2027-07-08", "FUBU", "White on White"),
  gear("2027-07-15", "Cross Colours", "Primary Colors"),
  gear("2027-07-22", "Avirex", "The Flight Patch"),
  gear("2027-07-29", "Bally", "Patent & Pinstripe"),
  gear("2027-08-05", "Kangol", "Burgundy Beret"),
  gear("2027-08-12", "Karl Kani", "The Two-Piece"),
  gear("2027-08-19", "Coogi", "Knit & Cream"),
  gear("2027-08-26", "Tommy Hilfiger", "Denim & Signal Red"),
  gear("2027-09-02", "Nike", "Air Force 1"),
  gear("2027-09-09", "Phat Farm", "Chocolate Varsity"),
  gear("2027-09-16", "Moschino", "Buckle & Black Denim"),
  gear("2027-09-23", "Nautica", "Harbor Green"),
  gear("2027-09-30", "Wu-Wear", "Black & Yellow"),
  gear("2027-10-07", "Guess", "Bleached Indigo"),
  gear("2027-10-14", "Sean John", "Velour in Wine"),
  gear("2027-10-21", "Timberland", "Boots & Olive"),
  gear("2027-10-28", "Rocawear", "Dark Denim Uniform"),
  gear("2027-11-04", "Polo Sport", "Cobalt Shell"),
  gear("2027-11-11", "Ralph Lauren", "Winter Cable"),
  gear("2027-11-18", "Versace", "Ivory & Gold"),
  gear("2027-11-25", "Clarks Originals", "Chocolate Wallabee"),
  gear("2027-12-02", "Pelle Pelle", "Embroidery in Black"),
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

/** "Polo Sport: Rugby After Dark". */
export const weekTitle = (w: Bl90Week) => `${w.name}: ${w.look}`;
