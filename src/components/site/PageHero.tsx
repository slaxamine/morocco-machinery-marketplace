import { useSiteContent } from "@/lib/data";
import { SITE_PAGES, siteText } from "@/lib/site-content";
import { SiteImage } from "./SiteImage";

export function PageHero({ page }: { page: keyof typeof SITE_PAGES }) {
  const { data } = useSiteContent();
  const defaults = SITE_PAGES[page];
  const eyebrow = siteText(data, `${page}_eyebrow`, defaults.eyebrow);
  const title = siteText(data, `${page}_title`, defaults.title);
  const text = siteText(data, `${page}_banner_intro`, defaults.intro);
  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <SiteImage
        override={data?.[`${page}_image`]}
        fallback={defaults.image}
        alt=""
        className="absolute inset-0 size-full object-cover opacity-60"
      />
      <div className="absolute inset-0 bg-hero-overlay" />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
        <p className="eyebrow fade-up">{eyebrow}</p>
        <h1 className="fade-up mt-3 max-w-3xl text-4xl font-bold uppercase leading-[0.95] md:text-6xl">
          {title}
        </h1>
        {text && <p className="fade-up mt-5 max-w-2xl text-lg text-ink-muted">{text}</p>}
      </div>
      <div className="hazard-stripe relative h-1.5" />
    </section>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  text,
  light,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  light?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold uppercase leading-none md:text-5xl">{title}</h2>
      {text && (
        <p className={`mt-4 text-lg ${light ? "text-ink-muted" : "text-muted-foreground"}`}>
          {text}
        </p>
      )}
    </div>
  );
}
