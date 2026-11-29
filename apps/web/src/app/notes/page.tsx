'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Input, Badge } from '@sms/ui';
import { validerNote, validerImportNotes, type Evaluation, type Note, type ImportNoteExcel } from '@sms/core';
import { supabase } from '@/lib/supabase';

export default function Notes() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [evaluationId, setEvaluationId] = useState('');
  const [eleves, setEleves] = useState<{ id: string; nom: string; prenom: string }[]>([]);
  const [saisie, setSaisie] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function charger() {
    const [ev, el] = await Promise.all([
      supabase().from('evaluations').select('id, classe_id, matiere_id, periode, coefficient, publiee'),
      supabase().from('eleves').select('id, nom, prenom').eq('statut', 'inscrit').order('nom'),
    ]);
    setEvaluations(ev.data ?? []);
    setEleves(el.data ?? []);
  }
  useEffect(() => { charger(); }, []);

  async function enregistrerNotes(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null); setOk(null);
    const evaluation = evaluations.find((x) => x.id === evaluationId);
    if (!evaluation) { setErreur('Choisir une evaluation.'); return; }
    const anneeActive = new Date().getFullYear() + '-' + (new Date().getFullYear() + 1);
    const lot: ImportNoteExcel[] = [];
    for (const [eleveId, v] of Object.entries(saisie)) {
      if (v === '') continue;
      const valeur = Number(v);
      const note: Note = { evaluationId, eleveId, valeur, anneeScolaire: anneeActive, revision: 1 };
      const r = validerNote(note, evaluation);
      if (!r.valide) { setErreur(r.raison ?? null); return; }
      lot.push({ evaluationId, eleveId, valeur, anneeScolaire: anneeActive, revision: 1 });
    }
    const check = validerImportNotes(lot, anneeActive, new Map());
    if (!check.valide) { setErreur(check.raison ?? null); return; }
    const { error } = await supabase().from('notes').upsert(
      lot.map((l) => ({ evaluation_id: l.evaluationId, eleve_id: l.eleveId, valeur: l.valeur, annee_scolaire: l.anneeScolaire })),
      { onConflict: 'evaluation_id,eleve_id' });
    if (error) { setErreur(error.message); return; }
    setOk(`${lot.length} note(s) enregistree(s).`);
    setSaisie({});
  }

  async function publierBulletin(periode: string) {
    const { data: { user } } = await supabase().auth.getUser();
    const { error } = await supabase().from('bulletins').upsert({
      periode, publie: true, published_by: user?.id ?? null, published_at: new Date().toISOString(),
    }, { onConflict: 'annee_id,eleve_id,periode' });
    if (error) setErreur(error.message);
  }

  return (
    <div>
      <PageHeader title="Notes & bulletins" description="Saisie sur 20, coefficiente ; controle d'annee et de revision ; bulletins publies." />
      {erreur ? <p className="mb-3 text-sm text-red-600" role="alert">{erreur}</p> : null}
      {ok ? <p className="mb-3 text-sm text-emerald-600">{ok}</p> : null}
      <Card className="mb-6">
        <CardHeader title="Saisie des notes" subtitle="Rappel : notes 0 a 20 ; import Excel strict (annee + revision)." />
        <CardBody>
          <form onSubmit={enregistrerNotes} className="space-y-3">
            <select className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm" value={evaluationId} onChange={(e) => setEvaluationId(e.target.value)}>
              <option value="">Evaluation...</option>
              {evaluations.map((ev) => <option key={ev.id} value={ev.id}>{ev.periode} · coef {ev.coefficient} · {ev.publiee ? 'publiee' : 'brouillon'}</option>)}
            </select>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {eleves.map((el) => (
                <label key={el.id} className="text-sm">
                  <span className="block text-slate-600">{el.nom} {el.prenom}</span>
                  <Input inputMode="decimal" value={saisie[el.id] ?? ''} onChange={(e) => setSaisie({ ...saisie, [el.id]: e.target.value })} placeholder="/20" />
                </label>
              ))}
            </div>
            <Button type="submit" disabled={!evaluationId}>Enregistrer les notes</Button>
          </form>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Bulletins" actions={
          <div className="flex gap-2">
            {['T1', 'T2', 'T3'].map((p) => (
              <Button key={p} variant="secondary" onClick={() => publierBulletin(p)}>Publier {p}</Button>
            ))}
          </div>} />
        <CardBody>
          <p className="text-sm text-slate-500">
            La cloture pedagogique exige que tous les bulletins de la periode soient publies (regle historique).
            <Badge tone="brand">Regle active</Badge>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
