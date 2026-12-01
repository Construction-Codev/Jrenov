import { isAdmin } from "@/lib/admin/auth";
import { getMailboxConfig, isMailboxId } from "@/lib/admin/mailboxes";
import { MailboxError, getAttachment } from "@/lib/admin/mail-client";
import { contentDisposition, folderFromParam, uidFromParam } from "@/lib/admin/mail-format";

/**
 * Téléchargement d'une pièce jointe. Toujours servie en téléchargement
 * (octet-stream + nosniff) : un fichier reçu ne s'exécute jamais sur jrenov.com.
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
    const file = await getAttachment(config, folderFromParam(url.searchParams.get("dossier") ?? undefined), uid, index);
    return new Response(new Uint8Array(file.content), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": contentDisposition(file.filename),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    const status = error instanceof MailboxError && error.kind === "not_found" ? 404 : 502;
    return new Response("Pièce jointe indisponible", { status });
  }
}
