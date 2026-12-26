/**
 * Ansicht „Selektivität“ (erhöhtes Niveau): Propan oder 2-Methylpropan mit
 * eingefärbten H-Atomen (primär, sekundär, tertiär), statistische gegen
 * tatsächliche Produktverteilung, relative Reaktivität je H-Atom und die
 * Stabilität der Alkylradikale. Erst schätzen, dann auflösen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawMolecule, fitMolecule, moleculeById, moleculeLayout, neighbors, type Molecule } from '../../../sim-core/chem';
import { card, cardTitle, formulaSub, hbar, isobutylMolecule, L, label, loc, measure, paragraph, propylMolecule, type View } from './common';
import { ALKANE_NAME, chBond, H_TYPES, productName, productShares, RELATIVE_REACTIVITY, radicalStabilization, type Alkane, type Halogen, type HType } from './model';

export interface SelectivityState {
  x: Halogen;
  alkane: Extract<Alkane, 'propane' | 'isobutane'>;
  /** Temperatur in °C */
  T: number;
  /** Schätzung des Hauptprodukt-Anteils in % */
  guess: number;
  revealed: boolean;
  numbers: boolean;
}

export const H_TYPE_NAME: Record<HType, ReturnType<typeof L>> = {
  prim: L('primär', 'primary'),
  sec: L('sekundär', 'secondary'),
  tert: L('tertiär', 'tertiary'),
};

export function hTypeColor(v: View, h: HType | 'methyl'): string {
  return h === 'prim' ? v.th.series[0]! : h === 'sec' ? v.th.series[2]! : h === 'tert' ? v.th.series[4]! : v.th.muted;
}

/** Art jedes H-Atoms (nach der Zahl der C-Nachbarn seines Kohlenstoffs). */
export function hTypes(mol: Molecule): (HType | null)[] {
  return mol.atoms.map((a, i) => {
    if (a.el !== 'H') return null;
    const c = neighbors(mol, i)[0];
    if (c === undefined) return null;
    const cn = neighbors(mol, c).filter((j) => mol.atoms[j]!.el === 'C').length;
    return cn <= 1 ? 'prim' : cn === 2 ? 'sec' : 'tert';
  });
}

function productMolecule(alkane: SelectivityState['alkane'], h: HType, x: Halogen): Molecule {
  if (alkane === 'propane') return propylMolecule(h === 'sec' ? 'sec-X' : 'prim-X', x);
  return isobutylMolecule(h === 'tert' ? 'tert-X' : 'prim-X', x);
}

function drawAlkane(v: View, r: Rect, s: SelectivityState): void {
  const mol = moleculeById(s.alkane === 'propane' ? 'propane' : '2-methylpropane')!;
  const bond = fitMolecule(mol, 'ballstick', r.w - 20, r.h - 40, 70);
  const cx = r.x + r.w / 2;
  const cy = r.y + (r.h - 24) / 2;
  const opts = { style: 'ballstick' as const, cx, cy, bond, colors: v.colors, theme: v.th };
  drawMolecule(v.g, mol, opts);
  const pos = moleculeLayout(mol, opts);
  const types = hTypes(mol);
  types.forEach((t, i) => {
    if (!t) return;
    const p = pos[i]!;
    v.g.strokeStyle = hTypeColor(v, t);
    v.g.lineWidth = 3;
    v.g.beginPath();
    v.g.arc(p.x, p.y, bond * 0.3, 0, Math.PI * 2);
    v.g.stroke();
  });
  // Legende
  let lx = r.x + 10;
  const ly = r.y + r.h - 10;
  for (const h of H_TYPES) {
    const n = types.filter((t) => t === h).length;
    if (n === 0) continue;
    v.g.strokeStyle = hTypeColor(v, h);
    v.g.lineWidth = 3;
    v.g.beginPath();
    v.g.arc(lx + 6, ly, 6, 0, Math.PI * 2);
    v.g.stroke();
    lx += 16 + label(v, `${n} ${loc(v, H_TYPE_NAME[h])}`, lx + 16, ly, { size: 12.5 }) + 14;
  }
}

