import { createFileRoute } from "@tanstack/react-router";
import {
  bl90SaturdaysHead,
  bl90SaturdaysLoader,
  Bl90SaturdaysPage,
} from "./-bad-like-di-90s-saturdays-page";

export const Route = createFileRoute("/bad-like-di-90s_/saturdays")({
  validateSearch: (search: Record<string, unknown>): { date?: string } =>
    typeof search.date === "string" ? { date: search.date } : {},
  loader: bl90SaturdaysLoader,
  head: ({ loaderData }) => bl90SaturdaysHead(loaderData?.loadedAt),
  component: RouteComponent,
});

function RouteComponent() {
  const { loadedAt } = Route.useLoaderData();
  return <Bl90SaturdaysPage loadedAt={loadedAt} />;
}
