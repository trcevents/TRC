import { createFileRoute, notFound } from "@tanstack/react-router";
import { findBl90Week } from "@/lib/thursday/bad-like-di-90s-event";
import { badLikeDi90sWeekHead, BadLikeDi90sWeekPage } from "./-bad-like-di-90s-page";

// One week's flyer on its own page, e.g. /bad-like-di-90s/2027-01-07.
// The trailing "_" keeps it out from under /bad-like-di-90s (which has no
// <Outlet />). vite.config.ts prerenders every week.
export const Route = createFileRoute("/bad-like-di-90s_/$week")({
  beforeLoad: ({ params }) => {
    if (!findBl90Week(params.week)) throw notFound();
  },
  head: ({ params }) => badLikeDi90sWeekHead(params.week),
  component: RouteComponent,
});

function RouteComponent() {
  const { week } = Route.useParams();
  const found = findBl90Week(week);
  return found ? <BadLikeDi90sWeekPage week={found} /> : null;
}
