import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero-excavator.jpg";
import { Button } from "@/components/ui/button";
import { RequestForm } from "@/components/site/RequestForm";
import { HomeSections } from '@/components/site/HomeSections';
import { useSiteContent } from '@/lib/data';
import { HOME_TITLE, SITE_INTRO, siteText } from "@/lib/site-content";
import { SiteImage } from "@/components/site/SiteImage";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "ITALENGINS – La puissance de vos projets" }, { name: "description", content: "Vente, location, maintenance et formation sur les équipements BTP et industriels au Maroc." }, { property: "og:title", content: "ITALENGINS" }, { property: "og:description", content: "Engins BTP et groupes électrogènes au Maroc." }] }),
  component: Index,
});
function Index() {
  const { data: content } = useSiteContent();
  return (<>
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <SiteImage override={content?.["home_image"]} fallback={hero} alt="" width={1920} height={1088} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-hero-overlay" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-32">
        <p className="mb-4 font-display text-2xl font-bold uppercase text-primary">ITALENGINS</p>
        <h1 className="fade-up max-w-3xl text-4xl font-bold uppercase leading-[0.95] sm:text-5xl md:text-7xl">{siteText(content, "home_title", HOME_TITLE)}</h1>
        <p className="fade-up mt-5 max-w-xl text-base text-ink-muted sm:text-lg">{siteText(content, "home_intro", SITE_INTRO)}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="hero" size="xl"><Link to="/vente">{siteText(content, "home_catalog_button", "Découvrir nos équipements")}</Link></Button>
          <Button asChild variant="outline-light" size="xl"><Link to="/devis">{siteText(content, "home_quote_button", "Demander un devis")}</Link></Button>
        </div>
      </div>
    </section>
    <HomeSections />
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6"><h2 className="mb-6 text-3xl font-bold uppercase">{siteText(content, "home_contact_title", "Contact rapide")}</h2><RequestForm type="contact" messageRequired /></section>
  </>);
}
