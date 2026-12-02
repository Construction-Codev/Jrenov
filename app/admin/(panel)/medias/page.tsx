import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { listMedia } from "@/lib/site-posts";
import { deleteMediaAction, mediaAltAction } from "@/app/admin/content-actions";
import { Alert, Card, EmptyState, PageHeader, btn, input } from "@/components/admin/ui";
import MediaUploader from "@/components/admin/content/MediaUploader";

export const metadata = { title: "Médias" };

const DONE: Record<string, string> = { texte: "Description enregistrée.", supprime: "Photo supprimée." };

export default async function MediasPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const query = await searchParams;
  const db = createServiceClient();
  const media = db ? await listMedia(db).catch(() => null) : null;
  const done = typeof query.fait === "string" ? DONE[query.fait] : undefined;
  const error = typeof query.erreur === "string" ? query.erreur.slice(0, 300) : undefined;
  return (
    <>
      <PageHeader title="Médias" description="Photos des chantiers à utiliser dans les articles du blog. Elles sont publiques une fois sur le site." />
      <div className="space-y-6">
        {done && <Alert tone="success">{done}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        <Card title="Ajouter des photos"><MediaUploader /></Card>
        {media === null ? (
          <Alert tone="warning">La photothèque n&apos;est pas encore activée (migration Supabase à appliquer).</Alert>
        ) : media.length === 0 ? (
          <EmptyState title="Aucune photo pour l'instant">Ajoutez les photos de vos chantiers ci-dessus.</EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((m) => (
              <li key={m.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element -- photo du stockage public, taille libre */}
                <img src={m.url} alt={m.alt} loading="lazy" className="aspect-[4/3] w-full bg-slate-100 object-cover" />
                <div className="space-y-2 p-3">
                  <p className="truncate text-xs text-slate-500">{m.filename} · {Math.round(m.sizeBytes / 1024)} Ko</p>
                  <form action={mediaAltAction} className="flex gap-2">
                    <input type="hidden" name="id" value={m.id} />
                    <input name="alt" defaultValue={m.alt} maxLength={200} placeholder="Description de la photo" className={input} aria-label="Description de la photo" />
                    <button type="submit" className={btn.secondary}>OK</button>
                  </form>
                  <form action={deleteMediaAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="text-xs font-semibold text-red-700 underline">Supprimer</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
