import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, ClipboardList, FileText, Folder, LogOut, Truck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/meta";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { ContentManager } from "@/components/admin/ContentManager";
import { EquipmentManager } from "@/components/admin/EquipmentManager";
import { RequestManager } from "@/components/admin/RequestManager";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () =>
    pageMeta(
      "Administration | ITALENGINS",
      "Gestion des équipements, demandes et contenus ITALENGINS.",
    ),
  beforeLoad: async ({ context }) => {
    const { data, error } = await supabase.rpc("has_role", {
      _user_id: context.user.id,
      _role: "admin",
    });
    if (error || !data) throw redirect({ to: "/acces-refuse" });
  },
  component: AdminPage,
});

const sections = [
  { id: "equipment", label: "Équipements", icon: Truck, Manager: EquipmentManager },
  { id: "categories", label: "Catégories", icon: Folder, Manager: CategoryManager },
  { id: "requests", label: "Demandes", icon: ClipboardList, Manager: RequestManager },
  { id: "content", label: "Contenu du site", icon: FileText, Manager: ContentManager },
] as const;

function AdminPage() {
  const navigate = useNavigate();
  const client = useQueryClient();

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Impossible de vous déconnecter. Réessayez.");
      return;
    }
    await client.cancelQueries();
    client.clear();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-5 rounded-sm bg-ink px-5 py-6 text-ink-foreground sm:px-8">
        <h1 className="text-4xl font-bold uppercase sm:text-5xl">Administration</h1>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="hero" size="sm">
            <Link to="/" target="_blank" rel="noreferrer">
              Voir le site <ArrowUpRight />
            </Link>
          </Button>
          <Button variant="outline-light" size="sm" onClick={() => void logout()}>
            <LogOut /> Se déconnecter
          </Button>
        </div>
      </header>
      <Tabs defaultValue="requests">
        <TabsList
          aria-label="Sections de l’administration"
          className="mb-5 grid h-auto w-full grid-cols-2 gap-1 bg-secondary p-1 sm:grid-cols-4"
        >
          {sections.map(({ id, label, icon: Icon }) => (
            <TabsTrigger key={id} value={id} className="justify-start gap-2 px-2 py-2.5 sm:px-4">
              <Icon className="size-4 shrink-0" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {sections.map(({ id, label, Manager }) => (
          <TabsContent
            key={id}
            value={id}
            {...(id === "content" ? { forceMount: true as const } : {})}
            className="min-w-0 rounded-sm border border-border bg-card p-4 data-[state=inactive]:hidden sm:p-6"
          >
            <h2 className="mb-5 text-2xl font-bold uppercase">{label}</h2>
            <Manager />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
