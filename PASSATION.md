# PASSATION — SMS PRO V1

## Prérequis
- Node.js >= 20, pnpm >= 9, CLI Supabase, compte Expo.

## Mise en route (DEV)
```bash
pnpm install
cp .env.example .env.local   # renseigner NEXT_PUBLIC_SUPABASE_URL / ANON_KEY du projet DEV
supabase link --project-ref <ref-DEV>
supabase db push             # applique les 5 migrations
pnpm dev:web                 # http://localhost:3000
pnpm test                    # suite de règles (Vitest)
```

## Mobile
```bash
pnpm dev:mobile              # expo start (scan QR)
# renseigner app.json > extra (URL + clé anon du projet DEV)
```

## Premier démarrage applicatif
1. Créer un utilisateur (Supabase Auth, dashboard DEV) -> `profiles` se crée par la policy d'insertion.
2. Créer un établissement (Direct SQL côté DEV ou via la console) + une année scolaire active.
3. Insérer une `affectations` (profile_id, etablissement_id, fonction_cle='directeur_general', active=true).
4. Se connecter sur /login : le shell applique branding + navigation par fonction.

## Environnements
- DEV / STAGING / PROD = 3 projets Supabase distincts ; `db push` vers STAGING puis PROD seulement après recette. Aucune donnée fictive en PROD. Activer MFA (Supabase Auth) pour les comptes sensibles.

## Prochaines étapes suggérées
1. Jouer les migrations et corriger les éventuels écarts SQL.
2. `pnpm typecheck && pnpm build` puis corriger les erreurs de compilation.
3. Déplacer les actions sensibles (clôture, activation, encaissements) dans des Route Handlers serveur avec `service_role` + re-vérification des affectations.
4. Compléter les modules « partiel » (discipline, santé, support) puis les sous-modules « planifiés » du catalogue.
5. Recette navigateur Playwright par rôle (hériter des prompts de recette du prototype).
