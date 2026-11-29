import { createFileRoute } from "@tanstack/react-router";
import { drinksHead, DrinksPage } from "./-drinks-page";

export const Route = createFileRoute("/drinks")({
  head: drinksHead,
  component: DrinksPage,
});
