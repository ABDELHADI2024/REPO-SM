'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Input, Badge, DataTable, type Column } from '@sms/ui';
import { supabase } from '@/lib/supabase';

interface Annonce { id: string; titre: string; publiee: boolean; created_at: string; }

export default function Communication() {
  const [rows, setRows] = useState<Annonce[]>([]);
  const [form, setForm] = useState({ titre: '', corps: '' });
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() { setRows((await supabase().from('annonces').select('*').order('created_at', { ascending: false })).data ?? []); }
  useEffect(() => { charger(); }, []);

  async function ajouter(e: React.FormEvent) {
    e.preventDefault(); setErreur(null);
    const { data: { user } } = await supabase().auth.getUser();
    const { error } = await supabase().from('annonces').insert({ titre: form.titre, corps: form.corps, auteur_id: user?.id });
    if (error) { setErreur(error.message); return; }
    setForm({ titre: '', corps: '' });
    charger();
  }

  async function publier(a: Annonce) {
    const { error } = await supabase().from('annonces').update({ publiee: true, publiee_at: new Date().toISOString() }).eq('id', a.id);
    if (error) setErreur(error.message); else charger();
  }

  const colonnes: Column<Annonce>[] = [
    { key: 'titre', header: 'Annonce', render: (r) => r.titre },
    { key: 'etat', header: 'Etat', render: (r) => <Badge tone={r.publiee ? 'success' : 'warning'}>{r.publiee ? 'publiee' : 'brouillon'}</Badge> },
    { key: 'action', header: '', render: (r) => !r.publiee ? <Button variant="secondary" onClick={() => publier(r)}>Publier</Button> : null },
  ];

  return (
    <div>
      <PageHeader title="Communication" description="Annonces et messages internes, limites au meme etablissement." />
      <Card className="mb-6">
        <CardHeader title="Nouvelle annonce" />
        <CardBody>
          <form onSubmit={ajouter} className="space-y-3">
            <Input required placeholder="Titre" value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} />
            <textarea required placeholder="Contenu" value={form.corps} onChange={(e) => setForm({ ...form, corps: e.target.value })}
              className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <Button type="submit">Enregistrer</Button>
            {erreur ? <p className="text-sm text-red-600">{erreur}</p> : null}
          </form>
        </CardBody>
      </Card>
      <Card><CardHeader title="Annonces" /><DataTable columns={colonnes} rows={rows} empty="Aucune annonce." /></Card>
    </div>
  );
}
