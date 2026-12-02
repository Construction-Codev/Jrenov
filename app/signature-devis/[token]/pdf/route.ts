import { createServiceClient } from "@/lib/supabase/server";
import { loadSignature } from "@/lib/billing/signature";
import { documentPdf } from "@/lib/billing/store";

/** PDF du devis pour le destinataire du lien (copie signée une fois signé). */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = createServiceClient();
  const state = db ? await loadSignature(db, token) : null;
  if (!db || !state || (state.status !== "open" && state.status !== "signed")) return new Response("Lien invalide ou expiré", { status: 404 });
  try {
    const pdf = await documentPdf(db, state.doc, state.status === "signed" && state.doc.signedPdfPath ? "signed" : "original");
    const download = new URL(request.url).searchParams.get("telecharger");
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Devis_${state.doc.number}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Fichier indisponible", { status: 404 });
  }
}
