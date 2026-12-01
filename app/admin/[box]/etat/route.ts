import { isAdmin } from "@/lib/admin/auth";
import { getMailboxConfig, isMailboxId } from "@/lib/admin/mailboxes";
import { inboxState } from "@/lib/admin/mail-client";

/** État léger de la réception (non lus + empreinte) pour la mise à jour automatique. */
export async function GET(_request: Request, { params }: { params: Promise<{ box: string }> }) {
  if (!(await isAdmin())) return Response.json({ error: "unauthorized" }, { status: 401 });
  const { box } = await params;
  const config = isMailboxId(box) ? getMailboxConfig(box) : null;
  if (!config) return Response.json({ error: "not_configured" }, { status: 404 });
  try {
    return Response.json(await inboxState(config), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
