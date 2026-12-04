
import { createFileRoute } from "@tanstack/react-router";
import {
  ReadinessPage,
  getSectionMetadata,
} from "@/components/eimb/PublicSite";

export const Route = createFileRoute("/$section")({
  component: SectionRoute,
});

function SectionRoute() {
  const { section } = Route.useParams();

  return <ReadinessPage section={section} />;
}
