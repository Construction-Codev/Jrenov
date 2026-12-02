import Link from "next/link";
import { ExternalLink, PenLine } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { listSitePosts } from "@/lib/site-posts";
import { frenchDate } from "@/lib/site-posts-model";
import { posts as localPosts } from "@/lib/content";
import { createPostAction } from "@/app/admin/content-actions";
import { Alert, Card, EmptyState, PageHeader, StatusBadge, btn } from "@/components/admin/ui";

export const metadata = { title: "Articles du blog" };

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const query = await searchParams;
  const db = createServiceClient();
  const list = db ? await listSitePosts(db).catch(() => null) : null;
  return (
    <>
      <PageHeader
        title="Articles du blog"
        description={`Vos articles s'ajoutent au blog du site, à côté des ${localPosts.length} articles déjà en ligne.`}
        actions={<>
          <a href="/blog" target="_blank" className={btn.secondary}><ExternalLink className="h-4 w-4" /> Voir le blog</a>
          <form action={createPostAction}><button type="submit" className={btn.gold}><PenLine className="h-4 w-4" /> Nouvel article</button></form>
        </>}
      />
      {query.fait === "supprime" && <div className="mb-4"><Alert tone="success">Article supprimé.</Alert></div>}
      {list === null ? (
        <Alert tone="warning">Les articles ne sont pas encore activés (migration Supabase à appliquer).</Alert>
      ) : list.length === 0 ? (
        <EmptyState title="Aucun article écrit depuis l'espace admin">Racontez un chantier ou donnez un conseil : l&apos;article paraîtra dans le blog du site dès que vous le publiez.</EmptyState>
      ) : (
        <Card>
          <ul className="divide-y divide-slate-100">
            {list.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <Link href={`/admin/articles/${p.id}`} className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-[#0F213B]">{p.title || "Sans titre"}</span>
                  <span className="block truncate text-xs text-slate-500">
                    /blog/{p.slug}{p.city ? ` · ${p.city}` : ""}{p.publishedOn ? ` · ${frenchDate(p.publishedOn)}` : ""}
                  </span>
                </Link>
                <span className="flex items-center gap-3">
                  <StatusBadge status={p.status === "published" ? { key: "published", label: "En ligne", tone: "green" } : { key: "draft", label: "Brouillon", tone: "slate" }} />
                  {p.status === "published" && <a href={`/blog/${p.slug}`} target="_blank" className="text-sm font-semibold text-[#1A365E] underline">Voir</a>}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
