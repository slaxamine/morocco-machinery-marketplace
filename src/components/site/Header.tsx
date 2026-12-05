import { Link } from "@tanstack/react-router";
import { Menu, UserRound } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSiteContent } from "@/lib/data";
import { siteNavigation } from "@/lib/site-content";
import { useAuth } from '@/lib/auth';

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="ITALENGINS accueil">
      <span className="flex size-9 items-center justify-center rounded-sm bg-primary font-display text-xl font-bold text-primary-foreground">I</span>
      <span className="font-display text-2xl font-bold tracking-wide text-ink-foreground">
        ITAL<span className="text-primary">ENGINS</span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { data } = useSiteContent();
  const navigation = siteNavigation(data);
  return (
    <header className="sticky top-0 z-40 border-b border-sidebar-border bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-5 xl:flex">
          {navigation.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="font-display text-sm uppercase tracking-wider text-ink-muted transition-colors hover:text-ink-foreground data-[status=active]:text-primary"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button asChild variant="hero" size="sm" className="h-10 px-3 sm:px-4">
            <Link to="/devis"><span className="sm:hidden">Devis</span><span className="hidden sm:inline">Demander un devis</span></Link>
          </Button>
          <Button asChild variant="outline-light" size="icon" title={user ? 'Mon compte' : 'Connexion'}><Link to={user ? '/admin' : '/auth'} aria-label={user ? 'Mon compte' : 'Connexion'}><UserRound /></Link></Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline-light" size="icon" className="xl:hidden" aria-label="Menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="border-sidebar-border bg-ink text-ink-foreground">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-10 flex flex-col">
                {navigation.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: n.to === "/" }}
                    className="border-b border-sidebar-border py-4 font-display text-xl uppercase tracking-wide data-[status=active]:text-primary"
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
