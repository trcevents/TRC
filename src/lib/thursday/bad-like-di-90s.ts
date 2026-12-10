// Bad Like Di 90's flyers: src/assets/bad-like-di-90s/<date>-{560,1120}.webp,
// web copies of the owner's 1120×1400 Room 43 flyers.
// Share images (1200×630) live in public/og-bad-like-di-90s/<date>.jpg.
import { responsiveImage } from "./calendar";
import { type Bl90Week, weekTitle } from "./bad-like-di-90s-event";
import type { ResponsiveImage } from "./types";

export * from "./bad-like-di-90s-event";

const files = import.meta.glob<string>("@/assets/bad-like-di-90s/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const byName = new Map(Object.entries(files).map(([path, url]) => [path.split("/").pop()!, url]));

const url = (name: string) => {
  const found = byName.get(name);
  if (!found) throw new Error(`Missing Bad Like Di 90's picture: ${name}`);
  return found;
};

/**
 * The "90's · Chicago's Hottest Dancehall Party" logo, black made transparent.
 * Shown right under "Bad Like Di", so its alt text skips the "90's" the heading has.
 */
export const BL90_LOGO = {
  src: url("logo-90s-720.webp"),
  srcSet: `${url("logo-90s-360.webp")} 360w, ${url("logo-90s-720.webp")} 720w`,
  width: 720,
  height: 621,
  alt: "Chicago's Hottest Dancehall Party",
};

/** Room 43's script logo, white, for the dark page. */
export const ROOM_43_LOGO = {
  src: url("logo-room-43.webp"),
  width: 448,
  height: 199,
  alt: "Room 43",
};

export function bl90Flyer(w: Bl90Week, sizes = "(max-width: 760px) 92vw, 36rem"): ResponsiveImage {
  return responsiveImage({
    small: url(`${w.date}-560.webp`),
    smallWidth: 560,
    large: url(`${w.date}-1120.webp`),
    largeWidth: 1120,
    height: 1400,
    sizes,
    alt: `Bad Like Di 90's at Room 43 flyer: Remember Di Gear? ${weekTitle(w)}.`,
  });
}

/** Absolute URL of a week's 1200×630 share image. */
export const bl90ShareImage = (date: string) =>
  `https://trcevent.com/og-bad-like-di-90s/${date}.jpg`;
