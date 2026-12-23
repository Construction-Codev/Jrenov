import type { Metadata } from "next";
import HeroBanner from "@/components/Banner";
import { CallbackHomeSection } from "@/components/CallbackRequest";
import GoogleReviews from "@/components/GoogleReviews";
import Link from "next/link";
import { BUSINESS, DEFAULT_DESCRIPTION, DEFAULT_TITLE, pageMetadata, PHONE_HREF } from "@/lib/site";
import { realisations, frenchDateToIso } from "@/lib/content";
import { LOCAL_AREAS } from "@/lib/local-areas";
import { SERVICES } from "@/lib/services";
import {
  ArrowRight,
  Shield,
  Phone,
  Clock,
  MapPin,
  FileCheck,
  LucideIcon,
} from "lucide-react";

// Types
interface EngagementItem {
  icon: LucideIcon;
  title: string;
  desc: string;
  href?: string;
}

export const metadata: Metadata = pageMetadata({
  absoluteTitle: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  path: "/",
});

const ENGAGEMENTS: EngagementItem[] = [
  { icon: Clock, title: "Intervention sous 24h", desc: "Pour les urgences et fuites" },
  { icon: Shield, title: "Garantie Décennale", desc: "Travaux assurés pendant 10 ans" },
  { icon: FileCheck, title: "Devis Gratuit", desc: "Sans engagement sous 24h" },
  { icon: MapPin, title: "Basé à Décines-Charpieu", desc: "Lyon, métropole & ~50 km", href: "/couvreur-decines-charpieu" },
];

const INLINE_LINK = "text-amber-700 hover:text-amber-800 font-semibold underline decoration-amber-300 underline-offset-2";

// Secteurs cités dans « Qui sommes-nous ? » ; chaque commune ayant une page locale devient un lien.
const SERVICE_SECTORS: { label: string; communes: string[] }[] = [
  {
    label: "dans l'Est lyonnais",
    communes: [
      "Décines-Charpieu", "Meyzieu", "Vaulx-en-Velin", "Bron", "Genas", "Chassieu", "Saint-Priest", "Jonage",
      "Pusignan", "Saint-Bonnet-de-Mure", "Saint-Laurent-de-Mure", "Mions", "Corbas",
    ],
  },
  { label: "au nord", communes: ["Caluire-et-Cuire", "Rillieux-la-Pape"] },
  {
    label: "dans l'Ouest lyonnais",
    communes: ["Tassin-la-Demi-Lune", "Écully", "Dardilly", "Limonest", "Francheville", "Sainte-Foy-lès-Lyon"],
  },
  { label: "au sud", communes: ["Vénissieux", "Oullins", "Saint-Genis-Laval", "Brignais", "Givors"] },
  { label: "dans le Nord-Isère", communes: ["Vienne", "Bourgoin-Jallieu", "Saint-Quentin-Fallavier"] },
  { label: "dans l'Ain", communes: ["Beynost", "Miribel", "Montluel"] },
];

function CommuneLink({ name }: { name: string }) {
  const area = LOCAL_AREAS.find((item) => item.city === name);
  if (!area) return <>{name}</>;
  return (
    <Link href={`/${area.slug}`} className="hover:text-amber-700 underline decoration-slate-300 underline-offset-2 transition">
      {name}
    </Link>
  );
}

// Les 3 chantiers les plus récents (dates issues de data/realisations.json)
const latestRealisations = [...realisations]
  .sort((a, b) => (frenchDateToIso(b.date) ?? "").localeCompare(frenchDateToIso(a.date) ?? ""))
  .slice(0, 3);

