import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";

/** Retour des liens e-mail Supabase (mot de passe oublié, invitation). */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const nextParam = url.searchParams.get("next") ?? "/admin";
  // Redirection interne uniquement (pas d'open redirect).
  const next = /^\/admin(\/[a-z0-9/-]*)?$/.test(nextParam) ? nextParam : "/admin";

  const supabase = await createSessionClient();
  let ok = false;
  if (supabase && code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (supabase && tokenHash && type) ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  return NextResponse.redirect(new URL(ok ? next : "/admin/connexion?erreur=lien", url.origin));
}
