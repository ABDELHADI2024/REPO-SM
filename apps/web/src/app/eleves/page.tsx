'use client';
import { useEffect, useState } from 'react';
import { DataTable, Input, PageHeader, Button, Badge, Card, CardBody, CardHeader, type Column } from '@sms/ui';
import { supabase } from '@/lib/supabase';

interface Eleve { id: string; matricule: string; nom: string; prenom: string; statut: string; date_naissance: string | null; }

export default function Eleves() {
  const [rows, setRows] = useState<Eleve[]>([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState({ matricule: '', nom: '', prenom: '', date_naissance: '' });
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() {
    let req = supabase().from('eleves').select('*').order('nom');
    if (q) req = req.or(`nom.ilike.%${q}%,prenom.ilike.%${q}%,matricule.ilike.%${q}%`);
    setRows((await req).data ?? []);
  }
  useEffect(() => { charger(); }, [q]);

  async function ajouter(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    const { error } = await supabase().from('eleves').insert({ ...form, statut: 'inscrit' });
    if (error) { setErreur(error.message); return; }
    setForm({ matricule: '', nom: '', prenom: '', date_naissance: '' });
    charger();
  }

  const columns: Column<Eleve>[] = [
    { key: 'matricule', header: 'Matricule', render: (r) => r.matricule },
    { key: 'nom', header: 'Nom', render: (r) => `${r.nom} ${r.prenom}` },
    { key: 'statut', header: 'Statut', render: (r) => <Badge tone={r.statut === 'inscrit' ? 'success' : 'neutral'}>{r.statut}</Badge> },
    { key: 'naissance', header: 'Naissance', render: (r) => r.date_naissance ?? '-' },
  ];

  return (
    <div>
      <PageHeader title="Eleves" description="Dossiers eleves de l'etablissement actif (isolation par RLS)." />
      <div className="mb-4 max-w-sm"><Input placeholder="Rechercher (nom, matricule)" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Card>
        <CardHeader title={`${rows.length} eleve(s)`} />
        <DataTable columns={columns} rows={rows} empty="Aucun eleve." />
      </Card>
      <Card className="mt-6">
        <CardHeader title="Nouvel eleve" />
        <CardBody>
          <form onSubmit={ajouter} className="grid gap-3 sm:grid-cols-4">
            <Input required placeholder="Matricule" value={form.matricule} onChange={(e) => setForm({ ...form, matricule: e.target.value })} />
            <Input required placeholder="Nom" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
            <Input required placeholder="Prenom" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
            <Input type="date" value={form.date_naissance} onChange={(e) => setForm({ ...form, date_naissance: e.target.value })} />
            <div className="sm:col-span-4"><Button type="submit">Enregistrer</Button></div>
            {erreur ? <p className="text-sm text-red-600 sm:col-span-4">{erreur}</p> : null}
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
