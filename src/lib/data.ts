import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Equipment = Database["public"]["Tables"]["equipment"]["Row"] & { imageUrls: string[] };
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Spec = { label: string; value: string };

export async function signPaths(paths: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await supabase.storage.from("equipment").createSignedUrls(unique, 60 * 60 * 6);
  const map: Record<string, string> = {};
  for (const d of data ?? []) if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
  return map;
}

export async function withImages(rows: Database["public"]["Tables"]["equipment"]["Row"][]) {
  const map = await signPaths(rows.flatMap((r) => r.images));
  return rows.map((r) => ({ ...r, imageUrls: r.images.map((p) => map[p]).filter((u): u is string => !!u) }));
}

export function parseSpecs(v: unknown): Spec[] {
  return Array.isArray(v)
    ? v.filter((s): s is Spec => !!s && typeof s === "object" && "label" in s && "value" in s)
    : [];
}

export const categoriesQuery = {
  queryKey: ["categories"],
  queryFn: async () => {
    const { data, error } = await supabase.from("categories").select("*").order("sort");
    if (error) throw error;
    return data;
  },
};

export function useCategories() {
  return useQuery(categoriesQuery);
}

export function useEquipmentList(kind?: "engin" | "groupe") {
  return useQuery({
    queryKey: ["equipment", kind ?? "all"],
    queryFn: async () => {
      let q = supabase.from("equipment").select("*").eq("published", true).order("created_at", { ascending: false });
      if (kind) q = q.eq("kind", kind);
      const { data, error } = await q;
      if (error) throw error;
      return withImages(data);
    },
  });
}

export async function getPublishedEquipment(id: string) {
  const { data, error } = await supabase
    .from("equipment")
    .select("*")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [item] = await withImages([data]);
  return item ?? null;
}

export function useSiteContent() {
  return useQuery({
    queryKey: ["site-content"],
    // Supabase already retries temporary errors. Show the fallback after those attempts.
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.from("site_content").select("key,value");
      if (error) throw error;
      const map: Record<string, string> = {};
      for (const r of data) map[r.key] = r.value;
      return map;
    },
  });
}

export function whatsappLink(num: string | undefined, text = "Bonjour ITALENGINS, je souhaite des informations.") {
  const digits = (num ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
