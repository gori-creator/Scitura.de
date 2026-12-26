/**
 * Ansicht „Markownikow“ (erhöhtes Niveau): Propen oder 2-Methylpropen mit HBr,
 * HCl oder Wasser. Beide denkbaren Carbokationen nebeneinander mit +I-Pfeilen
 * der Alkylgruppen, Produkte, Energieprofil mit zwei Wegen und Vorhersage
 * (erst wählen, dann auflösen).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawMolecule, fitMolecule, moleculeLayout, type Molecule } from '../../../sim-core/chem';
import { alkeneMolecule, card, cardTitle, cationMolecule, equationText, hbar, label, loc, markovnikovMolecule, measure, paragraph, pill, plate, type Substituent, type View } from './common';
import {
  ACTIVATION_GAP,
  ALKENE_FORMULA,
  ALKENE_NAME,
  alkylGroups,
  CATION_CLASS,
  CLASS_NAME,
  markovnikovEquation,
  markovnikovProducts,
  markovnikovProfiles,
  markovnikovRatio,
  markovnikovShare,
  type Alkene,
  type Reagent,
} from './model';
import { drawProfile } from './profile';

export interface MarkView {
  alkene: Alkene;
  reagent: Reagent;
  /** Vorhersage: '' (noch keine), 'M' oder 'anti' */
  tip: '' | 'M' | 'anti';
  numbers: boolean;
}

const SUB: Record<Reagent, Substituent> = { HBr: 'Br', HCl: 'Cl', H2O: 'O' };

/** Molekül mittig in ein Rechteck zeichnen; gibt die Atomlagen zurück. */
function moleculeIn(v: View, mol: Molecule, r: Rect, max = 34): { pos: { x: number; y: number }[]; bond: number } {
  const bond = fitMolecule(mol, 'lewis', r.w, r.h, max);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  drawMolecule(v.g, mol, { style: 'lewis', cx, cy, bond, colors: v.colors, theme: v.th, lonePairs: true, colorLabels: true });
  return { pos: moleculeLayout(mol, { style: 'lewis', cx, cy, bond }), bond };
}

/** +I-Pfeilspitzen auf den Bindungen von den Alkylgruppen zum positiven C-Atom. */
function drawInductive(v: View, pos: { x: number; y: number }[], plus: number, from: number[], bond: number): void {
  const g = v.g;
  const p = pos[plus]!;
  for (const i of from) {
    const a = pos[i]!;
    const mx = a.x + (p.x - a.x) * 0.55;
    const my = a.y + (p.y - a.y) * 0.55;
    const ang = Math.atan2(p.y - a.y, p.x - a.x);
    const s = Math.max(6, bond * 0.22);
    g.save();
    g.fillStyle = v.th.series[2]!;
    g.translate(mx, my);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(s, 0);
    g.lineTo(-s * 0.6, -s * 0.7);
    g.lineTo(-s * 0.6, s * 0.7);
    g.closePath();
    g.fill();
    g.restore();
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    label(v, '+I', mx + nx * s * 2, my + ny * s * 2, { size: 10.5, align: 'center', color: v.th.series[2], weight: 650, halo: true });
  }
}

