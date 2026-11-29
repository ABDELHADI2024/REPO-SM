import { describe, it, expect } from 'vitest';
import {
  validerCreneau, filtrerPerimetreEnseignant, validerEcheanceDupliquee, genererEcheances,
  verifierEcritureEquilibree, validerPointage, justifierAbsence, tauxPresence,
  validerNote, validerImportNotes, moyennePonderee, autoriserAjustementInscription,
  peutCloturerPedagogiquement, emprunter, retourner, livreApresEmprunt, livreApresRetour,
  exemplairesDisponibles, validerAffectationTransport, pointerMonteeDescente,
  validerPointageRepas, facturerCantine, verifierAffectation, possedePermission,
  estFonctionSaas, statsCatalogue,
} from '../src/index.js';
import type { Creneau, PointagePresence, Bulletin } from '../src/index.js';

const cre = (id: string, classeId: string, enseignantId: string, jour: number, d: string, f: string): Creneau =>
  ({ id, classeId, enseignantId, jour, heureDebut: d, heureFin: f });

describe('Emploi du temps', () => {
  it('refuse un chevauchement pour la meme classe', () => {
    const existants = [cre('c1', 'cl1', 'ens1', 1, '08:00', '09:00')];
    const r = validerCreneau(cre('c2', 'cl1', 'ens2', 1, '08:30', '09:30'), existants);
    expect(r.valide).toBe(false);
    expect(r.raison).toContain('classe');
  });
  it('refuse un chevauchement pour le meme enseignant dans une autre classe', () => {
    const existants = [cre('c1', 'cl1', 'ens1', 1, '08:00', '09:00')];
    const r = validerCreneau(cre('c2', 'cl2', 'ens1', 1, '08:30', '09:30'), existants);
    expect(r.valide).toBe(false);
    expect(r.raison).toContain('enseignant');
  });
  it('accepte un creneau sans conflit (autre jour, autre classe)', () => {
    const existants = [cre('c1', 'cl1', 'ens1', 1, '08:00', '09:00')];
    expect(validerCreneau(cre('c2', 'cl2', 'ens2', 2, '08:00', '09:00'), existants).valide).toBe(true);
    expect(validerCreneau(cre('c3', 'cl1', 'ens2', 1, '09:00', '10:00'), existants).valide).toBe(true);
  });
  it('refuse une plage incoherente', () => {
    expect(validerCreneau(cre('c4', 'cl1', 'ens1', 1, '10:00', '09:00'), []).valide).toBe(false);
  });
  it("le perimetre d'un enseignant est limite a ses affectations actives de l'annee", () => {
    const items = [
      { enseignantId: 'e1', anneeScolaire: '2025-2026', actif: true },
      { enseignantId: 'e1', anneeScolaire: '2025-2026', actif: false },
      { enseignantId: 'e1', anneeScolaire: '2024-2025', actif: true },
      { enseignantId: 'e2', anneeScolaire: '2025-2026', actif: true },
    ];
    expect(filtrerPerimetreEnseignant(items, 'e1', '2025-2026')).toHaveLength(1);
  });
});

describe('Finance scolaire', () => {
  it('refuse une echeance en double pour le meme tarif/eleve', () => {
    const existantes = [{ eleveId: 'e1', tarifId: 't1', statut: 'en_attente' }];
    const r = validerEcheanceDupliquee([{ eleveId: 'e1', tarifId: 't1' }], existantes);
    expect(r.valide).toBe(false);
  });
  it('accepte un autre tarif ou apres annulation', () => {
    const existantes = [{ eleveId: 'e1', tarifId: 't1', statut: 'annulee' }];
    expect(validerEcheanceDupliquee([{ eleveId: 'e1', tarifId: 't1' }], existantes).valide).toBe(true);
    expect(validerEcheanceDupliquee([{ eleveId: 'e1', tarifId: 't2' }],
      [{ eleveId: 'e1', tarifId: 't1', statut: 'en_attente' }]).valide).toBe(true);
  });
  it('refuse une ecriture comptable desequilibree', () => {
    expect(verifierEcritureEquilibree([
      { compte: '512', debit: 100, credit: 0 },
      { compte: '701', debit: 0, credit: 90 },
    ]).valide).toBe(false);
    expect(verifierEcritureEquilibree([
      { compte: '512', debit: 100, credit: 0 },
      { compte: '701', debit: 0, credit: 100 },
    ]).valide).toBe(true);
  });
  it('genere 3 echeances correctes pour une annee scolaire', () => {
    const ech = genererEcheances({ id: 't1', montant: 3000 }, ['e1'], '2025-2026', 3);
    expect(ech).toHaveLength(3);
    expect(ech.map((e) => e.dateEcheance)).toEqual(['2025-09-05', '2025-10-05', '2025-11-05']);
    expect(ech.every((e) => e.montant === 1000)).toBe(true);
  });
});

