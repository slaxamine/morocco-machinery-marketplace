import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { Catalog } from "@/components/site/Catalog";
export const Route = createFileRoute("/vente")({
  head: () => ({ meta: [{ title: "Vente d'engins BTP | ITALENGINS" }, { name: "description", content: "Catalogue d'engins BTP neufs et d'occasion au Maroc." }, { property: "og:title", content: "Vente d'engins BTP | ITALENGINS" }, { property: "og:description", content: "Catalogue d'engins BTP neufs et d'occasion au Maroc." }] }),
  component: Page,
});
function Page() {
  return (<><PageHero page="vente" /><section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><Catalog kind="engin" offer="vente" /></section></>);
}
