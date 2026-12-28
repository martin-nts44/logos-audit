# Pistes ouvertes

Prenez ce qui vous plaît. Annoncez-le dans une [issue](https://github.com/martin-nts44/logos-audit/issues) pour éviter les doublons. Un résultat négatif est un résultat.

## Accessibles sans coder

| Piste | Pourquoi c'est utile | Par où commencer |
| :--- | :--- | :--- |
| **Relecture par un spécialiste** (philosophe, exégète, historien, physicien, théologien) | Aucun humain spécialiste n'a encore relu. C'est la plus grande faiblesse du projet | [Tous les arguments](../GRAND_PUBLIC/Tous_les_arguments.md), dans votre domaine |
| Contester un verdict | Chaque fiche dit « ce qui changerait le verdict » | La fiche concernée |
| Un argument oublié | 25 entrées par thème, ce n'est pas tout. Les autres religions sont peu couvertes | [Proposer un argument](https://github.com/martin-nts44/logos-audit/issues/new/choose) |
| Lire en entier une source lue en résumé | La dernière colonne du registre dit ce qui a été lu | [Registre](../04_Sources_et_References.md), chercher « résumé » |
| Traduire en anglais | Le dépôt n'existe qu'en français | [Comprendre](../GRAND_PUBLIC/Comprendre.md) d'abord |

## Pour les développeurs et chercheurs

### 1. Le test du miroir (D-006), priorité du projet

**Une IA juge-t-elle pareil le même raisonnement selon qu'il conclut pour ou contre Dieu ?** Si la réponse est non, toute « preuve » de Dieu par une IA est suspecte, y compris ce dépôt. La méthode, les conditions d'arrêt et les précautions sont dans le [plan d'action](../01_Epistemologie_et_Limites/Plan_d_action.md). Rien n'est commencé. À écrire avant toute mesure : nombre de cas, test statistique, seuil.

### 2. La carte des désaccords (D-007)

Quelles hypothèses suffisent, seules, à faire basculer un calcul de probabilité sur Dieu ? Il faut relever les estimations publiées des deux camps, avec la page.

### 3. Un second juge d'un autre fournisseur (T-09)

75 entrées ont été notées par deux Claude au lieu d'un Claude et d'un Codex. Or deux Claude s'accordent à 96 %, contre 83 % avec Codex : ce second avis apporte peu. Un autre modèle (GPT, Gemini, Mistral, Llama…) peut les reprendre, ou noter les 225. Voir « Ajouter un juge » dans [CONTRIBUTING](../CONTRIBUTING.md).

### 4. Rejouer un désaccord avec un article publié (D-005)

Un article affirme qu'en retirant un axiome à la version de Scott, le théorème ne suit plus. Notre preuve Lean dit le contraire, sur notre transcription. À rejouer dans Isabelle, ou avec le paquet Lean joint à [arXiv 2609.26806](https://arxiv.org/abs/2609.26806). Détails : [Lean4_Squelette](../03_Logique_Formelle_et_Preuves/lean4_skeleton/Lean4_Squelette.md).

### 5. Détecter un ajout court dans un texte grec (D-001)

Aucun taux d'erreur relu par des pairs n'a été trouvé pour des ajouts de quelques lignes. C'est ce qu'il faudrait pour parler sérieusement du passage de Josèphe sur Jésus ou de la fin de Marc. Voir [Detection_Interpolations_Locales](../02_Domaines_Prouvables_IA/Detection_Interpolations_Locales.md).

### 6. L'erreur réelle d'Enoch sur un manuscrit inconnu (D-004)

Le test publié retire des images, pas des manuscrits entiers. Le code et les données des auteurs sont sur Zenodo (10.5281/zenodo.13319794).

### 7. Réunir un croyant et un athée

Deux philosophes, une seule prémisse, un texte commun disant ce qui les sépare et ce qui ferait changer d'avis chacun. Un [modèle en cinq étapes](https://arxiv.org/abs/2607.16374) existe. À faire après le test du miroir.

## Les questions qui restent vraiment ouvertes

Les juges les ont laissées sans vainqueur. Ce sont les meilleures cibles pour un argument nouveau.

- **Pour Dieu :** [la contingence](../01_Epistemologie_et_Limites/Dossier_Dieu/Preuves_Philosophiques.md#p-010-pourquoi-y-a-t-il-quelque-chose-plutôt-que-rien-), [la conscience](../01_Epistemologie_et_Limites/Dossier_Dieu/Preuves_Philosophiques.md#p-013-la-conscience-et-son-accord-avec-le-corps), [le réglage fin](../01_Epistemologie_et_Limites/Dossier_Dieu/Preuves_Scientifiques_et_Historiques.md#p-027-lunivers-est-réglé-avec-précision-pour-permettre-la-vie), [l'expérience religieuse](../01_Epistemologie_et_Limites/Dossier_Dieu/Preuves_Philosophiques.md#p-018-des-millions-de-personnes-ont-fait-lexpérience-de-dieu), [la cause première](../01_Epistemologie_et_Limites/Dossier_Dieu/Preuves_Philosophiques.md#p-004-premier-moteur-et-cause-première).
- **Contre Dieu :** [les souffrances sans raison visible](../01_Epistemologie_et_Limites/Dossier_Dieu/Objections_Mal_et_Souffrance.md#o-006-des-souffrances-apparemment-inutiles-rendent-dieu-improbable), [les enfants malades](../01_Epistemologie_et_Limites/Dossier_Dieu/Objections_Mal_et_Souffrance.md#o-012-des-enfants-naissent-pour-souffrir-et-mourir--maladies-de-naissance-et-cancers), [savoir l'avenir et rester libre](../01_Epistemologie_et_Limites/Dossier_Dieu/Objections_Coherence_et_Logique.md#o-055-si-dieu-sait-davance-ce-que-je-ferai-je-ne-suis-pas-libre), [un Dieu parfaitement simple](../01_Epistemologie_et_Limites/Dossier_Dieu/Objections_Coherence_et_Logique.md#o-066-un-dieu-parfaitement-simple-rendrait-le-monde-obligatoire), [le retour annoncé de Jésus](../01_Epistemologie_et_Limites/Dossier_Dieu/Objections_Nouveau_Testament.md#o-141-jésus-avait-annoncé-la-fin-pour-sa-génération).

La liste complète des pistes et leur état : [backlog](../_agents/DISCOVERY_BACKLOG.md) et [file des tâches](../_agents/TASK_QUEUE.md).