function drawStability(v: View, r: Rect): void {
  // Leiter: Energie zum Abspalten des H-Atoms (C–H-Bindung) – je kleiner, desto stabiler das Radikal
  const items: { key: HType | 'methyl'; name: string }[] = [
    { key: 'methyl', name: v.tr('rMethyl') },
    { key: 'prim', name: v.tr('rPrim') },
    { key: 'sec', name: v.tr('rSec') },
    { key: 'tert', name: v.tr('rTert') },
  ];
  const lo = 400;
  const hi = 442;
  const top = r.y + 12;
  const bottom = r.y + r.h - 8;
  const Y = (e: number) => bottom - ((e - lo) / (hi - lo)) * (bottom - top);
  const x0 = r.x + 8;
  const g = v.g;
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0, bottom);
  g.lineTo(x0, top);
  g.stroke();
  items.forEach((it) => {
    const e = chBond(it.key);
    const y = Y(e);
    const lx = x0 + 10;
    g.strokeStyle = hTypeColor(v, it.key);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(lx, y);
    g.lineTo(lx + 36, y);
    g.stroke();
    label(v, `${it.name} ${v.fmt.num(e, 1)}`, lx + 42, y, { size: 12, halo: true });
  });
  label(v, v.tr('bdeAxis'), r.x + r.w, bottom + 2, { size: 11, color: v.th.muted, align: 'right' });
}

