import { describe, expect, it } from "vitest";
import { MIN_PASSWORD_LENGTH, SESSION_DURATION_MS, configuredPassword, createSessionToken, passwordMatches, verifySessionToken } from "@/lib/admin/session";

const PASSWORD = "un-mot-de-passe-solide";

describe("session admin", () => {
  it("refuse un mot de passe absent ou trop court", () => {
    expect(configuredPassword({})).toBeNull();
    expect(configuredPassword({ ADMIN_PASSWORD: "x".repeat(MIN_PASSWORD_LENGTH - 1) })).toBeNull();
    expect(configuredPassword({ ADMIN_PASSWORD: PASSWORD })).toBe(PASSWORD);
  });

  it("compare le mot de passe exactement", () => {
    expect(passwordMatches(PASSWORD, PASSWORD)).toBe(true);
    expect(passwordMatches(`${PASSWORD} `, PASSWORD)).toBe(false);
    expect(passwordMatches("", PASSWORD)).toBe(false);
  });

  it("accepte un jeton valide et refuse les jetons modifiés, expirés ou d'un autre mot de passe", () => {
    const now = Date.UTC(2026, 11, 1);
    const token = createSessionToken(PASSWORD, now);
    expect(verifySessionToken(token, PASSWORD, now + 1000)).toBe(true);
    expect(verifySessionToken(token, PASSWORD, now + SESSION_DURATION_MS + 1)).toBe(false);
    expect(verifySessionToken(token, "autre-mot-de-passe-long", now)).toBe(false);
    expect(verifySessionToken(token, null, now)).toBe(false);
    expect(verifySessionToken(undefined, PASSWORD, now)).toBe(false);
    const [version, expiry, signature] = token.split(".");
    expect(verifySessionToken(`${version}.${Number(expiry) + 1000}.${signature}`, PASSWORD, now)).toBe(false);
  });
});
