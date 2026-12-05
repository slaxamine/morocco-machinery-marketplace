import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RequestForm } from "@/components/site/RequestForm";
import { getPublishedEquipment, parseSpecs } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { AVAILABILITY_LABEL, CONDITION_LABEL, OFFER_LABEL, formatPrice } from "@/lib/site";

const equipmentIdSchema = z.guid();

export const Route = createFileRoute("/equipement/$id")({
  loader: async ({ params: { id } }) => {
    if (!equipmentIdSchema.safeParse(id).success) throw notFound();
    const equipment = await getPublishedEquipment(id);
    if (!equipment) throw notFound();
    return equipment;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageMeta(
          `${loaderData.name} | ITALENGINS`,
          loaderData.description.trim().replace(/\s+/g, " ").slice(0, 160) ||
            `Caractéristiques et disponibilité de ${loaderData.name} chez ITALENGINS.`,
        )
      : pageMeta("Équipement introuvable | ITALENGINS", "Consultez le catalogue ITALENGINS."),
  notFoundComponent: () => (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl">Équipement introuvable.</h1>
      <Button asChild className="mt-5">
        <Link to="/vente">Retour au catalogue</Link>
      </Button>
    </section>
  ),
  component: Page,
});

function Page() {
  const equipment = Route.useLoaderData();
  const model = [equipment.brand, equipment.model].filter(Boolean).join(" ");
  const label = model ? `${model} – ${equipment.name}` : equipment.name;
  const canBuy = equipment.offer === "vente" || equipment.offer === "vente_location";
  const canRent = equipment.offer === "location" || equipment.offer === "vente_location";
  const quoteForm = <RequestForm type="devis" equipmentId={equipment.id} equipmentLabel={label} />;
  const rentalForm = (
    <RequestForm
      type="location"
      equipmentId={equipment.id}
      equipmentLabel={label}
      fields={[
        { name: "start", label: "Date de début", kind: "date", required: true },
        { name: "end", label: "Date de fin", kind: "date", required: true },
        { name: "site", label: "Lieu du chantier", kind: "text", required: true },
        {
          name: "operator",
          label: "Opérateur",
          kind: "select",
          options: ["Avec opérateur", "Sans opérateur"],
          required: true,
        },
      ]}
    />
  );

  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
      <div className="min-w-0">
        <Button asChild variant="outline" className="mb-5">
          <Link
            to={
              equipment.kind === "groupe"
                ? "/groupes-electrogenes"
                : canBuy
                  ? "/vente"
                  : "/location"
            }
          >
            Retour au catalogue
          </Link>
        </Button>
        <div className="grid gap-3">
          {equipment.imageUrls.length ? (
            equipment.imageUrls.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                <img src={url} alt={equipment.name} className="w-full rounded-sm" />
              </a>
            ))
          ) : (
            <p className="border border-border p-10 text-muted-foreground">Photos à venir</p>
          )}
        </div>
      </div>
      <div>
        <p className="eyebrow">{model}</p>
        <h1 className="text-4xl font-bold uppercase">{equipment.name}</h1>
        <p className="mt-2">
          {CONDITION_LABEL[equipment.condition]} {equipment.year ?? ""} ·{" "}
          {AVAILABILITY_LABEL[equipment.availability]}
          {equipment.power_kva != null ? ` · ${equipment.power_kva} kVA` : ""}
          {equipment.engine ? ` · ${equipment.engine}` : ""}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{OFFER_LABEL[equipment.offer]}</p>
        <p className="mt-3 font-display text-2xl">
          {formatPrice(equipment.price) ?? "Prix sur demande"}
        </p>
        <p className="mt-4 whitespace-pre-line text-muted-foreground">{equipment.description}</p>
        <ul className="mt-4 text-sm">
          {parseSpecs(equipment.specs).map((spec) => (
            <li key={spec.label}>
              <strong>{spec.label} :</strong> {spec.value}
            </li>
          ))}
        </ul>
        {canBuy && canRent ? (
          <>
            <h2 className="mt-8 mb-4 text-2xl font-bold uppercase">Devis ou location</h2>
            <Tabs defaultValue="devis">
              <TabsList className="mb-5 h-auto flex-wrap">
                <TabsTrigger value="devis">Demander un devis</TabsTrigger>
                <TabsTrigger value="location">Demander une location</TabsTrigger>
              </TabsList>
              <TabsContent value="devis">{quoteForm}</TabsContent>
              <TabsContent value="location">{rentalForm}</TabsContent>
            </Tabs>
          </>
        ) : (
          <>
            <h2 className="mt-8 mb-4 text-2xl font-bold uppercase">
              {canRent ? "Demander une location" : "Demander un devis"}
            </h2>
            {canRent ? rentalForm : quoteForm}
          </>
        )}
      </div>
    </section>
  );
}
