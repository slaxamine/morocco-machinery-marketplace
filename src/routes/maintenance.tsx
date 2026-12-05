import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { RequestForm } from "@/components/site/RequestForm";
import { MaintenanceContent } from '@/components/site/ServiceContent';
export const Route = createFileRoute("/maintenance")({
  head: () => ({ meta: [{ title: "Maintenance & SAV | ITALENGINS" }, { name: "description", content: "Maintenance, diagnostic et réparation d'engins et groupes électrogènes." }, { property: "og:title", content: "Maintenance & SAV | ITALENGINS" }, { property: "og:description", content: "Maintenance, diagnostic et réparation d'engins et groupes électrogènes." }] }),
  component: Page,
});
function Page() {
  return (<><PageHero page="maintenance" /><section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><MaintenanceContent /><div className="max-w-4xl"><RequestForm type="maintenance" showPhotos messageRequired messageLabel="Description de la panne" fields={[{name:'equip',label:'Équipement concerné',kind:'text',required:true}]} submitLabel="Demander une intervention" /></div></section></>);
}
