import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { AVAILABILITY_LABEL, OFFER_LABEL, formatPrice } from "@/lib/site";
import { EquipmentEditor } from "./EquipmentEditor";

type EquipmentRow = Database["public"]["Tables"]["equipment"]["Row"];
const selectClass = "h-9 rounded-sm border border-input bg-background px-3 text-sm";

export function EquipmentManager() {
  const client = useQueryClient();
  const [editor, setEditor] = useState<{ item: EquipmentRow | null } | null>(null);
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("");
  const [kind, setKind] = useState("");
  const [busy, setBusy] = useState(false);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-equipment"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("equipment")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const needle = search.trim().toLocaleLowerCase("fr");
  const rows = data?.filter(
    (item) =>
      (!kind || item.kind === kind) &&
      (!visibility || item.published === (visibility === "public")) &&
      `${item.name} ${item.brand} ${item.model}`.toLocaleLowerCase("fr").includes(needle),
  );

  async function refreshLists() {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["admin-equipment"] }),
      client.invalidateQueries({ queryKey: ["equipment"] }),
    ]);
  }

  async function togglePublished(item: EquipmentRow) {
    setBusy(true);
    try {
      const { error } = await supabase
        .from("equipment")
        .update({ published: !item.published, updated_at: new Date().toISOString() })
        .eq("id", item.id)
        .select("id")
        .single();
      if (error) throw error;
      await refreshLists();
      toast.success(item.published ? "Équipement masqué" : "Équipement publié");
    } catch {
      toast.error("Impossible de modifier la publication.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: EquipmentRow) {
    if (!window.confirm(`Supprimer définitivement « ${item.name} » ?`)) return;
    setBusy(true);
    try {
      const { error } = await supabase
        .from("equipment")
        .delete()
        .eq("id", item.id)
        .select("id")
        .single();
      if (error) throw error;
      try {
        if (item.images.length) {
          const { error: photoError } = await supabase.storage
            .from("equipment")
            .remove(item.images);
          if (photoError) throw photoError;
        }
        toast.success("Équipement supprimé");
      } catch {
        toast.warning("Équipement supprimé. Certaines photos restent dans le stockage.");
      }
      await refreshLists();
    } catch {
      toast.error("Suppression impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-3">
        <Input
          aria-label="Rechercher un équipement"
          className="w-full sm:w-64"
          placeholder="Nom, marque, modèle…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          aria-label="Famille d’équipement"
          className={selectClass}
          value={kind}
          onChange={(event) => setKind(event.target.value)}
        >
          <option value="">Toutes les familles</option>
          <option value="engin">Engins BTP</option>
          <option value="groupe">Groupes électrogènes</option>
        </select>
        <select
          aria-label="Visibilité de l’équipement"
          className={selectClass}
          value={visibility}
          onChange={(event) => setVisibility(event.target.value)}
        >
          <option value="">Toutes les publications</option>
          <option value="public">Publiés</option>
          <option value="draft">Brouillons</option>
        </select>
        <Button className="sm:ml-auto" disabled={busy} onClick={() => setEditor({ item: null })}>
          <Plus /> Ajouter un équipement
        </Button>
      </div>
      {isLoading ? (
        <p role="status">Chargement des équipements…</p>
      ) : error && !data ? (
        <div className="space-y-4">
          <p className="text-destructive" role="alert">
            Impossible de charger les équipements.
          </p>
          <Button variant="outline" onClick={() => void refetch()}>
            Réessayer
          </Button>
        </div>
      ) : !rows?.length ? (
        <p className="rounded-sm border border-dashed px-4 py-8 text-muted-foreground">
          Aucun équipement pour ces critères.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-sm border border-border">
          {rows.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 px-4 py-4"
            >
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  <span className={item.published ? "font-semibold text-success" : "font-semibold"}>
                    {item.published ? "Publié" : "Brouillon"}
                  </span>
                  {" · "}
                  {OFFER_LABEL[item.offer]}
                  {" · "}
                  {AVAILABILITY_LABEL[item.availability]}
                </p>
                <h3 className="mt-1 text-xl font-semibold">{item.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {[item.brand, item.model, formatPrice(item.price) ?? "Prix sur demande"]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => setEditor({ item })}
                >
                  <Pencil /> Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => void togglePublished(item)}
                >
                  {item.published ? <EyeOff /> : <Eye />}
                  {item.published ? "Masquer" : "Publier"}
                </Button>
                {item.published && (
                  <Button asChild variant="ghost" size="icon" aria-label={`Voir ${item.name}`}>
                    <Link
                      to="/equipement/$id"
                      params={{ id: item.id }}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ArrowUpRight />
                    </Link>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={busy}
                  aria-label={`Supprimer ${item.name}`}
                  onClick={() => void remove(item)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editor && <EquipmentEditor item={editor.item} onClose={() => setEditor(null)} />}
    </>
  );
}
