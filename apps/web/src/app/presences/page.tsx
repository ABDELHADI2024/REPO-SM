'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Badge, DataTable, type Column } from '@sms/ui';
import { validerPointage, tauxPresence, type PointagePresence } from '@sms/core';
import { supabase } from '@/lib/supabase';

interface Ligne { id: string; eleve_id: string; date_pointage: string; statut: string; minutes_retard: number | null; }

export default function Presences() {
  const [eleves, setEleves] = useState<{ id: string; nom: string; prenom: string }[]>([]);
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [erreur, setErreur] = useState<string | null>(null);

  async function charger() {
    const [el, pt] = await Promise.all([
      supabase().from('eleves').select('id, nom, prenom').eq('statut', 'inscrit').order('nom'),
      supabase().from('pointages_presence').select('id, eleve_id, date_pointage, statut, minutes_retard').eq('date_pointage', date),
    ]);
    setEleves(el.data ?? []);
    setLignes(pt.data ?? []);
  }
  useEffect(() => { charger(); }, [date]);

  async function pointer(eleveId: string, statut: string) {
    setErreur(null);
    const nouveau: PointagePresence = { eleveId, date, statut: statut as PointagePresence['statut'] };
    const existants = lignes.map((l) => ({ eleveId: l.eleve_id, date: l.date_pointage, statut: l.statut as PointagePresence['statut'] }));
    const v = validerPointage(nouveau, existants);
    if (!v.valide) { setErreur(v.raison ?? null); return; }
    const { error } = await supabase().from('pointages_presence').insert({ eleve_id: eleveId, date_pointage: date, statut });
    if (error) { setErreur(error.message); return; }
    charger();
  }

  const lignesAffichees = eleves.map((e) => ({
    eleve: `${e.nom} ${e.prenom}`,
    id: e.id,
    ligne: lignes.find((l) => l.eleve_id === e.id),
  }));

  const colonnesHistorique: Column<Ligne>[] = [
    { key: 'eleve', header: 'Eleve', render: (l) => eleves.find((e) => e.id === l.eleve_id)?.nom ?? l.eleve_id },
    { key: 'statut', header: 'Statut', render: (l) => l.statut },
    { key: 'retard', header: 'Retard', render: (l) => (l.minutes_retard ? `${l.minutes_retard} min` : '-') },
  ];

  return (
    <div>
      <PageHeader title="Presences"
        description={`Appel du jour. Taux de presence : ${tauxPresence(lignes.map((l) => ({ eleveId: l.eleve_id, date: l.date_pointage, statut: l.statut as PointagePresence['statut'] })))}%`} />
      <div className="mb-4 max-w-xs"><input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      {erreur ? <p className="mb-3 text-sm text-red-600" role="alert">{erreur}</p> : null}
      <Card>
        <CardHeader title="Feuille d appel" subtitle="Controle local + contrainte d unicite en base (pas de doublon)." />
        <CardBody className="space-y-2">
          {lignesAffichees.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2">
              <span className="text-sm">{r.eleve}</span>
              <span className="flex items-center gap-1">
                <Button variant="secondary" onClick={() => pointer(r.id, 'present')}>P</Button>
                <Button variant="secondary" onClick={() => pointer(r.id, 'absent')}>A</Button>
                <Button variant="secondary" onClick={() => pointer(r.id, 'retard')}>R</Button>
                {r.ligne ? <Badge tone={r.ligne.statut === 'present' ? 'success' : r.ligne.statut === 'retard' ? 'warning' : 'danger'}>{r.ligne.statut}</Badge> : null}
              </span>
            </div>
          ))}
          {lignesAffichees.length === 0 ? <p className="text-sm text-slate-500">Aucun eleve inscrit.</p> : null}
        </CardBody>
      </Card>
      <Card className="mt-6">
        <CardHeader title="Historique du jour" />
        <DataTable columns={colonnesHistorique} rows={lignes} empty="Aucun pointage ce jour." />
      </Card>
    </div>
  );
}
