import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { posts, frenchDateToIso } from "@/lib/content";
import { publishedSitePosts } from "@/lib/site-posts";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { remotePosts, type RemotePost } from "@/lib/codev-os";
import { SERVICES, type ServiceKey } from "@/lib/services";
import { ARTICLE_LINKS } from "@/lib/service-content";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Blog toiture : conseils d'un couvreur à Lyon",
    description:
      "Fuites, entretien, isolation, gouttières, fenêtres de toit : les conseils de Jrenov, couvreur zingueur, classés par thème pour votre toiture en région lyonnaise.",
    path: "/blog",
  }),
};

type ListedPost = (typeof posts)[number] | Awaited<ReturnType<typeof publishedSitePosts>>[number] | RemotePost;

const editorialDate = (post: ListedPost) =>
  "editorialDate" in post && typeof post.editorialDate === "string" ? post.editorialDate : post.date;

// Les articles de l'Agent Blog (CODE-V OS) sont relus toutes les 15 minutes.
export const revalidate = 900;

/** Thèmes du blog : un article est classé sous la première prestation de lib/service-content.ts. */
const THEME_TITLES: Record<ServiceKey, string> = {
  "recherche-de-fuite": "Fuites et infiltrations",
  couverture: "Couverture, réparation et rénovation",
  zinguerie: "Gouttières et zinguerie",
  isolation: "Isolation de toiture",
  "fenetres-de-toit": "Fenêtres de toit",
  demoussage: "Entretien et démoussage",
};
const THEME_ORDER: ServiceKey[] = ["recherche-de-fuite", "couverture", "zinguerie", "isolation", "fenetres-de-toit", "demoussage"];

function PostCard({ post }: { post: ListedPost }) {
  return (
    <article className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
      {"cover" in post && post.cover && (
        <Link href={`/blog/${post.slug}`} className="-mx-6 -mt-6 block overflow-hidden rounded-t-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element -- photo de chantier ajoutée depuis l'espace admin */}
          <img src={post.cover.url} alt={post.cover.alt} loading="lazy" className="aspect-[16/9] w-full object-cover" />
        </Link>
      )}
      <div className="space-y-3">
        <div className="flex gap-4 text-xs text-slate-500">
          {"editorialDate" in post && typeof post.editorialDate === "string" ? (
            <time dateTime={frenchDateToIso(post.editorialDate)} className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Dossier du {post.editorialDate}
            </time>
          ) : (
            <time dateTime={frenchDateToIso(post.date)} className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Publié le {post.date}
            </time>
          )}
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.readTime}</span>
        </div>
        {"editorialDate" in post && typeof post.editorialDate === "string" && "topicMonth" in post && (
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Conseil pratique · {String(post.topicMonth)}</p>
        )}
        {"city" in post && post.city && (
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Chantier · {post.city}</p>
        )}
        <h3 className="text-xl font-bold text-slate-900 hover:text-amber-700 transition">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
      </div>
      <Link href={`/blog/${post.slug}`} className="text-xs font-extrabold text-amber-700 flex items-center gap-1 pt-2 border-t border-slate-100">
        Lire l&apos;article complet <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </article>
  );
}

export default async function BlogPage() {
  // Articles écrits dans l'espace admin et articles de l'Agent Blog : ajoutés à ceux déjà en ligne, triés ensemble par date.
  const adminPosts = await publishedSitePosts().catch(() => []);
  const knownSlugs = new Set([...posts, ...adminPosts].map((post) => post.slug));
  const agentPosts = (await remotePosts()).filter((post) => !knownSlugs.has(post.slug));
  const sortedPosts = [...posts, ...adminPosts, ...agentPosts].sort((a, b) =>
    (frenchDateToIso(editorialDate(b)) ?? "").localeCompare(frenchDateToIso(editorialDate(a)) ?? "")
  );

  // Les articles sans thème connu (espace admin, Agent Blog) restent en tête, du plus récent au plus ancien.
  const themeOf = (post: ListedPost) => ARTICLE_LINKS[post.slug]?.services[0];
  const latest = sortedPosts.filter((post) => !themeOf(post));
  const themes = THEME_ORDER.map((key) => ({
    key,
    title: THEME_TITLES[key],
    href: SERVICES.find((service) => service.key === key)?.href,
    posts: sortedPosts.filter((post) => themeOf(post) === key),
  })).filter((theme) => theme.posts.length > 0);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-amber-700 font-bold text-xs uppercase tracking-wider">Conseils d&apos;Artisan</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900">Conseils toiture et zinguerie d&apos;un couvreur lyonnais</h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Les conseils de Jrenov, couvreur zingueur basé à Décines-Charpieu, pour comprendre, entretenir et rénover
            votre toiture à Lyon et dans la région lyonnaise. Classés par thème, avec nos chantiers en exemple.
          </p>
        </div>

        <nav aria-label="Thèmes du blog" className="flex flex-wrap justify-center gap-2">
          {latest.length > 0 && (
            <a href="#recents" className="bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-700 text-slate-800 font-semibold text-sm px-4 py-2 rounded-full transition">
              Chantiers et actualités <span className="text-amber-700 font-bold">{latest.length}</span>
            </a>
          )}
          {themes.map((theme) => (
            <a key={theme.key} href={`#${theme.key}`} className="bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-700 text-slate-800 font-semibold text-sm px-4 py-2 rounded-full transition">
              {theme.title} <span className="text-amber-700 font-bold">{theme.posts.length}</span>
            </a>
          ))}
        </nav>

        {latest.length > 0 && (
          <section id="recents" aria-labelledby="recents-titre" className="space-y-6 scroll-mt-24">
            <h2 id="recents-titre" className="text-2xl font-extrabold text-slate-900 border-b border-slate-200 pb-3">Chantiers et actualités</h2>
            <div className="grid md:grid-cols-2 gap-8">
              {latest.map((post) => <PostCard key={post.slug} post={post} />)}
            </div>
          </section>
        )}

        {themes.map((theme) => (
          <section key={theme.key} id={theme.key} aria-labelledby={`${theme.key}-titre`} className="space-y-6 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
              <h2 id={`${theme.key}-titre`} className="text-2xl font-extrabold text-slate-900">{theme.title}</h2>
              {theme.href && (
                <Link href={theme.href} className="text-sm font-bold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1">
                  Notre prestation <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {theme.posts.map((post) => <PostCard key={post.slug} post={post} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
