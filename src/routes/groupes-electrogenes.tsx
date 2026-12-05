import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { Catalog } from "@/components/site/Catalog";
export const Route = createFileRoute("/groupes-electrogenes")({
  head: () => ({ meta: [{ title: "Groupes électrogènes | ITALENGINS" }, { name: "description", content: "Groupes électrogènes diesel, industriels, insonorisés et de secours au Maroc." }, { property: "og:title", content: "Groupes électrogènes | ITALENGINS" }, { property: "og:description", content: "Groupes électrogènes diesel, industriels, insonorisés et de secours au Maroc." }] }),
  component: Page,
});
function Page() {
  return (<><PageHero page="groupes" /><section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><Catalog kind="groupe" /></section></>);
}
