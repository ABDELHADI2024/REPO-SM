# SCHOOL MANAGMENT SYSTEM — V3.1.12

**Version de travail consolidée** — V3.1.10 a été comparée à V3.1.6 ; les évolutions de code et tests utiles de V3.1.6 sont déjà présentes dans V3.1.10. V3.1.11 a avancé le parcours Direction pédagogique. Cette V3.1.12 conserve l’onglet Propriétaire après rechargement dans le même onglet, avec contrôle d’accès maintenu. La recette navigateur de confirmation reste à exécuter.

Prototype local multi-rôles. Node.js 22 ou ultérieur. Lancer avec LANCER.cmd sous Windows ou npm start, puis ouvrir http://127.0.0.1:8080/plateforme. Les comptes de démonstration utilisent des données fictives.

Suivi actuel : [SUIVI_V3_PROPRIETAIRE.md](docs/SUIVI_V3_PROPRIETAIRE.md), [SUIVI_V3_PEDAGOGIE.md](docs/SUIVI_V3_PEDAGOGIE.md), [SUIVI_V3_SECRETARIAT.md](docs/SUIVI_V3_SECRETARIAT.md), et [SUIVI_V3_SUPER_ADMIN.md](docs/SUIVI_V3_SUPER_ADMIN.md). La confirmation navigateur propriétaire est décrite dans `docs/PROMPT_KILO_CODE_RETEST_PROPRIETAIRE_V312.md`.

# SMS-Antigravity — Prototype intégré MadrassaOS

**19 novembre 2026 — Prototype intégré V2 — poursuite du développement.** Projet principal repris depuis C06-2C V2. Le socle SQLite livré séparément est mis de côté et n'est pas inclus ici. Aucun raccordement Supabase, backend métier ou déploiement.

## Démarrer

Node.js 22 ou 24 installé. Double-cliquer **LANCER.cmd** sous Windows ou exécuter :

```sh
npm start
```

Ouvrir **http://127.0.0.1:8080**. Aucun `npm install` nécessaire au fonctionnement. Si le port est déjà occupé par Antigravity, arrêter cet ancien serveur avant de démarrer la nouvelle copie. Ne jamais tester deux versions différentes sur les mêmes données navigateur sans sauvegarde.

Les données fictives restent dans ce navigateur et cette origine. Ne pas ouvrir index.html en `file://` : routage et verrous nécessitent le serveur local. Aucun email/SMS réel ni fichier serveur n'est créé par les actions métier.

## Comptes de démonstration

Mot de passe fictif commun : **demo2026**. Ne pas employer ce modèle d'authentification en production.

| Intervenant | E-mail |
|---|---|
| Super Admin | superadmin@madrassaos.demo |
| Propriétaire | fatima@example.test |
| Directeur général | direction@example.test |
| Direction pédagogique | pedagogie@example.test |
| Administration scolaire | admissions@example.test |
| Responsable Paiement | paiement@example.test |
| Caissier | caisse@example.test |
| Enseignant | nabil@example.test |
| Parent | amal@example.test |
| Élève | younes@example.test |
| RH | rh@example.test |
| Transport | transport@example.test |
| Restauration | cantine@example.test |
| Vie scolaire | vie@example.test |
| Support plateforme | nadia@example.test |
| Facturation SaaS | karim.saas@example.test |

Après connexion, les espaces historiques restent accessibles. La section **« Gestion métier · nouveaux parcours »** ouvre le nouvel atelier, filtré par école et fonction. Lien direct : `/ecoles/anouar-al-madina/gestion?role=Directeur%20général`.

## Nouveaux parcours intégrés

