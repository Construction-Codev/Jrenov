import { escapeHtml, escapeMultiline } from "@/lib/form-security/sanitize";
import { BUSINESS, PHONE_HREF, SITE_URL } from "@/lib/site";

/**
 * Gabarit des e-mails Jrenov, aux couleurs du site (bleu marine et or du logo).
 * Compatible messageries (Gmail, Outlook, Apple Mail, mobiles) : tableaux de
 * présentation, styles en ligne, 600 px de large, mode sombre pris en charge.
 * Toute valeur saisie passe par `esc` / `escapeMultiline` avant insertion.
 */

export const EMAIL_LOGO_PATH = "/email/logo-jrenov-144.png";

const C = {
  navy: "#1A365E",
  navyDeep: "#0F213B",
  gold: "#E0A030",
  goldSoft: "#FDF4E3",
  goldLine: "#F1D9A8",
  ink: "#0F172A",
  text: "#334155",
  muted: "#64748B",
  line: "#E2E8F0",
  page: "#F1F5F9",
  soft: "#F8FAFC",
  white: "#FFFFFF",
  onDark: "#FFFFFF",
  onDarkMuted: "#B6C2D4",
  onDarkSoft: "#8496AE",
  rule: "#2A4670",
  urgent: "#B91C1C",
  urgentSoft: "#FEF2F2",
} as const;

const FONT = "'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,'Helvetica Neue',Arial,sans-serif";

export type EmailContext = { siteUrl: string; logoUrl: string };

export function emailContext(logoUrl?: string): EmailContext {
  return { siteUrl: SITE_URL, logoUrl: logoUrl ?? `${SITE_URL}${EMAIL_LOGO_PATH}` };
}

/** Fragment déjà sûr (balisage écrit ici, jamais une saisie). */
type Safe = { html: string };
const safe = (html: string): Safe => ({ html });
const esc = (value: string) => safe(escapeHtml(value));
const join = (...parts: (Safe | false | null | undefined)[]) => safe(parts.filter((p): p is Safe => Boolean(p)).map((p) => p.html).join(""));

const HEAD_STYLES = `
  body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}
  img{-ms-interpolation-mode:bicubic;border:0;outline:none;text-decoration:none}
  body{margin:0!important;padding:0!important;width:100%!important}
  a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}
  @media only screen and (max-width:620px){
    .container{width:100%!important;max-width:100%!important}
    .px{padding-left:22px!important;padding-right:22px!important}
    .stack{display:block!important;width:100%!important;text-align:left!important}
    .stack-gap{padding-top:16px!important}
    .h1{font-size:25px!important;line-height:31px!important}
    .label-col{width:92px!important}
    .btn{width:100%!important}
    .btn a{display:block!important}
    .outer{padding:0!important}
  }
  @media (prefers-color-scheme:dark){
    .bg-page{background-color:#0B1220!important}
    .bg-card{background-color:#111A2B!important}
    .bg-soft{background-color:#16223A!important}
    .bg-gold{background-color:#2B2414!important;border-color:#5C4718!important}
    .t-strong{color:#F1F5F9!important}
    .t-body{color:#CBD5E1!important}
    .t-muted{color:#94A3B8!important}
    .t-brand{color:#F2C46D!important}
    .b-line{border-color:#25324A!important}
  }
`;

function header(ctx: EmailContext, label: string): Safe {
  return safe(`
<tr>
  <td class="bg-card px" bgcolor="${C.white}" style="background-color:${C.white};border-top:5px solid ${C.navy};padding:26px 40px 22px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td class="stack" valign="middle" style="vertical-align:middle">
          <a href="${ctx.siteUrl}" target="_blank" style="text-decoration:none">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="middle" style="vertical-align:middle;padding-right:12px">
                <img src="${escapeHtml(ctx.logoUrl)}" width="52" height="52" alt="Jrenov" style="display:block;width:52px;height:52px;border:0;font-family:${FONT};font-size:18px;font-weight:800;color:${C.navy}">
              </td>
              <td valign="middle" style="vertical-align:middle">
                <p class="t-strong" style="margin:0;font-family:${FONT};font-size:26px;line-height:26px;font-weight:900;letter-spacing:-0.5px;color:${C.navy}">RENOV<span style="color:${C.gold}">.</span></p>
                <p class="t-muted" style="margin:4px 0 0;font-family:${FONT};font-size:10px;line-height:14px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${C.muted}">Couverture &amp; Zinguerie · Est lyonnais</p>
              </td>
            </tr></table>
          </a>
        </td>
        <td class="stack stack-gap" align="right" valign="middle" style="vertical-align:middle;text-align:right">
          <span style="display:inline-block;border-radius:999px;background-color:${C.navy};padding:7px 14px;font-family:${FONT};font-size:11px;line-height:14px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${C.onDark};white-space:nowrap">${escapeHtml(label)}</span>
        </td>
      </tr>
    </table>
  </td>
</tr>
<tr><td height="4" bgcolor="${C.gold}" style="height:4px;background-color:${C.gold};font-size:0;line-height:0">&nbsp;</td></tr>`);
}

