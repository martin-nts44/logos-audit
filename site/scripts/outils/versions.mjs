/**
 * Versions et tentatives d'un argument. e : la fiche d'origine (version 1). v1 : { verdict, avis }.
 * r : la ligne de bilan() (dernière tentative, avec « historique »), ou rien.
 */
export function versionsDe(e, v1, r, avisDe) {
  const toutes = r ? [...(r.historique ?? []), r] : [];
  // La cible n'est portée par les versions que si une tentative l'a précisée.
  const precisee = toutes.some(t => t.cible);
  const versions = [{ numero: 1, ...(precisee ? { cible: e.cible } : {}), argument: e.argument, reponse: e.reponse, replique: e.replique, verdict: v1.verdict, avis: v1.avis }];
  // Une correction (argument, cible) se garde d'une version jugée à la suivante.
  let base = e;
  const tentatives = toutes.map(t => {
    const argument = t.argument ?? base.argument, cible = t.cible ?? base.cible;
    const avis = [...(t.claude ? [avisDe(t.claude, 'Claude', t.version)] : []), ...(t.codex ? [avisDe(t.codex, 'Codex', t.version)] : [])];
    versions.push({ numero: t.version, ...(precisee ? { cible } : {}), argument, reponse: t.reponse, replique: t.replique, verdict: t.verdict ?? 'attente', avis });
    if (t.verdict) base = { argument, cible };
    return {
      lot: t.lot, attaque: t.attaque, defense: t.defense, resume: t.resume,
      controles: (t.controles ?? []).map(c => ({ fait: c.fait ?? c.phrase_juste ?? c.enonce ?? '', constat: c.constat, ...(/^https?:/.test(c.url ?? '') ? { url: c.url } : {}) })),
      change: t.change === true, avant: t.avant, apres: t.verdict ?? null, fragile: t.fragile, ...(t.neuf ? { neuf: t.neuf } : {}),
    };
  });
  // En vigueur : la dernière version jugée par Claude et par Codex.
  const courante = versions.filter(v => v.verdict !== 'attente').at(-1) ?? versions[0];
  return { versions, tentatives, courante, cible: courante.cible ?? e.cible, sources: toutes.flatMap(t => t.sources ?? []) };
}
