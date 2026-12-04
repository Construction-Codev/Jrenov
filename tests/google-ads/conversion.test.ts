import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_STORAGE_KEY } from "@/lib/consent";
import {
  LEAD_CONVERSION_SEND_TO,
  buildUserData,
  normalizeEmail,
  normalizePhoneE164,
  readSubmissionId,
  trackLeadConversion,
} from "@/lib/google-ads";

// Navigateur simulé : localStorage en mémoire, gtag espionné. Aucune requête réelle.
function fakeWindow({ consent, gtag }: { consent?: string; gtag?: unknown }) {
  const store = new Map<string, string>(consent ? [[CONSENT_STORAGE_KEY, consent]] : []);
  const win = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    },
    gtag,
    dispatchEvent: () => true,
  };
  vi.stubGlobal("window", win);
  return win;
}

let counter = 0;
const newId = () => `test-submission-${++counter}`;

describe("trackLeadConversion", () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => vi.unstubAllGlobals());

  it("succès serveur + consentement : une conversion avec le bon send_to", () => {
    const gtag = vi.fn();
    fakeWindow({ consent: "granted", gtag });
    const id = newId();
    expect(trackLeadConversion(id)).toBe(true);
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith("event", "conversion", {
      send_to: LEAD_CONVERSION_SEND_TO,
      transaction_id: id,
    });
  });

  it("même soumission rappelée : aucun doublon ; nouvelle soumission : comptée", () => {
    const gtag = vi.fn();
    fakeWindow({ consent: "granted", gtag });
    const id = newId();
    trackLeadConversion(id);
    expect(trackLeadConversion(id)).toBe(false);
    expect(trackLeadConversion(newId())).toBe(true);
    expect(gtag).toHaveBeenCalledTimes(2);
  });

  it("sans identifiant serveur (échec, honeypot, réponse inattendue) : rien", () => {
    const gtag = vi.fn();
    fakeWindow({ consent: "granted", gtag });
    expect(trackLeadConversion(null)).toBe(false);
    expect(trackLeadConversion(undefined)).toBe(false);
    expect(trackLeadConversion("")).toBe(false);
    expect(gtag).not.toHaveBeenCalled();
  });

  it("consentement refusé ou absent : conversion sans cookie quand même (mode avancé)", () => {
    const gtag = vi.fn();
    fakeWindow({ consent: "denied", gtag });
    const refused = newId();
    expect(trackLeadConversion(refused)).toBe(true);
    fakeWindow({ gtag });
    const unknown = newId();
    expect(trackLeadConversion(unknown)).toBe(true);
    expect(gtag.mock.calls).toEqual([
      ["event", "conversion", { send_to: LEAD_CONVERSION_SEND_TO, transaction_id: refused }],
      ["event", "conversion", { send_to: LEAD_CONVERSION_SEND_TO, transaction_id: unknown }],
    ]);
  });

  it("balise absente (bloqueur) : ne lève pas", () => {
    fakeWindow({ consent: "granted" });
    expect(() => trackLeadConversion(newId())).not.toThrow();
    expect(trackLeadConversion(newId())).toBe(false);
  });

  it("gtag qui plante ou localStorage bloqué : ne lève pas", () => {
    fakeWindow({ consent: "granted", gtag: () => { throw new Error("blocked"); } });
    expect(trackLeadConversion(newId())).toBe(false);
    const gtag = vi.fn();
    vi.stubGlobal("window", { get localStorage() { throw new Error("denied"); }, gtag });
    expect(() => trackLeadConversion(newId(), { email: "client@example.fr" })).not.toThrow();
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("client@example.fr");
  });

  it("côté serveur (pas de window) : rien", () => {
    expect(trackLeadConversion(newId())).toBe(false);
  });
});

describe("suivi avancé des conversions (user_data)", () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => vi.unstubAllGlobals());

  it("normalise l'e-mail et le téléphone français au format E.164", () => {
    expect(normalizeEmail("  Jean.Dupont@Example.FR ")).toBe("jean.dupont@example.fr");
    expect(normalizeEmail("pas un email")).toBeNull();
    expect(normalizeEmail("")).toBeNull();
    expect(normalizePhoneE164("06 12 34 56 78")).toBe("+33612345678");
    expect(normalizePhoneE164("06.12.34.56.78")).toBe("+33612345678");
    expect(normalizePhoneE164("+33 6 12 34 56 78")).toBe("+33612345678");
    expect(normalizePhoneE164("+33 (0)6 12 34 56 78")).toBe("+33612345678");
    expect(normalizePhoneE164("0033612345678")).toBe("+33612345678");
    expect(normalizePhoneE164("12345")).toBeNull();
    expect(normalizePhoneE164(null)).toBeNull();
  });

  it("ne construit rien sans donnée exploitable", () => {
    expect(buildUserData()).toBeNull();
    expect(buildUserData({ email: "", phone: "abc" })).toBeNull();
    expect(buildUserData({ email: "", phone: "0612345678" })).toEqual({ phone_number: "+33612345678" });
  });

  it("consentement accepté : user_data est défini juste avant la conversion", () => {
    const gtag = vi.fn();
    fakeWindow({ consent: "granted", gtag });
    const id = newId();
    expect(trackLeadConversion(id, { email: "Client@Example.fr", phone: "06 12 34 56 78" })).toBe(true);
    expect(gtag.mock.calls).toEqual([
      ["set", "user_data", { email: "client@example.fr", phone_number: "+33612345678" }],
      ["event", "conversion", { send_to: LEAD_CONVERSION_SEND_TO, transaction_id: id }],
    ]);
  });

  it("consentement refusé ou absent : conversion sans aucune donnée personnelle", () => {
    const gtag = vi.fn();
    fakeWindow({ consent: "denied", gtag });
    expect(trackLeadConversion(newId(), { email: "client@example.fr", phone: "0612345678" })).toBe(true);
    fakeWindow({ gtag });
    expect(trackLeadConversion(newId(), { email: "client@example.fr", phone: "0612345678" })).toBe(true);
    expect(gtag.mock.calls.every(([command]) => command === "event")).toBe(true);
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/client@example|33612345678|0612345678/);
  });
});

describe("readSubmissionId", () => {
  it("lit l'identifiant d'un envoi réel", async () => {
    expect(await readSubmissionId(Response.json({ success: true, submissionId: "abc" }))).toBe("abc");
  });

  it("faux succès honeypot ou corps invalide : null", async () => {
    expect(await readSubmissionId(Response.json({ success: true }))).toBeNull();
    expect(await readSubmissionId(new Response("pas du json"))).toBeNull();
  });
});
