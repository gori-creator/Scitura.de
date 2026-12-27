/** Zwei Merkmale: 16er-Schema gelb/grün und rund/kantig, wahlweise gekoppelt. */
import { drawChromosome } from '../../../sim-core/bio';
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, paragraph, type BioView } from '../../../sim-core/bio';
import { fit, keepRatios, question, WIDE } from './common';
import { drawAllele, drawGamete, drawGenotype, drawSeed } from './draw';
import { chiSquare, diClass, diCross, MENDEL, reduceRatio, type DiGeno } from './model';

export interface DiState {
  p1: DiGeno;
  p2: DiGeno;
  linked: boolean;
  /** hervorgehobene Klasse 0 … 3 oder −1 */
  hl: number;
  hidden: boolean;
}

export const CLASS_NAMES: readonly { de: string; en: string }[] = [
  { de: 'gelb, rund', en: 'yellow, round' },
  { de: 'gelb, kantig', en: 'yellow, wrinkled' },
  { de: 'grün, rund', en: 'green, round' },
  { de: 'grün, kantig', en: 'green, wrinkled' },
];

const classColor = (v: BioView, i: number): string => [v.th.series[0]!, v.th.series[3]!, v.th.series[4]!, v.th.series[1]!][i]!;

function seedOf(v: BioView, g: string, x: number, y: number, r: number, variant = 0): void {
  drawSeed(v, x, y, r, g.includes('A'), !g.includes('B'), variant);
}

function parentCard(v: BioView, r: Rect, geno: DiGeno, i: 0 | 1, linked: boolean): void {
  const de = v.lang === 'de';
  const accent = v.th.series[i === 0 ? 0 : 2]!;
  card(v, r, accent);
  const title = i === 0 ? (de ? 'Elternteil 1' : 'Parent 1') : de ? 'Elternteil 2' : 'Parent 2';
  const top = cardTitle(v, r, title, accent, i === 0 ? 'P1' : 'P2');
  const chip = Math.max(8, Math.min(11, r.w * 0.065));
  const chromo = linked && r.h - top > 110;
  const textY = r.y + r.h - 12;
  const genoY = textY - 20;
  const chromoH = chromo ? Math.min(56, (genoY - top) * 0.45) : 0;
  const seedR = Math.max(10, Math.min(34, (genoY - chip - top - chromoH - 14) / 2));
  seedOf(v, geno, r.x + r.w / 2, top + seedR + 2, seedR, i);
  if (chromo) {
    // homologes Chromosomenpaar mit den Allelen (Anordnung bei vollständiger Kopplung)
    const cy = genoY - chip - chromoH / 2 - 4;
    const cols = [v.th.series[0]!, v.th.series[1]!];
    for (let k = 0; k < 2; k++) {
      const x = r.x + r.w / 2 + (k === 0 ? -1 : 1) * Math.min(28, r.w * 0.18);
      const col = mixColor(cols[k]!, v.th.bg, 0.55);
      drawChromosome(v.g, v.th, x, cy, { length: chromoH, width: 9, centromere: 0.5, chromatids: [[{ to: 1, color: col }]] });
      drawAllele(v, x, cy - chromoH * 0.3, 8, geno[k]!);
      drawAllele(v, x, cy + chromoH * 0.3, 8, geno[2 + k]!);
    }
  }
  v.hit(`d${i}`, { x: r.x, y: r.y, w: r.w, h: r.h }, `${title}: ${geno}, ${v.tr('tapParent')}`);
  drawGenotype(v, r.x + r.w / 2, genoY, chip, geno);
  const txt = `${CLASS_NAMES[diClass(geno)]![v.lang]}`;
  label(v, txt, r.x + r.w / 2, textY, { size: fit(v, txt, r.w - 12, 12.5), align: 'center', color: v.th.muted });
}