describe('Presences', () => {
  const base: PointagePresence = { eleveId: 'e1', date: '2026-03-02', statut: 'absent' };
  it('refuse un doublon de pointage eleve/date/creneau', () => {
    expect(validerPointage(base, [base]).valide).toBe(false);
    expect(validerPointage(base, []).valide).toBe(true);
  });
  it('exige des minutes pour un retard', () => {
    expect(validerPointage({ ...base, statut: 'retard' }, []).valide).toBe(false);
    expect(validerPointage({ ...base, statut: 'retard', minutesRetard: 10 }, []).valide).toBe(true);
  });
  it('ne justifie qu une absence ou un retard, une seule fois', () => {
    expect(justifierAbsence({ ...base, statut: 'present' }, 'maladie', [])).toHaveProperty('erreur');
    const j = justifierAbsence(base, 'maladie', []);
    expect(j).toHaveProperty('id');
    expect(justifierAbsence(base, 'maladie', [j as any])).toHaveProperty('erreur');
  });
  it('calcule un taux de presence', () => {
    const pts = ['present', 'present', 'absent', 'retard'].map((s, i) =>
      ({ ...base, eleveId: `e${i}`, statut: s as PointagePresence['statut'] }));
    expect(tauxPresence(pts)).toBe(50);
  });
});

describe('Notes & bulletins', () => {
  it('valide les notes sur 20 avec coefficient positif', () => {
    const ev = { id: 'ev1', classeId: 'c1', matiereId: 'm1', periode: 'T1', coefficient: 2, publiee: false };
    expect(validerNote({ evaluationId: 'ev1', eleveId: 'e1', valeur: 15, anneeScolaire: '2025-2026', revision: 1 }, ev).valide).toBe(true);
    expect(validerNote({ evaluationId: 'ev1', eleveId: 'e1', valeur: 21, anneeScolaire: '2025-2026', revision: 1 }, ev).valide).toBe(false);
    expect(validerNote({ evaluationId: 'ev1', eleveId: 'e1', valeur: 12, anneeScolaire: '2025-2026', revision: 1 }, { ...ev, coefficient: 0 }).valide).toBe(false);
  });
  it('refuse un import Excel d une autre annee ou avec revision perimee', () => {
    const lot = [{ evaluationId: 'ev1', eleveId: 'e1', valeur: 12, anneeScolaire: '2024-2025', revision: 2 }];
    expect(validerImportNotes(lot, '2025-2026', new Map()).valide).toBe(false);
    const lot2 = [{ evaluationId: 'ev1', eleveId: 'e1', valeur: 12, anneeScolaire: '2025-2026', revision: 1 }];
    expect(validerImportNotes(lot2, '2025-2026', new Map([['e1', 1]])).valide).toBe(false);
    const lot3 = [{ evaluationId: 'ev1', eleveId: 'e1', valeur: 12, anneeScolaire: '2025-2026', revision: 2 }];
    expect(validerImportNotes(lot3, '2025-2026', new Map([['e1', 1]])).valide).toBe(true);
  });
  it('calcule une moyenne ponderee', () => {
    expect(moyennePonderee([{ valeur: 10, coefficient: 1 }, { valeur: 16, coefficient: 3 }])).toBe(14.5);
  });
  it('protege les bulletins publies des ajustements', () => {
    const b: Bulletin = { eleveId: 'e1', periode: 'T1', anneeScolaire: '2025-2026', publie: true, archive: false, moyenne: 12 };
    expect(autoriserAjustementInscription(b).valide).toBe(false);
    expect(autoriserAjustementInscription(undefined).valide).toBe(true);
  });
  it('conditionne la cloture pedagogique aux bulletins publies', () => {
    const ok: Bulletin = { eleveId: 'e1', periode: 'T1', anneeScolaire: '2025-2026', publie: true, archive: false, moyenne: 12 };
    const ko: Bulletin = { ...ok, publie: false };
    expect(peutCloturerPedagogiquement([ok]).valide).toBe(true);
    expect(peutCloturerPedagogiquement([ok, ko]).valide).toBe(false);
  });
});

