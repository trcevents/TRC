// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { WEEKS as BL90_WEEKS } from "./src/lib/thursday/bad-like-di-90s-event";
import { SATURDAYS as BL90_SATURDAYS } from "./src/lib/thursday/bad-like-di-90s-saturdays-event";
import { SCHEDULE } from "./src/lib/thursday/schedule";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // The site is deployed to GitHub Pages (no server at runtime), so every route is
    // prerendered to static HTML at build time instead of rendered per-request.
    // (nitro's own "static"/"github-pages" deploy presets conflict with the custom
    // server.entry override above, so this uses TanStack Start's own prerender option
    // instead of a nitro preset.)
    prerender: {
      enabled: true,
      crawlLinks: true,
      // crawlLinks follows every <a href>, including the flyer flipper's link to the
      // raw image itself (used for "open full size"). Without this filter it tries to
      // prerender that image as if it were an HTML page, and writes back a corrupted
      // (UTF-8-mangled) copy over the real binary asset — silently breaking the image.
      // Only real routes should ever be prerendered, so skip anything under /assets/.
      // /blaqs/ pages are plain HTML files in public/, not routes.
      filter: ({ path }: { path: string }) =>
        // "?week=" links are one page browsed in place, not pages of their own.
        !path.startsWith("/assets/") && !path.startsWith("/blaqs") && !path.includes("?"),
    },
    // /sing-ova-sundays/$city is never linked from anywhere (crawlLinks can't find
    // it), so without this it falls back to GitHub Pages' 404.html -- a raw copy of
    // whatever page happens to be dist/client/index.html at deploy time (currently
    // Charly Black), which isn't guaranteed to hydrate cleanly into a totally
    // different route. Chicago is a known, confirmed city, so prerender it for
    // real; the still-tentative cities keep relying on the fallback for now since
    // nobody has a direct link to them yet.
    //
    // Same reasoning applies to /irie-jerk/$slug: the links to each stub detail
    // page are rendered by /dinner-in-jamaica's LineupGrid only after a client-side
    // Supabase fetch resolves, so crawlLinks never sees them in the prerendered
    // HTML either. List every real slug from irie_jerk_weekly_lineup here (all
    // except 'dancehall101', which reuses the existing /dancehall-101 route
    // instead of this generic stub) -- see src/lib/irieJerkLineup.ts.
    pages: [
      { path: "/riddim-and-blues" },
      { path: "/sing-ova-sundays/chicago" },
      { path: "/irie-jerk/sunday-sessions" },
      { path: "/irie-jerk/sing-ova-sundays" },
      { path: "/irie-jerk/soul-sundays" },
      { path: "/irie-jerk/nu2u-radio-sessions" },
      { path: "/irie-jerk/nu2u-radio-live" },
      { path: "/irie-jerk/ackee-acid-jazz" },
      { path: "/irie-jerk/ackee-acid-jazz-after-dark" },
      { path: "/irie-jerk/just-laugh-wednesdays" },
      { path: "/irie-jerk/laugh-after-dark" },
      { path: "/irie-jerk/swiftie-saturdays" },
      { path: "/irie-jerk/swiftie-saturdays-after-dark" },
      // Irie Jerk & Juggling: every scheduled city edition, the calendar and
      // the holiday nights.
      ...[...new Set(SCHEDULE.map(([, key]) => key)), "calendar", "christmas-eve", "winter-ball"].map(
        (key) => ({ path: `/irie-jerk-and-juggling/${key}` }),
      ),
      // Bad Like Di 90's: every week's own page and the 52-week calendar.
      ...[...BL90_WEEKS.map((w) => w.date), "calendar"].map((key) => ({
        path: `/bad-like-di-90s/${key}`,
      })),
      // Bad Like Di 90's Fourth Saturdays: the main page and every date.
      { path: "/bad-like-di-90s/saturdays" },
      ...BL90_SATURDAYS.map((s) => ({ path: `/bad-like-di-90s/saturdays/${s.date}` })),
    ],
  },
});
