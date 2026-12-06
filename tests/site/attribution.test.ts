import { describe, expect, it } from "vitest";
import { readLanding, sanitizeAttribution } from "@/lib/attribution";
import { leadAttribution, leadPayload } from "@/lib/codev-os";

describe("origine des visites", () => {
  it("relève identifiant de clic, UTM, page d'arrivée sans paramètres et site précédent externe", () => {
    expect(
      readLanding("https://www.jrenov.com/couverture?gclid=Cj0KCQiA_abc-123&utm_source=google&utm_medium=cpc&email=x@y.fr", "https://www.google.fr/search?q=couvreur", "www.jrenov.com")
    ).toEqual({ landing_url: "https://www.jrenov.com/couverture", gclid: "Cj0KCQiA_abc-123", utm_source: "google", utm_medium: "cpc", referrer: "www.google.fr" });
    expect(readLanding("https://www.jrenov.com/devis", "https://jrenov.com/blog", "www.jrenov.com")).toEqual({ landing_url: "https://www.jrenov.com/devis" });
    expect(readLanding("https://www.jrenov.com/?gclid=<script>", "", "www.jrenov.com")).toEqual({ landing_url: "https://www.jrenov.com/" });
    expect(readLanding("pas une adresse", "", "www.jrenov.com")).toEqual({});
  });

  it("côté serveur : seuls les champs connus et bien formés passent, avec l'état du consentement", () => {
    expect(sanitizeAttribution({ gclid: "Cj0KCQiA_abc-123", landing_url: "https://evil.example/x", referrer: "javascript:alert(1)", nom: "Jean" })).toEqual({ gclid: "Cj0KCQiA_abc-123" });
    expect(leadAttribution({ utm_source: "gbp", ad_consent: "granted" })).toEqual({ utm_source: "gbp", ad_consent: "granted" });
    expect(leadAttribution({ ad_consent: "peut-être" })).toBeNull();
    expect(leadAttribution(null)).toBeNull();
  });

  it("l'origine est jointe à la demande transmise à CODE-V OS", () => {
    expect(
      leadPayload("devis", { nom: "Jean", telephone: "0612345678", email: "", message: "Fuite" }, null, { gclid: "Cj0KCQiA_abc-123", ad_consent: "denied" })
    ).toEqual({ name: "Jean", phone: "0612345678", subject: "Demande de devis", message: "Fuite", attribution: { gclid: "Cj0KCQiA_abc-123", ad_consent: "denied" } });
  });
});
