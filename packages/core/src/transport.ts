/** Regle prototype : transport et activites avec capacite ; montee/descente pointees. */
export function validerAffectationTransport(vehicule: VehiculeTransport,
  affectations: AffectationTransport[], nouvelle: AffectationTransport): ResultatValidation {
  if (!nouvelle.active) return { valide: true };
  const dejaAffecte = affectations.some((a) =>
    a.eleveId === nouvelle.eleveId && a.active && a.id !== nouvelle.id);
  if (dejaAffecte) return { valide: false, raison: 'Eleve deja affecte a un autre vehicule actif.' };
  const placesPrises = affectations.filter((a) => a.vehiculeId === vehicule.id && a.active).length;
  if (placesPrises >= vehicule.capacite) {
    return { valide: false, raison: `Capacite atteinte (${vehicule.capacite} places) pour ${vehicule.immatriculation}.` };
  }
  return { valide: true };
}

export interface PointMonteeDescente { affectationId: Id; date: string; sens: 'montee' | 'descente'; heure: string; }

export function pointerMonteeDescente(existants: PointMonteeDescente[], p: PointMonteeDescente): ResultatValidation {
  const doublon = existants.some((e) => e.affectationId === p.affectationId && e.date === p.date && e.sens === p.sens);
  if (doublon) return { valide: false, raison: `Pointage ${p.sens} deja enregistre pour cette date.` };
  return { valide: true };
}
