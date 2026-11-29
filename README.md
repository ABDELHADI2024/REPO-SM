# SMS PRO V1 — SaaS de gestion scolaire (MadrassaOS)

Reconstruction professionnelle du prototype SMS (V3.1.15) en véritable application SaaS multi-établissements.

## Stack

- **Monorepo pnpm** (`apps/*`, `packages/*`)
- **Web** : Next.js 15 (App Router) + TypeScript + Tailwind CSS + Design System `@sms/ui` (inspiration shadcn/ui)
- **Mobile** : React Native + Expo (Android/iOS), portail famille
- **Backend** : Supabase (PostgreSQL, Auth, RLS, Storage)
- **Cœur métier** : `@sms/core` — règles de gestion pures, partagées et testées
- **i18n** : `@sms/i18n` — FR / AR (RTL) / EN

## Démarrage

```bash
pnpm install
cp .env.example .env.local          # renseigner les clés du projet Supabase DEV
supabase link --project-ref <DEV>   # CLI Supabase
supabase db push                    # applique supabase/migrations
pnpm dev:web                        # http://localhost:3000
pnpm dev:mobile                     # Expo (Android/iOS)
pnpm test                           # suite de règles métier (@sms/core, Vitest)
```

## Structure

```
apps/web        Application Next.js (Super Admin, direction, enseignants, secrétariat, parents...)
apps/mobile     Application Expo (portail parent/élève)
packages/core   Règles métier pures + catalogue fonctionnel (9 pôles / 56 modules / 244 sous-modules)
packages/ui     Design System (tokens de marque par établissement, composants)
packages/i18n   Dictionnaires FR / AR (RTL) / EN
supabase/       Migrations SQL (schéma, contraintes, triggers, RLS, SaaS, Storage)
docs/           Catalogue fonctionnel
```

## Architecture de sécurité

- RLS sur **toutes** les tables exposées ; isolation par établissement via `mes_etablissements()` (affectations actives uniquement).
- Fonctions SaaS (`super_admin`, `support_plateforme`, `facturation_saas`) cloisonnées dans le schéma `saas` : aucune donnée scolaire accessible, aucune finance scolaire accessible.
- Règles métier critiques redondées en base : anti-doublon échéance (index unique partiel), anti-chevauchement emploi du temps (exclusions GIST), écritures comptables équilibrées (trigger), capacités transport, pas de doublon cantine, protection des bulletins publiés contre les ajustements (trigger), notification automatique des devoirs publiés.
- Aucun secret dans le code : `.env.example` documente tout ; `service_role` réservé au serveur.
- Environnements DEV / STAGING / PROD strictement séparés (3 projets Supabase) ; aucune donnée fictive en PROD ; MFA requis pour les comptes sensibles (`profiles.mfa_requis`).

## État de la livraison

Lire **RAPPORT.md** (état réel : fonctionnel / partiel / planifié), **TESTS.md**, **PASSATION.md**, **CHANGELOG.md** et **AGENTS.md**. Le prototype original n'est pas modifié.

## Règles métier préservées (prototype → V1)

- Emploi du temps : refus de chevauchements (classe et enseignant).
- Aucune facture en double pour le même tarif/élève.
- Cantine : un seul repas pointé par élève/date ; facturation des prestations réellement enregistrées.
- Bibliothèque : prêt si exemplaire disponible ; stock jamais négatif.
- Transport : capacité des véhicules respectée ; pointage montée/descente sans doublon.
- Notes : 0–20, import strict (année + révision anti-écrasement).
- Bulletins : publication ; ajustement d'inscription refusé si bulletin publié ; clôture pédagogique conditionnée aux bulletins publiés, activation Directeur général, verrou des mutations financières.
- RH : congés avec approbateur distinct ; simulation de paie seulement (aucun moteur réglementaire).
- Gouvernance : affectations explicites actives par établissement, revalidation de session, refus inter-établissements.
