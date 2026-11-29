# RAPPORT — SMS PRO V1

## 1. Ce qui a été étudié

Le dépôt `ABDELHADI2024/REPO-SM` ne contient pas le code applicatif du prototype : il contient un serveur local (`serveur.cjs`), un test Playwright P0, des manifests SHA-256, `AGENTS.md`, `CHANGELOG_V3115.md` et un README très détaillé. Les règles métier exécutables ont donc été reprises du README V3.1.15, d'AGENTS.md et du CHANGELOG (règles documentées et testées côté prototype). Les documents cités mais absents (`docs/COUVERTURE_CONCEPT.md`, `docs/ETAT_ET_LIMITES.md`, rapports de référence) n'ont pas pu être lus.

## 2. Réalisé (fonctionnel, code réel)

- **Monorepo pnpm complet** : apps web (Next.js 15 + TS + Tailwind + design system), apps mobile (Expo), packages core/ui/i18n, migrations Supabase.
- **Schéma PostgreSQL (5 migrations)** : ~40 tables, contraintes, index, triggers métier, RLS intégrale, schéma `saas` séparé, bucket Storage `documents` avec policies.
- **Catalogue fonctionnel** : 9 pôles, 56 modules, 244 sous-modules (test de comptes exacts), états livre/partiel.
- **Web** : 11 écrans (dashboard KPI, élèves + création, classes, emploi du temps avec anti-chevauchement client+DB, présences avec anti-doublon + taux, notes/bulletins avec validations, finances avec échéancier anti-doublon + encaissements, admissions avec décisions, communication, paramètres branding/années, console Super Admin sur `saas`). Session revalidée par établissement, refus inter-établissements, navigation par fonction, FR/AR(RTL)/EN.
- **Mobile** : portail famille (enfants approuvés, notifications, pull-to-refresh), configuré Android/iOS.
- **Cœur métier** : 8 domaines de règles pures partagées Web/Mobile/serveur.
- **Sécurité** : RLS partout, isolation par affectations actives, fonctions SaaS cloisonnées (jamais finance scolaire), MFA prévu (`profiles.mfa_requis`), audit journal, secrets hors code, .env.example sans secrets.

## 3. Améliorations par rapport au prototype

- Vraie persistance serveur (PostgreSQL) au lieu du stockage navigateur ; vraie auth (Supabase Auth) au lieu du mot de passe fictif ; RLS au lieu de contrôles UI uniquement ; règles redondées en base (contraintes/triggers) ; i18n centralisé avec RTL ; design system thématable ; tests automatisés de règles ; monorepo réutilisable mobile.

## 4. Partiel / planifié (non terminé — déclaré honnêtement)

- **Partiel** : discipline, santé scolaire, support/tickets, mobile enseignant, notifications push réelles, mode hors-ligne, import Excel C05 (règles prêtes, parsing XLSX à câbler), exports XLSX, bulletins PDF imprimables.
- **Planifié** : interfaces détaillées des sous-modules non couverts par les écrans ci-dessus (voir états dans docs/CATALOGUE_FONCTIONNEL.md), paie réelle (exclue par règle), intégration paiement SaaS réel.

## 5. Tests réellement exécutés

- 24 vérifications de règles métier exécutées dans un runtime TS pendant la construction : **24/24 réussies**.
- Catalogue vérifié : 9/56/244 exacts, aucun doublon de code.
- Non exécutables ici (Node/Supabase absents de l'environnement) : Vitest, typecheck, builds Next/Expo, `supabase db push`, recette navigateur. Voir TESTS.md.

## 6. Pour poursuivre (passation)

Voir PASSATION.md. Ordre recommandé : 1) `supabase db push` sur DEV + correction éventuelle des migrations ; 2) `pnpm install && pnpm test` ; 3) câbler les Route Handlers serveur pour les actions sensibles ; 4) compléter les modules « partiel ».

## 7. Anomalies ouvertes

- Migrations jamais appliquées sur une base réelle : risque de retouches SQL (surtout GIST/policies dynamiques).
- Pages web en accès client direct : actions sensibles à déplacer côté serveur avant PROD.
- Second responsable légal : modèle en base (statut d'accès) mais pas d'écran dédié.
