import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { getMailboxConfig } from "@/lib/admin/mailboxes";
import { parisToday } from "@/lib/billing/model";
import { BillingError, getSettings, settingsErrors } from "@/lib/billing/store";
import { CounterForm, SettingsForm } from "@/components/admin/billing/SettingsForms";
import { Alert, Card, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  await requireAdmin();
  const db = createServiceClient();
  if (!db) return <Alert tone="error">Base de données non configurée.</Alert>;
  let settings;
  try {
    settings = await getSettings(db);
  } catch (error) {
    return (
      <>
        <PageHeader title="Paramètres" />
        <Alert tone="error">{error instanceof BillingError ? error.message : "Lecture impossible."}</Alert>
      </>
    );
  }
  const year = Number(parisToday().slice(0, 4));
  const { data } = await db.from("billing_counters").select("series, last").eq("year", year);
  const last = (series: string) => Number(data?.find((c) => c.series === series)?.last ?? 0);
  const missing = settingsErrors(settings);
  const main = getMailboxConfig("boite");
  return (
    <>
      <PageHeader title="Paramètres" description="Identité imprimée sur les devis et factures, TVA, conditions, numérotation." />
      <div className="mb-5 space-y-3">
        {missing.length ? (
          <Alert tone="warning"><strong>À compléter avant d&apos;émettre :</strong> {missing.join(" ")}</Alert>
        ) : (
          <Alert tone="success">Paramètres complets : devis et factures peuvent être émis.</Alert>
        )}
        <Alert tone={main ? "info" : "warning"}>{main ? `Les devis et factures partent de ${main.address} (copie dans « Envoyés »).` : "La boîte principale n'est pas configurée : l'envoi des documents par e-mail est indisponible."}</Alert>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <SettingsForm settings={settings} />
        <div className="space-y-5">
          <Card title="Numérotation">
            <p className="mb-3 text-sm text-slate-600">Numéros continus par année. Si Jrenov a déjà émis des documents ailleurs (Logifa…) cette année, indiquez le dernier numéro utilisé pour poursuivre la suite.</p>
            <div className="space-y-3">
              <CounterForm series="D" label="Devis" year={year} last={last("D")} />
              <CounterForm series="F" label="Factures et acomptes" year={year} last={last("F")} />
              <CounterForm series="AV" label="Avoirs" year={year} last={last("AV")} />
            </div>
          </Card>
          <Card title="Modèles d'e-mails">
            <p className="text-sm text-slate-600">Textes d&apos;envoi des devis, factures, relances et remerciements : <Link href="/admin/emails?modele=devis_envoi" className="font-semibold text-[#1A365E] underline">les personnaliser</Link>.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
