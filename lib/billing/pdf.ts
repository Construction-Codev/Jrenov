import { jsPDF } from "jspdf";
import { autoTable, type Table, type UserOptions } from "jspdf-autotable";
import { JRENOV_PDF_LOGO } from "@/lib/billing/logo-data";
import {
  PDF_TITLES, frDate, lineCents, money, paymentConditions, pdfDate, unitMoney, vatBreakdown,
  type BillingDocument, type BillingSettings, type Issuer,
} from "@/lib/billing/model";

/**
 * Rendu PDF des devis et factures : même mise en page que Logifa
 * (utils/buildDocumentPdf.ts) — logo et identité à gauche, titre, numéro et date
 * à droite, cadre CLIENT, tableau Désignation / Quantité / PU / TVA / Montant HT,
 * encadrés « Conditions de paiement » et totaux, « Bon pour accord » sur les devis.
 */

type TablePdf = jsPDF & { lastAutoTable: Table & { finalY: number } };

export interface ElectronicAcceptance { mention: string; place: string; date: string; signer: string; signedAt: string; proofId: string }

export interface PdfContext {
  settings: BillingSettings;
  /** Devis d'origine (facture, acompte) ou facture annulée (avoir). */
  source?: { kind: BillingDocument["kind"]; number: string; docDate: string; totalTtcCents: number } | null;
  /** Acomptes déjà facturés, déduits sur la facture finale. */
  deductions?: { number: string; docDate: string; ttcCents: number }[];
  acceptance?: ElectronicAcceptance;
  /** Aperçu d'un brouillon (mention en filigrane, pas de numéro). */
  preview?: boolean;
}

export function documentFilename(doc: Pick<BillingDocument, "kind" | "number">): string {
  const base = doc.kind === "devis" ? "Devis" : doc.kind === "acompte" ? "Facture_acompte" : doc.kind === "avoir" ? "Avoir" : "Facture";
  return `${base}${doc.number ? `_${doc.number}` : "_apercu"}.pdf`;
}

