#!/usr/bin/env bash
# Construit une fois, puis lance des groupes indépendants en même temps (15 navigateurs au plus). Résumé à la fin.
#   bash tests/outils/tout.sh            tout
#   bash tests/outils/tout.sh parcours      un ou plusieurs groupes : pages-ordinateur, pages-telephone, axe-ordinateur, axe-telephone, langues, parcours, securite
# SANS_BUILD=1 : garde la construction précédente.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p tests/.tmp/contenu
groupes=("$@"); [ $# -eq 0 ] && groupes=(pages-ordinateur pages-telephone axe-ordinateur axe-telephone langues parcours securite)
if [ "${SANS_BUILD:-}" != 1 ]; then env -u SITE_URL node node_modules/astro/bin/astro.mjs build --outDir tests/.tmp/dist > tests/.tmp/construction.log 2>&1 || { tail -30 tests/.tmp/construction.log; exit 1; }; cp -r src/generated/. tests/.tmp/contenu/; fi
i=0
for g in "${groupes[@]}"; do
  case $g in
    pages-ordinateur) a=(--project=ordinateur pages); o=3 ;;
    pages-telephone) a=(--project=telephone pages); o=2 ;;
    axe-ordinateur) a=(--project=ordinateur accessibilite); o=3 ;;
    axe-telephone) a=(--project=telephone accessibilite); o=3 ;;
    langues) a=(--project=ordinateur --project=telephone langues); o=3 ;;
    parcours) a=(--project=ecriture --project=ecriture-telephone parcours); o=2 ;;
    securite) a=(--project=ecriture securite); o=2 ;;
    *) echo "groupe inconnu : $g"; exit 1 ;;
  esac
  rm -f "tests/.tmp/resultats-$i.json"
  LOT=$i SANS_BUILD=1 OUVRIERS=$o node node_modules/@playwright/test/cli.js test "${a[@]}" > "tests/.tmp/$g.log" 2>&1 &
  i=$((i + 1))
done
if [ $# -eq 0 ]; then LOT=9 node tests/outils/flou.mjs > tests/.tmp/flou.log 2>&1 & fi
wait
node tests/outils/resume.mjs "$i"
[ $# -eq 0 ] && { echo "Demandes absurdes :"; tr '\n' ' ' < tests/.tmp/flou.log; echo; }
# Bases jetables de ce lancement (environ 40 Mo chacune), créées par ces tests.
rm -rf tests/.tmp/bases-[0-9] tests/.tmp/dist-relais-[0-9]
