# Portfolio v2

Portfolio de Pierre Parent, développeur web. Astro (site statique), TypeScript strict.

## Commandes

| Commande | Action |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | build statique dans `dist/` |
| `npm run check` | vérification des types Astro |
| `npm test` | tests unitaires (Vitest + axe) |
| `npm run test:e2e` | tests de bout en bout et accessibilité (Playwright + axe) |

## Sécurité

Le site est statique et n'utilise aucun secret. Le dépôt est public : ne jamais y mettre de clé, de token ou de fichier `.env`. La CI scanne les secrets (gitleaks) à chaque pull request.