export function buildDocumentPdf(doc: BillingDocument, ctx: PdfContext): Uint8Array {
  const issuer: Issuer = doc.issuer ?? ctx.settings.issuer;
  const franchise = ctx.settings.taxRegime === "franchise";
  const kind = doc.kind;
  const pdf = new jsPDF("p", "mm", "a4") as TablePdf;
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const usableWidth = 180;
  const tableLeft = 40 / pdf.internal.scaleFactor;
  const pageTop = tableLeft;
  const contentBottom = height - 20;
  const brand = issuer.color || "#102377";
  const border = "#c7c7c7";
  const title = PDF_TITLES[kind];
  pdf.setProperties({ title: `${title}${doc.number ? ` ${doc.number}` : ""}`, author: issuer.name, creator: "Jrenov" });

  // En-tête : logo, identité de l'entreprise.
  const logo = pdf.getImageProperties(JRENOV_PDF_LOGO);
  const scale = Math.min(35 / logo.width, 35 / logo.height);
  pdf.addImage(JRENOV_PDF_LOGO, "PNG", margin + (35 - logo.width * scale) / 2, 10 + (35 - logo.height * scale) / 2, logo.width * scale, logo.height * scale, undefined, "FAST");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(brand);
  const nameLines = pdf.splitTextToSize(issuer.name, 78) as string[];
  pdf.text(nameLines, 60, 18);
  pdf.setFontSize(9);
  pdf.setTextColor(0);
  let companyY = 24 + (nameLines.length - 1) * 6;
  const drawCompanyLine = (text: string) => {
    const lines = pdf.splitTextToSize(text, 78) as string[];
    pdf.text(lines, 60, companyY);
    companyY += lines.length * 5;
  };
  const legal = [issuer.legalName, issuer.manager && `Dirigeant : ${issuer.manager}`].filter((l): l is string => Boolean(l));
  for (const line of legal) drawCompanyLine(line);
  if (!legal.length) companyY += 5;
  drawCompanyLine(issuer.address);
  drawCompanyLine(issuer.cityZip);
  companyY += 5;
  if (issuer.phone) drawCompanyLine(`Tel : ${issuer.phone}`);
  if (issuer.email) drawCompanyLine(issuer.email);
  if (issuer.siret) drawCompanyLine(`SIRET : ${issuer.siret}`);
  if (issuer.siren) drawCompanyLine(`SIREN : ${issuer.siren}`);
  if (issuer.vatNumber) drawCompanyLine(`N° TVA : ${issuer.vatNumber}`);
  if (issuer.insurance) drawCompanyLine(`Police d’assurance n° ${issuer.insurance}`);

  pdf.setFontSize(kind === "acompte" ? 12 : 18);
  pdf.setTextColor(brand);
  pdf.text(title, width - margin, 20, { align: "right" });
  pdf.setTextColor(0);
  pdf.setFontSize(10);
  const numbers = doc.number ? (pdf.splitTextToSize(`N° : ${doc.number}`, 55) as string[]) : [];
  if (numbers.length) pdf.text(numbers, width - margin, 27, { align: "right" });
  const dateY = 33 + Math.max(0, numbers.length - 1) * 4.5;
  pdf.text(`Date : ${pdfDate(doc.docDate)}`, width - margin, dateY, { align: "right" });

  // Cadre client.
  const c = doc.client;
  const clientTop = Math.max(60, companyY, dateY + 8);
  const sameWork = !c.workAddress.trim() || c.workAddress.trim().toLowerCase() === `${c.street} ${c.cityZip}`.trim().toLowerCase();
  const clientRows: string[][] = [
    ["Nom :", c.name], ["Adresse :", c.street], ["Code postal et ville :", c.cityZip],
    ...(c.contact ? [["Contact :", c.contact]] : []),
    ...(c.siren ? [["SIREN client :", c.siren]] : []),
    ...(c.vatNumber ? [["N° TVA client :", c.vatNumber]] : []),
    ["Téléphone :", c.phone || "-"], ["Email :", c.email || "-"],
    ...(kind === "avoir" && sameWork ? [] : [["Lieu de l'intervention :", sameWork ? (c.workAddress || "-") : c.workAddress]]),
  ];
  const clientPadding = { top: 1.7, bottom: 0.84, left: 5, right: 5 };
  const defaults: UserOptions = {
    margin: { top: pageTop, bottom: kind === "devis" ? pageTop : 20, left: tableLeft, right: width - tableLeft - usableWidth },
    tableWidth: usableWidth,
    styles: { font: "helvetica", fontSize: 9, cellPadding: 3, overflow: "linebreak", textColor: "#505050", lineColor: border, lineWidth: 0.2 },
    headStyles: { fillColor: brand, textColor: "#ffffff", fontStyle: "bold", halign: "center", lineWidth: 0 },
  };
  autoTable(pdf, {
    ...defaults, startY: clientTop, tableWidth: usableWidth,
    margin: { top: pageTop, bottom: 20, left: margin, right: margin }, theme: "plain", tableLineWidth: 0,
    head: [[{ content: "CLIENT", colSpan: 2 }]], body: clientRows,
    styles: { ...defaults.styles, fontSize: 11, textColor: 0, lineWidth: 0, cellPadding: clientPadding },
    headStyles: { fillColor: false, textColor: brand, fontStyle: "bold", halign: "left" },
    columnStyles: { 0: { cellWidth: 50, fontStyle: "bold", cellPadding: { ...clientPadding, right: 0 } }, 1: { cellWidth: 130, cellPadding: { ...clientPadding, left: 0 } } },
    didDrawPage: (data) => {
      const top = data.pageNumber === 1 ? clientTop : pageTop;
      pdf.setDrawColor(border);
      pdf.setLineWidth(0.2);
      pdf.rect(margin, top, usableWidth, Math.min(height - 18, data.cursor!.y + 3) - top, "S");
    },
  });
  pdf.lastAutoTable.finalY += 3;

  // Référence au document d'origine.
  const reference = ctx.source
    ? kind === "avoir"
      ? `Avoir sur la facture ${ctx.source.number} du ${pdfDate(ctx.source.docDate)} — montant de la facture : ${money(ctx.source.totalTtcCents)} TTC. Annule et remplace cette facture.`
      : `${kind === "acompte" ? "Acompte" : "Facture définitive"} sur devis ${ctx.source.number} du ${pdfDate(ctx.source.docDate)} — total du devis : ${money(ctx.source.totalTtcCents)} TTC`
    : "";
  if (reference) {
    autoTable(pdf, { ...defaults, startY: pdf.lastAutoTable.finalY + 6, theme: "plain", body: [[reference]], styles: { ...defaults.styles, fontSize: 10, cellPadding: 3, fontStyle: "bold", textColor: 0, lineWidth: 0 } });
  }
  if (doc.serviceDate && kind !== "devis") {
    autoTable(pdf, { ...defaults, startY: pdf.lastAutoTable.finalY + 2, theme: "plain", body: [[`Date de prestation / livraison : ${pdfDate(doc.serviceDate)}`]], styles: { ...defaults.styles, lineWidth: 0, cellPadding: 1 } });
  }

  // Tableau des prestations.
  const headers = franchise ? ["Désignation", "Quantité", "PU", "Montant HT"] : ["Désignation", "Quantité", "PU", "TVA", "Montant HT"];
  const widths = franchise ? [0.5, 0.15, 0.15, 0.2] : [0.4, 0.15, 0.15, 0.1, 0.2];
  const body: NonNullable<UserOptions["body"]> = [];
  for (const line of doc.lines) {
    if (line.type === "title") {
      body.push([{ content: line.name, colSpan: headers.length, styles: { fontStyle: "bold", textColor: brand, fillColor: "#f5f5f5" } }]);
      continue;
    }
    const ht = lineCents(line, franchise).ht;
    const qty = `${line.quantity} ${line.unit}`;
    body.push(franchise ? [line.name, qty, unitMoney(line.price), money(ht)] : [line.name, qty, unitMoney(line.price), `${line.tva.replace(".", ",")} %`, money(ht)]);
  }
  autoTable(pdf, {
    ...defaults, startY: pdf.lastAutoTable.finalY + 10, head: [headers], body, theme: "grid", rowPageBreak: "avoid",
    styles: { ...defaults.styles, fontSize: 9, cellPadding: 3 },
    columnStyles: Object.fromEntries(widths.map((ratio, i) => [i, { cellWidth: usableWidth * ratio, halign: i === 0 ? "left" : "center" }])),
  });

  // Totaux.
  const summary: [string, string][] = [["Total HT", money(doc.totalHtCents)]];
  if (!franchise) {
    const breakdown = vatBreakdown(doc.lines);
    if (breakdown.length > 1) for (const b of breakdown) summary.push([`TVA ${b.rate.replace(".", ",")} %`, money(b.tva)]);
    else summary.push(["TVA", money(doc.totalTvaCents)]);
  }
  summary.push(["TOTAL TTC", money(doc.totalTtcCents)]);
  const deducted = doc.status === "draft" ? (ctx.deductions ?? []).reduce((sum, d) => sum + d.ttcCents, 0) : doc.deductedCents;
  if (kind === "facture" && deducted > 0) {
    for (const d of ctx.deductions ?? []) summary.push([`Acompte ${d.number} du ${pdfDate(d.docDate)}`, money(-d.ttcCents)]);
    summary.push(["TOTAL À RÉGLER", money(doc.totalTtcCents - deducted)]);
  }
  if ((kind === "facture" || kind === "acompte") && doc.paidCents > 0 && doc.status !== "cancelled") {
    summary.push(["Déjà réglé", money(doc.paidCents)], ["Reste à payer", money(Math.max(0, doc.totalTtcCents - deducted - doc.paidCents))]);
  }

  const observations = doc.observations.trim();
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  const observationHeight = observations ? 20 + (pdf.splitTextToSize(observations, usableWidth - 6) as string[]).length * 3.8 : 0;
  const terms = paymentConditions(doc, ctx.settings);
  type FinancialLine = { text: string; offset: number; size: number; bold: boolean; color: string };
  const left: FinancialLine[] = [{ text: kind === "avoir" ? "Conditions :" : "Conditions de paiement :", offset: 8, size: 10, bold: true, color: "#000000" }];
  let offset = 14;
  pdf.setFontSize(10);
  for (const term of terms) {
    for (const text of pdf.splitTextToSize(`• ${term}`, 74) as string[]) {
      left.push({ text, offset, size: 10, bold: false, color: "#000000" });
      offset += 5;
    }
  }
  const right: FinancialLine[] = [];
  const wide = kind === "devis";
  offset = 8;
  for (const [label, amount] of summary) {
    const total = label === "TOTAL TTC" || label === "TOTAL À RÉGLER";
    const essential = total || label === "Reste à payer";
    if (total && right.length) offset += 2;
    const size = total ? 12 : essential ? 11 : 10;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(size);
    for (const text of pdf.splitTextToSize(`${label} : ${amount.replace(/ /g, " ")}`, wide ? 82 : 66) as string[]) {
      right.push({ text, offset, size, bold: true, color: total ? brand : "#000000" });
      offset += 5;
    }
    offset += 2;
  }
  if (franchise) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    right.push({ text: "TVA non applicable, art. 293 B du CGI", offset, size: 9, bold: false, color: "#000000" });
    offset += 5;
  } else if (!ctx.settings.taxRegime) {
    right.push({ text: "Régime de TVA à confirmer", offset, size: 9, bold: false, color: "#000000" });
    offset += 5;
  }
  const financeHeight = Math.max(30, left.at(-1)!.offset + 6, right.at(-1)!.offset + 6);
  const signatureHeight = 79;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8.5);
  const insuranceText = ctx.settings.insuranceText.trim() ? (pdf.splitTextToSize(ctx.settings.insuranceText.trim(), usableWidth) as string[]) : [];
  const insuranceHeight = insuranceText.length ? 4 + insuranceText.length * 4 : 0;
  let financeY = pdf.lastAutoTable.finalY + 10;
  const closingHeight = observationHeight + financeHeight + insuranceHeight + (kind === "devis" ? 11 + signatureHeight : 0);
  const blockHeight = observationHeight + financeHeight;
  if ((financeY + closingHeight > contentBottom && pageTop + closingHeight <= contentBottom)
    || financeY + Math.min(blockHeight, observationHeight + 30) > contentBottom
    || (financeY + blockHeight > contentBottom && pageTop + blockHeight <= contentBottom)) {
    pdf.addPage();
    financeY = pageTop;
  }
  if (observations) {
    autoTable(pdf, { ...defaults, startY: financeY - (financeY === pageTop ? 0 : 2), theme: "plain", head: [["Observations"]], body: [[observations]], headStyles: { textColor: brand, fillColor: false, fontStyle: "bold" }, styles: { ...defaults.styles, lineWidth: 0 } });
    financeY = pdf.lastAutoTable.finalY + 4;
    if (financeY + Math.min(financeHeight, 30) > contentBottom) {
      pdf.addPage();
      financeY = pageTop;
    }
  }
  const financePage = pdf.getCurrentPageInfo().pageNumber;
  const drawColumn = (lines: FinancialLine[], x: number, columnWidth: number, align: "left" | "right") => {
    pdf.setPage(financePage);
    let top = financeY;
    let shift = 0;
    let last = top;
    const frame = (bottom: number) => {
      pdf.setDrawColor(brand);
      pdf.setLineWidth(0.1);
      pdf.rect(x, top, columnWidth, bottom - top, "S");
    };
    for (const line of lines) {
      let y = top + line.offset - shift;
      if (y + 6 > contentBottom) {
        frame(Math.min(contentBottom, last + 6));
        const next = pdf.getCurrentPageInfo().pageNumber + 1;
        if (next <= pdf.getNumberOfPages()) pdf.setPage(next);
        else pdf.addPage();
        top = pageTop;
        shift = line.offset - 8;
        y = top + 8;
      }
      pdf.setFont("helvetica", line.bold ? "bold" : "normal");
      pdf.setFontSize(line.size);
      pdf.setTextColor(line.color);
      pdf.text(line.text, align === "left" ? x + 8 : x + columnWidth - 2, y, { align });
      last = y;
    }
    const bottom = Math.min(contentBottom, Math.max(top + 30, last + 6, financeHeight <= contentBottom - financeY ? financeY + financeHeight : 0));
    frame(bottom);
    return { page: pdf.getCurrentPageInfo().pageNumber, y: bottom };
  };
  const leftEnd = drawColumn(left, 15, wide ? 86 : 90, "left");
  const rightEnd = drawColumn(right, wide ? 109 : 125, wide ? 86 : 70, "right");
  const end = leftEnd.page > rightEnd.page || (leftEnd.page === rightEnd.page && leftEnd.y > rightEnd.y) ? leftEnd : rightEnd;
  pdf.setPage(end.page);
  let lastContentY = end.y;

  if (insuranceText.length) {
    let y = lastContentY + 4;
    if (y + Math.min(insuranceText.length * 4, contentBottom - pageTop) > contentBottom) {
      pdf.addPage();
      y = pageTop;
    }
    for (const [index, line] of insuranceText.entries()) {
      if (y + 4 > contentBottom) {
        pdf.addPage();
        y = pageTop;
      }
      pdf.setFont("helvetica", index === 0 ? "bold" : "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(0);
      pdf.text(line, margin, y + 3);
      y += 4;
    }
    lastContentY = y;
  }

  if (kind === "devis") {
    let top = lastContentY + 11;
    if (top + signatureHeight > contentBottom) {
      pdf.addPage();
      top = pageTop;
    }
    pdf.setTextColor(0);
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "bold");
    pdf.text("Signature précédée de la mention manuscrite :", margin, top);
    pdf.text("« Bon pour accord, lu et approuvé »", margin, top + 6);
    pdf.setFont("helvetica", "normal");
    const accepted = ctx.acceptance;
    if (accepted) {
      pdf.setFont("helvetica", "italic");
      pdf.setTextColor(10, 40, 120);
      pdf.text(`« ${accepted.mention} »`, margin, top + 12);
      pdf.setFont("helvetica", "normal");
      pdf.text(`Fait à ${accepted.place}, le ${frDate(accepted.date).replace(/\//g, " / ")}`, margin, top + 18);
      pdf.setTextColor(0);
      pdf.text("Signature du client :", margin, top + 26);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(10, 40, 120);
      pdf.text(`Signé électroniquement par ${accepted.signer}`, margin, top + 33);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(80);
      pdf.text(`le ${new Date(accepted.signedAt).toLocaleString("fr-FR", { timeZone: "Europe/Paris" })} (heure de Paris) — code à usage unique vérifié par e-mail — preuve ${accepted.proofId}`, margin, top + 38);
      pdf.setFontSize(10);
      pdf.setTextColor(0);
    } else {
      pdf.text("Fait à ___________________, le ____ / ____ / __________", margin, top + 18);
      pdf.text("Signature du client :", margin, top + 26);
    }
  }

  // Pied de page, filigranes.
  const pages = pdf.getNumberOfPages();
  const paid = (kind === "facture" || kind === "acompte") && doc.status !== "cancelled" && doc.totalTtcCents > 0 && doc.paidCents >= doc.totalTtcCents - deducted;
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    const mark = ctx.preview ? "APERÇU — NON ÉMIS" : doc.status === "cancelled" ? "ANNULÉE PAR AVOIR" : paid ? "ACQUITTÉE" : "";
    if (mark) {
      pdf.saveGraphicsState();
      pdf.setGState(pdf.GState({ opacity: 0.16 }));
      pdf.setTextColor(ctx.preview ? 120 : 200, ctx.preview ? 120 : 0, ctx.preview ? 120 : 0);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(ctx.preview ? 38 : 44);
      pdf.text(mark, width / 2, height / 2, { align: "center", angle: 35 });
      pdf.restoreGraphicsState();
    }
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(70);
    pdf.setFontSize(7);
    if (page === pages && franchise) pdf.text("TVA non applicable, art. 293 B du Code Général des Impôts (CGI)", margin, height - 10);
    pdf.text(`${page} / ${pages}`, width - margin, height - 10, { align: "right" });
  }
  return new Uint8Array(pdf.output("arraybuffer"));
}

