'use client';
import { supabase } from './supabase';

export interface SessionFonction {
  etablissementId: string;
  etablissementNom: string;
  fonctionCle: string;
  couleurPrimaire: string;
  couleurSecondaire: string;
  logoUrl: string | null;
}

/** Revalidation stricte de session par etablissement (regle prototype PROP-25 :
 *  refus inter-etablissements, affectations actives uniquement). */
export async function chargerSession(): Promise<SessionFonction[]> {
  const sb = supabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return [];
  const { data, error } = await sb
    .from('affectations')
    .select('etablissement_id, fonction_cle, etablissements(nom, couleur_primaire, couleur_secondaire, logo_url)')
    .eq('profile_id', user.id)
    .eq('active', true);
  if (error || !data) return [];
  return data.map((d: any) => ({
    etablissementId: d.etablissement_id,
    etablissementNom: d.etablissements?.nom ?? '?',
    fonctionCle: d.fonction_cle,
    couleurPrimaire: d.etablissements?.couleur_primaire ?? '#0f766e',
    couleurSecondaire: d.etablissements?.couleur_secondaire ?? '#f59e0b',
    logoUrl: d.etablissements?.logo_url ?? null,
  }));
}
