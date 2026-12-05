import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ABOUT_FEATURES, ABOUT_INTRO, siteText } from "@/lib/site-content";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/lib/data";
export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos | ITALENGINS" },
      {
        name: "description",
        content: "ITALENGINS, spécialiste des engins BTP et groupes électrogènes au Maroc.",
      },
      { property: "og:title", content: "À propos | ITALENGINS" },
      {
        property: "og:description",
        content: "ITALENGINS, spécialiste des engins BTP et groupes électrogènes au Maroc.",
      },
    ],
  }),
  component: Page,
});
function Page() {
  const { data } = useSiteContent();
  return (
    <>
      <PageHero page="apropos" />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-3xl font-bold uppercase">
          {siteText(data, "about_heading", "L’équipement au service de vos projets")}
        </h2>
        <p className="mt-6 max-w-3xl whitespace-pre-line text-lg text-muted-foreground">
          {siteText(data, "about", ABOUT_INTRO)}
        </p>
        <div className="mt-10 grid gap-8 border-y border-border py-8 md:grid-cols-3">
          {ABOUT_FEATURES.map((s) => (
            <div key={s.id}>
              <h3 className="text-2xl font-bold uppercase">
                {siteText(data, `about_feature_${s.id}_title`, s.title)}
              </h3>
              <p className="mt-3 text-muted-foreground">
                {siteText(data, `about_feature_${s.id}_text`, s.text)}
              </p>
            </div>
          ))}
        </div>
        <Button asChild variant="ink" size="xl" className="mt-8">
          <Link to="/contact">Contactez ITALENGINS</Link>
        </Button>
      </section>
    </>
  );
}
