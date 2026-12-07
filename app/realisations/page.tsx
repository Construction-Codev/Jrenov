import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import Image from "next/image";
import { realisations, type Realisation } from "@/lib/content";
import { realisationsByService, realisationsBySector } from "@/lib/realisation-index";
import ContactCta from "@/components/ContactCta";
import { MapPin, Calendar, Clock, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Nos chantiers de toiture à Lyon et en région lyonnaise",
    description:
      "Couverture, zinguerie, isolation, démoussage, fenêtres de toit : nos chantiers en photos, classés par prestation et par commune, dans la région lyonnaise.",
    path: "/realisations",
  }),
};

function ProjectCard({ item, preload }: { item: Realisation; preload: boolean }) {
  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition group">
      {item.image && (
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          <Image
            src={item.image}
            alt={`${item.title} - ${item.city}`}
            fill
            preload={preload}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className="space-y-4 p-6 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="bg-amber-100 text-amber-800 font-extrabold px-3 py-1 rounded-full">{item.category}</span>
            {item.date && <span className="text-slate-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{item.date}</span>}
          </div>

          <h3 className="text-xl font-bold text-slate-900 leading-snug group-hover:text-amber-700 transition">
            <Link href={`/realisations/${item.slug}`}>{item.title}</Link>
          </h3>

          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-3">{item.summary}</p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500 pt-4 border-t border-slate-100">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            {item.city}
          </span>
          {item.duration && <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            {item.duration}
          </span>}
        </div>
      </div>

      <div className="bg-slate-50 px-6 py-4 border-t border-slate-100">
        <Link href={`/realisations/${item.slug}`} className="text-xs font-extrabold text-amber-700 hover:text-amber-800 flex items-center gap-1">
          Voir le détail du chantier <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}

const chip =
  "inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-700 text-slate-800 font-semibold text-sm px-4 py-2 rounded-full transition";

export default function RealisationsPage() {
  const byService = realisationsByService();
  const bySector = realisationsBySector();
  const communeCount = bySector.reduce((total, sector) => total + sector.communes.length, 0);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-amber-700 font-bold text-xs uppercase tracking-wider">Savoir-faire en images</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900">Nos réalisations de toiture à Lyon et en région lyonnaise</h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            {realisations.length} chantiers de couverture, zinguerie, isolation, entretien et fenêtres de toit menés dans{" "}
            {communeCount} communes de la région lyonnaise, depuis notre base de Décines-Charpieu. Retrouvez-les par
            prestation ou par commune.
          </p>
        </div>

        <nav aria-label="Classer les réalisations" className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 space-y-5 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Par prestation</p>
            <ul className="flex flex-wrap gap-2">
              {byService.map((group) => (
                <li key={group.id}>
                  <a href={`#${group.id}`} className={chip}>
                    {group.title} <span className="text-amber-700 font-bold">{group.items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Par secteur</p>
            <ul className="flex flex-wrap gap-2">
              {bySector.map((sector) => (
                <li key={sector.key}>
                  <a href={`#secteur-${sector.key}`} className={chip}>
                    <MapPin className="w-3.5 h-3.5 text-amber-500" />
                    {sector.name}{" "}
                    <span className="text-amber-700 font-bold">
                      {sector.communes.reduce((total, commune) => total + commune.items.length, 0)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {byService.map((group, groupIndex) => (
          <section key={group.id} id={group.id} aria-labelledby={`${group.id}-titre`} className="space-y-6 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
              <h2 id={`${group.id}-titre`} className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {group.title}{" "}
                <span className="text-base font-bold text-slate-500">
                  ({group.items.length} chantier{group.items.length > 1 ? "s" : ""})
                </span>
              </h2>
              {group.href && (
                <Link href={group.href} className="text-sm font-bold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1">
                  Notre prestation <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {group.items.map((item, index) => (
                <ProjectCard key={item.slug} item={item} preload={groupIndex === 0 && index === 0} />
              ))}
            </div>
          </section>
        ))}

        <section aria-labelledby="communes-titre" className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          <div className="space-y-2">
            <h2 id="communes-titre" className="text-2xl sm:text-3xl font-extrabold text-slate-900">Nos chantiers par commune</h2>
            <p className="text-sm text-slate-600">
              Chaque commune renvoie vers sa page dédiée quand elle existe, et chaque chantier vers sa fiche détaillée.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {bySector.map((sector) => (
              <div key={sector.key} id={`secteur-${sector.key}`} className="space-y-3 scroll-mt-24">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-500" /> {sector.name}
                </h3>
                <ul className="space-y-3">
                  {sector.communes.map((commune) => (
                    <li key={commune.name} className="text-sm">
                      {commune.localSlug ? (
                        <Link href={`/${commune.localSlug}`} className="font-bold text-slate-900 hover:text-amber-700 underline underline-offset-4 decoration-amber-300">
                          Couvreur à {commune.name}
                        </Link>
                      ) : (
                        <span className="font-bold text-slate-900">{commune.name}</span>
                      )}
                      <ul className="mt-1 space-y-1 pl-4 border-l-2 border-amber-100">
                        {commune.items.map((item) => (
                          <li key={item.slug}>
                            <Link href={`/realisations/${item.slug}`} className="text-slate-600 hover:text-amber-700">
                              {item.title}
                              {item.date && <span className="text-slate-400"> · {item.date}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <ContactCta title="Un projet de toiture dans la région lyonnaise ?" text="Décrivez votre besoin et votre commune pour préparer un diagnostic et un devis adapté à votre toiture." />
      </div>
    </div>
  );
}
