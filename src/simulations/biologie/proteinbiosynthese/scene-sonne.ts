/**
 * Ansicht „Code-Sonne“: von innen (1. Base, 5′) nach außen (3. Base, 3′),
 * außen die Aminosäure. Jedes Feld ist antippbar.
 */
import { mixColor, textOn, withAlpha, type Rect } from '../../../sim-core';
import { AMINO_ACIDS, anticodon, aminoAcidOf, baseColor, card, cardTitle, codonsFor, label, paragraph, T, type AminoCode, type BioView } from '../../../sim-core/bio';
import { aaColor, chip, fitLabel, sphere } from './common';
import { aminoArcs, SUN_CODONS } from './model';

export interface SunState {
  /** gewähltes Codon, auch unvollständig */
  codon: string;
  /** gewählte Aminosäure ('*' = Stopp) */
  amino: string;
  hidden: boolean;
}

/** Radien der Ringe als Anteil */
export const RINGS = [0.07, 0.27, 0.47, 0.65, 1] as const;
/** kleine Sonne (Handy): dritter Ring weiter außen, damit die 64 Buchstaben Platz haben */
const RINGS_SMALL = [0.06, 0.24, 0.45, 0.73, 1] as const;

const TAU = Math.PI * 2;
const A0 = -Math.PI / 2;

export interface SunHit {
  id: string;
  test: (x: number, y: number) => boolean;
  rect: Rect;
  label: string;
}

function sectorHit(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, id: string, text: string): SunHit {
  const am = (a0 + a1) / 2;
  const rm = (r0 + r1) / 2;
  return {
    id,
    label: text,
    rect: { x: cx + Math.cos(am) * rm - 8, y: cy + Math.sin(am) * rm - 8, w: 16, h: 16 },
    test: (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d < r0 || d >= r1) return false;
      let a = Math.atan2(y - cy, x - cx) - A0;
      a = ((a % TAU) + TAU) % TAU;
      return a >= a0 - A0 && a < a1 - A0;
    },
  };
}

function segment(g: CanvasRenderingContext2D, cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): void {
  g.beginPath();
  g.arc(cx, cy, r1, a0, a1);
  g.arc(cx, cy, r0, a1, a0, true);
  g.closePath();
}