export function drawMarkovnikov(v: View, r: Rect, s: MarkView): void {
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const prof = markovnikovProfiles(s.alkene);
  const products = markovnikovProducts(s.alkene, s.reagent);
  const share = markovnikovShare(s.alkene);
  const revealed = s.tip !== '';

  const sideW = narrow ? r.w : Math.max(270, r.w * 0.36);
  const mainR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.66 } : { x: r.x, y: r.y, w: r.w - sideW - 12, h: r.h };
  const sideR: Rect = narrow ? { x: r.x, y: r.y + mainR.h + 10, w: r.w, h: r.h - mainR.h - 10 } : { x: r.x + r.w - sideW, y: r.y, w: sideW, h: r.h };

  card(v, mainR);
  let y = cardTitle(v, mainR, `${loc(v, ALKENE_NAME[s.alkene])} + ${s.reagent === 'H2O' ? 'H_{2}O (H_{3}O⁺)' : s.reagent}`, v.th.series[0]);
  // Edukt
  const eduH = Math.min(70, mainR.h * 0.15);
  moleculeIn(v, alkeneMolecule(s.alkene), { x: mainR.x + 14, y, w: mainR.w * 0.32, h: eduH }, 34);
  label(v, ALKENE_FORMULA[s.alkene], mainR.x + mainR.w * 0.34 + 20, y + eduH / 2 - 9, { size: 13 });
  label(v, equationText(markovnikovEquation(s.alkene, s.reagent)), mainR.x + mainR.w * 0.34 + 20, y + eduH / 2 + 11, { size: 12.5, color: v.th.muted });
  y += eduH + 6;
  y += paragraph(v, v.tr('mkQuestion'), mainR.x + 14, y, mainR.w - 28, { size: 12.5, weight: 600, maxLines: 2 }) + 6;

  // zwei Wege
  const colGap = 10;
  const colW = (mainR.w - 28 - colGap) / 2;
  const colH = mainR.y + mainR.h - y - 12;
  const paths: ('M' | 'anti')[] = ['M', 'anti'];
  paths.forEach((path, i) => {
    const cr: Rect = { x: mainR.x + 14 + i * (colW + colGap), y, w: colW, h: colH };
    const cls = path === 'M' ? CATION_CLASS[s.alkene].M : CATION_CLASS[s.alkene].anti;
    const chosen = s.tip === path;
    const good = path === 'M';
    const accent = revealed ? (good ? v.th.series[2]! : v.th.series[1]!) : v.th.series[0]!;
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(accent, chosen ? 0.12 : 0.05);
    g.strokeStyle = withAlpha(accent, chosen ? 0.9 : 0.35);
    g.lineWidth = chosen ? 2 : 1;
    roundRect(g, cr.x, cr.y, cr.w, cr.h, 8);
    g.fill();
    g.stroke();
    g.restore();
    label(v, !revealed ? v.tr(path === 'M' ? 'pathNeutralA' : 'pathAnti') : path === 'M' ? v.tr('pathM') : v.tr('pathAnti'), cr.x + 10, cr.y + 13, { size: 12, weight: 650, color: accent });
    label(v, v.tr('cationClass', { c: loc(v, CLASS_NAME[cls]) }), cr.x + 10, cr.y + 31, { size: 12 });
    // Kation mit +I
    const catR: Rect = { x: cr.x + 6, y: cr.y + 42, w: cr.w - 12, h: cr.h * 0.33 };
    const cat = cationMolecule(s.alkene, path);
    const placed = moleculeIn(v, cat, catR, 40);
    const plusIndex = path === 'M' ? 1 : 0;
    const alkylNeighbours = path === 'M' ? (s.alkene === 'propen' ? [0, 2] : [0, 2, 3]) : [1];
    // +I-Pfeile verraten die Antwort: erst nach dem Tippen zeigen
    if (revealed) drawInductive(v, placed.pos, plusIndex, alkylNeighbours, placed.bond);
    label(v, v.tr('alkylCount', { n: alkylGroups(cls) }), cr.x + cr.w / 2, catR.y + catR.h + 6, { size: 11.5, align: 'center', color: v.th.muted });
    // Produkt
    const prodTop = catR.y + catR.h + 18;
    const prodR: Rect = { x: cr.x + 6, y: prodTop, w: cr.w - 12, h: Math.max(30, cr.y + cr.h - prodTop - 62) };
    // zu wenig Platz (schmale Ansicht): nur der Name, kein gequetschtes Molekül
    if (prodR.h >= 46) moleculeIn(v, markovnikovMolecule(s.alkene, path, SUB[s.reagent]), prodR, 38);
    else prodR.y -= prodR.h / 2;
    const name = loc(v, path === 'M' ? products.M : products.anti);
    label(v, name, cr.x + cr.w / 2, prodR.y + prodR.h + 8, { size: 12.5, align: 'center', weight: 650 });
    // Anteil oder Wahlknopf
    const by = cr.y + cr.h - 40;
    if (revealed) {
      const f = path === 'M' ? share : 1 - share;
      const txt = f > 0.999 ? '> 99,9 %' : f < 0.001 ? '< 0,1 %' : `${v.fmt.num(f * 100, 2)} %`;
      hbar(v, cr.x + 10, by + 8, cr.w - 20, 14, f, accent, { value: v.lang === 'en' ? txt.replace(',', '.') : txt });
      if (chosen) label(v, good ? v.tr('tipRight') : v.tr('tipWrong'), cr.x + cr.w / 2, by + 32, { size: 11.5, align: 'center', color: accent, weight: 650 });
    } else {
      pill(v, `tip-${path}`, { x: cr.x + 12, y: by + 2, w: cr.w - 24, h: 28 }, v.tr('tipThis'), {});
    }
  });

  // Seitenkarte: Profil mit beiden Wegen
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('mkProfile'), v.th.series[3]);
  if (revealed) {
    const ph = Math.min(narrow ? 170 : 210, sideR.h * 0.5);
    drawProfile(v, { x: sideR.x + 8, y: sy, w: sideR.w - 16, h: ph }, { stages: prof.M, second: prof.anti, color: v.th.series[2], secondColor: v.th.series[1], small: true });
    sy += ph + 4;
    const lg = v.g;
    const legendItem = (x: number, color: string, dash: boolean, text: string) => {
      lg.save();
      lg.strokeStyle = color;
      lg.lineWidth = 3;
      if (dash) lg.setLineDash([5, 4]);
      lg.beginPath();
      lg.moveTo(x, sy + 8);
      lg.lineTo(x + 16, sy + 8);
      lg.stroke();
      lg.restore();
      label(v, text, x + 21, sy + 8, { size: 11.5 });
    };
    legendItem(sideR.x + 14, v.th.series[2]!, false, v.tr('pathM'));
    legendItem(sideR.x + sideR.w / 2, v.th.series[1]!, true, v.tr('pathAnti'));
    sy += 24;
  } else {
    // Vor der Vermutung kein Profil und keine Zuordnung der Wege (sonst ist die Antwort verraten)
    sy += paragraph(v, v.tr('mkProfileHidden'), sideR.x + 14, sy, sideR.w - 28, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 8;
  }
  const explain = revealed ? v.tr('mkExplain', { c: loc(v, CLASS_NAME[CATION_CLASS[s.alkene].M]) }) : v.tr('mkHint');
  sy += paragraph(v, explain, sideR.x + 14, sy, sideR.w - 28, { size: 12.5, maxLines: narrow ? 5 : 6 }) + 6;
  if (revealed && s.numbers && sy + 40 < sideR.y + sideR.h) {
    const ratio = markovnikovRatio(s.alkene);
    sy += paragraph(v, v.tr('mkModel', { e: v.fmt.num(ACTIVATION_GAP[s.alkene], 0), r: ratio > 1e5 ? v.fmt.num(ratio / 1e6, 1) + ' · 10⁶' : v.fmt.num(ratio, 0) }), sideR.x + 14, sy, sideR.w - 28, { size: 11.5, color: v.th.muted, maxLines: 4 });
  }
  if (!revealed) drawPreview(v, { x: sideR.x + 8, y: sy, w: sideR.w - 16, h: Math.min(190, sideR.y + sideR.h - sy - 8) }, prof.M, prof.anti);
}

/**
 * Blasse Vorschau des Energieprofils: nur eine Kurve aus den Mittelwerten
 * beider Wege, ohne Beschriftung der Stufen – so verrät sie die Lösung nicht.
 */
function drawPreview(v: View, r: Rect, a: ReturnType<typeof markovnikovProfiles>['M'], b: ReturnType<typeof markovnikovProfiles>['anti']): void {
  if (r.h < 70) return;
  const stages = a.map((st, i) => ({ ...st, energy: (st.energy + (b[i]?.energy ?? st.energy)) / 2 }));
  v.g.save();
  v.g.globalAlpha = 0.3;
  drawProfile(v, r, { stages, color: v.th.muted, labels: false, small: true });
  v.g.restore();
  const text = v.tr('preview');
  const w = measure(v, text, 12, 650) + 16;
  plate(v, { x: r.x + r.w - w - 6, y: r.y + 4, w, h: 22 });
  label(v, text, r.x + r.w - w / 2 - 6, r.y + 15, { size: 12, weight: 650, color: v.th.muted, align: 'center' });
}
