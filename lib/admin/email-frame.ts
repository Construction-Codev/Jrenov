/**
 * Document autonome affiché dans une iframe `sandbox` (sans `allow-scripts`)
 * pour montrer un e-mail comme dans une messagerie.
 *
 * - CSP : rien ne se charge par défaut ; les images intégrées sont déjà en data: ;
 *   les images distantes (pixels de suivi possibles) seulement à la demande.
 * - Historique cité (Gmail, Apple Mail, Outlook, Thunderbird) replié par défaut,
 *   dépliable sans JavaScript (case à cocher + CSS).
 * Fonction pure, utilisable côté client comme côté serveur.
 */

const QUOTE_HINT = /gmail_quote|<blockquote|divRplyFwdMsg|moz-cite-prefix|yahoo_quoted|appendonsend/i;

const QUOTE_SELECTORS = [
  ".gmail_quote", ".gmail_extra", "blockquote[type=\"cite\"]", ".yahoo_quoted",
  "#divRplyFwdMsg", "#divRplyFwdMsg ~ *", "#appendonsend ~ *", ".moz-cite-prefix", ".moz-cite-prefix ~ blockquote",
];

export function hasQuotedHistory(html: string): boolean {
  return QUOTE_HINT.test(html);
}

export function hasRemoteImages(html: string): boolean {
  return /<img\b[^>]*\bsrc\s*=\s*["']?https?:|url\(\s*["']?https?:/i.test(html);
}

export function buildEmailSrcdoc(html: string, options: { allowRemoteImages?: boolean } = {}): string {
  const img = options.allowRemoteImages ? "data: https:" : "data:";
  const csp = `default-src 'none'; style-src 'unsafe-inline'; img-src ${img}; font-src data:; form-action 'none'; base-uri 'none'`;
  const collapse = hasQuotedHistory(html);
  const hidden = QUOTE_SELECTORS.map((s) => `#jr-q:not(:checked) ~ .jr-mail ${s}`).join(",\n");

  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<base target="_blank">
<style>
html,body{margin:0;padding:0;background:#fff}
body{padding:12px;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#1f1f1f;overflow-wrap:anywhere}
.jr-mail img{max-width:100%;height:auto}
.jr-mail table{max-width:100%}
#jr-q{position:absolute;opacity:0;pointer-events:none}
.jr-toggle{display:inline-block;margin-top:8px;padding:0 8px;border-radius:8px;background:#e8eaed;color:#444;font:bold 14px/20px Arial,sans-serif;letter-spacing:2px;cursor:pointer;user-select:none}
#jr-q:checked ~ .jr-toggle{display:none}
${collapse ? `${hidden}{display:none!important}` : ""}
</style></head><body>${collapse ? "<input type=\"checkbox\" id=\"jr-q\" aria-label=\"Afficher l'historique\">" : ""}<div class="jr-mail">${html}</div>${collapse ? "<label for=\"jr-q\" class=\"jr-toggle\" title=\"Afficher l'historique\">•••</label>" : ""}</body></html>`;
}
