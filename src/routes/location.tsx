import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { Catalog } from "@/components/site/Catalog";
import { useSiteContent } from "@/lib/data";
import { siteText } from "@/lib/site-content";
import { RequestForm } from "@/components/site/RequestForm";
export const Route = createFileRoute("/location")({
  head: () => ({ meta: [{ title: "Location d'engins | ITALENGINS" }, { name: "description", content: "Location d'engins BTP avec ou sans opérateur au Maroc." }, { property: "og:title", content: "Location d'engins | ITALENGINS" }, { property: "og:description", content: "Location d'engins BTP avec ou sans opérateur au Maroc." }] }),
  component: Page,
});
function Page() {
  const { data } = useSiteContent();
  return (<><PageHero page="location" /><section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><Catalog kind="engin" offer="location" /><h2 className="mt-16 mb-6 text-3xl font-bold uppercase">{siteText(data, "location_form_title", "Demande de location")}</h2><RequestForm type="location" fields={[{name:'start',label:'Date de début',kind:'date',required:true},{name:'end',label:'Date de fin',kind:'date',required:true},{name:'site',label:'Lieu du chantier',kind:'text',required:true},{name:'machine',label:'Machine souhaitée',kind:'text'},{name:'operator',label:'Opérateur',kind:'select',options:['Avec opérateur','Sans opérateur'],required:true}]} /></section></>);
}