export function eyebrow(text: string): Safe {
  return safe(`<p class="t-brand" style="margin:0 0 10px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#B7791F">${escapeHtml(text)}</p>`);
}

export function heading(text: string): Safe {
  return safe(`<h1 class="h1 t-strong" style="margin:0 0 18px;font-family:${FONT};font-size:28px;line-height:34px;font-weight:800;letter-spacing:-0.3px;color:${C.ink}">${escapeHtml(text)}</h1>`);
}

export function paragraph(content: Safe | string, opts: { muted?: boolean; size?: number; spacing?: number } = {}): Safe {
  const size = opts.size ?? 16;
  const inner = typeof content === "string" ? escapeHtml(content) : content.html;
  return safe(`<p class="${opts.muted ? "t-muted" : "t-body"}" style="margin:0 0 ${opts.spacing ?? 16}px;font-family:${FONT};font-size:${size}px;line-height:${Math.round(size * 1.6)}px;color:${opts.muted ? C.muted : C.text}">${inner}</p>`);
}

export function strong(text: string): Safe {
  return safe(`<strong class="t-strong" style="color:${C.ink};font-weight:700">${escapeHtml(text)}</strong>`);
}

export function link(label: string, href: string): Safe {
  return safe(`<a href="${escapeHtml(href)}" target="_blank" style="color:${C.navy};font-weight:600;text-decoration:underline;word-break:break-word">${escapeHtml(label)}</a>`);
}

export function spacer(height: number): Safe {
  return safe(`<div style="height:${height}px;line-height:${height}px;font-size:0;mso-line-height-rule:exactly">&nbsp;</div>`);
}

/** Carte libellé / valeur, filet or à gauche. */
export function infoCard(rows: { label: string; value: Safe | string | null | undefined }[]): Safe {
  const visible = rows.filter((row) => row.value !== null && row.value !== undefined && row.value !== "");
  const body = visible.map((row, i) => {
    const value = typeof row.value === "string" ? escapeHtml(row.value) : row.value!.html;
    const pad = i === 0 ? 0 : 12;
    return `<tr>
      <td class="label-col t-muted" valign="top" width="120" style="width:120px;padding:${pad}px 12px 0 0;font-family:${FONT};font-size:12px;line-height:22px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${C.muted}">${escapeHtml(row.label)}</td>
      <td class="t-strong" valign="top" style="padding:${pad}px 0 0;font-family:${FONT};font-size:15px;line-height:22px;color:${C.ink};word-break:break-word">${value}</td>
    </tr>`;
  }).join("");
  return safe(`
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg-soft" bgcolor="${C.soft}" style="background-color:${C.soft};border-left:4px solid ${C.gold};border-radius:6px">
  <tr><td style="padding:20px 22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table></td></tr>
</table>`);
}

/** Message libre du visiteur : échappé, retours à la ligne conservés. */
export function messageBox(label: string, text: string): Safe {
  const content = text.trim() ? escapeMultiline(text) : `<em style="color:${C.muted}">Aucun message.</em>`;
  return safe(`
<p class="t-muted" style="margin:0 0 10px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${C.muted}">${escapeHtml(label)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="b-line" style="border:1px solid ${C.line};border-radius:8px">
  <tr><td class="t-body" style="padding:20px 22px;font-family:${FONT};font-size:15px;line-height:24px;color:${C.text};word-break:break-word">${content}</td></tr>
</table>`);
}

