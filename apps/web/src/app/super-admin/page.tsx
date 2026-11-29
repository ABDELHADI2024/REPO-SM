'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Badge, StatCard, DataTable, type Column } from '@sms/ui';
import { supabase } from '@/lib/supabase';

/** Console Super Admin : donnees du schema `saas` uniquement (finance SaaS). */
interface Prospect { id: string; nom_ecole: string; statut: string; ville: string | null; }

export default function SuperAdmin() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    supabase().schema('saas').from('prospects').select('*').order('created_at', { ascending: false })
      .then(({ data, error }) => { if (error) setErreur(error.message); setProspects(data ?? []); });
  }, []);

  const colonnes: Column<Prospect>[] = [
    { key: 'nom', header: 'Ecole prospect', render: (r) => r.nom_ecole },
    { key: 'ville', header: 'Ville', render: (r) => r.ville ?? '-' },
    { key: 'statut', header: 'Statut', render: (r) => <Badge tone={r.statut === 'gagne' ? 'success' : r.statut === 'perdu' ? 'danger' : 'warning'}>{r.statut}</Badge> },
  ];

  return (
    <div>
      <PageHeader title="Console plateforme" description="Reservee au Super Admin : prospects, offres, abonnements, facturation SaaS. Aucune donnee scolaire ici." />
      {erreur ? <p className="mb-3 text-sm text-red-600" role="alert">{erreur}</p> : null}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Prospects" value={prospects.length} />
        <StatCard label="Offres actives" value="3" hint="Starter · Pro · Groupe" />
        <StatCard label="Abonnements" value="voir schema saas" hint="RLS : Super Admin uniquement" />
      </div>
      <Card>
        <CardHeader title="Prospects (CRM)" subtitle="Schema saas, isole de la finance scolaire." />
        <DataTable columns={colonnes} rows={prospects} empty="Aucun prospect (ou acces refuse par RLS)." />
      </Card>
    </div>
  );
}
