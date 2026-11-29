/** Catalogue fonctionnel SMS : 9 poles, 56 modules, 244 sous-modules.
 *  Reconstruit a partir du concept MadrassaOS (README, docs, rapports).
 *  IMPORTANT : le fichier docs/COUVERTURE_CONCEPT.md du prototype n'est pas
 *  dans le depot public ; les intitules sont reconstruits. Les regles executees
 *  decoulent du README V3.1.15 et des tests historiques. */
export interface SousModule { code: string; titre: string; etat: 'livre' | 'partiel' | 'planifie'; }
export interface Module { code: string; titre: string; sousModules: SousModule[]; }
export interface Pole { code: string; titre: string; modules: Module[]; }

const sm = (pole: string, mod: string, titres: string[], etat: SousModule['etat'] = 'livre'): SousModule[] =>
  titres.map((titre, i) => ({ code: pole + '.' + mod + '.' + String(i + 1).padStart(2, '0'), titre, etat }));

export const CATALOGUE: Pole[] = [
  { code: 'P1', titre: 'Plateforme SaaS', modules: [
{ code: 'M01', titre: 'Console Super Admin', sousModules: sm('P1','M01',['Console centrale','Environnements DEV/STAGING/PROD','Journal de plateforme','Maintenance et maintenance mode']) },
{ code: 'M02', titre: 'Prospects & CRM', sousModules: sm('P1','M02',['Pipeline de prospects','Offres commerciales','Devis','Conversion en abonnement']) },
{ code: 'M03', titre: 'Offres & tarification', sousModules: sm('P1','M03',['Plans SaaS','Grilles de prix','Options et addons','Periodes d essai']) },
{ code: 'M04', titre: 'Abonnements & facturation SaaS', sousModules: sm('P1','M04',['Abonnements','Cycles de facturation','Factures SaaS','Relances et suspension']) },
{ code: 'M05', titre: 'Paiements SaaS', sousModules: sm('P1','M05',['Encaissements','Moyens de paiement','Remboursements','Rapprochement bancaire']) },
{ code: 'M06', titre: 'Support & incidents', sousModules: sm('P1','M06',['Tickets support','Base de connaissances','Suivi des incidents','Satisfaction et enquetes'], 'partiel') },
  ]},
  { code: 'P2', titre: 'Gouvernance & Organisation', modules: [
{ code: 'M01', titre: 'Proprietaires & groupes scolaires', sousModules: sm('P2','M01',['Espace proprietaire','Groupes scolaires','Etablissements rattaches','Branding : logo et couleurs']) },
{ code: 'M02', titre: 'Etablissements', sousModules: sm('P2','M02',['Fiche etablissement','Annees scolaires','Calendrier scolaire','Parametres locaux']) },
{ code: 'M03', titre: 'Fonctions & responsabilites', sousModules: sm('P2','M03',['Catalogue de fonctions','Hierarchie de fonctions','Configuration par etablissement','Delegations temporaires']) },
{ code: 'M04', titre: 'Affectations', sousModules: sm('P2','M04',['Affectation d utilisateurs','Fonctions multiples','Historique des affectations','Revalidation de session par ecole']) },
{ code: 'M05', titre: 'Permissions', sousModules: sm('P2','M05',['Matrice module x action','Profils de permissions','Permissions fines','Verification cote serveur']) },
{ code: 'M06', titre: 'Securite & conformite', sousModules: sm('P2','M06',['MFA des comptes sensibles','Journal d audit','Gestion des sessions','Protection des donnees (RGPD)','Politiques de mot de passe']) },
{ code: 'M07', titre: 'Internationalisation', sousModules: sm('P2','M07',['Francais','Arabe RTL','Anglais','Fuseaux et formats locaux','Traduction du dictionnaire de navigation']) },
  ]},
  { code: 'P3', titre: 'Scolarite & Admissions', modules: [
{ code: 'M01', titre: 'Admissions', sousModules: sm('P3','M01',['Preparation N+1 et classes cibles','Candidatures futures','Qualification des pieces','Decisions d admission']) },
{ code: 'M02', titre: 'Inscriptions', sousModules: sm('P3','M02',['Inscription nouvelle','Reinscription','Ajustement d inscription active','Transferts et sorties']) },
{ code: 'M03', titre: 'Eleves', sousModules: sm('P3','M03',['Dossier eleve','Responsables legaux','Documents eleve','Historique de parcours']) },
{ code: 'M04', titre: 'Parents & portail familial', sousModules: sm('P3','M04',['Comptes parents','Acces aux enfants','Second responsable legal : demande et approbation','Revelation et revocation d acces']) },
{ code: 'M05', titre: 'Classes & structure', sousModules: sm('P3','M05',['Niveaux','Classes et effectifs','Matiere principale / tuteur','Repartition des eleves','Capacites des classes']) },
{ code: 'M06', titre: 'Emploi du temps', sousModules: sm('P3','M06',['Creation de creneaux','Refus de chevauchements','Salles','Publication de l emploi du temps']) },
  ]},
  { code: 'P4', titre: 'Pedagogie', modules: [
{ code: 'M01', titre: 'Programmes', sousModules: sm('P4','M01',['Programmes par matiere','Sequences','Contenus de cours','Ressources pedagogiques']) },
{ code: 'M02', titre: 'Competences', sousModules: sm('P4','M02',['Referentiel de competences','Niveaux de maitrise','Evaluation par competences','Rapport competences / notes','Bulletins par competences']) },
{ code: 'M03', titre: 'Devoirs', sousModules: sm('P4','M03',['Creation de devoirs','Publication au portail familial','Rendus des eleves','Correction et retour']) },
{ code: 'M04', titre: 'Evaluations', sousModules: sm('P4','M04',['Types d evaluations','Calendrier d examens','Coefficients','Invalidation du visa']) },
{ code: 'M05', titre: 'Notes', sousModules: sm('P4','M05',['Saisie des notes','Import Excel C05 strict','Controle d annee et de revision','Historique des revisions','Verrouillage des notes apres visa']) },
{ code: 'M06', titre: 'Bulletins', sousModules: sm('P4','M06',['Modele de bulletin','Generation','Publication','Archivage','Accuses de lecture']) },
{ code: 'M07', titre: 'Cloture pedagogique', sousModules: sm('P4','M07',['Conditions de cloture (bulletins publies)','Activation par le Directeur general','Archivage des effectifs','Verrou des mutations financieres']) },
  ]},
  { code: 'P5', titre: 'Vie scolaire', modules: [
{ code: 'M01', titre: 'Presences', sousModules: sm('P5','M01',['Appel par creneau','Absences','Retards en minutes','Autorisations de sortie','Historique de l appel']) },
{ code: 'M02', titre: 'Justifications', sousModules: sm('P5','M02',['Demande de justification parent','Approbation par la vie scolaire','Tracabilite immuable','Statistiques de justification']) },
{ code: 'M03', titre: 'Discipline', sousModules: sm('P5','M03',['Incidents','Sanctions','Mesures educatives','Suivi comportemental','Preavis et appel des parents'], 'partiel') },
{ code: 'M04', titre: 'Documents & attestations', sousModules: sm('P5','M04',['Attestations imprimables','Certificats de scolarite','Modeles de documents','Historique d emission','Signature simple']) },
  ]},
  { code: 'P6', titre: 'Finance scolaire', modules: [
{ code: 'M01', titre: 'Tarifs', sousModules: sm('P6','M01',['Grilles de tarifs','Remises','Tarifs fratries','Bourses et exemptions','Simulateur de grille']) },
{ code: 'M02', titre: 'Echeances & facturation', sousModules: sm('P6','M02',['Generation d echeances','Anti-doublon tarif/eleve','Echeancier eleve','Rappels de paiement']) },
{ code: 'M03', titre: 'Caisse & encaissements', sousModules: sm('P6','M03',['Encaissement','Recus','Remises en banque','Cloture de caisse','Multi-devises']) },
{ code: 'M04', titre: 'Comptabilite', sousModules: sm('P6','M04',['Plan comptable','Ecritures equilibrees','Journaux','Rapprochement']) },
{ code: 'M05', titre: 'Budget & depenses', sousModules: sm('P6','M05',['Budgets','Depenses approuvees','Fournisseurs','Demandes d achat']) },
{ code: 'M06', titre: 'Reporting financier', sousModules: sm('P6','M06',['Suivi du recouvrement','Soldes eleves','Exports XLSX type','Separation stricte finance SaaS / scolaire']) },
  ]},
  { code: 'P7', titre: 'Personnel & RH', modules: [
{ code: 'M01', titre: 'Personnel', sousModules: sm('P7','M01',['Fiches du personnel','Postes','Affectations','Documents du personnel','Organigramme']) },
{ code: 'M02', titre: 'Enseignants', sousModules: sm('P7','M02',['Profils enseignants','Affectations actives de l annee','Horaires','Matieres enseignees','Documents pedagogiques']) },
{ code: 'M03', titre: 'Contrats', sousModules: sm('P7','M03',['Types de contrats','Cycles','Renouvellements','Archivage des contrats']) },
{ code: 'M04', titre: 'Temps & conges', sousModules: sm('P7','M04',['Demandes de conges','Approbateur distinct','Soldes','Calendrier RH']) },
{ code: 'M05', titre: 'Formation & recrutement', sousModules: sm('P7','M05',['Formations','Candidatures du personnel','Entretiens','Integration (onboarding)']) },
{ code: 'M06', titre: 'Paie (simulation)', sousModules: sm('P7','M06',['Simulation manuelle de paie','Bulletins de simulation','Historique des simulations','Aucun moteur de paie reglementaire']) },
  ]},
  { code: 'P8', titre: 'Services scolaires', modules: [
{ code: 'M01', titre: 'Transport', sousModules: sm('P8','M01',['Vehicules','Itineraires et arrets','Affectations avec capacite','Pointage montee / descente','Facturation du transport']) },
{ code: 'M02', titre: 'Restauration', sousModules: sm('P8','M02',['Menus','Pointage des repas sans doublon','Formules','Facturation des prestations reelles']) },
{ code: 'M03', titre: 'Bibliotheque', sousModules: sm('P8','M03',['Catalogue','Pret et retour','Reservations','Disponibilite et stock','Retards de retour']) },
{ code: 'M04', titre: 'Sante scolaire', sousModules: sm('P8','M04',['Visites medicales','Traitements','Urgences','Confidentialite des donnees de sante'], 'partiel') },
{ code: 'M05', titre: 'Activites & clubs', sousModules: sm('P8','M05',['Catalogue d activites','Inscriptions avec capacite','Presences aux activites','Facturation des activites']) },
{ code: 'M06', titre: 'Stock & fournitures', sousModules: sm('P8','M06',['Articles','Mouvements de stock','Stock jamais negatif','Inventaires']) },
{ code: 'M07', titre: 'Reservation de salles', sousModules: sm('P8','M07',['Salles','Creneaux de reservation','Reservations','Anti-chevauchement de salles']) },
  ]},
  { code: 'P9', titre: 'Communication & Pilotage', modules: [
{ code: 'M01', titre: 'Messagerie interne', sousModules: sm('P9','M01',['Messages internes','Perimetre du meme etablissement','Pieces jointes','Archivage','Accuses de lecture']) },
{ code: 'M02', titre: 'Annonces & notifications', sousModules: sm('P9','M02',['Annonces publiees','Notifications automatiques (devoirs, absences)','Canaux web / mobile / email','Preferences de notification','Modeles de messages']) },
{ code: 'M03', titre: 'Documents (GED)', sousModules: sm('P9','M03',['Bibliotheque de documents','Modeles','Depot Supabase Storage','Retention']) },
{ code: 'M04', titre: 'Pilotage & tableaux de bord', sousModules: sm('P9','M04',['KPI par role','Effectifs et admissions','Finances scolaires','Alertes','Comparaison inter-annees']) },
{ code: 'M05', titre: 'Statistiques & rapports', sousModules: sm('P9','M05',['Rapports standards','Exports XLSX type','Rapports personnalises','Planification d envoi']) },
{ code: 'M06', titre: 'Archives & restauration', sousModules: sm('P9','M06',['Archive JSON de l ecole (proprietaire)','Restauration ciblee des operations','Retention','Journal de restauration']) },
{ code: 'M07', titre: 'Applications mobiles', sousModules: sm('P9','M07',['Application parent / eleve (Expo)','Application enseignant','Notifications push','Mode hors-ligne','Authentification mobile','Changement de langue in-app'], 'partiel') },
  ]},
];

export function statsCatalogue() {
  const modules = CATALOGUE.flatMap((p) => p.modules);
  const sousModules = modules.flatMap((m) => m.sousModules);
  return {
    poles: CATALOGUE.length,
    modules: modules.length,
    sousModules: sousModules.length,
    livres: sousModules.filter((s) => s.etat === 'livre').length,
    partiels: sousModules.filter((s) => s.etat === 'partiel').length,
    planifies: sousModules.filter((s) => s.etat === 'planifie').length,
  };
}
