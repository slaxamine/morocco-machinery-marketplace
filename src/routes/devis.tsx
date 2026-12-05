import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { RequestForm } from "@/components/site/RequestForm";
export const Route = createFileRoute("/devis")({
  head: () => ({ meta: [{ title: "Demander un devis | ITALENGINS" }, { name: "description", content: "Demande de devis pour engins BTP et groupes électrogènes." }, { property: "og:title", content: "Demander un devis | ITALENGINS" }, { property: "og:description", content: "Demande de devis pour engins BTP et groupes électrogènes." }] }),
  component: Page,
});
function Page() {
  return (<><PageHero page="devis" /><section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><RequestForm type="devis" messageRequired messageLabel="Votre besoin" /></section></>);
}
