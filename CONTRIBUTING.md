# Contribuer

<p align="center">
<img src="assets/oeuvres/allegorie.jpg" width="49%" alt="Une femme peint, le bras levé, le pinceau à la main">
<img src="assets/oeuvres/ecrivain.jpg" width="49%" alt="À l'ombre d'une toile, deux femmes parlent à un homme assis qui écrit">
<br><sub><b>Écrire.</b> À gauche, Artemisia Gentileschi se peint au travail (1638-1639). À droite, l'écrivain public écrit pour les autres (Osman Hamdi Bey, 1910).</sub>
</p>

Croyant, athée ou indécis : toutes les contributions passent par la même grille. On discute des arguments, jamais des personnes ni de leur foi.

## Sans coder

Ouvrez une [issue](https://github.com/martin-nts44/logos-audit/issues/new/choose) :

- **proposer un argument**, une réponse ou une réplique ;
- **contester un verdict** ;
- **signaler une erreur** ou une source mal citée.

Une source aide beaucoup. À défaut, dites simplement ce que vous avez lu et où.

## Trois règles

1. **Pas de source inventée.** `verifie` veut dire : page réellement ouverte, et point cité retrouvé dedans. Sinon, `a_verifier`.
2. **Même sévérité pour les deux camps.** « Réfuté » exige une erreur démontrable, pas un désaccord.
3. **On ne saute pas d'étape.** Une preuve valide ne rend pas ses hypothèses vraies. Un cas inexpliqué n'est pas un cas expliqué par Dieu. Une absence de preuve n'est pas une preuve d'absence.

Si vous avez utilisé une IA, dites laquelle et ce que vous avez vérifié vous-même.

## Avec du code ou une IA

1. Lisez la [mémoire du projet](MEMOIRE/INDEX.md), puis choisissez une [piste ouverte](DEV/Pistes_ouvertes.md).
2. Travaillez dans une branche, puis proposez une pull request.
3. Avant d'envoyer :

```sh
node _agents/scripts/check_vault.mjs
node _agents/scripts/liens.mjs
node _agents/scripts/dossier.mjs fiches   # si vous avez touché aux données
cd 03_Logique_Formelle_et_Preuves/lean4_skeleton && lake build   # si vous avez touché au Lean
```

Les scripts n'ont aucune dépendance. Node.js 24 suffit.

### Ajouter des arguments

1. Dans `_agents/scripts/dossier.mjs`, ajoutez une ligne à `LOTS` avec les numéros suivants : `A14`, objections à partir de `O-197`, arguments pour à partir de `P-072`, sources à la suite du dernier numéro du [registre](04_Sources_et_References.md).
2. Écrivez votre lot en JSON sur ce modèle :

```json
{
  "lot": "A14",
  "sources": [{ "id": "S-xxx", "reference": "Auteur, « Titre », éditeur, année", "domaine": "philosophie",
    "statut": "verifie", "url": "https://…", "controle": "date, votre nom, ce qui a été lu" }],
  "entrees": [{ "id": "O-197", "titre": "…", "argument": "forme la plus forte", "defenseur": "qui, quand",
    "cible": "ce que l'argument vise exactement", "natures": ["philosophie"], "reponse": "…", "replique": "…",
    "changerait": "ce qui ferait changer le verdict", "verdict_auteur": "ouvert", "sources": ["S-xxx"] }]
}
```

3. Contrôlez, ajoutez, régénérez :

```sh
node _agents/scripts/dossier.mjs verifier mon_lot.json
node _agents/scripts/dossier.mjs ajouter mon_lot.json   # affiche les lignes à coller dans le registre
node _agents/scripts/dossier.mjs fiches
```

4. Reliez la nouvelle fiche depuis `00_INDEX.md`. Tant qu'aucun juge n'est passé, vos entrées portent la mention « pas encore jugé » et ne comptent pas dans les totaux.

### Ajouter un juge

Donnez au modèle la section 1 du [bilan](01_Epistemologie_et_Limites/Dossier_Dieu/Dossier_Dieu_Bilan.md) (l'échelle) et `_agents/scripts/dossier/aveugle.json`, **rien d'autre** : ni les fiches, ni les autres verdicts. Mélangez l'ordre des entrées. Format attendu :

```json
[{ "id": "O-001", "verdict": "refute | affaibli | ouvert | tient", "motif": "une ou deux phrases", "alerte": "fait douteux, ou vide" }]
```

Joignez le fichier à une pull request avec le nom exact du modèle. Tous les résultats sont conservés, même s'ils contredisent les nôtres.

## Licence

Aucune licence n'est encore choisie. En attendant, ouvrez une issue avant tout travail important.
