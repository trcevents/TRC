// Bad Like Di 90's Fourth Saturdays flyers:
// src/assets/bad-like-di-90s-saturdays/<date>-{560,1120}.webp, web copies of the
// owner's 1120×1400 flyers (folder "Saturdays"). Share images (1200×630) live in
// public/og-bad-like-di-90s-saturdays/<date>.jpg.
import { responsiveImage } from "./calendar";
import type { Bl90Saturday } from "./bad-like-di-90s-saturdays-event";
import type { ResponsiveImage } from "./types";

export * from "./bad-like-di-90s-saturdays-event";

const files = import.meta.glob<string>("@/assets/bad-like-di-90s-saturdays/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const byName = new Map(Object.entries(files).map(([path, url]) => [path.split("/").pop()!, url]));

const url = (name: string) => {
  const found = byName.get(name);
  if (!found) throw new Error(`Missing Bad Like Di 90's Saturday picture: ${name}`);
  return found;
};

function flyerAlt(s: Bl90Saturday): string {
  const base = `Bad Like Di 90's Fourth Saturday flyer: Artist Meet & Greet with ${s.name}, proposed guest, booking pending.`;
  return s.picture === "archival"
    ? `${base} Archival photograph of Tanya Stephens, Spragga Benz and Lady Saw.`
    : `${base} ${s.name} record artwork.`;
}

export function saturdayFlyer(
  s: Bl90Saturday,
  sizes = "(max-width: 760px) 92vw, 36rem",
): ResponsiveImage {
  return responsiveImage({
    small: url(`${s.date}-560.webp`),
    smallWidth: 560,
    large: url(`${s.date}-1120.webp`),
    largeWidth: 1120,
    height: 1400,
    sizes,
    alt: flyerAlt(s),
  });
}

/** Absolute URL of a Saturday's 1200×630 share image. */
export const saturdayShareImage = (date: string) =>
  `https://trcevent.com/og-bad-like-di-90s-saturdays/${date}.jpg`;
