# Changements V3.1.15 — périmètre Enseignant

## Correctif ciblé

- Dans Gestion métier, les formulaires/classes et matières transmis à un Enseignant sont maintenant limités aux affectations actives de cet enseignant pour l’année scolaire active.
- Le filtrage est appliqué aux choix rendus par `Gestion.read()` ; les validations d’écriture par affectation restent en place.
- Les créneaux d’emploi du temps exposés à un Enseignant sont également limités à ses créneaux actifs et à l’année active.
- Le filtrage tolère une affectation historique dont l’e-mail est absent, sans erreur de rendu.

## Vérification automatisée

- Ajout d’un test UI simulé qui contrôle le périmètre, la création et la publication d’un appel et d’un devoir, puis leur lecture après rechargement dans le même stockage isolé.
- `npm test` : 465 tests réussis, 0 échec, 0 ignoré, code de sortie 0.

## Limites

- Cette vérification automatisée n’est pas une recette navigateur visible. Kilo Code doit rejouer le parcours sur V3.1.15.
- L’interface d’appel utilise un champ texte « Créneau » ; aucun sélecteur de créneau n’est actuellement défini dans le formulaire. Ce point du rapport précédent n’est donc pas traité comme une anomalie confirmée.
- La V3.1.14 d’origine n’a pas été modifiée.
