// The nightly drink specials and cover wording, as given by the owner
// (2026-11-28). Used by the deals line on each night's page and by /drinks.
// The static Reggae Wednesdays pages (public/blaqs/**) repeat Wednesday's line
// in HTML -- keep them in step.

export const SPECIAL_HOURS = "4–6 PM";
export const RUM_PRICE = 5;
export const MARGARITA_PRICE = 5;
export const BEER_PRICE = 3;

export const FRIDAY_COVER = "Ladies FREE before 11 PM";
export const SUNDAY_COVER = "Ladies FREE before 9 PM";
/** Sing Ova Sundays in Chicago. Overrides the older hours stored in the database. */
export const SING_OVA_HOURS = "4 PM – 11 PM";

export type NightKey = "wed" | "thu" | "fri" | "sun";

export type NightSpecial = {
  key: NightKey;
  day: string;
  name: string;
  venue: string;
  /** The beer special runs at Irie Jerk only. */
  beer: boolean;
  href: string;
  /** 0 = Sunday. */
  weekday: number;
  admission: string;
  rum: string;
  margarita: string;
  /** The drink's steady light, and its colour. */
  light: { label: string; color: string };
};

export const NIGHTS: readonly NightSpecial[] = [
  {
    key: "wed",
    day: "Wednesday",
    name: "Reggae Wednesdays",
    venue: "Blaqs Lounge",
    beer: false,
    href: "/blaqs/",
    weekday: 3,
    admission: "Free all night",
    rum: "Riddim Rum Punch",
    margarita: "Reggae Riddim Margarita",
    light: { label: "Amber", color: "oklch(0.79 0.16 70)" },
  },
  {
    key: "thu",
    day: "Thursday",
    name: "Irie Jerk & Juggling",
    venue: "Irie Jerk Bar and Grill",
    beer: true,
    href: "/irie-jerk-and-juggling",
    weekday: 4,
    admission: "Free all night",
    rum: "Juggling Juice",
    margarita: "Juggling Rita",
    light: { label: "Ruby red", color: "oklch(0.55 0.22 20)" },
  },
  {
    key: "fri",
    day: "Friday",
    name: "Friday Lime",
    venue: "Irie Jerk Bar and Grill",
    beer: true,
    href: "/friday-lime",
    weekday: 5,
    admission: FRIDAY_COVER,
    rum: "Friday Lime Rum Punch",
    margarita: "LimeArita",
    light: { label: "Lime green", color: "oklch(0.88 0.22 130)" },
  },
  {
    key: "sun",
    day: "Sunday",
    name: "Sing Ova Sundays",
    venue: "Irie Jerk Bar and Grill",
    beer: true,
    href: "/sing-ova-sundays/chicago",
    weekday: 0,
    admission: SUNDAY_COVER,
    rum: "Sing Ova Punch",
    margarita: "Sangrita Rita",
    light: { label: "Purple", color: "oklch(0.58 0.2 305)" },
  },
];

export const nightSpecial = (key: NightKey) => NIGHTS.find((n) => n.key === key)!;

/** Another Irie Jerk special, same nights and hours as the beers. Drink page only. */
export const RUDE_BOY = { name: "Rude Boy Original", note: "Vodka drink, 275 ml bottle.", price: 5 };

export const JAMAICAN_BEERS: readonly { key: string; name: string; note: string }[] = [
  { key: "red-stripe", name: "Red Stripe", note: "Jamaica’s best-known lager, in the short brown bottle." },
  { key: "red-stripe-light", name: "Red Stripe Light", note: "The lighter take on the same lager." },
  { key: "dragon-stout", name: "Dragon Stout", note: "A sweet, dark Jamaican stout." },
  { key: "guinness", name: "Guinness Foreign Extra Stout", note: "A stronger, roasty stout and a long-time island favorite." },
  { key: "heineken", name: "Heineken", note: "A crisp lager that’s a regular order across Jamaica." },
  { key: "real-rock", name: "Real Rock", note: "A fuller-bodied Jamaican lager." },
];

/**
 * The date (ISO) of the night being advertised: the coming `weekday` in Chicago,
 * counting the small hours after a night as still that night, and never before
 * `notBefore`.
 */
export function upcomingNight(weekday: number, notBefore?: string, now: Date = new Date()): string {
  const chicago = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(
    new Date(now.getTime() - 2 * 3_600_000),
  );
  const from = notBefore && notBefore > chicago ? notBefore : chicago;
  const day = new Date(`${from}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + ((weekday - day.getUTCDay() + 7) % 7));
  return day.toISOString().slice(0, 10);
}
