# CHANGELOG — SMS PRO V1

## 1.0.0 (29/11/2026) — Livraison initiale

### Architecture
- Monorepo pnpm : `apps/web` (Next.js 15), `apps/mobile` (Expo), `packages/core|ui|i18n`.
- Historique conservé : le prototype (REPO-SM, V3.1.15) reste inchangé ; cette livraison en est la reconstruction SaaS.

### Backend (Supabase)
- 5 migrations : socle multi-établissements, scolarité/pédagogie, finance/services/RH/communication, SaaS (schéma dédié), RLS.
- Contraintes et triggers métier : anti-chevauchement EDT (GIST), anti-doublon échéance, écritures équilibrées, capacité transport, anti-doublon repas, protection des bulletins publiés, notification automatique des devoirs.
- RLS sur toutes les tables exposées + policies fines (parents, rendus, lignes comptables, messages, Storage).

### Web
- Auth Supabase, session revalidée par établissement (affectations actives), refus inter-établissements.
- Design system thématable (logo + couleurs par établissement), responsive, FR/AR(RTL)/EN.
- Pages : tableau de bord KPI, élèves, classes, emploi du temps (règle anti-chevauchement), présences (règle anti-doublon, taux), notes & bulletins (règles 0-20, import strict, publication), finances (échéancier anti-doublon, encaissements), admissions (décisions), communication (annonces), paramètres (branding, années), console Super Admin (schéma saas).

### Mobile
- Portail famille Expo : enfants approuvés, notifications, pull-to-refresh.

### Cœur métier
- Règles pures partagées + 26 tests Vitest ; 24 vérifications exécutées réellement pendant la construction : 24/24 réussies.

### Notes
- Le fichier de couverture d'origine du prototype n'étant pas dans le dépôt public, le catalogue 9/56/244 est reconstruit (test de comptes exacts).
