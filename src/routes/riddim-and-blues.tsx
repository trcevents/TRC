import { createFileRoute } from "@tanstack/react-router";
import { riddimAndBluesHead, RiddimAndBluesPage } from "./-riddim-and-blues-page";

export const Route = createFileRoute("/riddim-and-blues")({
  head: riddimAndBluesHead,
  component: RiddimAndBluesPage,
});