function schema(v: BioView, r: Rect, s: DiState): void {
  const de = v.lang === 'de';
  card(v, r);
  const top = cardTitle(v, r, s.linked ? (de ? 'Schema: gekoppelt' : 'Square: linked') : de ? 'Kreuzungsschema mit 16 Feldern' : 'Punnett square with 16 boxes', undefined, de ? 'Schema' : 'Square');
  const c = diCross(s.p1, s.p2, s.linked);
  const n = c.cols.length;
  const side = Math.max(60, Math.min(r.w - 16, r.y + r.h - top - 8));
  const x0 = r.x + (r.w - side) / 2;
  const y0 = top + Math.max(0, (r.y + r.h - 6 - top - side) / 2);
  const hs = side * (n === 2 ? 0.18 : 0.15);
  const cs = (side - hs) / n;
  const g = v.g;
  const rad = Math.min(hs * 0.5, cs * 0.34);
  for (let k = 0; k < n; k++) {
    drawGamete(v, x0 + hs + cs * (k + 0.5), y0 + hs / 2, rad, c.cols[k]!);
    drawGamete(v, x0 + hs / 2, y0 + hs + cs * (k + 0.5), rad, c.rows[k]!);
  }
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) {
      const geno = c.cells[row]![col]!;
      const cls = diClass(geno);
      const x = x0 + hs + col * cs + 2;
      const y = y0 + hs + row * cs + 2;
      const w = cs - 4;
      const dim = s.hl >= 0 && s.hl !== cls && !s.hidden;
      g.save();
      g.globalAlpha = dim ? 0.25 : 1;
      roundRect(g, x, y, w, w, Math.min(10, w * 0.14));
      g.fillStyle = s.hidden ? mixColor(v.th.bg, v.th.text, 0.03) : mixColor(v.th.bg, classColor(v, cls), v.th.dark ? 0.24 : 0.14);
      g.fill();
      g.strokeStyle = s.hidden ? withAlpha(v.th.text, 0.18) : classColor(v, cls);
      g.lineWidth = s.hidden ? 1 : 2;
      g.stroke();
      if (s.hidden) question(v, x + w / 2, y + w / 2, w * 0.36);
      else {
        const chip = Math.max(5.5, Math.min(11, w * 0.11));
        const showGeno = w >= 52;
        const sr = Math.min(w * (showGeno ? 0.25 : 0.36), 30);
        seedOf(v, geno, x + w / 2, y + (showGeno ? w * 0.38 : w / 2), sr, row * 4 + col);
        if (showGeno) drawGenotype(v, x + w / 2, y + w - chip - 4, chip, geno);
      }
      g.restore();
    }
}

