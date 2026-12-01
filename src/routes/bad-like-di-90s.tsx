import { createFileRoute } from "@tanstack/react-router";
import { badLikeDi90sHead, badLikeDi90sLoader, BadLikeDi90sPage } from "./-bad-like-di-90s-page";

export const Route = createFileRoute("/bad-like-di-90s")({
  validateSearch: (search: Record<string, unknown>): { week?: string } =>
    typeof search.week === "string" ? { week: search.week } : {},
  loader: badLikeDi90sLoader,
  head: ({ loaderData }) => badLikeDi90sHead(loaderData?.loadedAt),
  component: RouteComponent,
});

function RouteComponent() {
  const { loadedAt } = Route.useLoaderData();
  return <BadLikeDi90sPage loadedAt={loadedAt} />;
}
