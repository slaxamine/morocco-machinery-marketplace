import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { siteNavigation, siteText } from "@/lib/site-content";
import { useSiteContent, whatsappLink } from "@/lib/data";
import { Logo } from "./Header";

export function Footer() {
  const { data: c } = useSiteContent();
  return (
    <footer className="bg-ink text-ink-muted">
      <div className="hazard-stripe h-1.5" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm">{siteText(c, "footer_intro", "Vente, location, maintenance et formation sur les engins BTP et groupes électrogènes au Maroc.")}</p>
        </div>
        <div>
          <p className="font-display uppercase tracking-wider text-ink-foreground">Navigation</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {siteNavigation(c).map((n) => (
              <li key={n.to}><Link to={n.to} className="hover:text-primary">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-display uppercase tracking-wider text-ink-foreground">Contact</p>
          {c?.["phone"] && <p>Téléphone : {c["phone"]}</p>}
          {c?.["email"] && <p>Email : {c["email"]}</p>}
          {c?.["address"] && <p>Adresse : {c["address"]}</p>}
          {!c?.["phone"] && !c?.["email"] && !c?.["address"] && (
            <Link to="/contact" className="hover:text-primary">Formulaire de contact</Link>
          )}
        </div>
      </div>
      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-5 text-xs sm:px-6">
          <span>© {new Date().getFullYear()} ITALENGINS. Tous droits réservés.</span>
          <Link to="/admin" className="hover:text-primary">Espace administration</Link>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  const { data: c } = useSiteContent();
  const href = whatsappLink(c?.["whatsapp"]);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter sur WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-whatsapp text-ink-foreground shadow-card transition-transform hover:scale-105"
    >
      <MessageCircle className="size-7" />
    </a>
  );
}
