# Dossier « Maîtriser ses dépendances technologiques »

## État de livraison

La branche contient le dossier, les six liens dans l’ordre éditorial, la carte d’accueil, la navigation des chroniques, les illustrations locales et les métadonnées. Le bandeau et le pied de page existants sont réutilisés. Les onze URL précédentes sont conservées et les trois nouvelles portent le total à quatorze.

Les textes intégraux retrouvés dans le document Alliancy sont les chroniques originales. Les versions adaptées et validées pour Valeurs IT n’ont pas été retrouvées. Les corps présents dans cette branche sont provisoires et doivent être remplacés par ces versions avant fusion. Les titres, chapôs et descriptions SEO proviennent du cahier des charges. Les dates de publication Valeurs IT des articles 5 et 6 restent à renseigner au moment de la publication.

Les visuels des articles proviennent des fichiers locaux fournis. Le visuel du dossier a été généré pour ce chantier. Les versions WebP mesurent 1440 × 810 et les JPEG sociaux 1200 × 630.

## Recette

Sur Windows, exécuter `npm.cmd ci`, `npm.cmd run lint` et `npm.cmd run build`. Démarrer ensuite `npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort` dans un terminal dédié. Dans un autre terminal, exécuter les scripts de `scripts/quality` avec `--site http://127.0.0.1:4173` pour les contrôles SEO et définir `TEST_SITE` pour `recette-dossier.mjs` si le port diffère. Playwright Chromium doit être disponible.

La recette locale a validé TypeScript, le build, le sitemap de 14 URL, les contrôles SEO du HTML et du DOM, la restauration des métadonnées, les parcours du dossier, les liens de navigation, le logo, le partage par copie et les accès au CV et au contact aux largeurs 1440, 768 et 390. Les appels externes étaient bloqués pendant les tests navigateur. Les captures sont produites dans le répertoire `RECETTE_DIR`.

Le HTML initial reste commun à la SPA. Les métadonnées propres aux pages sont posées dans le navigateur. Les robots sociaux ne voient donc pas nécessairement les aperçus spécifiques. Un pré-rendu des routes éditoriales pourra être étudié séparément après vérification de sa compatibilité avec Google AI Studio. Aucun changement de production ou de configuration Firebase n’a été réalisé.

La vérification HTTPS des domaines publics n’a pas abouti sur ce poste. La résolution du domaine sans www a échoué et la chaîne de certificats de la variante www n’a pas été approuvée. La convention canonique existante est conservée.

## Publication par Alain Nguyen

1. Après validation des textes adaptés et fusion autorisée, récupérer la version validée de GitHub dans Google AI Studio.
2. Renseigner les dates réelles de publication et de modification des articles 5 et 6, ainsi que les `lastmod` correspondants du sitemap.
3. Prévisualiser le dossier, les six articles, le logo et les parcours sur ordinateur et mobile.
4. Publier depuis Google AI Studio.
5. Vérifier les URL publiques, les redirections, les images et les aperçus sociaux.
6. Vérifier le sitemap dans Google Search Console et demander l’indexation des nouvelles pages si nécessaire.
