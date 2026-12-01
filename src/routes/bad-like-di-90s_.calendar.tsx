import { createFileRoute } from "@tanstack/react-router";
import { badLikeDi90sCalendarHead, BadLikeDi90sCalendarPage } from "./-bad-like-di-90s-page";

export const Route = createFileRoute("/bad-like-di-90s_/calendar")({
  head: badLikeDi90sCalendarHead,
  component: BadLikeDi90sCalendarPage,
});
