# Outil versions Angular : statuts périmés dans le HTML prérendu — 08/12/2026

## Constat (gardien de prod)

Build de production Vercel du 07/12/2026 (`dpl_5XUBuvEZVCrySnDSEWJUnam3i5vu`, commit 5917e85),
pages `/fr/outils/support-versions-angular` et `/en/tools/angular-version-support`, lues le
08/12/2026 : HTTP 200, titre, canonique et formulaire corrects, mais le texte prérendu dit
« Angular 20 est en LTS … jusqu'au 28 novembre 2026. Encore 25 jours avant la fin de tout
correctif » (EN : « 25 days left »). Au 08/12, cette LTS est finie depuis 10 jours.

## Diagnostic

Classe (e) : page SEO au contenu faux pour les lecteurs sans JavaScript (Google, aperçus sociaux).
`AngularVersionsComponent` initialisait `today` avec `data.fetchedAt` (03/11/2026) ; seul
`afterNextRender` passe à la vraie date, ce qui n'arrive jamais au prérendu.

Cause secondaire, non corrigée ici : `fetchedAt` n'avance pas. Le journal du build Vercel du 07/12
ne montre aucune sortie de `generate-angular-releases.mjs` ni du hook `prebuild` : le build semble
lancer `ng build` directement. Les dates de la politique Angular restent justes (fixées à l'avance),
seule la date de relevé affichée vieillit. À vérifier dans les réglages Vercel du projet
(commande de build) — hors du périmètre du gardien.

## Correctif

`today` démarre à `isoToday(new Date())` : au prérendu, c'est la date du build ; dans le navigateur,
`afterNextRender` la remplace toujours par la date du jour. Le site est reconstruit au moins chaque
semaine (`weekly-rebuild.yml`), l'écart maximal tombe donc à quelques jours au lieu de grandir sans fin.

Test : `angular-versions.spec.ts` — « prérend les statuts à la date du build » (horloge figée au
08/12/2026 ; rouge avant le correctif avec `2026-11-03`, vert après). Suite Vitest frontend : 239/239.

## Après déploiement

Relire le HTML prérendu des deux pages : Angular 20 doit apparaître en fin de support.
