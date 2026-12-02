import { isAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { documentFilename } from "@/lib/billing/pdf";
import { documentPdf, getDocument } from "@/lib/billing/store";

/** PDF d'un document (original archivé, copie signée ou attestation), réservé à l'admin. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new Response("Non autorisé", { status: 401 });
  const db = createServiceClient();
  if (!db) return new Response("Base non configurée", { status: 503 });
  const { id } = await params;
  const doc = await getDocument(db, id).catch(() => null);
  if (!doc) return new Response("Introuvable", { status: 404 });
  const url = new URL(request.url);
  const version = url.searchParams.get("version");
  const variant = version === "signe" ? "signed" : version === "attestation" ? "proof" : "original";
  try {
    const pdf = await documentPdf(db, doc, variant);
    const base = documentFilename(doc).replace(/\.pdf$/, "");
    const filename = variant === "signed" ? `${base}_signe.pdf` : variant === "proof" ? `Attestation_signature_${doc.number}.pdf` : `${base}.pdf`;
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${url.searchParams.get("telecharger") ? "attachment" : "inline"}; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; object-src 'self'; frame-ancestors 'self'",
      },
    });
  } catch {
    return new Response("Fichier indisponible", { status: 404 });
  }
}
