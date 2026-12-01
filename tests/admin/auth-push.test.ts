import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { adminEmails, isAdminEmail } from "@/lib/admin/admins";
import { passwordProblem } from "@/lib/admin/password";
import { addressOf, mailboxForRecipients, senderLabel, verifyResendSignature } from "@/lib/admin/inbound";
import { vapidKeys } from "@/lib/admin/push";
import { fromB64url, isAllowedPushEndpoint, vapidAuthorization } from "@/lib/admin/web-push";

describe("comptes admin", () => {
  it("n'autorise que les adresses listées", () => {
    const env = { ADMIN_EMAILS: " Jason@Jrenov.com, pas-une-adresse ; autre@exemple.fr" };
    expect(adminEmails(env)).toEqual(["jason@jrenov.com", "autre@exemple.fr"]);
    expect(isAdminEmail("JASON@jrenov.com", env)).toBe(true);
    expect(isAdminEmail("pirate@exemple.fr", env)).toBe(false);
    expect(isAdminEmail(undefined, env)).toBe(false);
    expect(isAdminEmail("jason@jrenov.com", {})).toBe(false);
  });

  it("exige un mot de passe solide", () => {
    expect(passwordProblem("court", "court")).toMatch(/12/);
    expect(passwordProblem("toutenminuscule1", "toutenminuscule1")).toMatch(/majuscule/);
    expect(passwordProblem("Solide-Toiture-2026", "Autre")).toMatch(/correspondent/);
    expect(passwordProblem("Solide-Toiture-2026", "Solide-Toiture-2026")).toBeNull();
  });
});

describe("notifications", () => {
  it("dérive des clés VAPID stables et valides de la clé secrète", () => {
    expect(vapidKeys({})).toBeNull();
    const a = vapidKeys({ SUPABASE_SECRET_KEY: "sb_secret_test" });
    const b = vapidKeys({ SUPABASE_SECRET_KEY: "sb_secret_test" });
    const c = vapidKeys({ SUPABASE_SECRET_KEY: "sb_secret_autre" });
    expect(a?.publicKey).toBe(b?.publicKey);
    expect(a?.publicKey).not.toBe(c?.publicKey);
    const pub = fromB64url(a!.publicKey);
    expect(pub.length).toBe(65);
    expect(pub[0]).toBe(4);
    expect(vapidAuthorization("https://fcm.googleapis.com/fcm/send/x", a!)).toMatch(/^vapid t=.+, k=/);
  });

  it("refuse les services de notification inconnus", () => {
    expect(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/abc")).toBe(true);
    expect(isAllowedPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
    expect(isAllowedPushEndpoint("https://exemple.fr/push")).toBe(false);
    expect(isAllowedPushEndpoint("http://fcm.googleapis.com/x")).toBe(false);
  });
});

describe("webhook de réception", () => {
  const secret = `whsec_${Buffer.from("0123456789abcdef0123456789abcdef").toString("base64")}`;
  const sign = (id: string, ts: string, body: string) =>
    `v1,${createHmac("sha256", Buffer.from(secret.slice(6), "base64")).update(`${id}.${ts}.${body}`).digest("base64")}`;

  it("vérifie la signature Svix et l'horodatage", () => {
    const now = Date.UTC(2026, 11, 1, 12);
    const ts = String(Math.floor(now / 1000));
    const body = '{"type":"email.received"}';
    expect(verifyResendSignature(body, { id: "msg_1", timestamp: ts, signature: sign("msg_1", ts, body) }, secret, now)).toBe(true);
    expect(verifyResendSignature(`${body} `, { id: "msg_1", timestamp: ts, signature: sign("msg_1", ts, body) }, secret, now)).toBe(false);
    expect(verifyResendSignature(body, { id: "msg_1", timestamp: ts, signature: sign("msg_1", ts, body) }, secret, now + 600_000)).toBe(false);
    expect(verifyResendSignature(body, { id: null, timestamp: ts, signature: "v1,x" }, secret, now)).toBe(false);
  });

  it("range la notification dans le bon onglet", () => {
    expect(mailboxForRecipients(["Jrenov <contact@jrenov.com>"], "contact@jrenov-pro.fr")).toBe("boite");
    expect(mailboxForRecipients(["CONTACT@jrenov-pro.fr"], "contact@jrenov-pro.fr")).toBe("prospection");
    expect(mailboxForRecipients(["contact@jrenov-pro.fr"], null)).toBe("boite");
    expect(addressOf("Paul <Paul@X.fr>")).toBe("paul@x.fr");
    expect(senderLabel('"Paul Martin" <paul@x.fr>')).toBe("Paul Martin");
    expect(senderLabel("paul@x.fr")).toBe("paul@x.fr");
  });
});