/** Attestation de signature électronique (preuve conservée avec le devis signé). */
export function buildSignatureProof(input: {
  id: string; issuer: Issuer; number: string; amount: string; name: string; recipient: string; at: string;
  originalSha256: string; signedSha256: string; ipHash: string; mention: string; place: string; date: string; consent: string;
}): Uint8Array {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const color = input.issuer.color || "#102377";
  let y = 22;
  const line = (label: string, value: string, mono = false) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(90);
    const labels = pdf.splitTextToSize(label, 50) as string[];
    pdf.text(labels, 20, y);
    pdf.setFont(mono ? "courier" : "helvetica", "normal");
    pdf.setFontSize(mono ? 9 : 11);
    pdf.setTextColor(20);
    const lines = pdf.splitTextToSize(value, 115) as string[];
    pdf.text(lines, 75, y);
    y += Math.max(7, lines.length * 5 + 2, labels.length * 4.5 + 2);
  };
  pdf.setFillColor(color);
  pdf.rect(0, 0, 210, 12, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(19);
  pdf.setTextColor(color);
  pdf.text("Attestation de signature électronique", 20, y);
  y += 10;
  pdf.setFontSize(12);
  pdf.setTextColor(40);
  pdf.text(`${input.issuer.name} — Devis ${input.number}`, 20, y);
  y += 12;
  line("Identifiant de preuve", input.id, true);
  line("Entreprise", [input.issuer.name, input.issuer.siret ? `SIRET ${input.issuer.siret}` : ""].filter(Boolean).join(" — "));
  line("Devis", `${input.number} — ${input.amount} TTC`);
  line("Signataire", input.name);
  line("E-mail vérifié", `${input.recipient} (code à usage unique envoyé à cette adresse)`);
  line("Date et heure (UTC)", input.at);
  line("Mention", `« ${input.mention} »`);
  line("Fait à / le", `${input.place}, le ${frDate(input.date)}`);
  line("Consentement", input.consent);
  line("Empreinte SHA-256 du devis envoyé", input.originalSha256, true);
  line("Empreinte SHA-256 de la copie signée", input.signedSha256, true);
  line("Empreinte de connexion", input.ipHash, true);
  y += 4;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(90);
  pdf.text(pdf.splitTextToSize("Signature électronique simple (règlement eIDAS, art. 25 ; Code civil, art. 1366 et 1367). Le devis signé est le PDF exact envoyé au client, dont l'empreinte figure ci-dessus. Le code à usage unique a été transmis à l'adresse e-mail du destinataire du devis.", 170) as string[], 20, y);
  return new Uint8Array(pdf.output("arraybuffer"));
}
