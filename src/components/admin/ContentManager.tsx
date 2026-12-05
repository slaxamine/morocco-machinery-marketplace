import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Save } from "lucide-react";
import { toast } from "sonner";
import { useSiteContent } from "@/lib/data";
import { SITE_CONTENT_GROUPS, siteImageUrl } from "@/lib/site-content";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContentManager() {
  const { data, isLoading, error, refetch } = useSiteContent();
  const client = useQueryClient();
  const [selected, setSelected] = useState("contact-info");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [invalidImage, setInvalidImage] = useState<string>();
  const group = SITE_CONTENT_GROUPS.find((item) => item.id === selected);

  if (isLoading) return <p role="status">Chargement des contenus…</p>;
  if (error && !data) {
    return (
      <div className="space-y-4">
        <p className="text-destructive" role="alert">
          Impossible de charger les contenus.
        </p>
        <Button variant="outline" onClick={() => void refetch()}>
          Réessayer
        </Button>
      </div>
    );
  }
  if (!group) return null;

  const changed = group.fields.filter((field) => edits[field.key] !== undefined);
  const pending = SITE_CONTENT_GROUPS.filter((item) =>
    item.fields.some(({ key }) => edits[key] !== undefined),
  );

  function clearEdits(keys: string[]) {
    setEdits((previous) => {
      const next = { ...previous };
      for (const key of keys) delete next[key];
      return next;
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !changed.length) return;
    const updatedAt = new Date().toISOString();
    const rows = changed.map(({ key }) => ({
      key,
      value: (edits[key] ?? "").trim(),
      updated_at: updatedAt,
    }));
    const invalid = changed.find(
      ({ key, input }) => input === "image" && edits[key]?.trim() && !siteImageUrl(edits[key]),
    );
    if (invalid) {
      setInvalidImage(invalid.key);
      return;
    }

    setBusy(true);
    try {
      const { error: saveError } = await supabase
        .from("site_content")
        .upsert(rows, { onConflict: "key" });
      if (saveError) throw saveError;
      client.setQueryData<Record<string, string>>(["site-content"], (previous) => ({
        ...previous,
        ...Object.fromEntries(rows.map(({ key, value }) => [key, value])),
      }));
      clearEdits(rows.map(({ key }) => key));
      void client.invalidateQueries({ queryKey: ["site-content"] });
      toast.success("Contenus enregistrés");
    } catch {
      toast.error("Enregistrement impossible. Vos modifications sont conservées ici.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
        <div className="w-full sm:max-w-xs">
          <Label htmlFor="content-group">Section à modifier</Label>
          <select
            id="content-group"
            value={selected}
            disabled={busy}
            onChange={(event) => setSelected(event.target.value)}
            className="mt-2 h-10 w-full rounded-sm border border-input bg-background px-3 text-sm"
          >
            {SITE_CONTENT_GROUPS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
                {pending.includes(item) ? " •" : ""}
              </option>
            ))}
          </select>
        </div>
        <Button variant="outline" type="button" asChild>
          <Link to={group.to} target="_blank" rel="noreferrer">
            Voir la page <ArrowUpRight />
          </Link>
        </Button>
      </div>

      <fieldset disabled={busy} className="grid min-w-0 gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-xl font-semibold">{group.label}</legend>
        {group.fields.map((field) => {
          const multiline = field.input === "long" || field.input === "list";
          const id = `content-${field.key}`;
          const savedValue = data?.[field.key] ?? field.defaultValue ?? "";
          const invalid = invalidImage === field.key;
          const hint =
            field.input === "image"
              ? "Collez l’adresse HTTPS d’une image. Laissez vide pour revenir à l’image d’origine."
              : field.input === "list"
                ? "Saisissez une formation par ligne."
                : undefined;
          const props = {
            id,
            value: edits[field.key] ?? savedValue,
            placeholder: field.defaultValue,
            maxLength: multiline ? 3000 : field.input === "image" ? 2048 : 240,
            "aria-invalid": invalid,
            "aria-describedby": hint ? `${id}-hint` : undefined,
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
              const value = event.target.value;
              if (invalid) setInvalidImage(undefined);
              if (value === savedValue) clearEdits([field.key]);
              else setEdits((previous) => ({ ...previous, [field.key]: value }));
            },
          };

          return (
            <div
              key={field.key}
              className={multiline || field.input === "image" ? "sm:col-span-2" : undefined}
            >
              <Label htmlFor={id}>{field.label}</Label>
              {multiline ? (
                <Textarea {...props} rows={field.input === "list" ? 6 : 3} className="mt-2" />
              ) : (
                <Input
                  {...props}
                  type={field.input === "email" || field.input === "tel" ? field.input : "text"}
                  className="mt-2"
                />
              )}
              {hint && (
                <p id={`${id}-hint`} className="mt-1 text-xs text-muted-foreground">
                  {hint}
                </p>
              )}
              {invalid && (
                <p className="mt-1 text-sm text-destructive" role="alert">
                  Saisissez une adresse d’image HTTPS valide.
                </p>
              )}
            </div>
          );
        })}
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button type="submit" disabled={busy || !changed.length}>
          <Save />
          {busy ? "Enregistrement…" : "Enregistrer les contenus"}
        </Button>
        {changed.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => {
              clearEdits(changed.map(({ key }) => key));
              setInvalidImage(undefined);
            }}
          >
            Annuler les modifications
          </Button>
        )}
        {pending.length > 0 && (
          <p className="text-sm text-muted-foreground" role="status">
            Modifications en attente dans {pending.length} section{pending.length === 1 ? "" : "s"}.
          </p>
        )}
      </div>
    </form>
  );
}
