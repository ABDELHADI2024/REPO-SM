'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Input, Badge, DataTable, type Column } from '@sms/ui';
import { supabase } from '@/lib/supabase';

interface Candidature { id: string; nom_candidat: string; decision: string | null; pieces_qualifiees: boolean; }

export default function Admissions() {
  const [rows, setRows] = useState<Candidature[]>([]);
  const [form, setForm] = useState({ nom_candidat: '', contact: '' });
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() { setRows((await supabase().from('candidatures').select('*').order('created_at', { ascending: false })).data ?? []); }
  useEffect(() => { charger(); }, []);

  async function ajouter(e: React.FormEvent) {
    e.preventDefault(); setErreur(null);
    const { data: annee } = await supabase().from('annees_scolaires').select('id').eq('active', true).maybeSingle();
    if (!annee) { setErreur("Aucune annee active."); return; }
    const { error } = await supabase().from('candidatures').insert({ nom_candidat: form.nom_candidat, annee_id: annee.id });
    if (error) { setErreur(error.message); return; }
    setForm({ nom_candidat: '', contact: '' });
    charger();
  }

  async function decider(c: Candidature, decision: 'acceptee' | 'refusee' | 'liste_attente') {
    const { data: { user } } = await supabase().auth.getUser();
    const { error } = await supabase().from('candidatures').update({ decision, decided_by: user?.id }).eq('id', c.id);
    if (error) setErreur(error.message); else charger();
  }

  const colonnes: Column<Candidature>[] = [
    { key: 'nom', header: 'Candidat', render: (r) => r.nom_candidat },
    { key: 'pieces', header: 'Pieces', render: (r) => <Badge tone={r.pieces_qualifiees ? 'success' : 'warning'}>{r.pieces_qualifiees ? 'qualifiees' : 'a qualifier'}</Badge> },
    { key: 'decision', header: 'Decision', render: (r) => <Badge tone={r.decision === 'acceptee' ? 'success' : r.decision === 'refusee' ? 'danger' : 'neutral'}>{r.decision ?? 'en_attente'}</Badge> },
    { key: 'actions', header: 'Actions', render: (r) => (
      <span className="flex gap-1">
        <Button variant="secondary" onClick={() => decider(r, 'acceptee')}>Accepter</Button>
        <Button variant="secondary" onClick={() => decider(r, 'liste_attente')}>Liste</Button>
        <Button variant="danger" onClick={() => decider(r, 'refusee')}>Refuser</Button>
      </span>
    ) },
  ];

  return (
    <div>
      <PageHeader title="Admissions" description="Preparation N+1, candidatures, qualification des pieces, decisions." />
      <Card className="mb-6">
        <CardHeader title="Nouvelle candidature" />
        <CardBody>
          <form onSubmit={ajouter} className="flex flex-wrap items-end gap-3">
            <Input required placeholder="Nom du candidat" value={form.nom_candidat} onChange={(e) => setForm({ ...form, nom_candidat: e.target.value })} className="max-w-xs" />
            <Button type="submit">Enregistrer</Button>
            {erreur ? <p className="text-sm text-red-600">{erreur}</p> : null}
          </form>
        </CardBody>
      </Card>
      <Card><CardHeader title={`${rows.length} candidature(s)`} /><DataTable columns={colonnes} rows={rows} empty="Aucune candidature." /></Card>
    </div>
  );
}
