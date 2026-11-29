'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, CardBody, CardHeader, Button, Input, Badge } from '@sms/ui';
import { supabase } from '@/lib/supabase';

/** Parametres etablissement : branding (logo, couleurs), annees scolaires. */
export default function Parametres() {
  const [etab, setEtab] = useState<{ id: string; nom: string; couleur_primaire: string; couleur_secondaire: string; logo_url: string | null } | null>(null);
  const [annees, setAnnees] = useState<{ id: string; libelle: string; active: boolean }[]>([]);
  const [nouvelleAnnee, setNouvelleAnnee] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function charger() {
    const { data } = await supabase().from('etablissements').select('id, nom, couleur_primaire, couleur_secondaire, logo_url').limit(1).maybeSingle();
    setEtab(data);
    setAnnees((await supabase().from('annees_scolaires').select('id, libelle, active').order('libelle', { ascending: false })).data ?? []);
  }
  useEffect(() => { charger(); }, []);

  async function enregistrerBranding(e: React.FormEvent) {
    e.preventDefault(); setErreur(null); setOk(null);
    if (!etab) return;
    const { error } = await supabase().from('etablissements').update({
      couleur_primaire: etab.couleur_primaire, couleur_secondaire: etab.couleur_secondaire, logo_url: etab.logo_url,
    }).eq('id', etab.id);
    if (error) setErreur(error.message); else setOk('Branding enregistre.');
  }

  async function creerAnnee(e: React.FormEvent) {
    e.preventDefault(); setErreur(null);
    if (!/^\d{4}-\d{4}$/.test(nouvelleAnnee)) { setErreur('Format attendu : 2026-2027'); return; }
    const { data: etabId } = await supabase().from('etablissements').select('id').limit(1).maybeSingle();
    const annee = nouvelleAnnee.split('-');
    const { error } = await supabase().from('annees_scolaires').insert({
      libelle: nouvelleAnnee, etablissement_id: etabId?.id,
      date_debut: `${annee[0]}-09-01`, date_fin: `${annee[1]}-06-30`,
    });
    if (error) setErreur(error.message); else { setNouvelleAnnee(''); charger(); }
  }

  if (!etab) return <p className="text-slate-500">Chargement...</p>;

  return (
    <div>
      <PageHeader title="Parametres" description="Personnalisation de l'etablissement et annees scolaires." />
      {erreur ? <p className="mb-3 text-sm text-red-600" role="alert">{erreur}</p> : null}
      {ok ? <p className="mb-3 text-sm text-emerald-600">{ok}</p> : null}
      <Card className="mb-6">
        <CardHeader title="Identite visuelle" subtitle="Logo et couleurs appliques a toute l'interface (web et mobile)." />
        <CardBody>
          <form onSubmit={enregistrerBranding} className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm">Nom<Input value={etab.nom} disabled /></label>
            <label className="text-sm">Couleur primaire<Input type="color" value={etab.couleur_primaire} onChange={(e) => setEtab({ ...etab, couleur_primaire: e.target.value })} /></label>
            <label className="text-sm">Couleur secondaire<Input type="color" value={etab.couleur_secondaire} onChange={(e) => setEtab({ ...etab, couleur_secondaire: e.target.value })} /></label>
            <label className="text-sm sm:col-span-3">URL du logo (Supabase Storage)<Input value={etab.logo_url ?? ''} onChange={(e) => setEtab({ ...etab, logo_url: e.target.value })} placeholder="https://.../logo.png" /></label>
            <div className="sm:col-span-3"><Button type="submit">Enregistrer</Button></div>
          </form>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Annees scolaires" />
        <CardBody>
          <form onSubmit={creerAnnee} className="mb-4 flex items-end gap-3">
            <Input placeholder="2026-2027" value={nouvelleAnnee} onChange={(e) => setNouvelleAnnee(e.target.value)} className="max-w-[10rem]" />
            <Button type="submit" variant="secondary">Creer</Button>
          </form>
          <ul className="space-y-1 text-sm">
            {annees.map((a) => (
              <li key={a.id} className="flex items-center gap-2">
                <span className="font-medium">{a.libelle}</span>
                {a.active ? <Badge tone="success">active</Badge> : null}
              </li>
            ))}
            {annees.length === 0 ? <li className="text-slate-500">Aucune annee scolaire.</li> : null}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
