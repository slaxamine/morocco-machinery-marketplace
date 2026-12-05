import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { RequestForm } from "@/components/site/RequestForm";
import { useSiteContent } from "@/lib/data";
import { trainingCourses } from "@/lib/site-content";
import { TrainingContent } from '@/components/site/ServiceContent';
export const Route = createFileRoute("/formation")({
  head: () => ({ meta: [{ title: "Formation professionnelle | ITALENGINS" }, { name: "description", content: "Formation pratique à la conduite d'engins de chantier." }, { property: "og:title", content: "Formation professionnelle | ITALENGINS" }, { property: "og:description", content: "Formation pratique à la conduite d'engins de chantier." }] }),
  component: Page,
});
function Page() {
  const { data } = useSiteContent();
  return (<><PageHero page="formation" /><section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><TrainingContent /><div className="max-w-4xl"><RequestForm type="formation" showCompany={false} showEmail={false} fields={[{name:'t',label:'Formation souhaitée',kind:'select',options:trainingCourses(data?.["training_courses"]),required:true},{name:'x',label:'Expérience',kind:'text'},{name:'d',label:'Disponibilités',kind:'text'}]} submitLabel="S'inscrire" /></div></section></>);
}
