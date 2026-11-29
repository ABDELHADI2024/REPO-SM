/** Regle prototype : l'emploi du temps refuse tout chevauchement de creneaux
 *  (pour une meme classe OU le meme enseignant, meme jour). */
export function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    throw new Error(`Heure invalide: ${hhmm}`);
  }
  return h * 60 + m;
}

export interface ResultatValidation { valide: boolean; raison?: string; }

export function creneauxSeChevauchent(a: { jour: number; heureDebut: string; heureFin: string },
  b: { jour: number; heureDebut: string; heureFin: string }): boolean {
  if (a.jour !== b.jour) return false;
  return minutes(a.heureDebut) < minutes(b.heureFin) && minutes(b.heureDebut) < minutes(a.heureFin);
}

export function validerCreneau(nouveau: Creneau, existants: Creneau[]): ResultatValidation {
  if (minutes(nouveau.heureDebut) >= minutes(nouveau.heureFin)) {
    return { valide: false, raison: "L'heure de fin doit etre apres l'heure de debut." };
  }
  const conflit = existants.find((c) =>
    (c.classeId === nouveau.classeId || c.enseignantId === nouveau.enseignantId) &&
    creneauxSeChevauchent(c, nouveau)
  );
  if (conflit) {
    return {
      valide: false,
      raison: conflit.classeId === nouveau.classeId
        ? `Chevauchement pour la classe (${conflit.heureDebut}-${conflit.heureFin}).`
        : `Chevauchement pour l'enseignant (${conflit.heureDebut}-${conflit.heureFin}).`,
    };
  }
  return { valide: true };
}

/** Regle V3.1.15 : un enseignant ne voit que ses affectations actives de l'annee active. */
export function filtrerPerimetreEnseignant<T extends { enseignantId: Id; anneeScolaire?: string; actif?: boolean }>(
  items: T[], enseignantId: Id, anneeActive: string
): T[] {
  return items.filter((i) => i.enseignantId === enseignantId
    && (i.actif === undefined || i.actif === true)
    && (i.anneeScolaire === undefined || i.anneeScolaire === anneeActive));
}
