# Vérifier les preuves

<p align="center">
<img src="../assets/oeuvres/balance.jpg" width="49%" alt="Une femme tient une petite balance devant une fenêtre">
<img src="../assets/oeuvres/tortues.jpg" width="49%" alt="Un homme en longue robe rouge regarde des tortues à ses pieds">
<br><sub><b>Peser, avec patience.</b> À gauche, La Femme à la balance (Vermeer, vers 1662-1664). À droite, Le Dresseur de tortues (Osman Hamdi Bey, 1906).</sub>
</p>

Rien ici ne demande de nous croire. Chaque commande part de la racine du dépôt.

## Ce qu'il faut

| Outil | Pour quoi | Version utilisée |
| :--- | :--- | :--- |
| Node.js | scripts, sans aucune dépendance à installer | 24 |
| Lean 4, par `elan` | preuves Lean | fixée dans `lean-toolchain` (4.37.1) |
| Isabelle | seulement pour le contrôle de la Trinité, environ 4 Go | 2026 |

## Preuves Lean

```sh
cd 03_Logique_Formelle_et_Preuves/lean4_skeleton
lake build
```

Attendu : `Build completed successfully`, sans `sorry`. Les lignes `depends on axioms` ne doivent citer que `propext`, `Classical.choice` et `Quot.sound`, les axiomes ordinaires de Lean.

| Fichier | Contenu |
| :--- | :--- |
| `Ontologique.lean` | Argument de Gödel, version de Scott ; contradiction de la version de 1970 ; effondrement modal |
| `Anderson.lean` | Variante d'Anderson, modèle sans effondrement, rôle de l'axiome (1b) |
| `Trinite_AFP.lean` | Condition impossible dans la « preuve » de la Trinité |

Une preuve qui compile dit : « ces axiomes entraînent cette conclusion ». Elle ne dit pas que les axiomes sont vrais.

## La preuve de la Trinité, dans Isabelle

Le contrôle se fait sur le fichier d'origine, non modifié.

1. Téléchargez [l'entrée, version du 2026-10-26](https://isa-afp.org/release/afp-Axiom_Free_Ontological_Trinity-2026-10-26.tar.gz) et décompressez-la, par exemple dans `../afp`.
2. Lancez :

```sh
isabelle build -v -o document=false \
  -d ../afp/Axiom_Free_Ontological_Trinity \
  -d 03_Logique_Formelle_et_Preuves/isabelle_controle Controle
isabelle build_log -T Controle.Controle Controle
```

Attendu : `theorem N3_faux: ¬ N3`, `Hopt3_faux`, `triune_un_seul`, chacun avec `oracles: 0`. Durée constatée : 15 secondes.

Si Isabelle ne trouve pas la version 2026-10-26, le défaut a peut-être été corrigé depuis : comparez les définitions de `N3` et `TriSupport_Joint`, et ouvrez une issue.

## Le dossier des 255 arguments

```sh
node _agents/scripts/dossier.mjs bilan    # verdicts, accord entre juges, kappa
node _agents/scripts/dossier.mjs fiches   # réécrit les fiches et les tableaux ; git diff doit rester vide
```

| Donnée | Rôle |
| :--- | :--- |
| `_agents/scripts/dossier/arguments.json` | Les arguments, à jour |
| `_agents/scripts/dossier/aveugle.json` | Le texte exact soumis aux juges |
| `_agents/scripts/dossier/juge_1.json`, `juge_2.json` | Verdicts et motifs |
| `_agents/scripts/dossier/archive_juge_2_claude.json` | 75 anciens avis d'un second Claude, remplacés par Codex |
| `data/revisions/` | Tentatives de réfutation, versions 2, feuilles et avis des juges |

## Le 79 % d'Enoch

```sh
node _agents/scripts/enoch_permutation.mjs
```

Même graine, mêmes chiffres à chaque fois. Les lignes `ÉCART` sont normales : elles signalent des différences entre deux tableaux de l'article d'origine.

## Cohérence du dépôt

```sh
node _agents/scripts/check_vault.mjs      # en-têtes, liens [[...]], sources citées
node _agents/scripts/liens.mjs            # liens Markdown ordinaires
```

Ces contrôles tournent aussi à chaque proposition de modification.