export function drawSelectivity(v: View, r: Rect, s: SelectivityState): void {
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  if (s.x === 'I') {
    const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(200, r.h - 2 * pad) };
    card(v, c, v.th.series[1]);
    const y = cardTitle(v, c, v.tr('selI'), v.th.series[1]);
    paragraph(v, v.tr('selIText'), c.x + 14, y, c.w - 28, { size: 13.5 });
    return;
  }
  const shares = productShares(s.alkane, s.x, s.T + 273.15);
  const main = shares[shares.length - 1]!;
  const leftW = wide ? r.w * 0.44 : r.w - 2 * pad;
  const leftH = wide ? r.h - 2 * pad : r.h * 0.3;
  const left: Rect = { x: r.x + pad, y: r.y + pad, w: leftW - (wide ? pad : 0), h: leftH };
  card(v, left, v.th.series[0]);
  let y = cardTitle(v, left, `${loc(v, ALKANE_NAME[s.alkane])} + ${formulaSub(`${s.x}2`)}`, v.th.series[0]);
  const stabH = wide ? Math.min(150, left.h * 0.34) : 0;
  drawAlkane(v, { x: left.x + 6, y, w: left.w - 12, h: left.y + left.h - y - stabH - 8 }, s);
  if (wide) {
    label(v, v.tr('stabTitle'), left.x + 14, left.y + left.h - stabH + 2, { size: 13, weight: 650 });
    drawStability(v, { x: left.x + 10, y: left.y + left.h - stabH + 8, w: left.w - 20, h: stabH - 14 });
  }
  const right: Rect = wide ? { x: r.x + leftW + pad, y: r.y + pad, w: r.w - leftW - 2 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  card(v, right);
  y = cardTitle(v, right, v.tr('distTitle'));
  const x0 = right.x + 14;
  const w = right.w - 28;
  const ref = RELATIVE_REACTIVITY[s.x as Exclude<Halogen, 'I'>];
  const refT = Math.round(ref.T - 273.15);
  if (s.numbers) {
    const rr = shares.map((sh) => `${loc(v, H_TYPE_NAME[sh.h])} ${v.fmt.num(sh.r, sh.r < 10 ? 2 : 0)}`).join(' : ');
    y += paragraph(v, v.tr('relReact', { r: rr, T: Math.round(s.T) }), x0, y, w, { size: 12.5, maxLines: 3, lineHeight: 16 });
    y += paragraph(v, v.tr('source', { T: refT }), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 2, lineHeight: 15 }) + 4;
  }
  // Produkte; am Handy nach dem Auflösen ohne Formelbilder (die Namen stehen an den Balken), damit die Erklärung Platz hat
  const pictures = wide || !s.revealed || right.h > 480;
  const molH = Math.min(wide ? 70 : 52, (right.y + right.h - y) * 0.25);
  if (pictures) shares.forEach((sh, i) => {
    const pm = productMolecule(s.alkane, sh.h, s.x);
    const cw = w / shares.length;
    const cx = x0 + cw * i + cw / 2;
    const bond = fitMolecule(pm, 'skeletal', cw - 16, molH, 34);
    drawMolecule(v.g, pm, { style: 'skeletal', cx, cy: y + molH / 2 + 4, bond, colors: v.colors, theme: v.th, colorLabels: true });
    label(v, loc(v, productName(s.alkane, sh.h, s.x)), cx, y + molH + 14, { size: 12, align: 'center', weight: 600, color: hTypeColor(v, sh.h) });
  });
  y += pictures ? molH + 30 : 4;
  // Balken: statistisch und tatsächlich
  const barW = w;
  // Spalte für die Namen nach dem längsten Wort, damit nichts auf dem Balken liegt
  const nameW = Math.max(...['stat', 'real', 'guessBar'].map((k) => measure(v, v.tr(k), 12.5))) + 10;
  for (const sh of shares) {
    const name = loc(v, productName(s.alkane, sh.h, s.x));
    label(v, name, x0, y + 6, { size: 12.5, weight: 600 });
    y += 16;
    hbar(v, x0, y, barW, 12, sh.statistical, withAlpha(hTypeColor(v, sh.h), 0.35), { name: v.tr('stat'), value: `${v.fmt.num(sh.statistical * 100, 1)} %`, nameW });
    y += 18;
    const isMain = sh === main;
    if (s.revealed) {
      hbar(v, x0, y, barW, 12, sh.share, hTypeColor(v, sh.h), { name: v.tr('real'), value: `${v.fmt.num(sh.share * 100, 1)} %`, nameW });
    } else {
      const guess = isMain ? s.guess / 100 : 1 - s.guess / 100;
      hbar(v, x0, y, barW, 12, guess, withAlpha(v.th.text, 0.25), { name: v.tr('guessBar'), value: `${v.fmt.num(guess * 100, 0)} %`, nameW });
    }
    y += 24;
  }
  if (!s.revealed) {
    paragraph(v, v.tr('guessHint', { name: loc(v, productName(s.alkane, main.h, s.x)) }), x0, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 });
    return;
  }
  // Auflösung mit Rechnung
  const diff = Math.abs(s.guess - main.share * 100);
  y += paragraph(v, v.tr(diff <= 5 ? 'guessGood' : 'guessOff', { g: Math.round(s.guess), d: v.fmt.num(diff, 0) }), x0, y - 4, w, { size: 12.5, weight: 650, color: diff <= 5 ? v.th.series[2] : v.th.series[1], maxLines: 3 }) + 4;
  if (s.numbers) {
    const terms = shares.map((sh) => `${sh.n} · ${v.fmt.num(sh.r, sh.r < 10 ? 2 : 0)}`).join(' + ');
    const total = shares.reduce((a, sh) => a + sh.weight, 0);
    label(v, `${terms} = ${v.fmt.num(total, 1)}`, x0, y + 4, { size: 12.5 });
    y += 18;
    label(v, `${v.fmt.num(main.weight, 1)} : ${v.fmt.num(total, 1)} = ${v.fmt.num(main.share * 100, 1)} %`, x0, y + 4, { size: 12.5, weight: 650 });
    y += 20;
  }
  const remaining = right.y + right.h - y - 8;
  if (remaining > 30) {
    const why = s.x === 'Br' ? v.tr('whyBr') : s.x === 'F' ? v.tr('whyF') : v.tr('whyCl');
    const tnote = s.T > refT + 20 ? ` ${v.tr('hotter')}` : '';
    paragraph(v, why + tnote + (radicalStabilization('tert') > 0 ? '' : ''), x0, y, w, { size: 12.5, maxLines: Math.floor(remaining / 17) });
  }
}
