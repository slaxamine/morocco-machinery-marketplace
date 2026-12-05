import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { baseSchema, submitRequest, uploadRequestPhotos } from "@/lib/requests";
import type { Database } from "@/integrations/supabase/types";
import { validateRental, rentalDuration } from '@/lib/request-rules';

export type ExtraField = {
  name: string;
  label: string;
  kind: "text" | "date" | "select" | "number";
  options?: string[];
  required?: boolean;
  placeholder?: string;
};

type Props = {
  type: Database["public"]["Enums"]["request_type"];
  fields?: ExtraField[];
  showCompany?: boolean;
  showEmail?: boolean;
  showPhotos?: boolean;
  messageLabel?: string;
  messageRequired?: boolean;
  submitLabel?: string;
  equipmentId?: string | null;
  equipmentLabel?: string | null;
  validate?: (details: Record<string, string>) => string | null;
};

const selectClass =
  "flex h-11 w-full rounded-sm border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function RequestForm({
  type,
  fields = [],
  showCompany = true,
  showEmail = true,
  showPhotos = false,
  messageLabel = "Message",
  messageRequired = false,
  submitLabel = "Envoyer la demande",
  equipmentId,
  equipmentLabel,
  validate,
}: Props) {
  const [base, setBase] = useState({ full_name: "", phone: "", email: "", company: "", message: "" });
  const [details, setDetails] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const parsed = baseSchema.safeParse(base);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errs[String(issue.path[0])] ??= issue.message;
      }
    }
    if (messageRequired && base.message.trim().length < 5) errs["message"] = "Merci de préciser votre demande";
    for (const f of fields) {
      const v = (details[f.name] ?? "").trim();
      if (f.required && !v) errs[f.name] = "Champ requis";
      if (v.length > 300) errs[f.name] = "Trop long";
    }
    const custom = validate?.(details) ?? (type === 'location' ? validateRental(details) : null);
    if (custom) errs["_form"] = custom;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const photos = showPhotos && files.length ? await uploadRequestPhotos(files) : [];
      const clean: Record<string, string> = {};
      for (const f of fields) { const value = details[f.name]; if (value) clean[f.label] = value.trim(); }
      if (type === 'location') clean['Durée souhaitée'] = rentalDuration(details['start'] ?? '', details['end'] ?? '');
      await submitRequest({ type, base, equipmentId: equipmentId ?? null, equipmentLabel: equipmentLabel ?? null, details: clean, photos });
      setDone(true);
      toast.success("Demande envoyée");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Envoi impossible, réessayez.");
    } finally {
      setLoading(false);
    }
  }

  if (done)
    return (
      <div className="rounded-sm border border-border bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-success" />
        <h3 className="mt-4 text-2xl font-semibold uppercase">Demande bien reçue</h3>
        <p className="mt-2 text-muted-foreground">Notre équipe revient vers vous dans les meilleurs délais.</p>
      </div>
    );

  const err = (k: string) => (errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null);
  const setB = (k: keyof typeof base) => (e: { target: { value: string } }) => setBase({ ...base, [k]: e.target.value });

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {equipmentLabel && (
        <div className="sm:col-span-2 rounded-sm bg-secondary px-4 py-3 text-sm">
          Équipement concerné : <strong>{equipmentLabel}</strong>
        </div>
      )}
      <div>
        <Label htmlFor={`${type}-name`}>Nom et prénom *</Label>
        <Input id={`${type}-name`} className="mt-1.5 h-11" value={base.full_name} onChange={setB("full_name")} maxLength={120} />
        {err("full_name")}
      </div>
      <div>
        <Label htmlFor={`${type}-phone`}>Téléphone *</Label>
        <Input id={`${type}-phone`} type="tel" className="mt-1.5 h-11" value={base.phone} onChange={setB("phone")} maxLength={30} />
        {err("phone")}
      </div>
      {showEmail && (
        <div>
          <Label htmlFor={`${type}-email`}>Email</Label>
          <Input id={`${type}-email`} type="email" className="mt-1.5 h-11" value={base.email} onChange={setB("email")} maxLength={255} />
          {err("email")}
        </div>
      )}
      {showCompany && (
        <div>
          <Label htmlFor={`${type}-company`}>Société</Label>
          <Input id={`${type}-company`} className="mt-1.5 h-11" value={base.company} onChange={setB("company")} maxLength={150} />
        </div>
      )}
      {fields.map((f) => (
        <div key={f.name}>
          <Label htmlFor={`${type}-${f.name}`}>
            {f.label}
            {f.required ? " *" : ""}
          </Label>
          {f.kind === "select" ? (
            <select
              id={`${type}-${f.name}`}
              className={`mt-1.5 ${selectClass}`}
              value={details[f.name] ?? ""}
              onChange={(e) => setDetails({ ...details, [f.name]: e.target.value })}
            >
              <option value="">Choisir…</option>
              {f.options?.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ) : (
            <Input
              id={`${type}-${f.name}`}
              type={f.kind}
              placeholder={f.placeholder}
              className="mt-1.5 h-11"
              value={details[f.name] ?? ""}
              maxLength={300}
              onChange={(e) => setDetails({ ...details, [f.name]: e.target.value })}
            />
          )}
          {err(f.name)}
        </div>
      ))}
      <div className="sm:col-span-2">
        <Label htmlFor={`${type}-message`}>
          {messageLabel}
          {messageRequired ? " *" : ""}
        </Label>
        <Textarea id={`${type}-message`} rows={4} className="mt-1.5" value={base.message} onChange={setB("message")} maxLength={3000} />
        {err("message")}
      </div>
      {showPhotos && (
        <div className="sm:col-span-2">
          <Label htmlFor={`${type}-photos`}>Photos (facultatif, 5 max)</Label>
          <Input
            id={`${type}-photos`}
            type="file"
            accept="image/*"
            multiple
            className="mt-1.5"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          />
        </div>
      )}
      {errors["_form"] && <p className="sm:col-span-2 text-sm text-destructive">{errors["_form"]}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" variant="hero" size="xl" disabled={loading} className="w-full sm:w-auto">
          {loading && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">Vos données sont utilisées uniquement pour traiter votre demande.</p>
      </div>
    </form>
  );
}
