/** Regle prototype : cantine sans doublon eleve/date ; pointage des repas
 *  puis facturation des prestations reellement enregistrees. */
export function validerPointageRepas(existants: RepasCantine[], nouveau: RepasCantine): ResultatValidation {
  const doublon = existants.some((r) => r.eleveId === nouveau.eleveId && r.date === nouveau.date);
  if (doublon) return { valide: false, raison: 'Un repas est deja pointe pour cet eleve a cette date.' };
  return { valide: true };
}

/** Facturation basee sur les prestations reellement pointees, jamais estimees. */
export function facturerCantine(pointages: RepasCantine[], prixFormules: { standard: number; speciale: number }) {
  return pointages.filter((p) => p.pointe).map((p) => ({
    eleveId: p.eleveId, date: p.date,
    montant: p.formule === 'speciale' ? prixFormules.speciale : prixFormules.standard,
  }));
}
