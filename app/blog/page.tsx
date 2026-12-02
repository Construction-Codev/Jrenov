import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { posts, frenchDateToIso } from "@/lib/content";
import { publishedSitePosts } from "@/lib/site-posts";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { remotePosts, type RemotePost } from "@/lib/codev-os";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Blog toiture : conseils d'un couvreur de l'Est lyonnais",
    description:
      "Fuites, entretien, isolation, gouttières, fenêtres de toit : les conseils de Jrenov, couvreur à Décines-Charpieu, pour votre toiture dans la métropole lyonnaise.",
    path: "/blog",
  }),
};

type ListedPost = (typeof posts)[number] | Awaited<ReturnType<typeof publishedSitePosts>>[number] | RemotePost;

const editorialDate = (post: ListedPost) =>
  "editorialDate" in post && typeof post.editorialDate === "string" ? post.editorialDate : post.date;

// Les articles de l'Agent Blog (CODE-V OS) sont relus toutes les 15 minutes.
export const revalidate = 900;

export default async function BlogPage() {
  // Articles écrits dans l'espace admin et articles de l'Agent Blog : ajoutés à ceux déjà en ligne, triés ensemble par date.
  const adminPosts = await publishedSitePosts().catch(() => []);
  const knownSlugs = new Set([...posts, ...adminPosts].map((post) => post.slug));
  const agentPosts = (await remotePosts()).filter((post) => !knownSlugs.has(post.slug));
  const sortedPosts = [...posts, ...adminPosts, ...agentPosts].sort((a, b) =>
    (frenchDateToIso(editorialDate(b)) ?? "").localeCompare(frenchDateToIso(editorialDate(a)) ?? "")
  );
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-amber-600 font-bold text-xs uppercase tracking-wider">Conseils d&apos;Artisan</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900">Le Blog Toiture & Zinguerie</h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Les conseils de Jrenov, couvreur basé à Décines-Charpieu, pour comprendre, entretenir et rénover votre
            toiture dans l&apos;Est lyonnais et la métropole de Lyon.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {sortedPosts.map((post) => (
            <article key={post.slug} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
              {"cover" in post && post.cover && (
                <Link href={`/blog/${post.slug}`} className="-mx-6 -mt-6 block overflow-hidden rounded-t-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element -- photo de chantier ajoutée depuis l'espace admin */}
                  <img src={post.cover.url} alt={post.cover.alt} loading="lazy" className="aspect-[16/9] w-full object-cover" />
                </Link>
              )}
              <div className="space-y-3">
                <div className="flex gap-4 text-xs text-slate-400">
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
                <h2 className="text-xl font-bold text-slate-900 hover:text-amber-600 transition">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
              </div>
              <Link href={`/blog/${post.slug}`} className="text-xs font-extrabold text-amber-600 flex items-center gap-1 pt-2 border-t border-slate-100">
                Lire l&apos;article complet <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}