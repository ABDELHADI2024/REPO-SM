# AGENTS.md — Directives pour agents (SMS PRO V1)

1. **Source de vérité des règles** : `packages/core` (règles pures) et `supabase/migrations` (garde-fous SQL). Toute règle nouvelle doit exister aux deux niveaux.
2. **Ne jamais déclarer un module terminé sur la seule présence d'un écran** : backend, RLS, tests et gestion d'erreurs doivent être prouvés (règle héritée du prototype).
3. **Ne pas modifier le prototype original** (REPO-SM branche main) ; la branche `sms-pro-v1` en est la reconstruction.
4. **Isolation** : toute nouvelle table porte `etablissement_id uuid not null references public.etablissements(id)` + entrée dans la boucle RLS de `0005_rls.sql`, ou une politique dédiée.
5. **Séparation SaaS** : toute donnée de plateforme va dans le schéma `saas` ; interdiction de joindre `saas.*` aux données scolaires.
6. **i18n** : tout libellé utilisateur passe par `@sms/i18n` ; l'arabe doit rester en RTL.
7. **Tests** : chaque règle métier modifiée ou ajoutée s'accompagne d'un test Vitest dans `packages/core/__tests__`.
8. **Secrets** : aucun secret dans le code ; les environnements DEV/STAGING/PROD restent strictement séparés.
9. **Historique** : toute décision d'architecture est consignée dans CHANGELOG.md avec sa date ; ne jamais écraser les décisions antérieures.
10. **États** : mettre à jour `docs/CATALOGUE_FONCTIONNEL.md` (états livre/partiel/planifié) après chaque chantier.
