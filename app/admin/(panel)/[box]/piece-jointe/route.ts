import { isAdmin } from "@/lib/admin/auth";
import { getMailboxConfig, isMailboxId } from "@/lib/admin/mailboxes";
import { MailboxError, getAttachment } from "@/lib/admin/mail-client";
import { contentDisposition, folderFromParam, isPreviewable, uidFromParam } from "@/lib/admin/mail-format";

/**
 * Pièce jointe d'un message. Par défaut en téléchargement (octet-stream +
 * nosniff + CSP sandbox) : un fichier reçu ne s'exécute jamais sur jrenov.com.
 * `?apercu=1` affiche dans le navigateur les seules images et PDF.
 */
export async function GET(request: Request, { params }: { params: Promise<{ box: string }> }) {
  if (!(await isAdmin())) return new Response("Non autorisé", { status: 401 });
  const { box } = await params;
  const url = new URL(request.url);
  const uid = uidFromParam(url.searchParams.get("uid") ?? "");
  const index = Number(url.searchParams.get("i"));
  if (!isMailboxId(box) || !uid || !Number.isInteger(index) || index < 0 || index > 200) return new Response("Requête invalide", { status: 400 });
  const config = getMailboxConfig(box);
  if (!config) return new Response("Boîte non configurée", { status: 404 });
  try {
    const file = await getAttachment(config, folderFromParam(url.searchParams.get("dossier")), uid, index);
    const contentType = file.contentType.split(";")[0].trim();
    const preview = url.searchParams.get("apercu") === "1" && isPreviewable(contentType);
    const disposition = contentDisposition(file.filename);
    return new Response(new Uint8Array(file.content), {
      headers: {
        "Content-Type": preview ? contentType : "application/octet-stream",
        "Content-Disposition": preview ? disposition.replace(/^attachment/, "inline") : disposition,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=600",
        // La visionneuse PDF du navigateur ne fonctionne pas sous « sandbox ».
        "Content-Security-Policy": preview && contentType === "application/pdf"
          ? "default-src 'none'; object-src 'self'"
          : "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (error) {
    const status = error instanceof MailboxError && error.kind === "not_found" ? 404 : 502;
    return new Response("Pièce jointe indisponible", { status });
  }
}
