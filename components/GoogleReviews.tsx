import type { CSSProperties } from "react";
import { ExternalLink, PenLine, Quote, Star } from "lucide-react";
import {
  GOOGLE_RATING,
  GOOGLE_REVIEWS,
  GOOGLE_REVIEWS_URL,
  GOOGLE_WRITE_REVIEW_URL,
  type GoogleReview,
} from "@/data/google-reviews";

const AVATAR_COLORS = [
  "bg-amber-500 text-slate-950",
  "bg-sky-600 text-white",
  "bg-emerald-600 text-white",
  "bg-rose-600 text-white",
  "bg-violet-600 text-white",
  "bg-slate-700 text-white",
];

function GoogleLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function Stars({ rating, className = "w-4 h-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} étoiles sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`${className} ${i < rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function ReviewCard({ review, index }: { review: GoogleReview; index: number }) {
  return (
    <figure className="relative w-[18rem] sm:w-[21rem] shrink-0 mr-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col gap-4 snap-start">
      <Quote className="absolute top-5 right-5 w-8 h-8 text-amber-100" aria-hidden="true" />
      <div className="flex items-center gap-3">
        <span
          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}
          aria-hidden="true"
        >
          {review.author.charAt(0).toUpperCase()}
        </span>
        <figcaption className="min-w-0">
          <span className="block font-bold text-slate-900 text-sm truncate">{review.author}</span>
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <GoogleLogo className="w-3.5 h-3.5" /> Avis Google
          </span>
        </figcaption>
      </div>
      <Stars rating={review.rating} />
      <blockquote className="text-sm text-slate-700 leading-relaxed line-clamp-6">
        « {review.text} »
      </blockquote>
      {review.topic && (
        <span className="mt-auto self-start text-[11px] font-semibold uppercase tracking-wide bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full">
          {review.topic}
        </span>
      )}
    </figure>
  );
}

type Props = {
  /** Fond de la section : clair (par défaut) ou gris léger pour alterner avec les sections voisines. */
  tone?: "white" | "slate";
  eyebrow?: string;
  title?: string;
};

/**
 * Bandeau des avis Google : note globale + défilement continu des avis.
 * 100 % serveur et CSS (aucun script, aucun appel à Google au chargement).
 * Le défilement se met en pause au survol / au focus et laisse place à un carrousel
 * à faire glisser quand l'utilisateur préfère réduire les animations.
 */
export default function GoogleReviews({
  tone = "white",
  eyebrow = "Ils nous ont fait confiance",
  title = "Ce que nos clients disent de Jrenov",
}: Props) {
  const ratingLabel = GOOGLE_RATING.value.toLocaleString("fr-FR", { minimumFractionDigits: 1 });

  return (
    <section
      aria-labelledby="avis-google-titre"
      style={{ "--reviews-bg": tone === "white" ? "#ffffff" : "#f1f5f9" } as CSSProperties}
      className={`${tone === "white" ? "bg-white" : "bg-slate-100"} border-y border-slate-200 py-20 overflow-hidden`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
        <div className="space-y-4 max-w-2xl">
          <span className="text-amber-600 font-bold text-sm uppercase tracking-wider">{eyebrow}</span>
          <h2 id="avis-google-titre" className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            {title}
          </h2>
          <p className="text-slate-600 text-base">
            Des avis laissés par nos clients sur notre fiche Google, après leurs travaux de toiture.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 bg-slate-900 text-white rounded-2xl px-5 py-4 shadow-lg hover:bg-slate-800 transition"
          >
            <span className="bg-white rounded-xl p-2">
              <GoogleLogo className="w-7 h-7" />
            </span>
            <span>
              <span className="flex items-center gap-2">
                <span className="text-3xl font-black leading-none">{ratingLabel}</span>
                <Stars rating={Math.round(GOOGLE_RATING.value)} className="w-4 h-4" />
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-300 mt-1 group-hover:text-white">
                {GOOGLE_RATING.count} avis sur Google <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </span>
            </span>
          </a>
          <a
            href={GOOGLE_WRITE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-amber-400 hover:text-amber-700 text-slate-700 font-bold text-sm px-5 py-3 rounded-xl transition"
          >
            <PenLine className="w-4 h-4" aria-hidden="true" />
            Laisser un avis
          </a>
        </div>
      </div>

      <div className="reviews-marquee relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden sm:block motion-reduce:hidden w-24 z-10 bg-gradient-to-r from-[var(--reviews-bg)] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-24 motion-reduce:hidden sm:motion-reduce:hidden z-10 bg-gradient-to-l from-[var(--reviews-bg)] to-transparent" />
        <div className="reviews-marquee-track flex w-max">
          {GOOGLE_REVIEWS.map((review, index) => (
            <ReviewCard key={review.author} review={review} index={index} />
          ))}
          {/* Copie pour une boucle sans saut : ignorée par les lecteurs d'écran. */}
          <div className="reviews-marquee-clone contents" aria-hidden="true" inert>
            {GOOGLE_REVIEWS.map((review, index) => (
              <ReviewCard key={`clone-${review.author}`} review={review} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
