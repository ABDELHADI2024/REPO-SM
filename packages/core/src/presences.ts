/** Regle prototype : pas de doublon de pointage pour le meme eleve/date/creneau ;
 *  un retard porte des minutes ; une justification laisse une trace immuable. */
export function pointageDejaEnregistre(existants: PointagePresence[], nouveau: PointagePresence): boolean {
  return existants.some((p) =>
    p.eleveId === nouveau.eleveId && p.date === nouveau.date && p.creneauId === nouveau.creneauId);
}

export function validerPointage(nouveau: PointagePresence, existants: PointagePresence[]): ResultatValidation {
  if (pointageDejaEnregistre(existants, nouveau)) {
    return { valide: false, raison: 'Un pointage existe deja pour cet eleve, cette date et ce creneau.' };
  }
  if (nouveau.statut === 'retard' && !(nouveau.minutesRetard && nouveau.minutesRetard > 0)) {
    return { valide: false, raison: 'Un retard doit indiquer les minutes de retard.' };
  }
  return { valide: true };
}

/** Justification : le pointage original n'est pas modifie, la justification s'ajoute. */
export interface JustificationAbsence {
  id: Id; pointageEleveId: Id; pointageDate: string; motif: string;
  statut: 'en_attente' | 'acceptee' | 'refusee';
  decidePar?: Id;
}

export function justifierAbsence(pointage: PointagePresence, motif: string,
  existantes: JustificationAbsence[]): JustificationAbsence | { erreur: string } {
  if (pointage.statut !== 'absent' && pointage.statut !== 'retard') {
    return { erreur: "Seules les absences et retards peuvent etre justifies." };
  }
  if (!motif.trim()) return { erreur: 'Le motif de justification est obligatoire.' };
  if (existantes.some((j) => j.pointageEleveId === pointage.eleveId && j.pointageDate === pointage.date
      && j.statut !== 'refusee')) {
    return { erreur: 'Une justification est deja en cours ou acceptee pour cette absence.' };
  }
  return {
    id: `just:${pointage.eleveId}:${pointage.date}`,
    pointageEleveId: pointage.eleveId, pointageDate: pointage.date, motif,
    statut: 'en_attente',
  };
}

/** Taux de presence pour le pilotage. */
export function tauxPresence(pointages: PointagePresence[]): number {
  if (pointages.length === 0) return 0;
  const presents = pointages.filter((p) => p.statut === 'present' || p.statut === 'autorisation_sortie').length;
  return Math.round((presents / pointages.length) * 1000) / 10;
}
