import {
  Wrench,
  ShieldCheck,
  Activity,
  Cog,
  Zap,
  Package,
  Headset,
  GraduationCap,
} from "lucide-react";
import {
  MAINTENANCE_INTRO,
  MAINTENANCE_SERVICES,
  TRAINING_INTRO,
  siteText,
  trainingCourses,
} from "@/lib/site-content";
import { useSiteContent } from "@/lib/data";

export function MaintenanceContent() {
  const { data } = useSiteContent();
  const icons = {
    preventive: ShieldCheck,
    corrective: Wrench,
    diagnostic: Activity,
    repair: Cog,
    generators: Zap,
    parts: Package,
    support: Headset,
  };
  return (
    <>
      <p className="mb-8 max-w-3xl whitespace-pre-line text-muted-foreground">
        {siteText(data, "maintenance_intro", MAINTENANCE_INTRO)}
      </p>
      <div className="mb-14 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {MAINTENANCE_SERVICES.map((s) => {
          const Icon = icons[s.id];
          return (
            <div key={s.id} className="border-t border-border pt-5">
              <Icon className="mb-4 size-7" />
              <h2 className="text-2xl font-bold uppercase">
                {siteText(data, `maintenance_service_${s.id}_title`, s.title)}
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                {siteText(data, `maintenance_service_${s.id}_text`, s.text)}
              </p>
            </div>
          );
        })}
      </div>
      <h2 className="mb-6 text-3xl font-bold uppercase">
        {siteText(data, "maintenance_form_title", "Demande d’intervention")}
      </h2>
    </>
  );
}

export function TrainingContent() {
  const { data } = useSiteContent();
  return (
    <>
      <p className="mb-8 max-w-3xl whitespace-pre-line text-muted-foreground">
        {siteText(data, "training_intro", TRAINING_INTRO)}
      </p>
      <div className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {trainingCourses(data?.["training_courses"]).map((t) => (
          <div key={t} className="rounded-sm border border-border bg-card p-6">
            <GraduationCap className="mb-4 size-7" />
            <h2 className="text-2xl font-bold uppercase">{t}</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Prise en main, sécurité, manœuvres et conduite pratique.
            </p>
          </div>
        ))}
      </div>
      <h2 className="mb-6 text-3xl font-bold uppercase">
        {siteText(data, "training_form_title", "Inscription à une formation")}
      </h2>
    </>
  );
}
