#!/usr/bin/env node
/**
 * Prépare les peintures du site : cadrage et réduction seulement, jamais de retouche.
 *   node scripts/oeuvres.mjs <dossier des fichiers d'origine>
 * Le cadre est donné en parts de l'image d'origine : [gauche, haut, largeur, hauteur].
 * Sorties dans public/oeuvres : <nom>-p480.webp et -p800.webp (cadre debout 4:5), <nom>-entier.webp (œuvre entière, 1400 px au plus),
 * dans assets/oeuvres : <nom>.jpg (cadre 5:4, pour le README) ; src/lib/oeuvres-tailles.json (largeur et hauteur des œuvres entières).
 */
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const site = fileURLToPath(new URL('../', import.meta.url)), source = resolve(process.argv[2] ?? '.');
/** centre : point que le cadre garde au milieu ; zoom : part de la plus grande découpe possible. */
export const OEUVRES = {
  ecole_athenes: { debout: { centre: [0.5, 0.52], zoom: 0.62 }, large: { centre: [0.5, 0.5], zoom: 0.8 } },
  emir2: { debout: { centre: [0.33, 0.5], zoom: 1 }, large: { centre: [0.38, 0.5], zoom: 1 } },
  disputa: { debout: { centre: [0.5, 0.6], zoom: 0.72 }, large: { centre: [0.5, 0.55], zoom: 0.85 } },
  ibadat: { debout: { centre: [0.5, 0.47], zoom: 0.92 }, large: { centre: [0.5, 0.5], zoom: 0.9 } },
  babel: { debout: { centre: [0.5, 0.45], zoom: 0.98 }, large: { centre: [0.5, 0.5], zoom: 0.98 } },
  istanbul_nasuh: { debout: { centre: [0.5, 0.6], zoom: 0.96 }, large: { centre: [0.5, 0.65], zoom: 0.96 } },
  jerome: { debout: { centre: [0.62, 0.5], zoom: 0.94 }, large: { centre: [0.5, 0.5], zoom: 0.96 } },
  theologien: { debout: { centre: [0.62, 0.5], zoom: 0.98 }, large: { centre: [0.5, 0.5], zoom: 0.98 } },
  balance: { debout: { centre: [0.55, 0.52], zoom: 0.86 }, large: { centre: [0.52, 0.5], zoom: 0.92 } },
  tortues: { debout: { centre: [0.5, 0.63], zoom: 1 }, large: { centre: [0.5, 0.75], zoom: 1 } },
  pacioli: { debout: { centre: [0.5, 0.5], zoom: 0.97 }, large: { centre: [0.5, 0.5], zoom: 0.97 } },
  elephant: { debout: { centre: [0.5, 0.45], zoom: 0.96 }, large: { centre: [0.5, 0.72], zoom: 0.96 } },
  emmaus: { debout: { centre: [0.62, 0.55], zoom: 0.94 }, large: { centre: [0.55, 0.52], zoom: 0.96 } },
  foret: { debout: { centre: [0.5, 0.6], zoom: 0.98 }, large: { centre: [0.5, 0.65], zoom: 0.98 } },
  cecile: { debout: { centre: [0.5, 0.42], zoom: 0.96 }, large: { centre: [0.5, 0.3], zoom: 0.98 } },
  musiciennes: { debout: { centre: [0.5, 0.52], zoom: 0.94 }, large: { centre: [0.5, 0.55], zoom: 0.96 } },
  allegorie: { debout: { centre: [0.52, 0.42], zoom: 0.92 }, large: { centre: [0.5, 0.35], zoom: 0.96 } },
  ecrivain: { debout: { centre: [0.5, 0.56], zoom: 0.9 }, large: { centre: [0.5, 0.65], zoom: 0.96 } },
};

const entre = (v, min, max) => Math.max(min, Math.min(max, v));
function cadre(L, H, ratio, { centre: [x, y], zoom }) {
  const l = Math.round(Math.min(L, H * ratio) * zoom), h = Math.round(l / ratio);
  return { left: Math.round(entre(x * L - l / 2, 0, L - l)), top: Math.round(entre(y * H - h / 2, 0, H - h)), width: l, height: h };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tailles = {};
  for (const [nom, c] of Object.entries(OEUVRES)) {
    const f = resolve(source, `${nom}.jpg`);
    if (!existsSync(f)) { console.log('absent', nom); continue; }
    const im = () => sharp(f, { limitInputPixels: false }).rotate(), { width: L, height: H } = await im().metadata();
    const pub = n => resolve(site, 'public/oeuvres', n);
    for (const l of [480, 800]) await im().extract(cadre(L, H, 4 / 5, c.debout)).resize(l, l * 5 / 4).webp({ quality: 80 }).toFile(pub(`${nom}-p${l}.webp`));
    const entier = await im().resize(1400, 1400, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(pub(`${nom}-entier.webp`));
    tailles[nom] = [entier.width, entier.height];
    await im().extract(cadre(L, H, 5 / 4, c.large)).resize(1000, 800).jpeg({ quality: 82, mozjpeg: true }).toFile(resolve(site, '../assets/oeuvres', `${nom}.jpg`));
  }
  if (Object.keys(tailles).length === Object.keys(OEUVRES).length) writeFileSync(resolve(site, 'src/lib/oeuvres-tailles.json'), JSON.stringify(tailles) + '\n');
  // La fresque : un cadre couché pour ordinateur, un cadre debout pour téléphone. Le titre se pose sur l'enduit nu, au-dessus des mains.
  const fr = ['creation_grand.jpg', 'creation.jpg'].map((f) => resolve(source, f)).find(existsSync) ?? '';
  if (existsSync(fr)) {
    const { width: L, height: H } = await sharp(fr).metadata(), part = ([x, y, l, h]) => ({ left: Math.round(x * L), top: Math.round(y * H), width: Math.round(l * L), height: Math.round(h * H) });
    const large = part([0.157, 0.04, 0.352, 0.46]), debout = part([0.288, 0.04, 0.19, 0.66]);
    for (const l of [1100, 1900]) await sharp(fr).extract(large).resize(l).webp({ quality: 80 }).toFile(resolve(site, `public/fresque-${l}.webp`));
    await sharp(fr).extract(large).resize(1600).jpeg({ quality: 80, mozjpeg: true }).toFile(resolve(site, 'public/fresque.jpg'));
    await sharp(fr).extract(debout).resize(900).webp({ quality: 80 }).toFile(resolve(site, 'public/fresque-debout.webp'));
  }
}