function drawSun(v: BioView, cx: number, cy: number, R: number, s: SunState, hits: SunHit[]): void {
  const g = v.g;
  const rings = R < 175 ? RINGS_SMALL : RINGS;
  const sel = s.codon;
  const amino = s.amino;
  const anySel = !!sel || !!amino;
  const bg = v.th.dark ? '#141b26' : '#ffffff';
  /** passt das Codon zur Auswahl? */
  const codonOn = (c: string): boolean => (amino ? (aminoAcidOf(c) ?? '*') === amino : c.startsWith(sel));
  g.save();
  g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(16,24,40,0.2)';
  g.shadowBlur = 20;
  g.shadowOffsetY = 5;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = bg;
  g.fill();
  g.restore();

  // drei Basenringe
  for (let ring = 0; ring < 3; ring++) {
    const count = 4 ** (ring + 1);
    const r0 = R * rings[ring]!;
    const r1 = R * rings[ring + 1]!;
    for (let i = 0; i < count; i++) {
      const prefix = SUN_CODONS[i * (64 / count)]!.slice(0, ring + 1);
      const base = prefix[ring] as 'A';
      const a0 = A0 + (i / count) * TAU;
      const a1 = A0 + ((i + 1) / count) * TAU;
      const on = !anySel || (amino ? SUN_CODONS.some((c) => c.startsWith(prefix) && codonOn(c)) : sel.startsWith(prefix) || prefix.startsWith(sel));
      const col = baseColor(v.th, base);
      const fill = mixColor(col, bg, on ? (anySel ? 0.05 : 0.22) : 0.78);
      segment(g, cx, cy, r0, r1, a0, a1);
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = bg;
      g.lineWidth = ring === 2 ? 0.8 : 1.6;
      g.stroke();
      const am = (a0 + a1) / 2;
      const rm = ring === 0 ? r0 + (r1 - r0) * 0.55 : (r0 + r1) / 2;
      const arc = rm * (a1 - a0);
      const size = Math.min(ring === 0 ? R * 0.11 : ring === 1 ? R * 0.085 : R * 0.066, arc * 0.95);
      label(v, base, cx + Math.cos(am) * rm, cy + Math.sin(am) * rm + 0.5, { size, weight: 800, align: 'center', color: on ? textOn(fill.startsWith('#') ? fill : col, v.th) : v.th.muted });
      hits.push(sectorHit(cx, cy, r0, r1, a0, a1, `sun:${prefix}`, `${T(v, 'Codon', 'codon')} ${prefix}`));
    }
  }

  // Aminosäuren
  const r0 = R * rings[3];
  for (const arc of aminoArcs()) {
    const a0 = A0 + (arc.from / 64) * TAU;
    const a1 = A0 + ((arc.from + arc.count) / 64) * TAU;
    const code = arc.aa ?? '*';
    const on = !anySel || (amino ? code === amino : SUN_CODONS.slice(arc.from, arc.from + arc.count).some((c) => c.startsWith(sel)));
    const col = arc.aa ? aaColor(v, arc.aa) : v.th.series[1]!;
    const hideAnswer = s.hidden && !!sel;
    const strong = anySel && on && !hideAnswer;
    segment(g, cx, cy, r0, R, a0, a1);
    g.fillStyle = arc.aa === null ? mixColor(col, bg, on ? 0.05 : 0.75) : mixColor(col, bg, strong ? 0.15 : on ? 0.68 : 0.88);
    g.fill();
    g.strokeStyle = bg;
    g.lineWidth = 2;
    g.stroke();
    let am = (a0 + a1) / 2;
    const text = arc.aa ? AMINO_ACIDS[arc.aa].short : T(v, 'Stopp', 'stop');
    const rm = (r0 + R) / 2;
    const size = Math.max(8, Math.min(R * 0.085, rm * (a1 - a0) * 0.9, 16));
    g.save();
    g.translate(cx + Math.cos(am) * rm, cy + Math.sin(am) * rm);
    if (Math.cos(am) < 0) am += Math.PI;
    g.rotate(am);
    label(v, text, 0, 0.5, { size, weight: 700, align: 'center', color: arc.aa === null ? (on ? '#ffffff' : v.th.muted) : on ? (strong ? textOn(col, v.th) : v.th.text) : v.th.muted });
    g.restore();
    hits.push(sectorHit(cx, cy, r0, R + 2, a0, a1, `aa:${code}`, arc.aa ? AMINO_ACIDS[arc.aa][v.lang] : T(v, 'Stoppcodon', 'stop codon')));
    // Startcodon markieren
    if (arc.aa === 'M') {
      const am2 = (a0 + a1) / 2;
      sphere(v, cx + Math.cos(am2) * (R + 1), cy + Math.sin(am2) * (R + 1), Math.max(6, R * 0.045), v.th.series[2]!, 'S');
    }
  }
  // Mitte: 5′, außen 3′
  g.beginPath();
  g.arc(cx, cy, R * rings[0], 0, TAU);
  g.fillStyle = bg;
  g.fill();
  label(v, '5′', cx, cy + 0.5, { size: Math.max(9, R * 0.065), weight: 800, align: 'center' });

  // Umrandung des gewählten Codons
  if (sel) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.5;
    for (let ring = 0; ring < sel.length; ring++) {
      const count = 4 ** (ring + 1);
      const i = SUN_CODONS.findIndex((c) => c.startsWith(sel.slice(0, ring + 1))) / (64 / count);
      segment(g, cx, cy, R * rings[ring]!, R * rings[ring + 1]!, A0 + (i / count) * TAU, A0 + ((i + 1) / count) * TAU);
      g.stroke();
    }
  }
}

