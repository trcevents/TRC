// Bad Like Di 90's flyers: src/assets/bad-like-di-90s/<date>-{560,1120}.webp,
// web copies of the owner's 1120×1400 flyers (folder "BL90's Newest").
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

export const BL90_LOGO = url("logo-640.webp");

function flyerAlt(w: Bl90Week): string {
  if (w.date === "2027-01-07" || w.date === "2027-02-04" || w.date === "2027-03-04") {
    return `Bad Like Di 90's flyer: Meet & Greet with ${w.name}, proposed guest, booking pending. Archival photograph of Tanya Stephens, Spragga Benz and Lady Saw.`;
  }
  return w.kind === "guest"
    ? `Bad Like Di 90's flyer: Meet & Greet with ${w.name}, proposed guest, booking pending.`
    : `Bad Like Di 90's flyer: Remember Di Gear? ${weekTitle(w)}.`;
}

export function bl90Flyer(w: Bl90Week, sizes = "(max-width: 760px) 92vw, 36rem"): ResponsiveImage {
  return responsiveImage({
    small: url(`${w.date}-560.webp`),
    smallWidth: 560,
    large: url(`${w.date}-1120.webp`),
    largeWidth: 1120,
    height: 1400,
    sizes,
    alt: flyerAlt(w),
  });
}

/** Absolute URL of a week's 1200×630 share image. */
export const bl90ShareImage = (date: string) =>
  `https://trcevent.com/og-bad-like-di-90s/${date}.jpg`;
