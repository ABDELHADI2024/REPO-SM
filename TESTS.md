# TESTS — SMS PRO V1

## 1. Suite de règles métier (`packages/core/__tests__/regles.test.ts`)

26 tests Vitest couvrant : emploi du temps (5), finance (4), présences (4), notes & bulletins (5), bibliothèque (2), transport (2), restauration (1), gouvernance/isolation (3), catalogue 9/56/244 (1).

```bash
pnpm install && pnpm test   # vitest run
```

## 2. Exécution réelle pendant la construction

L'environnement de construction n'a ni Node.js ni Vitest ; la logique des règles a donc été exécutée **telle quelle** (code copié sans les déclarations `export`) dans un runtime TypeScript isolé, avec un harnais d'assertions équivalent :

- **24 vérifications exécutées, 24 réussies, 0 échec** (EDT, finance, présences, notes/bulletins, bibliothèque, transport, cantine, gouvernance).
- Le catalogue a été vérifié séparément : exactement **9 pôles, 56 modules, 244 sous-modules**, sans doublon de code.

## 3. Ce qui n'a PAS pu être exécuté ici (à rejouer)

- `pnpm test` (Vitest), `pnpm typecheck`, `pnpm build` (Next.js/Expo) : nécessitent Node ≥ 20.
- `supabase db push` des 5 migrations : nécessite un projet Supabase DEV. À l'application, vérifier en particulier :
  - la contrainte `no_overlap_enseignant_excl` (extension `btree_gist` activée avant l'ALTER) ;
  - les policies RLS générées dynamiquement (`0005`) ;
  - le trigger `notifier_devoir_publie`.
- Recette navigateur (Playwright) : non tentée ici ; aucune validation visuelle n'est déclarée réussie (règle héritée du prototype).

## 4. Anomalies connues / limites

- Les écrans web utilisent des requêtes client directes (RLS obligatoire) ; les écritures sensibles (clôture, activation DG) doivent être revues en Route Handlers serveur avant PROD.
- Le mobile référence `@sms/core` et `@sms/i18n` sans les utiliser encore partout.
- Discipline, santé scolaire et support : marqués « partiel » dans le catalogue.
