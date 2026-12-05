import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { useSiteContent, whatsappLink } from "@/lib/data";
import { Button } from "@/components/ui/button";

export function ContactDetails() {
  const { data, isLoading, error } = useSiteContent();
  if (isLoading)
    return (
      <p className="mb-10 text-muted-foreground" role="status">
        Chargement des coordonnées…
      </p>
    );
  if (error && !data) {
    return (
      <p className="mb-10 text-destructive" role="status">
        Les coordonnées sont momentanément indisponibles.
      </p>
    );
  }

  const phone = data?.["phone"]?.trim();
  const email = data?.["email"]?.trim();
  const whatsapp = whatsappLink(data?.["whatsapp"]);
  const details = [
    {
      icon: Phone,
      label: "Téléphone",
      value: phone,
      href: phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : null,
    },
    { icon: Mail, label: "Email", value: email, href: email ? `mailto:${email}` : null },
    { icon: MapPin, label: "Adresse au Maroc", value: data?.["address"]?.trim(), href: null },
    { icon: Clock, label: "Horaires", value: data?.["hours"]?.trim(), href: null },
  ].filter((item) => item.value);

  if (!details.length && !whatsapp) {
    return (
      <p className="mb-10 text-muted-foreground">
        Vous pouvez nous écrire via le formulaire ci-dessous.
      </p>
    );
  }

  return (
    <div className="mb-10 grid gap-6 border-b border-border pb-10 sm:grid-cols-2 lg:grid-cols-4">
      {details.map((item) => (
        <div key={item.label}>
          <item.icon className="mb-3 size-6" />
          <h2 className="text-lg font-semibold uppercase">{item.label}</h2>
          {item.href ? (
            <a
              className="mt-2 block break-words text-sm text-muted-foreground hover:underline"
              href={item.href}
            >
              {item.value}
            </a>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{item.value}</p>
          )}
        </div>
      ))}
      {whatsapp && (
        <Button asChild variant="outline">
          <a href={whatsapp} target="_blank" rel="noreferrer">
            <MessageCircle /> WhatsApp
          </a>
        </Button>
      )}
    </div>
  );
}
