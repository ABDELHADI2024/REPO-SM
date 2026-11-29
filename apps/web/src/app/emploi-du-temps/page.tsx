'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Input, Badge, DataTable, type Column } from '@sms/ui';
import { validerCreneau, type Creneau } from '@sms/core';
import { supabase } from '@/lib/supabase';

const JOURS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];

export default function EmploiDuTemps() {
  const [rows, setRows] = useState<Creneau[]>([]);
  const [classes, setClasses] = useState<{ id: string; libelle: string }[]>([]);
  const [form, setForm] = useState({ classeId: '', jour: '1', heureDebut: '08:00', heureFin: '09:00', salle: '' });
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() {
    const [c, cls] = await Promise.all([
      supabase().from('creneaux').select('id, classe_id, matiere_id, enseignant_id, jour, heure_debut, heure_fin, salle'),
      supabase().from('classes').select('id, libelle'),
    ]);
    setClasses(cls.data ?? []);
    setRows((c.data ?? []).map((r: any) => ({
      id: r.id, classeId: r.classe_id, enseignantId: r.enseignant_id ?? '', jour: r.jour,
      heureDebut: r.heure_debut, heureFin: r.heure_fin, matiereId: r.matiere_id ?? undefined, salle: r.salle ?? undefined,
    })));
  }
  useEffect(() => { charger(); }, []);

  async function ajouter(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    if (!form.classeId) { setErreur('Choisir une classe.'); return; }
    // Controle local (regle prototype), puis la base revalide via contrainte d'exclusion GIST.
    const local = validerCreneau(
      { id: 'tmp', classeId: form.classeId, enseignantId: 'self', jour: Number(form.jour),
        heureDebut: form.heureDebut, heureFin: form.heureFin, salle: form.salle || undefined },
      rows.filter((r) => r.classeId === form.classeId));
    if (!local.valide) { setErreur(local.raison ?? null); return; }
    const { data: { user } } = await supabase().auth.getUser();
    const { error } = await supabase().from('creneaux').insert({
      classe_id: form.classeId,
      enseignant_id: user?.id ?? null,
      jour: Number(form.jour),
      heure_debut: form.heureDebut,
      heure_fin: form.heureFin,
      salle: form.salle || null,
    });
    if (error) { setErreur(error.message); return; }
    charger();
  }

  const columns: Column<Creneau>[] = [
    { key: 'jour', header: 'Jour', render: (r) => JOURS[r.jour - 1] ?? r.jour },
    { key: 'plage', header: 'Plage', render: (r) => `${r.heureDebut} - ${r.heureFin}` },
    { key: 'classe', header: 'Classe', render: (r) => classes.find((c) => c.id === r.classeId)?.libelle ?? r.classeId },
    { key: 'salle', header: 'Salle', render: (r) => r.salle ?? '-' },
    { key: 'etat', header: 'Etat', render: () => <Badge tone="brand">planifie</Badge> },
  ];

  return (
    <div>
      <PageHeader title="Emploi du temps" description="Les chevauchements (classe ou enseignant) sont refuses cote client et cote base." />
      <Card className="mb-6">
        <CardHeader title="Nouveau creneau" />
        <CardBody>
          <form onSubmit={ajouter} className="grid gap-3 sm:grid-cols-5">
            <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={form.classeId} onChange={(e) => setForm({ ...form, classeId: e.target.value })}>
              <option value="">Classe...</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.libelle}</option>)}
            </select>
            <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={form.jour} onChange={(e) => setForm({ ...form, jour: e.target.value })}>
              {JOURS.map((j, i) => <option key={i + 1} value={String(i + 1)}>{j}</option>)}
            </select>
            <Input type="time" value={form.heureDebut} onChange={(e) => setForm({ ...form, heureDebut: e.target.value })} />
            <Input type="time" value={form.heureFin} onChange={(e) => setForm({ ...form, heureFin: e.target.value })} />
            <Input placeholder="Salle" value={form.salle} onChange={(e) => setForm({ ...form, salle: e.target.value })} />
            <div className="sm:col-span-5"><Button type="submit">Ajouter le creneau</Button></div>
            {erreur ? <p className="text-sm text-red-600 sm:col-span-5" role="alert">{erreur}</p> : null}
          </form>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={`${rows.length} creneau(x)`} />
        <DataTable columns={columns} rows={rows} empty="Aucun creneau." />
      </Card>
    </div>
  );
}
