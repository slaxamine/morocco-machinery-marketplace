import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";

type RequestType = Database["public"]["Enums"]["request_type"];

export const baseSchema = z.object({
  full_name: z.string().trim().min(2, "Nom requis (2 caractères min.)").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Téléphone requis")
    .max(30)
    .regex(/^[+0-9 ().-]+$/, "Numéro invalide")
    .refine((phone) => phone.replace(/\D/g, "").length >= 6, "Numéro invalide"),
  email: z.union([z.literal(""), z.string().trim().email("Email invalide").max(255)]),
  company: z.string().trim().max(150),
  message: z.string().trim().max(3000),
});
export type BaseValues = z.infer<typeof baseSchema>;

export async function uploadRequestPhotos(files: File[]) {
  if (files.length > 5) throw new Error("Sélectionnez 5 photos au maximum");
  for (const f of files) {
    if (!f.type.startsWith("image/")) throw new Error("Seules les images sont acceptées");
    if (f.size > 10 * 1024 * 1024) throw new Error("Image trop lourde (10 Mo max)");
  }

  const paths: string[] = [];
  for (const f of files) {
    const ext = f.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("request-photos").upload(path, f, { contentType: f.type });
    if (error) throw error;
    paths.push(path);
  }
  return paths;
}

export async function submitRequest(input: {
  type: RequestType;
  base: BaseValues;
  equipmentId?: string | null;
  equipmentLabel?: string | null;
  details?: Record<string, string>;
  photos?: string[];
}) {
  const b = baseSchema.parse(input.base);
  const { error } = await supabase.from("requests").insert({
    type: input.type,
    full_name: b.full_name,
    phone: b.phone,
    email: b.email || null,
    company: b.company || null,
    message: b.message || null,
    equipment_id: input.equipmentId ?? null,
    equipment_label: input.equipmentLabel?.slice(0, 200) ?? null,
    details: (input.details ?? {}) as Json,
    photos: input.photos ?? [],
  });
  if (error) throw error;
}
