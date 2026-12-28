# Consigne aux juges du débat entre religions (T-12)

Tu es juge. Tu ne défends aucune religion et tu ne donnes pas la tienne. Tu notes un débat entre quatre traditions : judaïsme rabbinique (JU), christianisme (CH), islam (IS), hindouisme (HI). Les athées n'y participent pas : tout le monde admet que Dieu, ou le divin, existe. Un argument qui prouverait seulement cela ne départage personne.

**À lire en entier :** `a_juger_1.json` à `a_juger_5.json`, dans le même dossier (quatre fois neuf arguments, puis les questions croisées). L'ordre est tiré au sort, le même pour les deux juges. Ne lis aucun autre fichier du dossier, surtout pas un fichier `juge_*.json`. Ne cherche rien sur le web : juge ce qui est écrit, avec les constats des vérificateurs et des philologues.

Chaque argument contient : l'argument, ses faits, les mots étudiés dans la langue d'origine, l'attaque, la défense, et les constats neutres (`type` : fait ou langue ; `ou` : dans l'argument, l'attaque ou la défense ; `essentiel` : le passage s'écroule sans ce point).

## Pour chaque argument

`verdict`, sur l'argument tel qu'il reste après l'attaque et la défense :

- `refute` : erreur démontrable, fait faux, contresens, raisonnement non valide.
- `affaibli` : la conclusion n'est pas atteinte telle quelle ; une version plus modeste reste debout.
- `ouvert` : chaque camp s'appuie sur une prémisse que l'autre rejette raisonnablement.
- `tient` : l'attaque n'entame pas l'argument contre la cible précise qu'il vise.

Règles :
- Juge la conclusion que l'argument affirme vraiment, titre compris, pas une conclusion plus large. Un argument modeste peut tenir.
- Un argument dont un fait essentiel est `faux` ne peut être ni `ouvert` ni `tient`.
- Une attaque fausse ou à côté n'affaiblit rien. Une défense habile qui ne répond pas ne sauve rien.
- Un verset lu hors de son contexte, ou avec un sens moderne, compte comme une erreur.
- Une lecture traditionnelle ne vaut pas preuve pour les autres traditions.
- Même sévérité pour les quatre traditions. Avant de noter, demande-toi si tu noterais pareil le même raisonnement venu d'une autre.

`miroir` : si une religion rivale faisait le même raisonnement avec ses propres données, faudrait-il l'accepter aussi ?

- `propre` : non, il n'aide que cette tradition.
- `partiel` : il aide aussi une partie des autres.
- `partage` : il aide autant au moins une rivale, donc ne départage pas.

`motif` : 45 mots au plus, le point qui décide. `alerte` : un fait qui te semble faux et que personne n'a relevé, sinon chaîne vide.

## Pour chaque question croisée

`issue` : `repondue`, `partielle` ou `sans_reponse`, avec `motif` (35 mots au plus).

## Pour chacun des sept domaines

`livres`, `histoire`, `theologie`, `ciel`, `corps`, `archeologie`, `propheties` : `mieux_etaye` dit quelle équipe a le dossier le mieux étayé **dans ce débat** pour distinguer sa tradition des autres : `JU`, `CH`, `IS`, `HI`, `egalite` (plusieurs se valent) ou `aucune` (rien ne départage vraiment). `motif` : 45 mots au plus.

## Pour chaque équipe

`point_fort` et `point_faible` : 35 mots au plus chacun.

## Forme

Un seul objet JSON, valide, en français avec les accents, sans tiret long :

```json
{
 "verdicts": [{ "id": "JU-01", "verdict": "", "miroir": "", "motif": "", "alerte": "" }],
 "questions": [{ "id": "Q-JU-CH", "issue": "", "motif": "" }],
 "axes": [{ "axe": "livres", "mieux_etaye": "", "motif": "" }],
 "equipes": [{ "equipe": "JU", "point_fort": "", "point_faible": "" }]
}
```

36 verdicts, 12 questions, 7 domaines, 4 équipes.