function result(v: BioView, r: Rect, s: SunState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Ablesen', 'Reading'), accent);
  const x = r.x + 16;
  const w = r.w - 32;
  const bottom = r.y + r.h - 8;
  if (s.amino) {
    const aa = s.amino === '*' ? null : (s.amino as AminoCode);
    const list = codonsFor(aa);
    const name = aa ? `${AMINO_ACIDS[aa][v.lang]} (${AMINO_ACIDS[aa].short})` : T(v, 'Stoppsignal', 'stop signal');
    fitLabel(v, name, x, y + 10, w, 19, { weight: 700 });
    y += 32;
    label(v, s.hidden ? T(v, 'Wie viele Codons? Zähle selbst.', 'How many codons? Count them.') : T(v, `${list.length} Codon${list.length > 1 ? 's' : ''}:`, `${list.length} codon${list.length > 1 ? 's' : ''}:`), x, y, { size: 13, color: v.th.muted });
    y += 14;
    if (!s.hidden) {
      const cols = Math.max(2, Math.min(6, Math.floor(w / 58)));
      const bw = (w - (cols - 1) * 6) / cols;
      list.forEach((c, i) => chip(v, { x: x + (i % cols) * (bw + 6), y: y + Math.floor(i / cols) * 34, w: bw, h: 28 }, c, `sun:${c}`, false, accent, `${T(v, 'Codon', 'codon')} ${c}`, 14));
      y += Math.ceil(list.length / cols) * 34 + 8;
      if (bottom - y > 40) paragraph(v, T(v, 'Der Code ist eindeutig: Jedes dieser Codons bedeutet nur diese eine Aussage.', 'The code is unambiguous: each of these codons has only this one meaning.'), x, y, w, { size: 12.5, color: v.th.muted, maxH: bottom - y });
    }
    return;
  }
  const code = s.codon;
  // drei Felder für die drei Basen
  const bw = Math.min(56, (w - 60) / 3);
  for (let i = 0; i < 3; i++) {
    const b = code[i] as 'A' | undefined;
    const bx = x + i * (bw + 8) + 16;
    v.g.fillStyle = b ? baseColor(v.th, b) : withAlpha(v.th.text, 0.1);
    v.g.beginPath();
    v.g.roundRect(bx, y, bw, 40, 8);
    v.g.fill();
    label(v, b ?? '·', bx + bw / 2, y + 21, { size: 22, weight: 800, align: 'center', color: b ? textOn(baseColor(v.th, b), v.th) : v.th.muted });
    label(v, `${i + 1}.`, bx + bw / 2, y + 50, { size: 11, align: 'center', color: v.th.muted });
  }
  label(v, '5′', x + 4, y + 20, { size: 13, weight: 700, align: 'center', color: v.th.muted });
  label(v, '3′', x + 3 * (bw + 8) + 18, y + 20, { size: 13, weight: 700, color: v.th.muted });
  y += 70;
  if (code.length < 3) {
    paragraph(v, code.length === 0 ? T(v, 'Tippe die Sonne von innen nach außen: 1., 2. und 3. Base des Codons der mRNA. Oder tippe außen auf eine Aminosäure.', 'Tap the wheel from the inside out: 1st, 2nd and 3rd base of the mRNA codon. Or tap an amino acid on the outside.') : T(v, `Weiter nach außen: Wähle die ${code.length + 1}. Base.`, `Go further out: choose base number ${code.length + 1}.`), x, y, w, { size: 14, maxH: bottom - y });
  } else {
    const aa = aminoAcidOf(code);
    if (s.hidden) fitLabel(v, T(v, 'Welche Aminosäure? Lies außen ab.', 'Which amino acid? Read it on the outside.'), x, y + 8, w, 15, { weight: 700 });
    else {
      fitLabel(v, aa ? `${AMINO_ACIDS[aa][v.lang]} (${AMINO_ACIDS[aa].short})` : T(v, 'Stoppcodon', 'stop codon'), x, y + 8, w, 19, { weight: 700, color: aa ? v.th.text : v.th.series[1] });
    }
    y += 30;
    if (code === 'AUG' && !s.hidden) {
      label(v, T(v, 'zugleich das Startcodon (S)', 'also the start codon (S)'), x, y, { size: 13, color: v.th.muted });
      y += 20;
    }
    if (aa) {
      paragraph(v, T(v, `Passendes Anticodon der tRNA: 3′-${anticodon(code)}-5′. Abgelesen wird immer mit dem Codon, nicht mit dem Anticodon.`, `Matching anticodon of the tRNA: 3′-${anticodon(code)}-5′. You always read with the codon, not with the anticodon.`), x, y, w, { size: 13, maxH: bottom - y - 36 });
    } else paragraph(v, T(v, 'Zu einem Stoppcodon gibt es keine tRNA. Ein Freisetzungsfaktor bindet.', 'There is no tRNA for a stop codon. A release factor binds.'), x, y, w, { size: 13, maxH: bottom - y - 36 });
  }
  if (bottom - y > 230) {
    paragraph(v, T(v, '64 Codons: 61 stehen für 20 Aminosäuren, 3 bedeuten Stopp (UAA, UAG, UGA). Die Codons folgen ohne Lücke aufeinander, und fast alle Lebewesen benutzen denselben Code.', '64 codons: 61 stand for 20 amino acids, 3 mean stop (UAA, UAG, UGA). Codons follow one another without gaps, and almost all living things use the same code.'), x, bottom - 140, w, { size: 13, color: v.th.muted, maxH: 100 });
  }
  if (code) chip(v, { x, y: bottom - 30, w: Math.min(120, w), h: 28 }, T(v, 'neu beginnen', 'start over'), 'sun:', false, accent);
}

export function drawSunView(v: BioView, r: Rect, s: SunState): SunHit[] {
  const hits: SunHit[] = [];
  const c: Rect = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 };
  const wide = c.w >= 640;
  const sunArea: Rect = wide ? { x: c.x, y: c.y, w: Math.min(c.h + 10, c.w - 260), h: c.h } : { x: r.x + 2, y: c.y, w: r.w - 4, h: Math.min(r.w + 40, c.h - 250) };
  card(v, sunArea, v.th.series[0]!);
  const top = cardTitle(v, sunArea, T(v, 'Code-Sonne (mRNA)', 'Codon wheel (mRNA)'), v.th.series[0]!);
  const R = Math.max(80, Math.min(sunArea.w / 2 - (wide ? 10 : 6), (sunArea.y + sunArea.h - top) / 2 - 8));
  drawSun(v, sunArea.x + sunArea.w / 2, top + (sunArea.y + sunArea.h - top) / 2 - 2, R, s, hits);
  const rr: Rect = wide ? { x: sunArea.x + sunArea.w + 10, y: c.y, w: c.x + c.w - sunArea.x - sunArea.w - 10, h: c.h } : { x: c.x, y: sunArea.y + sunArea.h + 10, w: c.w, h: c.y + c.h - sunArea.y - sunArea.h - 10 };
  result(v, rr, s);
  return hits;
}
