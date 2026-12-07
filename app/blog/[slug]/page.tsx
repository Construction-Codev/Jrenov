import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { notFound } from "next/navigation";
import Link from "next/link";
import { posts, frenchDateToIso } from "@/lib/content";
import { publishedSitePost, publishedSitePosts } from "@/lib/site-posts";
import ArticleContent from "@/components/ArticleContent";
import ArticleServiceLinks from "@/components/ArticleServiceLinks";
import JsonLd from "@/components/JsonLd";
import { blogPostingJsonLd } from "@/lib/structured-data";
import { Calendar, Clock, ArrowLeft, User } from "lucide-react";
import { remotePost } from "@/lib/codev-os";
import { RealisationCompactCard } from "@/components/RealisationCard";
import { realisationsForArticle } from "@/lib/realisation-index";

type Props = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 900;

export async function generateStaticParams() {
  const adminPosts = await publishedSitePosts().catch(() => []);
  return [...posts, ...adminPosts].map((post) => ({
    slug: post.slug,
  }));
}

/** Article déjà en ligne, sinon article publié depuis l'espace admin, sinon par l'Agent Blog (CODE-V OS). */
async function findPost(slug: string) {
  return (
    posts.find((p) => p.slug === slug) ??
    (await publishedSitePost(slug).catch(() => undefined)) ??
    (await remotePost(slug)) ??
    undefined
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) return {};

  return pageMetadata({
    title: ("seoTitle" in post && post.seoTitle) || post.title,
    description: ("seoDescription" in post && post.seoDescription) || post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await findPost(slug);

  if (!post) notFound();
  const adminPost = "source" in post ? post : null;
  const relatedProjects = adminPost ? [] : realisationsForArticle(post.slug, 3);

  return (
    <article className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <JsonLd data={blogPostingJsonLd({ ...post, datePublished: frenchDateToIso(post.date) })} />
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-sm space-y-8">
        <Link href="/blog" className="inline-flex items-center gap-2 text-xs font-bold text-amber-600 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Retour aux articles
        </Link>

        <div className="space-y-4">
          {"editorialDate" in post && typeof post.editorialDate === "string" && (
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Dossier daté du {post.editorialDate}
            </p>
          )}
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">{post.title}</h1>
          <div className="flex gap-4 text-xs text-slate-500 border-y border-slate-100 py-3">
            <span className="flex items-center gap-1"><User className="w-4 h-4 text-amber-500" />{post.author}</span>
            <time dateTime={frenchDateToIso(post.date)} className="flex items-center gap-1"><Calendar className="w-4 h-4 text-amber-500" />Publié le {post.date}</time>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-amber-500" />Temps de lecture : {post.readTime}</span>
          </div>
        </div>

        {adminPost?.cover && (
          // eslint-disable-next-line @next/next/no-img-element -- photo de chantier ajoutée depuis l'espace admin
          <img src={adminPost.cover.url} alt={adminPost.cover.alt} className="w-full rounded-2xl object-cover" />
        )}
        {adminPost?.city && <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Chantier réalisé à {adminPost.city}</p>}

        <ArticleContent blocks={post.content} />

        {adminPost && adminPost.photos.length > 0 && (
          <section aria-label="Photos du chantier" className="grid gap-3 sm:grid-cols-2">
            {adminPost.photos.map((photo) => (
              // eslint-disable-next-line @next/next/no-img-element -- photo de chantier ajoutée depuis l'espace admin
              <img key={photo.url} src={photo.url} alt={photo.alt} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
            ))}
          </section>
        )}

        {relatedProjects.length > 0 && (
          <section aria-labelledby="chantiers-titre" className="space-y-4 border-t border-slate-200 pt-6">
            <div className="space-y-1">
              <h2 id="chantiers-titre" className="text-lg font-bold text-slate-900">Exemples de chantiers réalisés</h2>
              <p className="text-sm text-slate-600">
                Des interventions que nous avons menées dans la région lyonnaise, en lien avec ce sujet.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedProjects.map((item) => (
                <RealisationCompactCard key={item.slug} item={item} />
              ))}
            </div>
          </section>
        )}

        <ArticleServiceLinks slug={post.slug} />
      </div>
    </article>
  );
}