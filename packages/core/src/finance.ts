/** Regle prototype : aucune facture (echeance) en double pour le meme tarif/eleve. */
export function verifierEcheanceDupliquee(nouvelles: { eleveId: Id; tarifId: Id; statut?: string }[],
  existantes: { eleveId: Id; tarifId: Id; statut: string }[]): ResultatValidation {
  const enDoublon = nouvelles.some((n) =>
    (n.statut ?? 'en_attente') !== 'annulee' &&
    existantes.some((e) => e.eleveId === n.eleveId && e.tarifId === n.tarifId && e.statut !== 'annulee')
  );
  if (enDoublon) return { valide: false, raison: 'Une echeance existe deja pour ce tarif et cet eleve.' };
  return { valide: true };
}

/** Regle prototype : les ecritures comptables doivent rester equilibrees (debit = credit). */
export interface LigneEcriture { compte: string; debit: number; credit: number; }

export function verifierEcritureEquilibree(lignes: LigneEcriture[]): ResultatValidation {
  if (lignes.length < 2) return { valide: false, raison: 'Une ecriture contient au moins deux lignes.' };
  const debit = Math.round(lignes.reduce((s, l) => s + l.debit, 0) * 100) / 100;
  const credit = Math.round(lignes.reduce((s, l) => s + l.credit, 0) * 100) / 100;
  if (debit !== credit) return { valide: false, raison: `Ecriture desequilibree : debit ${debit} != credit ${credit}.` };
  return { valide: true };
}

/** Generation d'echeances a partir d'un tarif, compatible caisse historique. */
export function genererEcheances(tarif: { id: Id; montant: number }, eleveIds: Id[],
  anneeScolaire: string, nbEcheances = 3, moisDebut = 9): Echeance[] {
  if (nbEcheances < 1) throw new Error('Au moins une echeance.');
  const montant = Math.round((tarif.montant / nbEcheances) * 100) / 100;
  const [debut] = anneeScolaire.split('-').map(Number);
  return eleveIds.flatMap((eleveId) => Array.from({ length: nbEcheances }, (_, i) => {
    const mois = ((moisDebut - 1 + i) % 12) + 1;
    const annee = mois >= 9 ? debut : debut + 1;
    return {
      id: `${tarif.id}:${eleveId}:${i + 1}`,
      eleveId, tarifId: tarif.id, montant,
      dateEcheance: `${annee}-${String(mois).padStart(2, '0')}-05`,
      statut: 'en_attente' as const,
    };
  }));
}
