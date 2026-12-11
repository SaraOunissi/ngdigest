# Flux RSS angulardev.fr en 404 — 07/12/2026

## Constat (gardien de prod)

Logs Railway du service `ngdigest` (projet profound-sparkle) : à chaque passage
de l'agrégateur (00:00 et 12:00 UTC), `RssFetcher` écrit

```
RSS [angulardev.fr]: failed — Error: Status code 404
```

Premier passage en erreur visible dans les logs consultés : 30/11/2026 12:00 UTC ;
dernier : 07/12/2026 00:00 UTC. Les autres collecteurs du même passage répondent
(Dev.to 20 articles, SerpAPI expert-blogs 9, community 10, french 9).

## Diagnostic

Classe (c)/(d) : l'URL `https://angulardev.fr/feed/` a été **devinée** à l'ajout
(commentaire dans `ngdigest-back/src/modules/aggregator/infrastructure/fetchers/rss.fetcher.ts` :
« WordPress /feed/ pattern guessed », page d'accueil en 429 anti-bot depuis le
poste local). Le serveur répond 404 sur cette URL : soit le site n'est pas un
WordPress, soit le flux est ailleurs, soit le site a fermé. Non tranché : la page
n'a pas pu être lue depuis la session (réseau sortant filtré, lecture web non
autorisée sans réponse).

Impact : faible. Aucun article de cette source n'entre dans la veille ; les autres
flux continuent (`Promise.allSettled`). La source reste couverte en partie par la
requête SerpAPI `site:angulardev.fr`.

## Correctif

Aucun code modifié dans ce run : corriger l'URL demande de connaître la bonne, et
retirer la source est une décision de Sara.

## Prochaine étape

Ouvrir `https://angulardev.fr/` dans un navigateur et chercher un lien RSS/Atom
(`<link rel="alternate" type="application/rss+xml">`). Flux trouvé : remplacer
l'URL dans `RSS_FEEDS`. Pas de flux ou site fermé : retirer l'entrée de `RSS_FEEDS`.

## Résolution — 11/12/2026

Page d'accueil ouverte dans le navigateur de Sara : le site déclare son flux en
`<link rel="alternate" type="application/rss+xml" href="https://angulardev.fr/rss.xml">`.
`/rss.xml` répond 200 avec 20 articles (dernier : 28/07/2026, « A la découverte de
rxMethod ») ; `/feed/`, `/feed.xml`, `/atom.xml`, `/index.xml` et `/rss` répondent 404.
Le site n'a pas fermé : l'URL avait simplement été devinée. Correctif : URL remplacée dans
`RSS_FEEDS` (exporté), test `rss.fetcher.spec.ts`. À vérifier après déploiement Railway :
plus de ligne `RSS [angulardev.fr]: failed` dans les logs de l'agrégateur.