export default function Home() {
  return (
    <>
      <div className="flex flex-col min-h-screen bg-slate-50">
        {/* 1. Hero Banner */}
        <HeroBanner />

        {/* 1 bis. Avis clients Google, juste sous la bannière */}
        <GoogleReviews tone="slate" />

        <CallbackHomeSection />

        {/* 2. Bandes d'engagements & réassurance */}
        <section className="bg-slate-900 text-white py-8 border-t border-amber-500/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left">
              {ENGAGEMENTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      {item.href ? (
                        <Link href={item.href} className="font-bold text-sm text-white hover:text-amber-400 underline decoration-amber-500/40 underline-offset-4 transition">
                          {item.title}
                        </Link>
                      ) : (
                        <p className="font-bold text-sm text-white">{item.title}</p>
                      )}
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Grille des Services */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <span className="text-amber-600 font-bold text-sm uppercase tracking-wider">
              Nos Prestations
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Nos solutions de couverture dans l&apos;Est lyonnais et à Lyon
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-base">
              Jrenov accompagne les particuliers et professionnels pour tous leurs travaux de toiture, en neuf comme en rénovation.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SERVICES.map((service, index) => {
              const Icon = service.icon;
              return (
                <div
                  key={index}
                  className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{service.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <div className="pt-6">
                    <Link
                      href={service.href}
                      className="text-amber-600 hover:text-amber-700 text-sm font-bold inline-flex items-center gap-1 transition"
                    >
                      En savoir plus &rarr;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Présentation de l'entreprise & zone d'intervention */}
        <section className="bg-white border-y border-slate-200 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-5 gap-12 items-start">
            <div className="lg:col-span-3 space-y-5 text-slate-700 text-sm sm:text-base leading-relaxed">
              <span className="text-amber-600 font-bold text-sm uppercase tracking-wider">
                Qui sommes-nous ?
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                Votre couvreur zingueur à Lyon et dans toute la région lyonnaise
              </h2>
              <p>
                Jrenov est une entreprise artisanale de <strong>couverture et de zinguerie</strong> au service des
                particuliers et des professionnels depuis 2018. Implantés dans l&apos;Est lyonnais, nous intervenons
                rapidement à <strong>Lyon, dans toute la métropole et dans la région lyonnaise</strong>, jusqu&apos;au
                Nord-Isère et à la Côtière de l&apos;Ain.
              </p>
              <p>
                Nos couvreurs prennent en charge la{" "}
                <Link href="/services/couverture" className={INLINE_LINK}>
                  rénovation et la réparation de toiture
                </Link>{" "}
                (tuiles, ardoises, bac acier), la{" "}
                <Link href="/services/zinguerie" className={INLINE_LINK}>
                  zinguerie et les gouttières
                </Link>
                , l&apos;
                <Link href="/services/isolation" className={INLINE_LINK}>
                  isolation de toiture
                </Link>
                , le{" "}
                <Link href="/services/demoussage" className={INLINE_LINK}>
                  nettoyage et le démoussage
                </Link>
                , la{" "}
                <Link href="/services/recherche-de-fuite" className={INLINE_LINK}>
                  recherche de fuite
                </Link>{" "}
                et la pose de{" "}
                <Link href="/services/fenetres-de-toit" className={INLINE_LINK}>
                  fenêtres de toit
                </Link>
                . En cas d&apos;urgence, comme une fuite après un orage ou des tuiles envolées, nous intervenons
                24h/24 et 7j/7 pour mettre votre toiture hors d&apos;eau.
              </p>
              <p>
                Nous nous déplaçons à <strong>
                  <CommuneLink name="Lyon" /> et <CommuneLink name="Villeurbanne" />
                </strong>
                ,{" "}
                {SERVICE_SECTORS.map((sector, i) => (
                  <span key={sector.label}>
                    {i === SERVICE_SECTORS.length - 1 ? "et " : ""}
                    {sector.label} (
                    {sector.communes.map((name, j) => (
                      <span key={name}>
                        {j > 0 ? ", " : ""}
                        <CommuneLink name={name} />
                      </span>
                    ))}
                    ){i === SERVICE_SECTORS.length - 1 ? "." : i === SERVICE_SECTORS.length - 2 ? " " : ", "}
                  </span>
                ))}
              </p>
              <p className="font-semibold text-slate-900">
                Devis gratuit et sans engagement sous 24h : décrivez votre projet en ligne ou appelez-nous directement.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/devis"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-center inline-flex items-center justify-center gap-2 transition"
                >
                  Demander un devis gratuit <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={PHONE_HREF}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-6 py-3.5 rounded-xl text-center inline-flex items-center justify-center gap-2 transition"
                >
                  <Phone className="w-4 h-4 text-amber-400" />
                  {BUSINESS.phoneDisplay}
                </a>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
                <Link
                  href="/zones-intervention"
                  className="text-amber-600 hover:text-amber-700 font-bold inline-flex items-center gap-1 transition"
                >
                  Nos zones d&apos;intervention <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/realisations"
                  className="text-amber-600 hover:text-amber-700 font-bold inline-flex items-center gap-1 transition"
                >
                  Toutes nos réalisations <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-4">
                <h3 className="font-bold text-slate-900">Nos derniers chantiers</h3>
                <ul className="space-y-3">
                  {latestRealisations.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/realisations/${item.slug}`} className="group block">
                        <span className="text-xs text-amber-600 font-bold">{item.city}</span>
                        <span className="block text-sm font-semibold text-slate-900 group-hover:text-amber-600 transition">
                          {item.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-4">
                <h3 className="font-bold text-slate-900">Votre couvreur près de chez vous</h3>
                <ul className="flex flex-wrap gap-2">
                  {LOCAL_AREAS.map((area) => (
                    <li key={area.slug}>
                      <Link
                        href={`/${area.slug}`}
                        className="inline-flex items-center gap-1 bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-700 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full transition"
                      >
                        <MapPin className="w-3 h-3 text-amber-500" />
                        {area.city}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Encart CTA Urgence & Contact Direct */}
        <section className="bg-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto bg-gradient-to-r from-amber-600 to-amber-500 rounded-3xl p-8 sm:p-12 text-slate-950 flex flex-col md:flex-row justify-between items-center gap-8 shadow-xl">
            <div className="space-y-3 text-center md:text-left">
              <h2 className="text-2xl sm:text-3xl font-black">
                Un projet de toiture ou une urgence ?
              </h2>
              <p className="font-medium text-slate-900/90 max-w-xl">
                Nos artisans sont à votre écoute pour établir un diagnostic gratuit et intervenir dans les plus brefs délais.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 shrink-0 w-full md:w-auto">
              <a
                href={PHONE_HREF}
                className="bg-slate-950 hover:bg-slate-900 text-white font-extrabold px-6 py-4 rounded-xl text-center flex items-center justify-center gap-2 transition"
              >
                <Phone className="w-5 h-5 text-amber-400" />
                {BUSINESS.phoneDisplay}
              </a>
              <Link
                href="/devis"
                className="bg-white hover:bg-slate-100 text-slate-950 font-extrabold px-6 py-4 rounded-xl text-center transition"
              >
                Devis en ligne
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}