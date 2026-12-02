/** Règles du mot de passe de l'espace admin. */
export function passwordProblem(password: string, confirm: string): string | null {
  if (password.length < 12) return "12 caractères minimum.";
  if (password.length > 200) return "Mot de passe trop long.";
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) return "Au moins une minuscule, une majuscule et un chiffre.";
  if (password !== confirm) return "Les deux mots de passe ne correspondent pas.";
  return null;
}
