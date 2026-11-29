# Directives Agents — MadrassaOS / SMS

Ce document définit les règles permanentes d'intervention et de gouvernance technique pour tout agent intervenant sur le projet MadrassaOS / SMS.

## Règles impératives de gouvernance et de travail

1. **Consulter la référence maître avant chaque chantier** : Se référer systématiquement à `rapports/reference/MADRASSAOS_MASTER_REFERENCE.md`, `MADRASSAOS_AUDIT_GLOBAL.md`, `MADRASSAOS_ROADMAP.md` et `MADRASSAOS_IMPORT_EXPORT_MATRIX.md` avant toute décision de conception, d'extension ou de correction.
2. **Distinguer exigences validées, propositions et fonctions vérifiées** : Ne jamais confondre une proposition d'agent avec une exigence validée. Une fonctionnalité n'est déclarée vérifiée que lorsqu'elle dispose de preuves automatisées et reproductibles.
3. **Après chaque chantier, actualiser les états concernés** : Mettre à jour les statuts d'implémentation et de conformité dans la documentation de suivi et les rapports d'étape.
4. **Conserver les décisions antérieures dans un historique daté** : Ne jamais supprimer ou écraser les décisions architecturales et arbitrages passés ; consigner toute évolution dans un historique clair et horodaté.
5. **Signaler les écarts avec le concept initial** : Tout compromis, écart ou limitation par rapport aux spécifications maîtres doit être explicitement documenté et motivé.
6. **Ne jamais déclarer un module terminé sur la seule présence d'une page** : L'existence d'une vue HTML ou d'un écran n'équivaut pas à une fonctionnalité achevée ; l'état backend, la persistance, les règles de gestion sous verrou, la sécurité des accès et la gestion d'erreurs doivent être prouvés.
7. **Conserver les tests, scripts de recette et preuves** : Tous les tests hors ligne, scripts de recette navigateur, captures de vérification et traces d'audit doivent être conservés, versionnés et ré-exécutables sans régression.


## Livraison prototype intégré — 19 novembre 2026
Lire docs/ETAT_ET_LIMITES.md et docs/DOMAINES.json avant toute suite. SMS-Antigravity reste le projet principal ; aucun socle SQLite séparé ici. Ne pas déclarer les 244 sous-modules terminés. Préserver les tests et les 9 différés identifiés. La recette navigateur de cette livraison est bloquée, pas réussie. Toute suite met à jour les références en conservant l’historique.

## Suivi prototype intégré V2 — 19 novembre 2026
Lire docs/LIVRAISON_V2.md et docs/COUVERTURE_CONCEPT.md. Source active : 59 domaines, 285 tests passants et 9 différés historiques. Conserver la distinction VM/HTTP simulé/XLSX réel/recette Chromium bloquée. Ne pas déclarer le prototype complet tant que les manques recensés et la recette réelle ne sont pas traités.

## Suivi V3.1.8 — 23 novembre 2026
Parcours Propriétaire avancé (voir docs/SUIVI_V3_PROPRIETAIRE.md). Source active : 390 tests passants. Les écrans Abonnement, Mon école et Journal n'ont pas de recette navigateur ; ne pas les déclarer validés visuellement. Les autres rôles n'ont pas été modifiés.

## Suivi V3.1.9 — 23 novembre 2026
Parcours Secrétariat / Administration scolaire avancé (voir docs/SUIVI_V3_SECRETARIAT.md). Source active : 423 tests passants (390 existants inchangés + 33 `SEC-01` à `SEC-33`). Les écrans Tableau de bord du secrétariat, Dossier élève et Certificat n'ont pas de recette navigateur ; ne pas les déclarer validés visuellement. Les autres rôles n'ont pas été modifiés. Aucun compte Secrétaire n'est ajouté au jeu de démonstration (un test historique exige son absence au départ) : le Responsable Administration scolaire le crée par « Équipe du service ».

## Suivi V3.1.11 — 24 novembre 2026
Parcours Direction pédagogique avancé. Le résumé pédagogique exige désormais une session dont l’acteur est affecté à l’établissement et au rôle demandé, et il est affiché dans le tableau de bord historique. `tests/pedagogie-parcours.cjs` couvre PEDA-01 à PEDA-37. `npm test` : 460 réussis, 0 échec, 0 différé. La recette navigateur visible multi-rôles reste à exécuter ; ne pas présenter les tests VM comme une validation visuelle ni déclarer le produit complet à 100 %.

## Suivi V3.1.12 — 24 novembre 2026
Le rapport navigateur Propriétaire attribuait à tort un échec d’isolation au message de connexion. Le code et les contrôles `PROP-02`, `PROP-16` montrent que l’acteur est revalidé pour l’école demandée et qu’aucune donnée de l’autre école n’est rendue. L’onglet de l’espace propriétaire est maintenant conservé dans `sessionStorage`, par école et par onglet navigateur ; `PROP-24` vérifie le rechargement et `PROP-25` vérifie le refus inter-écoles avec la session Fatima toujours active. Parcours navigateur ciblé encore à rejouer avec le prompt V3.1.12.