function counts(v: BioView, r: Rect, s: DiState): void {
  const de = v.lang === 'de';
  const accent = v.th.series[3]!;
  card(v, r, accent);
  let y = cardTitle(v, r, de ? 'Phänotypen' : 'Phenotypes', accent);
  const c = diCross(s.p1, s.p2, s.linked);
  const total = c.cols.length * c.rows.length;
  const x = r.x + 10;
  const w = r.w - 20;
  const bottom = r.y + r.h - 8;
  // Auf flachen Karten stehen die vier Gruppen in zwei Spalten.
  const cols = bottom - y < 230 ? 2 : 1;
  const rowH = Math.max(26, Math.min(36, (bottom - y - 90) / (4 / cols)));
  for (let i = 0; i < 4; i++) {
    const rr = { x: x + (i % cols) * (w / cols), y: y + Math.floor(i / cols) * rowH, w: w / cols - (cols > 1 ? 4 : 0), h: rowH - 3 };
    const g = v.g;
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 8);
    const on = s.hl === i && !s.hidden;
    g.fillStyle = mixColor(v.th.bg, classColor(v, i), on ? 0.28 : 0.07);
    g.fill();
    g.strokeStyle = on ? classColor(v, i) : withAlpha(v.th.text, 0.14);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    drawSeed(v, rr.x + 14, rr.y + rr.h / 2, Math.min(10, rr.h * 0.38), i < 2, i % 2 === 1, i);
    const name = CLASS_NAMES[i]![v.lang];
    label(v, name, rr.x + 28, rr.y + rr.h / 2, { size: fit(v, name, rr.w - 48, 13) });
    label(v, s.hidden ? '?' : `${c.counts[i]}`, rr.x + rr.w - 7, rr.y + rr.h / 2, { size: 15, weight: 700, align: 'right' });
    v.hit(`hl${i}`, rr, `${de ? 'Hervorheben' : 'Highlight'}: ${name}`);
  }
  y += (4 / cols) * rowH;
  y += 6;
  if (!s.hidden) {
    const ratio = reduceRatio(c.counts).filter((n) => n > 0).join(' : ');
    const txt = `${de ? 'Verhältnis' : 'Ratio'} ${ratio} (${de ? 'von' : 'of'} ${total})`;
    label(v, txt, x + 2, y + 6, { size: fit(v, txt, w - 4, 14, 700), weight: 700 });
    y += 22;
  }
  if (bottom - y < 14) return;
  let note: string;
  if (s.linked) {
    note = de
      ? 'Vollständige Kopplung ohne Crossing-over: A und B liegen auf demselben Chromosom (AB/ab) und gehen gemeinsam in die Keimzelle.'
      : 'Complete linkage without crossing over: A and B sit on the same chromosome (AB/ab) and go into a gamete together.';
    if (!s.hidden && s.p1 === 'AaBb' && s.p2 === 'AaBb') note += de ? ' Statt 9 : 3 : 3 : 1 entsteht 3 : 1.' : ' Instead of 9 : 3 : 3 : 1 you get 3 : 1.';
  } else if (s.p1 === 'AaBb' && s.p2 === 'AaBb' && !s.hidden) {
    const chi = v.fmt.num(chiSquare(MENDEL.di, [9, 3, 3, 1]), 2);
    note = de
      ? `Unabhängigkeitsregel. Mendel zählte ${MENDEL.di.join(', ')} (zusammen 556): χ²\u00a0=\u00a0${chi}, passt gut zu 9 : 3 : 3 : 1.`
      : `Law of independent assortment. Mendel counted ${MENDEL.di.join(', ')} (556 in total): χ²\u00a0=\u00a0${chi}, a good fit to 9 : 3 : 3 : 1.`;
  } else note = de ? 'Die Gene für Farbe und Form werden unabhängig voneinander verteilt.' : 'The genes for colour and shape are passed on independently.';
  paragraph(v, keepRatios(note), x + 2, y, w - 4, { size: 13, maxH: bottom - y });
}

export function drawDi(v: BioView, r: Rect, s: DiState): void {
  const pad = 8;
  if (r.w >= WIDE) {
    const lw = Math.max(120, Math.min(170, r.w * 0.17));
    const rw = Math.max(190, Math.min(250, r.w * 0.26));
    const h = (r.h - 3 * pad) / 2;
    parentCard(v, { x: pad, y: pad, w: lw, h }, s.p1, 0, s.linked);
    parentCard(v, { x: pad, y: h + 2 * pad, w: lw, h }, s.p2, 1, s.linked);
    schema(v, { x: lw + 2 * pad, y: pad, w: r.w - lw - rw - 4 * pad, h: r.h - 2 * pad }, s);
    counts(v, { x: r.w - rw - pad, y: pad, w: rw, h: r.h - 2 * pad }, s);
  } else {
    const ph = Math.min(190, r.h * 0.23);
    const pw = (r.w - 3 * pad) / 2;
    parentCard(v, { x: pad, y: pad, w: pw, h: ph }, s.p1, 0, s.linked);
    parentCard(v, { x: pw + 2 * pad, y: pad, w: pw, h: ph }, s.p2, 1, s.linked);
    const sh = Math.min(r.w + 20, r.h * 0.44);
    schema(v, { x: pad, y: ph + 2 * pad, w: r.w - 2 * pad, h: sh }, s);
    const y = ph + sh + 3 * pad;
    counts(v, { x: pad, y, w: r.w - 2 * pad, h: r.h - y - pad }, s);
  }
}