/** Bandeau d'alerte (urgence, rappel immédiat). */
export function alert(text: string): Safe {
  return safe(`
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.urgentSoft}" style="background-color:${C.urgentSoft};border:1px solid #FECACA;border-radius:8px">
  <tr><td style="padding:12px 16px;font-family:${FONT};font-size:14px;line-height:20px;font-weight:700;color:${C.urgent}">${escapeHtml(text)}</td></tr>
</table>`);
}

/** Encadré or mettant en valeur une information clé. */
export function highlight(label: string, value: Safe | string, note?: string): Safe {
  const inner = typeof value === "string" ? escapeHtml(value) : value.html;
  return safe(`
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg-gold" bgcolor="${C.goldSoft}" style="background-color:${C.goldSoft};border:1px solid ${C.goldLine};border-radius:8px">
  <tr><td style="padding:20px 22px">
    <p class="t-muted" style="margin:0 0 6px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.muted}">${escapeHtml(label)}</p>
    <p class="t-strong" style="margin:0;font-family:${FONT};font-size:24px;line-height:30px;font-weight:800;color:${C.navy}">${inner}</p>
    ${note ? `<p class="t-body" style="margin:8px 0 0;font-family:${FONT};font-size:14px;line-height:21px;color:${C.text}">${escapeHtml(note)}</p>` : ""}
  </td></tr>
</table>`);
}

