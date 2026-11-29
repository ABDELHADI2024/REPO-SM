'use client';
import { useEffect, useState } from 'react';
import { PageHeader, StatCard, Card, CardBody } from '@sms/ui';
import { supabase } from '@/lib/supabase';

export default function Dashboard() {
  const [kpi, setKpi] = useState({ eleves: 0, presence: 0, impayes: 0, annonces: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const sb = supabase();
      const { count: eleves } = await sb.from('eleves').select('*', { count: 'exact', head: true }).eq('statut', 'inscrit');
      const { count: annonces } = await sb.from('annonces').select('*', { count: 'exact', head: true }).eq('publiee', true);
      const { count: impayes } = await sb.from('echeances').select('*', { count: 'exact', head: true }).eq('statut', 'en_attente');
      const { data: pointages } = await sb.from('pointages_presence')
        .select('statut').gte('date_pointage', new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10));
      const presents = (pointages ?? []).filter((p) => p.statut === 'present' || p.statut === 'autorisation_sortie').length;
      setKpi({
        eleves: eleves ?? 0,
        annonces: annonces ?? 0,
        impayes: impayes ?? 0,
        presence: pointages?.length ? Math.round((presents / pointages.length) * 100) : 0,
      });
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <PageHeader title="Tableau de bord" description="Indicateurs de votre etablissement (annee active)." />
      {loading ? <p className="text-slate-500">Chargement...</p> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Effectif eleves" value={kpi.eleves} />
          <StatCard label="Taux de presence (7 j)" value={`${kpi.presence}%`} />
          <StatCard label="Echeances en attente" value={kpi.impayes} />
          <StatCard label="Annonces publiees" value={kpi.annonces} />
        </div>
      )}
      <Card className="mt-6">
        <CardBody>
          <h3 className="mb-2 text-sm font-semibold">Demarrage rapide</h3>
          <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
            <li>Inscrire des eleves depuis <a className="text-teal-700 underline" href="/admissions">Admissions</a>.</li>
            <li>Organiser les creneaux dans <a className="text-teal-700 underline" href="/emploi-du-temps">Emploi du temps</a> (chevauchements bloques).</li>
            <li>Prendre l appel dans <a className="text-teal-700 underline" href="/presences">Presences</a>.</li>
            <li>Saisir et publier les notes dans <a className="text-teal-700 underline" href="/notes">Notes &amp; bulletins</a>.</li>
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
