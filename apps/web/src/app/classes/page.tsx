'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Input, DataTable, type Column } from '@sms/ui';
import { supabase } from '@/lib/supabase';

interface Classe { id: string; libelle: string; capacite: number; }

export default function Classes() {
  const [rows, setRows] = useState<Classe[]>([]);
  const [form, setForm] = useState({ libelle: '', capacite: '40' });
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() { setRows((await supabase().from('classes').select('id, libelle, capacite').order('libelle')).data ?? []); }
  useEffect(() => { charger(); }, []);

  async function ajouter(e: React.FormEvent) {
    e.preventDefault(); setErreur(null);
    const { data: annee } = await supabase().from('annees_scolaires').select('id').eq('active', true).maybeSingle();
    if (!annee) { setErreur("Aucune annee active : creez-la dans Parametres."); return; }
    const { error } = await supabase().from('classes').insert({ libelle: form.libelle, capacite: Number(form.capacite) || 40, annee_id: annee.id });
    if (error) { setErreur(error.message); return; }
    setForm({ libelle: '', capacite: '40' });
    charger();
  }

  const colonnes: Column<Classe>[] = [
    { key: 'libelle', header: 'Classe', render: (r) => r.libelle },
    { key: 'capacite', header: 'Capacite', render: (r) => r.capacite },
  ];

  return (
    <div>
      <PageHeader title="Classes" description="Structure pedagogique de l'annee active." />
      <Card className="mb-6">
        <CardHeader title="Nouvelle classe" />
        <CardBody>
          <form onSubmit={ajouter} className="flex flex-wrap items-end gap-3">
            <Input required placeholder="Libelle (ex: 6AP-A)" value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} className="max-w-xs" />
            <Input inputMode="numeric" placeholder="Capacite" value={form.capacite} onChange={(e) => setForm({ ...form, capacite: e.target.value })} className="max-w-[10rem]" />
            <Button type="submit">Ajouter</Button>
            {erreur ? <p className="text-sm text-red-600">{erreur}</p> : null}
          </form>
        </CardBody>
      </Card>
      <Card><CardHeader title={`${rows.length} classe(s)`} /><DataTable columns={colonnes} rows={rows} empty="Aucune classe." /></Card>
    </div>
  );
}