describe('Bibliotheque', () => {
  const livre = { id: 'l1', titre: 'Alg 1', exemplairesTotal: 2, exemplairesEmpruntes: 1 };
  it('emprunte seulement si un exemplaire est disponible et pas deja en cours', () => {
    expect(emprunter(livre, 'e1', '2026-03-01', '2026-03-15', [])).toHaveProperty('id');
    const enCours = [{ id: 'x', livreId: 'l1', emprunteurId: 'e1', dateEmprunt: '2026-02-01', dateRetourPrevue: '2026-02-15', dateRetourReelle: null }];
    expect(emprunter(livre, 'e1', '2026-03-01', '2026-03-15', enCours)).toHaveProperty('erreur');
    const sature = { ...livre, exemplairesEmpruntes: 2 };
    expect(emprunter(sature, 'e2', '2026-03-01', '2026-03-15', [])).toHaveProperty('erreur');
  });
  it('retour et stock jamais negatifs', () => {
    const apresEmp = livreApresEmprunt(livre);
    expect(apresEmp.exemplairesEmpruntes).toBe(2);
    expect(livreApresRetour(livreApresRetour(livre)).exemplairesEmpruntes).toBe(0);
    const emp = emprunter(livre, 'e1', '2026-03-01', '2026-03-15', []) as any;
    expect(retourner(emp, '2026-03-10').dateRetourReelle).toBe('2026-03-10');
    expect(exemplairesDisponibles(livre)).toBe(1);
  });
});

describe('Transport', () => {
  const v = { id: 'v1', immatriculation: '12345-A-1', capacite: 2 };
  it('refuse l affectation si capacite atteinte ou eleve deja affecte', () => {
    const affs = [{ id: 'a1', vehiculeId: 'v1', eleveId: 'e1', active: true }];
    expect(validerAffectationTransport(v, affs, { id: 'a2', vehiculeId: 'v1', eleveId: 'e2', active: true }).valide).toBe(true);
    expect(validerAffectationTransport(v, [...affs, { id: 'a2', vehiculeId: 'v1', eleveId: 'e2', active: true }],
      { id: 'a3', vehiculeId: 'v1', eleveId: 'e3', active: true }).valide).toBe(false);
    expect(validerAffectationTransport(v, affs, { id: 'a4', vehiculeId: 'v1', eleveId: 'e1', active: true }).valide).toBe(false);
  });
  it('refuse un double pointage montee/descente', () => {
    const pts = [{ affectationId: 'a1', date: '2026-03-02', sens: 'montee' as const, heure: '07:30' }];
    expect(pointerMonteeDescente(pts, { affectationId: 'a1', date: '2026-03-02', sens: 'montee', heure: '07:35' }).valide).toBe(false);
    expect(pointerMonteeDescente(pts, { affectationId: 'a1', date: '2026-03-02', sens: 'descente', heure: '16:30' }).valide).toBe(true);
  });
});

describe('Restauration', () => {
  it('refuse un doublon repas eleve/date et facture les prestations reelles', () => {
    const p = { id: 'r1', eleveId: 'e1', date: '2026-03-02', formule: 'standard' as const, pointe: true };
    expect(validerPointageRepas([p], p).valide).toBe(false);
    expect(validerPointageRepas([], p).valide).toBe(true);
    const fact = facturerCantine([p, { ...p, id: 'r2', pointe: false }], { standard: 30, speciale: 45 });
    expect(fact).toHaveLength(1);
    expect(fact[0].montant).toBe(30);
  });
});

describe('Gouvernance & isolation', () => {
  const affs = [
    { utilisateurId: 'u1', ecoleId: 'ec1', fonctionCle: 'directeur_general', active: true },
    { utilisateurId: 'u1', ecoleId: 'ec2', fonctionCle: 'enseignant', active: false },
  ];
  it('verifie les affectations actives par ecole', () => {
    expect(verifierAffectation(affs, 'u1', 'ec1', 'directeur_general').valide).toBe(true);
    expect(verifierAffectation(affs, 'u1', 'ec2', 'enseignant').valide).toBe(false);
    expect(verifierAffectation(affs, 'u2', 'ec1', 'directeur_general').valide).toBe(false);
  });
  it('les fonctions SaaS ne donnent pas acces a la finance scolaire', () => {
    expect(estFonctionSaas('facturation_saas')).toBe(true);
    expect(estFonctionSaas('caissier')).toBe(false);
  });
  it('verifie la matrice de permissions', () => {
    const perms = [{ fonctionCle: 'caissier', module: 'encaissements', action: 'ecrire' as const }];
    expect(possedePermission(perms, 'caissier', 'encaissements', 'ecrire')).toBe(true);
    expect(possedePermission(perms, 'caissier', 'encaissements', 'valider')).toBe(false);
  });
});

describe('Catalogue', () => {
  it('contient exactement 9 poles, 56 modules et 244 sous-modules', () => {
    const s = statsCatalogue();
    expect(s.poles).toBe(9);
    expect(s.modules).toBe(56);
    expect(s.sousModules).toBe(244);
  });
});
