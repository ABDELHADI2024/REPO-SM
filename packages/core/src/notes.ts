/** Regles prototypes :
 *  - Notes sur 20, coefficiente par evaluation, revalidation annee + revision (import Excel C05).
 *  - Un ajustement d'inscription n'altere jamais un bulletin deja publie/archive.
 *  - Cloture pedagogique conditionnee aux bulletins publies.
 */
export function validerNote(note: Note, evaluation: Evaluation): ResultatValidation {
  if (note.valeur < 0 || note.valeur > 20) {
    return { valide: false, raison: 'La note doit etre comprise entre 0 et 20.' };
  }
  if (evaluation.coefficient <= 0) {
    return { valide: false, raison: 'Le coefficient doit etre strictement positif.' };
  }
  return { valide: true };
}

export interface ImportNoteExcel {
  evaluationId: Id; eleveId: Id; valeur: number;
  anneeScolaire: string; revision: number;
}

/** Import strict type : le lot est refuse si l'annee ne correspond pas
 *  ou si une revision est anterieure a celle connue (anti-ecrasement). */
export function validerImportNotes(lot: ImportNoteExcel[], anneeActive: string,
  revisionsConnues: Map<Id, number>): ResultatValidation {
  const mauvaiseAnnee = lot.some((l) => l.anneeScolaire !== anneeActive);
  if (mauvaiseAnnee) return { valide: false, raison: `Le lot concerne une autre annee que ${anneeActive}.` };
  for (const l of lot) {
    const connue = revisionsConnues.get(l.eleveId) ?? 0;
    if (l.revision <= connue) {
      return { valide: false, raison: `Revision perimee pour l'eleve ${l.eleveId} (recue ${l.revision}, connue ${connue}).` };
    }
    if (l.valeur < 0 || l.valeur > 20) {
      return { valide: false, raison: `Note hors bornes pour l'eleve ${l.eleveId}.` };
    }
  }
  return { valide: true };
}

export function moyennePonderee(notes: { valeur: number; coefficient: number }[]): number {
  const totalCoef = notes.reduce((s, n) => s + n.coefficient, 0);
  if (totalCoef === 0) return 0;
  return Math.round((notes.reduce((s, n) => s + n.valeur * n.coefficient, 0) / totalCoef) * 100) / 100;
}

/** Ajustement d'inscription : refuse si le bulletin de la periode est publie/archive. */
export function autoriserAjustementInscription(bulletin: Bulletin | undefined): ResultatValidation {
  if (bulletin && (bulletin.publie || bulletin.archive)) {
    return { valide: false, raison: 'Bulletin deja publie : ajustement refuse pour ne pas alterer les anciens bulletins.' };
  }
  return { valide: true };
}

/** Cloture pedagogique possible uniquement si tous les bulletins de la classe/periode sont publies. */
export function peutCloturerPedagogiquement(bulletins: Bulletin[]): ResultatValidation {
  const nonPublies = bulletins.filter((b) => !b.publie).length;
  if (nonPublies > 0) {
    return { valide: false, raison: `${nonPublies} bulletin(s) non publie(s) : cloture impossible.` };
  }
  return { valide: true };
}
