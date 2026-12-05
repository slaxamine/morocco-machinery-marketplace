import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Save, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useCategories, parseSpecs, signPaths } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Row = Database["public"]["Tables"]["equipment"]["Row"];
const selectClass = "h-10 w-full rounded-sm border border-input bg-background px-3 text-sm";

export function EquipmentEditor({ item, onClose }: { item: Row | null; onClose: () => void }) {
  const { data: categories } = useCategories();
  const queryClient = useQueryClient();
  const [kind, setKind] = useState(item?.kind ?? "engin");
  const [categoryId, setCategoryId] = useState(item?.category_id ?? "");
  const [images, setImages] = useState(item?.images ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { data: previews } = useQuery({
    queryKey: ["admin-equipment-images", item?.id, item?.images],
    queryFn: () => signPaths(item?.images ?? []),
    enabled: Boolean(item?.images.length),
  });
  const matchingCategories = categories?.filter((category) => category.kind === kind) ?? [];
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const number = (key: string) => (text(key) ? Number(text(key)) : null);
    const uploaded: string[] = [];
    let canCleanUploads = true;
    try {
      if (!text("name")) throw new Error("Le nom de l’équipement est requis.");
      const power = number("power_kva");
      if (power !== null && (!Number.isInteger(power) || power < 0 || power > 2_147_483_647)) {
        throw new Error("Saisissez une puissance entière valide en kVA.");
      }
      if (images.length + files.length > 12) throw new Error("12 photos maximum par équipement.");
      if (
        files.some(
          (file) =>
            !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
            file.size > 10 * 1024 * 1024,
        )
      ) {
        throw new Error("Photos JPG, PNG ou WebP de 10 Mo maximum.");
      }
      for (const file of files) {
        const path = `${crypto.randomUUID()}.${file.type.split("/")[1]}`;
        const { error } = await supabase.storage
          .from("equipment")
          .upload(path, file, { contentType: file.type });
        if (error) throw error;
        uploaded.push(path);
      }
      const specs = text("specs")
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [label, ...rest] = line.split(":");
          return { label: label?.trim() ?? "", value: rest.join(":").trim() };
        });
      const value = {
        name: text("name"),
        brand: text("brand"),
        model: text("model"),
        kind,
        category_id: categoryId || null,
        year: number("year"),
        price: number("price"),
        power_kva: power,
        engine: text("engine") || null,
        condition: text("condition"),
        availability: text("availability"),
        offer: text("offer"),
        description: text("description"),
        specs,
        published: form.get("published") === "on",
        images: [...images, ...uploaded],
        updated_at: new Date().toISOString(),
      };
      // Once a write is sent, a connection failure can hide a successful save.
      canCleanUploads = false;
      const result = item
        ? await supabase.from("equipment").update(value).eq("id", item.id).select("id").single()
        : await supabase.from("equipment").insert(value).select("id").single();
      if (result.error) {
        canCleanUploads = result.status >= 400 && result.status < 500 && result.status !== 408;
        throw result.error;
      }
      const removed = (item?.images ?? []).filter((path) => !images.includes(path));
      try {
        if (removed.length) {
          const { error: removeError } = await supabase.storage.from("equipment").remove(removed);
          if (removeError) throw removeError;
        }
        toast.success("Équipement enregistré");
      } catch {
        toast.warning("Équipement enregistré. Certaines photos retirées restent dans le stockage.");
      }
      await queryClient.invalidateQueries();
      onClose();
    } catch (err) {
      if (canCleanUploads && uploaded.length) {
        await supabase.storage
          .from("equipment")
          .remove(uploaded)
          .catch(() => {});
      }
      setError(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{item ? "Modifier l’équipement" : "Ajouter un équipement"}</DialogTitle>
          <DialogDescription>
            Gérez la fiche, les photos et la visibilité dans le catalogue.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="eq-name">Nom *</Label>
            <Input id="eq-name" name="name" required maxLength={200} defaultValue={item?.name} />
          </div>
          <div>
            <Label htmlFor="eq-kind">Famille</Label>
            <select
              id="eq-kind"
              className={selectClass}
              value={kind}
              onChange={(e) => {
                setKind(e.target.value);
                setCategoryId("");
              }}
            >
              <option value="engin">Engin BTP</option>
              <option value="groupe">Groupe électrogène</option>
            </select>
          </div>
          <div>
            <Label htmlFor="eq-brand">Marque</Label>
            <Input id="eq-brand" name="brand" defaultValue={item?.brand} />
          </div>
          <div>
            <Label htmlFor="eq-model">Modèle</Label>
            <Input id="eq-model" name="model" defaultValue={item?.model} />
          </div>
          <div>
            <Label htmlFor="eq-category">Catégorie</Label>
            <select
              id="eq-category"
              name="category_id"
              className={selectClass}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Sans catégorie</option>
              {categoryId && !matchingCategories.some((category) => category.id === categoryId) && (
                <option value={categoryId}>Catégorie actuelle</option>
              )}
              {matchingCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="eq-year">Année</Label>
            <Input
              id="eq-year"
              name="year"
              type="number"
              min="1900"
              max="2100"
              defaultValue={item?.year ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="eq-price">Prix (MAD HT)</Label>
            <Input
              id="eq-price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={item?.price ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="eq-condition">État</Label>
            <select
              id="eq-condition"
              name="condition"
              className={selectClass}
              defaultValue={item?.condition ?? "occasion"}
            >
              <option value="neuf">Neuf</option>
              <option value="occasion">Occasion</option>
            </select>
          </div>
          <div>
            <Label htmlFor="eq-offer">Offre</Label>
            <select
              id="eq-offer"
              name="offer"
              className={selectClass}
              defaultValue={item?.offer ?? "vente"}
            >
              <option value="vente">Vente</option>
              <option value="location">Location</option>
              <option value="vente_location">Vente & location</option>
            </select>
          </div>
          <div>
            <Label htmlFor="eq-availability">Disponibilité</Label>
            <select
              id="eq-availability"
              name="availability"
              className={selectClass}
              defaultValue={item?.availability ?? "sur_demande"}
            >
              <option value="sur_demande">Sur demande</option>
              <option value="disponible">Disponible</option>
              <option value="indisponible">Indisponible</option>
            </select>
          </div>
          <div>
            <Label htmlFor="eq-power">Puissance (kVA, nombre entier)</Label>
            <Input
              id="eq-power"
              name="power_kva"
              type="number"
              min="0"
              max="2147483647"
              step="1"
              defaultValue={item?.power_kva ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="eq-engine">Motorisation</Label>
            <Input id="eq-engine" name="engine" defaultValue={item?.engine ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="eq-description">Description</Label>
            <Textarea
              id="eq-description"
              name="description"
              rows={4}
              defaultValue={item?.description}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="eq-specs">
              Caractéristiques (une ligne « Libellé : Valeur » par caractéristique)
            </Label>
            <Textarea
              id="eq-specs"
              name="specs"
              rows={4}
              defaultValue={parseSpecs(item?.specs)
                .map((s) => `${s.label} : ${s.value}`)
                .join("\n")}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="eq-photos">Photos · JPG, PNG, WebP · 10 Mo/photo</Label>
            <Input
              id="eq-photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={busy}
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
            <p className="mt-2 text-sm text-muted-foreground">
              <Upload className="mr-1 inline size-4" />
              {files.length} nouvelle(s) photo(s)
            </p>
            {images.map((path, index) => (
              <div
                key={path}
                className="mt-2 flex flex-wrap items-center justify-between gap-2 border-b border-border py-2"
              >
                <div className="flex items-center gap-3">
                  {previews?.[path] && (
                    <img src={previews[path]} alt="" className="size-12 rounded-sm object-cover" />
                  )}
                  <span className="text-sm">
                    {index === 0 ? "Photo de couverture" : `Photo ${index + 1}`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {index > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        setImages((current) => [path, ...current.filter((value) => value !== path)])
                      }
                    >
                      Mettre en couverture
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={busy}
                    aria-label={`Retirer la photo ${index + 1}`}
                    onClick={() =>
                      setImages((current) => current.filter((value) => value !== path))
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <label className="flex items-center gap-2 sm:col-span-2">
            <input name="published" type="checkbox" defaultChecked={item?.published ?? false} />{" "}
            Publier dans le catalogue
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive sm:col-span-2">
              {error}
            </p>
          )}
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" disabled={busy}>
              <Save />
              {busy ? "Enregistrement…" : "Enregistrer"}
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
              Annuler
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
