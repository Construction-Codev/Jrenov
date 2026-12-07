import type { Metadata } from "next";
import { BUSINESS, PHONE_HREF } from "@/lib/site";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { realisations, getRealisation, communeName } from "@/lib/content";
import { projectMetadata } from "@/lib/project-seo";
import JsonLd from "@/components/JsonLd";
import { realisationJsonLd } from "@/lib/structured-data";
import { MapPin, Calendar, Clock, ShieldCheck, ArrowLeft, ArrowRight, Phone, BookOpen } from "lucide-react";
import { servicesForRealisation, showsDecennialBadge } from "@/lib/service-content";
import { localAreaForCity } from "@/lib/local-areas";
import { RealisationCompactCard } from "@/components/RealisationCard";
import {
  articlesForRealisation,
  nearbyRealisations,
  sectorForCommune,
  similarRealisations,
} from "@/lib/realisation-index";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  return realisations.map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getRealisation(slug);
  if (!project) notFound();
  return projectMetadata(project);
}

export default async function RealisationDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = getRealisation(slug);

  if (!project) notFound();

  const services = servicesForRealisation(project);
  const localArea = localAreaForCity(project.city);

  // Maillage interne : chantiers du même secteur, puis de la même prestation, puis conseils du blog.
  const sector = sectorForCommune(communeName(project.city));
  const nearbyProjects = nearbyRealisations(project, 3);
  const similarProjects = similarRealisations(project, nearbyProjects.map((item) => item.slug), 3);
  const relatedArticles = articlesForRealisation(project, 2);

  return (
    <article className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <JsonLd data={realisationJsonLd(project, services)} />
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Fil d'ariane & Bouton retour */}
        <Link 
          href="/realisations" 
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-amber-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Retour à toutes les réalisations
        </Link>

        {/* Carte Principale */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm space-y-8">
          
          {/* Entête du Projet */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="bg-amber-100 text-amber-900 text-xs font-extrabold px-3 py-1 rounded-full">
                {project.category}
              </span>
              {showsDecennialBadge(project) && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Garantie Décennale 10 ans
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
              {project.title} à {project.city.replace(/\s*\(\d{5}\)$/, "")}
            </h1>
            
            <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-600 border-y border-slate-100 py-3.5">
              <span className="flex items-center gap-1.5 font-medium">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                {project.city}
              </span>
              {project.date && <span className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                {project.date}
              </span>}
              {project.duration && <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                Durée : {project.duration}
              </span>}
            </div>
          </div>

          {/* Image du Chantier */}
          {!project.photos?.length && project.image && (
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <Image
                src={project.image}
                alt={`${project.title} - Chantier Jrenov à ${project.city}`}
                fill
                preload
                className="object-cover"
                sizes="(max-width: 896px) 100vw, 896px"
              />
            </div>
          )}

          {project.photos && project.photos.length > 0 && (
            <section className="space-y-6" aria-label="Photos du chantier">
              {project.photos.map((photo, index) => (
                <figure key={photo.src} className="space-y-2">
                  <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
                    preload={index === 0} sizes="(max-width: 896px) 100vw, 896px"
                    className="w-full h-auto rounded-2xl" />
                  <figcaption className="text-sm text-slate-600">{photo.alt}</figcaption>
                </figure>
              ))}
            </section>
          )}

          {/* Résumé synthétique */}
          <div className="bg-amber-50/60 border-l-4 border-amber-500 p-4 rounded-r-xl">
            <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed">
              {project.summary}
            </p>
          </div>

          {/* Description détaillée des travaux */}
          <div className="prose max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4">
            <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              Détail de l&apos;intervention
            </h2>
            <p className="text-slate-600 whitespace-pre-line">
              {project.description}
            </p>

          </div>

          {/* Pour aller plus loin : services et page locale correspondants */}
          {(services.length > 0 || localArea) && (
            <div className="grid sm:grid-cols-2 gap-4">
              {services.map((service) => (
                <Link
                  key={service.key}
                  href={service.href}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 hover:border-amber-400 transition group space-y-1"
                >
                  <span className="text-xs text-amber-700 font-bold block">Prestation</span>
                  <span className="font-bold text-slate-900 text-sm group-hover:text-amber-700 transition inline-flex items-center gap-1">
                    Découvrir notre service {service.title.toLowerCase()} <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              ))}
              {localArea && (
                <Link
                  href={`/${localArea.slug}`}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 hover:border-amber-400 transition group space-y-1"
                >
                  <span className="text-xs text-amber-700 font-bold block">{localArea.city}</span>
                  <span className="font-bold text-slate-900 text-sm group-hover:text-amber-700 transition inline-flex items-center gap-1">
                    Voir nos interventions de couverture à {localArea.city} <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              )}
            </div>
          )}

          {/* Encart d'appel à l'action (CTA) */}
          <div className="bg-slate-950 text-white p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="font-extrabold text-base sm:text-lg">
                Un projet similaire à {communeName(project.city)} ?
              </h3>
              <p className="text-xs text-slate-400">
                Décrivez votre besoin pour préparer un diagnostic et un devis détaillé.
              </p>
            </div>
            <div className="flex flex-col gap-3 shrink-0">
            <Link href="/devis" className="bg-white hover:bg-slate-100 text-slate-950 font-bold px-6 py-3 rounded-xl text-center">Demander un devis</Link>
            <a 
              href={PHONE_HREF} 
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-6 py-3 rounded-xl text-xs sm:text-sm shrink-0 flex items-center gap-2.5 transition-transform active:scale-95 shadow-lg shadow-amber-500/20"
            >
              <Phone className="w-4 h-4" /> {BUSINESS.phoneDisplay}
            </a>
            <Link href="/contact" className="text-amber-300 underline underline-offset-4 text-center py-2">Nous contacter</Link>
            </div>
          </div>

        </div>

        {/* Autres chantiers du secteur (SEO local & maillage interne) */}
        {nearbyProjects.length > 0 && sector && (
          <section className="space-y-4 pt-4" aria-labelledby="secteur-titre">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="secteur-titre" className="text-lg font-bold text-slate-900">
                Autres chantiers : {sector.name}
              </h2>
              <Link href={`/realisations#secteur-${sector.key}`} className="text-xs font-bold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1">
                Tous les chantiers du secteur <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {nearbyProjects.map((item) => (
                <RealisationCompactCard key={item.slug} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Même prestation ailleurs */}
        {similarProjects.length > 0 && (
          <section className="space-y-4 pt-4" aria-labelledby="similaires-titre">
            <h2 id="similaires-titre" className="text-lg font-bold text-slate-900">
              Chantiers similaires : {project.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {similarProjects.map((item) => (
                <RealisationCompactCard key={item.slug} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Conseils du blog liés à la prestation */}
        {relatedArticles.length > 0 && (
          <section className="space-y-4 pt-4" aria-labelledby="conseils-titre">
            <h2 id="conseils-titre" className="text-lg font-bold text-slate-900">Nos conseils sur le sujet</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedArticles.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-amber-400 transition-all group space-y-2"
                >
                  <span className="text-xs text-amber-700 font-bold flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" /> Blog · {post.readTime}
                  </span>
                  <span className="block font-bold text-slate-900 text-sm group-hover:text-amber-700 transition-colors">
                    {post.title}
                  </span>
                  <span className="block text-xs text-slate-500 line-clamp-2">{post.excerpt}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

      </div>
    </article>
  );
}
