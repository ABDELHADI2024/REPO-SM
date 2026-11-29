/** Regles prototype : disponible uniquement si exemplaires libres > 0 ;
 *  le stock ne descend jamais en negatif ; reservation et pret/retour suivis. */
export function exemplairesDisponibles(l: Livre): number {
  return Math.max(0, l.exemplairesTotal - l.exemplairesEmpruntes);
}

export function emprunter(livre: Livre, emprunteurId: Id, dateEmprunt: string, dateRetourPrevue: string,
  existants: EmpruntLivre[]): EmpruntLivre | { erreur: string } {
  if (exemplairesDisponibles(livre) <= 0) {
    return { erreur: `Aucun exemplaire disponible pour "${livre.titre}".` };
  }
  const dejaEmprunte = existants.some((e) => e.livreId === livre.id && e.emprunteurId === emprunteurId && !e.dateRetourReelle);
  if (dejaEmprunte) return { erreur: 'Cet emprunteur a deja ce livre en cours.' };
  return {
    id: `emp:${livre.id}:${emprunteurId}:${dateEmprunt}`,
    livreId: livre.id, emprunteurId, dateEmprunt, dateRetourPrevue, dateRetourReelle: null,
  };
}

export function retourner(emprunt: EmpruntLivre, dateRetour: string): EmpruntLivre {
  if (emprunt.dateRetourReelle) throw new Error('Emprunt deja retourne.');
  return { ...emprunt, dateRetourReelle: dateRetour };
}

export function livreApresEmprunt(l: Livre): Livre {
  if (exemplairesDisponibles(l) <= 0) throw new Error('Stock indisponible.');
  return { ...l, exemplairesEmpruntes: l.exemplairesEmpruntes + 1 };
}

export function livreApresRetour(l: Livre): Livre {
  return { ...l, exemplairesEmpruntes: Math.max(0, l.exemplairesEmpruntes - 1) };
}

/** Sortie de stock (fournitures, materiel) : jamais negative. */
export function sortirStock(exemplairesTotal: number, quantite: number): ResultatValidation {
  if (quantite <= 0) return { valide: false, raison: 'La quantite doit etre positive.' };
  if (quantite > exemplairesTotal) return { valide: false, raison: 'Sortie refusee : stock insuffisant.' };
  return { valide: true };
}
