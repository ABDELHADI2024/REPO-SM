export type Id = string;

export interface Creneau {
  id: Id;
  classeId: Id;
  enseignantId: Id;
  jour: number;          // 1 = lundi ... 7 = dimanche
  heureDebut: string;    // "HH:MM"
  heureFin: string;      // "HH:MM"
  matiereId?: Id;
  salle?: string;
}

export interface Eleve { id: Id; nom: string; prenom: string; }

export interface Tarif { id: Id; ecoleId: Id; libelle: string; montant: number; }

export interface Echeance {
  id: Id;
  eleveId: Id;
  tarifId: Id;
  montant: number;
  dateEcheance: string;  // ISO date
  statut: 'en_attente' | 'payee' | 'annulee';
}

export interface PointagePresence {
  eleveId: Id;
  date: string;          // ISO date
  creneauId?: Id;
  statut: 'present' | 'absent' | 'retard' | 'autorisation_sortie';
  minutesRetard?: number;
  justifiee?: boolean;
  motifJustification?: string;
}

export interface Evaluation {
  id: Id;
  classeId: Id;
  matiereId: Id;
  periode: string;       // ex: "T1"
  coefficient: number;
  publiee: boolean;
}

export interface Note {
  evaluationId: Id;
  eleveId: Id;
  valeur: number;        // sur 20
  anneeScolaire: string; // ex: "2025-2026"
  revision: number;      // compteur de revision anti-ecrasement
}

export interface Livre {
  id: Id;
  titre: string;
  exemplairesTotal: number;
  exemplairesEmpruntes: number;
}

export interface EmpruntLivre {
  id: Id;
  livreId: Id;
  emprunteurId: Id;
  dateEmprunt: string;
  dateRetourPrevue: string;
  dateRetourReelle?: string | null;
}

export interface VehiculeTransport { id: Id; immatriculation: string; capacite: number; }

export interface AffectationTransport {
  id: Id;
  vehiculeId: Id;
  eleveId: Id;
  active: boolean;
}

export interface RepasCantine { id: Id; eleveId: Id; date: string; formule: 'standard' | 'speciale'; pointe: boolean; }

export interface Fonction {
  cle: string;
  libelle: string;
  pere?: string;
}

export interface AffectationFonction {
  utilisateurId: Id;
  ecoleId: Id;
  fonctionCle: string;
  active: boolean;
}

export interface Permission {
  fonctionCle: string;
  module: string;
  action: 'lire' | 'ecrire' | 'valider' | 'exporter';
}

export interface Bulletin {
  eleveId: Id;
  periode: string;
  anneeScolaire: string;
  publie: boolean;
  archive: boolean;
  moyenne: number;
}