- Préparation N+1, classes cibles isolées, propositions, décisions, candidatures futures et qualification des pièces.
- Clôture pédagogique conditionnée aux bulletins publiés ; activation réservée au Directeur général, archivage des effectifs, aucune mutation financière.
- Affectations explicites, coefficients avec invalidation du visa, programmes, compétences, calendrier d'examens.
- Emploi du temps avec refus de chevauchements ; devoirs publiés reliés au portail familial.
- Transport et activités avec capacité ; cantine sans doublon élève/date.
- Bibliothèque avec disponibilité, prêt et retour ; référentiels permanents conservés après changement d'année.
- Congés avec approbateur distinct, contrats et formations ; aucun moteur de paie réglementaire.
- Tarifs et génération d'échéances compatibles avec la caisse historique ; aucune facture en double pour le même tarif/élève.
- Messages internes au même établissement, annonces publiées, justifications d'absence, attestations imprimables, tâches, fournisseurs, demandes d'achat et pilotage.
- Export XLSX typé des espaces gestionnaires ; archive JSON de la seule école réservée au propriétaire.
- Premier dictionnaire de navigation FR/AR/EN et mise en page RTL : **traduction partielle**, contenus et certaines interfaces historiques restent en français.

Ces ajouts comportent des règles exécutables et des tests ; **59 domaines configurés ne signifient pas que les 244 sous-modules du concept sont achevés**. Lire les limites dans [docs/ETAT_ET_LIMITES.md](docs/ETAT_ET_LIMITES.md).

## Ajouts de cette V2

- Second responsable légal : demande, approbation distincte et révocation de l’accès.
- Rendus et correction des devoirs ; quiz à questions/choix, score distinct du bulletin officiel.
- Appel, retards, autorisations de sortie et notifications internes automatiques pour les devoirs/absences publiés.
- Montée/descente du transport, pointage des repas et facturation des prestations réellement enregistrées.
- Réservations de livres/salles, stock sans sortie négative, visiteurs.
- Temps RH, candidatures du personnel et simulation manuelle de paie ; budgets, dépenses approuvées, écritures comptables équilibrées et remises.
- Ajustement d’inscription active sans altérer les anciens bulletins.
- Modèle, export et import strict de notes Excel C05 avec aperçu, contrôle d’année et de révision.
- Indicateurs dérivés des données ; restauration ciblée des opérations, réservée au propriétaire.

Ces parcours sont accessibles dans **Gestion métier**. Pour les notes Excel, choisir la fonction Enseignant puis **Notes Excel C05** après avoir créé une évaluation. Les parcours existants restent dans l’espace d’origine.

## Vérifier

```sh
npm test
```

Les 11 suites historiques et les 6 suites ajoutées sont exécutées explicitement. Les anciennes recettes navigateur ne sont pas mélangées au décompte hors ligne.

Les recettes Playwright sont `scripts/recette-gestion.cjs` et `scripts/recette-complement.cjs`. Sa tentative ici est bloquée avant ouverture du navigateur par les permissions de l'environnement. **Aucune validation visuelle de cette livraison n'est déclarée réussie.** Pour rejouer sur votre poste :

```powershell
npm install --no-save --package-lock=false playwright@1.62.1
$env:CHROMIUM_EXECUTABLE = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node scripts/recette-gestion.cjs
node scripts/recette-complement.cjs
```

Consulter le script pour les variables de port et sortie. Il doit être exécuté sur des données synthétiques, jamais sur vos données de travail sans sauvegarde préalable.

## Documents pour continuer

- [Couverture des 244 sous-modules](docs/COUVERTURE_CONCEPT.md)
- [Rapport des ajouts V2](docs/LIVRAISON_V2.md)
- [État et limites réels](docs/ETAT_ET_LIMITES.md)
- [Parcours de recette par intervenant](docs/PARCOURS_INTERVENANTS.md)
- [Architecture et préparation Supabase](docs/ARCHITECTURE_ET_TRANSMISSION.md)
- [État des 33 nouveaux espaces](docs/DOMAINES.json)
- Quatre références historiques conservées sous `rapports/reference/`.

Gardez l'archive d'origine en sécurité. N'écrasez pas votre dossier existant : commencez par une nouvelle copie et vérifiez les parcours. Le stockage local ne constitue pas une sécurité serveur.
