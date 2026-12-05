import { useMemo, useState } from "react";
import { Loader2, SearchX } from "lucide-react";
import { useCategories, useEquipmentList } from "@/lib/data";
import { AVAILABILITY_LABEL } from "@/lib/site";
import { EquipmentCard } from "./EquipmentCard";

const sel = "h-10 w-full rounded-sm border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function Catalog({ kind, offer }: { kind: "engin" | "groupe"; offer?: "vente" | "location" }) {
  const { data: items, isLoading, error } = useEquipmentList(kind);
  const { data: cats } = useCategories();
  const [f, setF] = useState({ cat: "", brand: "", model: "", condition: "", offer: "", availability: "", power: "" });

  const scoped = useMemo(
    () => (items ?? []).filter((i) => !offer || i.offer === offer || i.offer === "vente_location"),
    [items, offer],
  );
  const brands = [...new Set(scoped.map((i) => i.brand).filter(Boolean))].sort();
  const models = [...new Set(scoped.filter((i) => !f.brand || i.brand === f.brand).map((i) => i.model).filter(Boolean))].sort();
  const list = scoped.filter(
    (i) =>
      (!f.cat || i.category_id === f.cat) &&
      (!f.brand || i.brand === f.brand) &&
      (!f.model || i.model === f.model) &&
      (!f.condition || i.condition === f.condition) &&
      (!f.offer || i.offer === f.offer || i.offer === "vente_location") &&
      (!f.availability || i.availability === f.availability) &&
      (!f.power ||
        (i.power_kva != null &&
          ((f.power === "lt100" && i.power_kva < 100) ||
            (f.power === "100-500" && i.power_kva >= 100 && i.power_kva <= 500) ||
            (f.power === "gt500" && i.power_kva > 500)))),
  );
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="h-fit space-y-3 rounded-sm border border-border bg-card p-5 lg:sticky lg:top-24">
        <p className="font-display text-lg font-semibold uppercase">Filtrer</p>
        <select aria-label="Type" className={sel} value={f.cat} onChange={set("cat")}>
          <option value="">{kind === "groupe" ? "Tous les types de groupes" : "Tous les types de machines"}</option>
          {cats?.filter((c) => c.kind === kind).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select aria-label="Marque" className={sel} value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value, model: "" })}>
          <option value="">Toutes les marques</option>
          {brands.map((b) => <option key={b}>{b}</option>)}
        </select>
        <select aria-label="Modèle" className={sel} value={f.model} onChange={set("model")}>
          <option value="">Tous les modèles</option>
          {models.map((m) => <option key={m}>{m}</option>)}
        </select>
        {kind === "groupe" && (
          <select aria-label="Puissance" className={sel} value={f.power} onChange={set("power")}>
            <option value="">Toutes puissances</option>
            <option value="lt100">Moins de 100 kVA</option>
            <option value="100-500">100 à 500 kVA</option>
            <option value="gt500">Plus de 500 kVA</option>
          </select>
        )}
        <select aria-label="État" className={sel} value={f.condition} onChange={set("condition")}>
          <option value="">Neuf ou occasion</option>
          <option value="neuf">Neuf</option>
          <option value="occasion">Occasion</option>
        </select>
        {!offer && (
          <select aria-label="Vente ou location" className={sel} value={f.offer} onChange={set("offer")}>
            <option value="">Vente ou location</option>
            <option value="vente">Vente</option>
            <option value="location">Location</option>
          </select>
        )}
        <select aria-label="Disponibilité" className={sel} value={f.availability} onChange={set("availability")}>
          <option value="">Toutes disponibilités</option>
          {Object.entries(AVAILABILITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </aside>
      <div>
        {isLoading ? (
          <div className="flex justify-center py-24"><Loader2 className="size-8 animate-spin text-muted-foreground" /></div>
        ) : error ? (
          <p className="text-destructive">Impossible de charger le catalogue.</p>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center rounded-sm border border-dashed border-border px-6 py-20 text-center">
            <SearchX className="size-10 text-muted-foreground" />
            <p className="mt-4 font-display text-xl uppercase">
              {scoped.length ? "Aucun équipement ne correspond à vos filtres" : "Aucun équipement publié pour le moment"}
            </p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {scoped.length
                ? "Modifiez les filtres pour voir d’autres équipements."
                : "Notre catalogue est mis à jour régulièrement. Décrivez votre besoin : nous recherchons la machine adaptée pour vous."}
            </p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{list.length} équipement(s)</p>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((i) => <EquipmentCard key={i.id} item={i} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
