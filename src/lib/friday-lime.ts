// The Ultimate Friday Lime: the public facts, as printed on the flyers. Used by
// /friday-lime, the /events card and the Friday column of the weekly lineup.
//
// Friday lunch is the daily Irie Jerk lunch (/lunch). No first date or closing
// time is published.
import { FRIDAY_COVER } from "@/lib/drink-specials";

export const FRIDAY_LIME = {
  name: "The Ultimate Friday Lime",
  path: "/friday-lime",
  presenter: "Prestige Promotions",
  description:
    "The Ultimate Friday Lime: every Friday at Irie Jerk Bar and Grill, Calumet Park. Jamaican dinners, DJs playing soca, dancehall, reggae, Afrobeats, amapiano and neo-soul. Ladies free before 11 PM.",
  coverLabel: FRIDAY_COVER,
  foodLine: "Come for lunch. Stay for the lime.",
  genres: ["Soca", "Dancehall", "Reggae", "Afrobeats", "Amapiano", "Neo-Soul"],
} as const;
