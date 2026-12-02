"use client";

import { useActionState, useMemo, useState } from "react";
import { Eye, Globe, Save, Undo2 } from "lucide-react";
import { savePostAction, type ContentState } from "@/app/admin/content-actions";
import { contentBlocks, readTime, slugify, type SiteMedia, type SitePost } from "@/lib/site-posts-model";
import ArticleContent from "@/components/ArticleContent";
import { Alert, Card, Field, btn, input } from "@/components/admin/ui";
import { submitWithoutReset } from "@/components/admin/submitWithoutReset";

const HELP = "Une ligne = un paragraphe. « ### Titre » pour un intertitre, « - » pour une liste, **gras**, [lien](/services/couverture).";

export default function ArticleForm({ post, media }: { post: SitePost; media: SiteMedia[] }) {
  const [state, action, pending] = useActionState<ContentState, FormData>(savePostAction, null);
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [slugTouched, setSlugTouched] = useState(post.status === "published" || !post.slug.startsWith("nouvel-article"));
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [content, setContent] = useState(post.content);
  const [cover, setCover] = useState(post.coverMediaId ?? "");
  const [gallery, setGallery] = useState<string[]>(post.gallery);
  const [preview, setPreview] = useState(false);
  const blocks = useMemo(() => contentBlocks(content), [content]);
  const published = post.status === "published";

  const toggle = (id: string) => setGallery((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id].slice(0, 24)));
  const effectiveSlug = slugTouched ? slug : slugify(title) || slug;

  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-6">
      <input type="hidden" name="id" value={post.id} />
      <input type="hidden" name="slug" value={effectiveSlug} />
      <input type="hidden" name="cover" value={cover} />
      {gallery.map((id) => <input key={id} type="hidden" name="gallery" value={id} />)}

      <Card title="Article">
        <div className="space-y-4">
          <Field label="Titre *"><input className={input} name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder="Réfection complète d'une toiture à Meyzieu" /></Field>
          <Field label="Adresse de l'article" hint={published ? "Changer l'adresse d'un article en ligne casse les liens déjà partagés." : "Proposée à partir du titre."}>
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <span className="shrink-0">jrenov.com/blog/</span>
              <input className={input} value={effectiveSlug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value) || e.target.value.toLowerCase()); }} maxLength={120} />
            </div>
          </Field>
          <Field label={`Résumé * (${excerpt.length}/400)`} hint="Affiché dans la liste du blog et repris par Google.">
            <textarea className={`${input} min-h-[80px]`} name="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={400} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Ville du chantier"><input className={input} name="city" defaultValue={post.city} maxLength={120} placeholder="Meyzieu" /></Field>
            <Field label="Auteur"><input className={input} name="author" defaultValue={post.author || "Jason Robba"} maxLength={80} /></Field>
            <Field label="Date de publication" hint="Vide : date du jour à la publication."><input className={input} type="date" name="publishedOn" defaultValue={post.publishedOn ?? ""} /></Field>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">Texte * · {blocks.length} paragraphe(s) · {readTime(content)} de lecture</span>
              <button type="button" onClick={() => setPreview((v) => !v)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A365E] underline"><Eye className="h-3.5 w-3.5" /> {preview ? "Modifier" : "Aperçu"}</button>
            </div>
            {preview ? (
              <div className="rounded-lg border border-slate-200 bg-white p-4"><ArticleContent blocks={blocks} /></div>
            ) : (
              <textarea className={`${input} min-h-[320px] font-mono text-[13px]`} name="content" value={content} onChange={(e) => setContent(e.target.value)} maxLength={60000} />
            )}
            {preview && <input type="hidden" name="content" value={content} />}
            <p className="mt-1 text-xs text-slate-500">{HELP}</p>
          </div>
        </div>
      </Card>

      <Card title="Photos" actions={<a href="/admin/medias" target="_blank" className="text-sm font-semibold text-[#1A365E] underline">Ajouter des photos</a>}>
        {media.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune photo dans la photothèque. Ajoutez-en dans Médias, puis rechargez cette page.</p>
        ) : (
          <>
            <p className="mb-3 text-xs text-slate-500">Cliquez sur « Couverture » pour la photo principale ; cochez les photos à montrer en galerie sous l&apos;article.</p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {media.map((m) => (
                <li key={m.id} className={`overflow-hidden rounded-xl ring-2 ${cover === m.id ? "ring-[#E0A030]" : gallery.includes(m.id) ? "ring-[#1A365E]" : "ring-slate-200"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- vignette du stockage public */}
                  <img src={m.url} alt={m.alt} loading="lazy" className="aspect-square w-full bg-slate-100 object-cover" />
                  <div className="flex flex-col gap-1 p-2 text-xs">
                    <button type="button" onClick={() => setCover(cover === m.id ? "" : m.id)} className={`rounded px-1.5 py-0.5 font-semibold ${cover === m.id ? "bg-[#E0A030] text-[#0F213B]" : "bg-slate-100 text-slate-700"}`}>{cover === m.id ? "★ Couverture" : "Couverture"}</button>
                    <label className="flex items-center gap-1"><input type="checkbox" checked={gallery.includes(m.id)} onChange={() => toggle(m.id)} /> Galerie</label>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Card title="Référencement (facultatif)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Titre pour Google" hint="Par défaut : le titre de l'article."><input className={input} name="seoTitle" defaultValue={post.seoTitle} maxLength={120} /></Field>
          <Field label="Description pour Google" hint="Par défaut : le résumé."><input className={input} name="seoDescription" defaultValue={post.seoDescription} maxLength={320} /></Field>
        </div>
      </Card>

      {state && "error" in state && <Alert tone="error">{state.error}</Alert>}
      {state && "message" in state && <Alert tone="success">{state.message}</Alert>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" name="intent" value="publish" disabled={pending} className={btn.gold}><Globe className="h-4 w-4" /> {published ? "Mettre à jour sur le site" : "Publier dans le blog"}</button>
        {!published && <button type="submit" name="intent" value="save" disabled={pending} className={btn.secondary}><Save className="h-4 w-4" /> Enregistrer le brouillon</button>}
        {published && <button type="submit" name="intent" value="unpublish" disabled={pending} className={btn.secondary}><Undo2 className="h-4 w-4" /> Retirer du site</button>}
      </div>
    </form>
  );
}
