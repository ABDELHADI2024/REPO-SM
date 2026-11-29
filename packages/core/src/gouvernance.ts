/** Gouvernance : fonctions configurelles par etablissement (le prototype garde
 *  17 fonctions de demonstration, ici extensibles), affectations explicites,
 *  permissions verifiees cote serveur, isolation stricte inter-etablissements. */
export const FONCTIONS_HISTORIQUES: Fonction[] = [
  { cle: 'super_admin', libelle: 'Super Admin' },
  { cle: 'proprietaire', libelle: 'Proprietaire' },
  { cle: 'directeur_general', libelle: 'Directeur general' },
  { cle: 'directeur_pedagogique', libelle: 'Direction pedagogique' },
  { cle: 'administration', libelle: 'Administration scolaire' },
  { cle: 'secretariat', libelle: 'Secretariat' },
  { cle: 'resp_paiement', libelle: 'Responsable Paiement' },
  { cle: 'caissier', libelle: 'Caissier' },
  { cle: 'enseignant', libelle: 'Enseignant' },
  { cle: 'parent', libelle: 'Parent' },
  { cle: 'eleve', libelle: 'Eleve' },
  { cle: 'rh', libelle: 'RH' },
  { cle: 'transport', libelle: 'Transport' },
  { cle: 'restauration', libelle: 'Restauration' },
  { cle: 'vie_scolaire', libelle: 'Vie scolaire' },
  { cle: 'support_plateforme', libelle: 'Support plateforme' },
  { cle: 'facturation_saas', libelle: 'Facturation SaaS' },
];

export const FONCTIONS_SAAS = new Set(['super_admin', 'support_plateforme', 'facturation_saas']);

/** Regle : une fonction SaaS (plateforme) ne donne jamais acces a la finance scolaire. */
export function estFonctionSaas(cle: string): boolean { return FONCTIONS_SAAS.has(cle); }

export function verifierAffectation(affectations: AffectationFonction[], utilisateurId: Id,
  ecoleId: Id, fonctionCle: string): ResultatValidation {
  const ok = affectations.some((a) => a.utilisateurId === utilisateurId
    && a.ecoleId === ecoleId && a.fonctionCle === fonctionCle && a.active);
  if (!ok) return { valide: false, raison: 'Affectation absente ou inactive pour cet etablissement et cette fonction.' };
  return { valide: true };
}

/** Un utilisateur n'accede a une ecole qu'avec une affectation active dans cette ecole. */
export function ecolesAccessibles(affectations: AffectationFonction[], utilisateurId: Id): Id[] {
  return [...new Set(affectations.filter((a) => a.utilisateurId === utilisateurId && a.active).map((a) => a.ecoleId))];
}

export function possedePermission(perms: Permission[], fonctionCle: string, module: string,
  action: Permission['action']): boolean {
  return perms.some((p) => p.fonctionCle === fonctionCle && p.module === module && p.action === action);
}
