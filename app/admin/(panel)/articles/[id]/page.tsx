import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { getSitePost, listMedia } from "@/lib/site-posts";
import { deletePostAction } from "@/app/admin/content-actions";
import { PageHeader, StatusBadge, btn } from "@/components/admin/ui";
import ArticleForm from "@/components/admin/content/ArticleForm";
import { ConfirmButton } from "@/components/admin/billing/DocumentForms";

export const metadata = { title: "Article" };

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const db = createServiceClient();
  if (!db) notFound();
  const [post, media] = await Promise.all([getSitePost(db, id), listMedia(db).catch(() => [])]);
  if (!post) notFound();
  const published = post.status === "published";
  return (
    <>
      <PageHeader
        back={{ href: "/admin/articles", label: "Articles du blog" }}
        title={post.title || "Nouvel article"}
        description={published ? "En ligne dans le blog du site." : "Brouillon : invisible sur le site tant qu'il n'est pas publié."}
        actions={<>
          <StatusBadge status={published ? { key: "published", label: "En ligne", tone: "green" } : { key: "draft", label: "Brouillon", tone: "slate" }} />
          {published && <a href={`/blog/${post.slug}`} target="_blank" className={btn.secondary}><ExternalLink className="h-4 w-4" /> Voir sur le site</a>}
        </>}
      />
      <ArticleForm post={post} media={media} />
      <form action={deletePostAction} className="mt-8 border-t border-slate-200 pt-4">
        <input type="hidden" name="id" value={post.id} />
        <ConfirmButton className={btn.danger} message={published ? "Supprimer cet article ? Il disparaîtra du site." : "Supprimer ce brouillon ?"}>Supprimer l&apos;article</ConfirmButton>
      </form>
    </>
  );
}
