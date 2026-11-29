'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Input, Badge, StatCard, DataTable, type Column } from '@sms/ui';
import { genererEcheances, validerEcheanceDupliquee } from '@sms/core';
import { supabase } from '@/lib/supabase';

interface Echeance { id: string; eleve_id: string; tarif_id: string; montant: number; montant_paye: number; date_echeance: string; statut: string; }

export default function Finances() {
  const [echeances, setEcheances] = useState<Echeance[]>([]);
  const [eleves, setEleves] = useState<{ id: string; nom: string }[]>([]);
  const [tarif, setTarif] = useState({ libelle: '', montant: '' });
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function charger() {
    const [ec, el] = await Promise.all([
      supabase().from('echeances').select('*').order('date_echeance'),
      supabase().from('eleves').select('id, nom').eq('statut', 'inscrit'),
    ]);
    setEcheances(ec.data ?? []);
    setEleves(el.data ?? []);
  }
  useEffect(() => { charger(); }, []);

  async function creerTarifEtEcheances(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null); setMessage(null);
    const montant = Number(tarif.montant);
    if (!tarif.libelle || !(montant > 0)) { setErreur('Libelle et montant obligatoires.'); return; }
    const anneeActive = `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`;
    const { data: annees } = await supabase().from('annees_scolaires').select('id').eq('libelle', anneeActive).maybeSingle();
    if (!annees) { setErreur(`Annee ${anneeActive} introuvable : creez-la dans Parametres.`); return; }
    const { data: t, error: eT } = await supabase().from('tarifs').insert({ libelle: tarif.libelle, montant, annee_id: annees.id }).select().single();
    if (eT) { setErreur(eT.message); return; }
    const batch = genererEcheances({ id: t.id, montant }, eleves.map((x) => x.id), anneeActive, 3);
    const v = validerEcheanceDupliquee(batch, echeances.map((x) => ({ eleveId: x.eleve_id, tarifId: x.tarif_id, statut: x.statut })));
    if (!v.valide) { setErreur(v.raison ?? null); return; }
    const { error } = await supabase().from('echeances').insert(batch.map((b) => ({
      eleve_id: b.eleveId, tarif_id: b.tarifId, montant: b.montant, date_echeance: b.dateEcheance, annee_id: annees.id,
    })));
    if (error) { setErreur(error.message); return; }
    setMessage(`${batch.length} echeance(s) generee(s) (anti-doublon tarif/eleve actif).`);
    charger();
  }

  async function encaisser(ech: Echeance) {
    setErreur(null);
    const { data: { user } } = await supabase().auth.getUser();
    const { error } = await supabase().from('encaissements').insert({
      echeance_id: ech.id, montant: ech.montant, mode: 'especes', encaisse_par: user?.id,
    });
    if (error) { setErreur(error.message); return; }
    const { error: e2 } = await supabase().from('echeances').update({ statut: 'payee', montant_paye: ech.montant }).eq('id', ech.id);
    if (e2) setErreur(e2.message);
    charger();
  }

  const colonnes: Column<Echeance>[] = [
    { key: 'eleve', header: 'Eleve', render: (r) => eleves.find((e) => e.id === r.eleve_id)?.nom ?? r.eleve_id },
    { key: 'date', header: 'Echeance', render: (r) => r.date_echeance },
    { key: 'montant', header: 'Montant', render: (r) => `${r.montant} MAD` },
    { key: 'statut', header: 'Statut', render: (r) => <Badge tone={r.statut === 'payee' ? 'success' : r.statut === 'annulee' ? 'neutral' : 'warning'}>{r.statut}</Badge> },
    { key: 'action', header: '', render: (r) => r.statut === 'en_attente' ? <Button variant="secondary" onClick={() => encaisser(r)}>Encaisser</Button> : null },
  ];

  const total = echeances.reduce((s, e) => s + Number(e.montant), 0);
  const paye = echeances.reduce((s, e) => s + Number(e.montant_paye), 0);

  return (
    <div>
      <PageHeader title="Finance scolaire" description="Tarifs, echeances, caisse. Strictement separee de la finance SaaS (schema saas)." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total echeances" value={`${total} MAD`} />
        <StatCard label="Encaisse" value={`${paye} MAD`} />
        <StatCard label="Reste a recouvrer" value={`${total - paye} MAD`} />
      </div>
      {erreur ? <p className="mb-3 text-sm text-red-600" role="alert">{erreur}</p> : null}
      {message ? <p className="mb-3 text-sm text-emerald-600">{message}</p> : null}
      <Card className="mb-6">
        <CardHeader title="Nouveau tarif + echeancier" subtitle="Generation en 3 echeances, compatible caisse historique, anti-doublon." />
        <CardBody>
          <form onSubmit={creerTarifEtEcheances} className="flex flex-wrap items-end gap-3">
            <Input placeholder="Libelle (ex: Frais scolarite)" value={tarif.libelle} onChange={(e) => setTarif({ ...tarif, libelle: e.target.value })} className="max-w-xs" />
            <Input inputMode="decimal" placeholder="Montant total" value={tarif.montant} onChange={(e) => setTarif({ ...tarif, montant: e.target.value })} className="max-w-xs" />
            <Button type="submit">Generer</Button>
          </form>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Echeances" />
        <DataTable columns={colonnes} rows={echeances} empty="Aucune echeance." />
      </Card>
    </div>
  );
}