/** Étapes numérotées (« ce qui se passe ensuite »). */
export function steps(items: { title: string; text: string }[]): Safe {
  const rows = items.map((item, i) => `<tr>
    <td valign="top" width="44" style="width:44px;padding:${i === 0 ? 0 : 14}px 0 0">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" width="30" height="30" bgcolor="${C.navy}" style="width:30px;height:30px;border-radius:15px;background-color:${C.navy};font-family:${FONT};font-size:14px;font-weight:800;color:${C.onDark}">${i + 1}</td></tr></table>
    </td>
    <td valign="top" style="padding:${i === 0 ? 0 : 14}px 0 0">
      <p class="t-strong" style="margin:4px 0 2px;font-family:${FONT};font-size:15px;line-height:21px;font-weight:700;color:${C.ink}">${escapeHtml(item.title)}</p>
      <p class="t-muted" style="margin:0;font-family:${FONT};font-size:14px;line-height:21px;color:${C.muted}">${escapeHtml(item.text)}</p>
    </td>
  </tr>`).join("");
  return safe(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`);
}

/** Bouton compatible Outlook ; `secondary` = contour bleu. */
export function button(label: string, href: string, secondary = false): Safe {
  const bg = secondary ? C.white : C.gold;
  const color = secondary ? C.navy : C.ink;
  const border = secondary ? `border:2px solid ${C.navy};` : "";
  return safe(`
<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn" style="border-collapse:separate;display:inline-table;margin:0 8px 8px 0">
  <tr><td align="center" bgcolor="${bg}" style="background-color:${bg};border-radius:8px;${border}mso-padding-alt:14px 26px">
    <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:800;color:${color};text-decoration:none;border-radius:8px;text-align:center">${escapeHtml(label)}</a>
  </td></tr>
</table>`);
}

export function signature(): Safe {
  return safe(`
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px">
  <tr>
    <td width="4" bgcolor="${C.gold}" style="width:4px;background-color:${C.gold};font-size:0;line-height:0">&nbsp;</td>
    <td style="padding:2px 0 2px 14px">
      <p class="t-body" style="margin:0;font-family:${FONT};font-size:15px;line-height:22px;color:${C.text}">À très bientôt,</p>
      <p class="t-strong" style="margin:2px 0 0;font-family:${FONT};font-size:18px;line-height:24px;font-weight:800;color:${C.navy}">L'équipe Jrenov</p>
      <p class="t-muted" style="margin:0;font-family:${FONT};font-size:13px;line-height:20px;color:${C.muted}">${escapeHtml(BUSINESS.founder)} · Couvreur zingueur</p>
    </td>
  </tr>
</table>`);
}

export type Audience = "visitor" | "team" | "customer" | "direct";

export const FOOTER_NOTICE: Record<Audience, string> = {
  visitor: "Ce message vous a été envoyé automatiquement à la suite de votre demande sur le site Jrenov.",
  team: "Notification automatique envoyée par le site jrenov.com à la suite d'une demande reçue en ligne.",
  customer: "Vous recevez ce message dans le cadre de votre projet avec Jrenov. Pour toute question, répondez simplement à cet e-mail.",
  direct: "Message personnel de l'équipe Jrenov. Pour nous répondre, il suffit de répondre à cet e-mail.",
};

const ADDRESS = `${BUSINESS.address.streetAddress}, ${BUSINESS.address.postalCode} ${BUSINESS.address.addressLocality}`;
const HOURS = "Du lundi au samedi, de 8h à 19h";

function footer(ctx: EmailContext, audience: Audience): Safe {
  const small = `font-family:${FONT};font-size:13px;line-height:21px;color:${C.onDarkMuted}`;
  const footLink = (label: string, href: string) => `<a href="${escapeHtml(href)}" target="_blank" style="color:${C.onDark};text-decoration:none">${escapeHtml(label)}</a>`;
  const host = new URL(ctx.siteUrl).host;
  return safe(`
<tr>
  <td bgcolor="${C.navy}" style="background-color:${C.navy};border-top:4px solid ${C.gold};padding:30px 40px 26px" class="px">
    <p style="margin:0;font-family:${FONT};font-size:20px;line-height:24px;font-weight:900;color:${C.onDark}">JRENOV<span style="color:${C.gold}">.</span></p>
    <p style="margin:4px 0 0;${small}">Couvreur zingueur à Décines-Charpieu · Est lyonnais et métropole de Lyon.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;border-top:1px solid ${C.rule}">
      <tr>
        <td class="stack" valign="top" width="55%" style="padding-top:16px;vertical-align:top">
          <p style="margin:0 0 6px;font-family:${FONT};font-size:11px;line-height:16px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:${C.gold}">Nous joindre</p>
          <p style="margin:0;${small}">${footLink(BUSINESS.phoneDisplay, PHONE_HREF)}<br>${footLink(BUSINESS.email, `mailto:${BUSINESS.email}`)}<br>${footLink(host, ctx.siteUrl)}</p>
        </td>
        <td class="stack stack-gap" valign="top" style="padding-top:16px;vertical-align:top">
          <p style="margin:0 0 6px;font-family:${FONT};font-size:11px;line-height:16px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:${C.gold}">Horaires</p>
          <p style="margin:0;${small}">${HOURS}<br>${escapeHtml(ADDRESS)}</p>
        </td>
      </tr>
    </table>
    <p style="margin:22px 0 0;padding-top:16px;border-top:1px solid ${C.rule};font-family:${FONT};font-size:12px;line-height:19px;color:${C.onDarkSoft}">${escapeHtml(FOOTER_NOTICE[audience])}</p>
  </td>
</tr>`);
}

/** Document complet prêt à l'envoi. */
export function layout(opts: { ctx: EmailContext; audience: Audience; title: string; preheader: string; label: string; content: Safe }): string {
  const { ctx, audience, title, preheader, label, content } = opts;
  return `<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(title)}</title>
<!--[if mso]><style>body,table,td,p,a,h1{font-family:Arial,sans-serif!important}</style><![endif]-->
<style>${HEAD_STYLES}</style>
</head>
<body class="bg-page" style="margin:0;padding:0;background-color:${C.page};word-spacing:normal">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${C.page}">${escapeHtml(preheader)}${"&#8199;&#847; ".repeat(40)}</div>
<div role="article" aria-roledescription="email" aria-label="${escapeHtml(title)}" lang="fr">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg-page" bgcolor="${C.page}" style="background-color:${C.page}">
  <tr>
    <td align="center" class="outer" style="padding:32px 12px">
      <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="container" style="width:600px;max-width:600px;margin:0 auto;border-radius:10px;overflow:hidden">
        ${header(ctx, label).html}
        <tr>
          <td class="bg-card px" bgcolor="${C.white}" style="background-color:${C.white};padding:36px 40px 36px">
            ${content.html}
          </td>
        </tr>
        ${footer(ctx, audience).html}
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr>
</table>
</div>
</body>
</html>`;
}

export function footerText(audience: Audience): string {
  return ["—", "Jrenov · Couvreur zingueur · Est lyonnais", BUSINESS.phoneDisplay, BUSINESS.email, SITE_URL, `${HOURS}`, ADDRESS, "", FOOTER_NOTICE[audience]].join("\n");
}

export { join, esc, type Safe };
