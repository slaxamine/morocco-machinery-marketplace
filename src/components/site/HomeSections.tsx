import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ShieldCheck, Wrench, Truck, GraduationCap, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EquipmentCard } from "./EquipmentCard";
import { SectionTitle } from "./PageHero";
import { useEquipmentList, useSiteContent } from "@/lib/data";
import { HOME_SOLUTIONS, SITE_PAGES, siteText } from "@/lib/site-content";
import { SiteImage } from "./SiteImage";
import maintenance from "@/assets/maintenance.jpg";
import training from "@/assets/training.jpg";

function EquipmentSelection({ kind, title }: { kind: "engin" | "groupe"; title: string }) {
  const { data, isLoading, error } = useEquipmentList(kind);
  const items = (data ?? []).filter((e) => e.availability === "disponible").slice(0, 3);
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <SectionTitle eyebrow="Catalogue" title={title} />
        <Button asChild variant="outline">
          <Link to={kind === "engin" ? "/vente" : "/groupes-electrogenes"}>
            Voir le catalogue <ArrowUpRight />
          </Link>
        </Button>
      </div>
      {isLoading ? (
        <p className="text-muted-foreground">Chargement du catalogue…</p>
      ) : error ? (
        <p className="text-destructive">Le catalogue est momentanément indisponible.</p>
      ) : items.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <EquipmentCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="border-y border-border py-8">
          <p className="text-muted-foreground">
            Aucun {kind === "engin" ? "engin" : "groupe électrogène"} disponible publié pour le
            moment.
          </p>
          <Button asChild variant="ink" className="mt-4">
            <Link to="/devis">
              Décrivez votre besoin <ArrowUpRight />
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
}

export function HomeSections() {
  const { data } = useSiteContent();
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionTitle
          eyebrow="ITALENGINS · Maroc"
          title={siteText(data, "home_solutions_title", "Nos solutions")}
          text={siteText(
            data,
            "home_solutions_intro",
            "Du choix de votre équipement à sa mise en œuvre sur le terrain.",
          )}
        />
        <div className="mt-9 grid gap-6 md:grid-cols-3">
          {HOME_SOLUTIONS.map((s) => (
            <Link
              key={s.id}
              to={SITE_PAGES[s.id].to}
              className="group overflow-hidden rounded-sm border border-border bg-card"
            >
              <SiteImage
                override={data?.[`${s.id}_image`]}
                fallback={SITE_PAGES[s.id].image}
                alt=""
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-6">
                <h3 className="flex items-center justify-between gap-2 text-2xl font-bold uppercase">
                  {siteText(data, `home_solution_${s.id}_title`, s.title)}
                  <ArrowUpRight className="size-5 shrink-0" />
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  {siteText(data, `home_solution_${s.id}_text`, s.text)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <EquipmentSelection
        kind="engin"
        title={siteText(data, "home_equipment_title", "Nos engins disponibles")}
      />
      <EquipmentSelection
        kind="groupe"
        title={siteText(data, "home_generators_title", "Nos groupes électrogènes")}
      />
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <SiteImage
          override={data?.["maintenance_image"]}
          fallback={maintenance}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <Wrench className="mb-6 size-8 text-primary" />
          <SectionTitle
            eyebrow="Maintenance & SAV"
            title="La performance dans la durée"
            text="Diagnostic, entretien préventif, réparation et pièces de rechange pour vos engins et groupes électrogènes."
            light
          />
          <Button asChild variant="hero" size="xl" className="mt-7">
            <Link to="/maintenance">
              Demander une intervention <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <SiteImage
          override={data?.["formation_image"]}
          fallback={training}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <GraduationCap className="mb-6 size-8 text-primary" />
          <SectionTitle
            eyebrow="Formation professionnelle"
            title="Le savoir-faire sur le terrain"
            text="Des formations pratiques à la conduite des engins, axées sur la sécurité et les gestes professionnels."
            light
          />
          <p className="mt-4 max-w-xl text-sm text-ink-muted">
            Attestations de formation, non assimilées à des diplômes d’État.
          </p>
          <Button asChild variant="outline-light" size="xl" className="mt-7">
            <Link to="/formation">
              Découvrir les formations <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <SectionTitle eyebrow="Nos engagements" title="Un partenaire pour vos projets" />
          <div className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Transparence",
                text: "Des caractéristiques, prix et disponibilités renseignés pour chaque équipement publié.",
              },
              {
                icon: Wrench,
                title: "Accompagnement technique",
                text: "Des demandes étudiées selon les exigences de vos machines et de votre activité.",
              },
              {
                icon: Truck,
                title: "Solutions adaptées",
                text: "Vente ou location, selon le contexte et la durée de votre chantier.",
              },
              {
                icon: Zap,
                title: "Continuité d’activité",
                text: "Équipements, énergie et maintenance réunis autour de vos besoins.",
              },
            ].map((s) => (
              <div key={s.title}>
                <s.icon className="size-7 text-foreground" />
                <h3 className="mt-4 text-xl font-bold uppercase">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
