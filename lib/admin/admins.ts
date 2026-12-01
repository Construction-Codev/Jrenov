/** Comptes autorisés dans l'espace admin : adresses listées dans ADMIN_EMAILS (séparées par des virgules). */
export function adminEmails(env: Record<string, string | undefined> = process.env): string[] {
  return (env.ADMIN_EMAILS ?? "")
    .split(/[,;\s]+/)
    .map((email) => email.trim().toLowerCase())
    .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

export function isAdminEmail(email: string | null | undefined, env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(email) && adminEmails(env).includes(String(email).toLowerCase());
}
