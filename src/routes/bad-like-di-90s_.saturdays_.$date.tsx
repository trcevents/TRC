import { createFileRoute, notFound } from "@tanstack/react-router";
import { findBl90Saturday } from "@/lib/thursday/bad-like-di-90s-saturdays-event";
import { bl90SaturdayHead, Bl90SaturdayPage } from "./-bad-like-di-90s-saturdays-page";

// One fourth Saturday on its own page, e.g. /bad-like-di-90s/saturdays/2027-01-23.
// vite.config.ts prerenders every date.
export const Route = createFileRoute("/bad-like-di-90s_/saturdays_/$date")({
  beforeLoad: ({ params }) => {
    if (!findBl90Saturday(params.date)) throw notFound();
  },
  head: ({ params }) => bl90SaturdayHead(params.date),
  component: RouteComponent,
});

function RouteComponent() {
  const { date } = Route.useParams();
  const found = findBl90Saturday(date);
  return found ? <Bl90SaturdayPage sat={found} /> : null;
}
