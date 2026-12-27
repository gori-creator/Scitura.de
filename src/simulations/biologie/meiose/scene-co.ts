/** Ansicht „Crossing-over“: Bruchstelle verschieben und neue Kombinationen ablesen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, drawChromosome, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { originColor, toPieces } from './cell';
import { inset, legend } from './common';
import { CENTROMERE, LOCUS_A, LOCUS_B, originAt, recombine, type GameteAlleles, type Piece } from './model';

export interface CoState {
  /** Bruchstelle, 0 (oben) bis 100 (unten) */
  ort: number;
  hidden: boolean;
}

/** Ein Chromatid mit den beiden Genorten; `x` ist die Mitte, `top` das obere Ende. */
function strand(v: BioView, x: number, top: number, len: number, width: number, pieces: readonly Piece[], tagSide: -1 | 1): void {
  drawChromosome(v.g, v.th, x, top + len * CENTROMERE, { length: len, width, chromatids: [toPieces(v, pieces)], centromere: CENTROMERE });
  for (const [locus, big, small] of [
    [LOCUS_A, 'A', 'a'],
    [LOCUS_B, 'B', 'b'],
  ] as const) {
    const y = top + len * locus;
    const g = v.g;
    g.fillStyle = v.th.bg;
    g.fillRect(x - width / 2, y - 2, width, 4);
    const rad = Math.max(9, Math.min(13, width * 0.75));
    const tx = x + tagSide * (width / 2 + rad + 3);
    g.fillStyle = v.th.bg;
    g.beginPath();
    g.arc(tx, y, rad, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = originColor(v, originAt(pieces, locus));
    g.lineWidth = 2;
    g.stroke();
    label(v, originAt(pieces, locus) === 'p' ? big : small, tx, y + 0.5, { size: rad * 1.25, weight: 700, align: 'center' });
  }
}

/** Das gepaarte homologe Chromosomenpaar mit der Bruchstelle */
function pairCard(v: BioView, r: Rect, s: CoState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const top = cardTitle(v, r, T(v, 'Prophase I: gepaarte Chromosomen', 'Prophase I: paired chromosomes'), accent, T(v, 'Prophase I', 'Prophase I'));
  const g = v.g;
  const len = Math.max(80, r.y + r.h - top - (r.w < 420 ? 98 : 80));
  const y0 = top + 16;
  const cx = r.x + r.w / 2;
  const width = Math.max(9, Math.min(20, len * 0.055, r.w * 0.045));
  const inner = Math.min(r.w * 0.085, width * 2.1);
  const outer = inner + Math.min(r.w * 0.17, width * 3.6);
  const xs = [cx - outer, cx - inner, cx + inner, cx + outer];
  const plain: Piece[][] = [[{ to: 1, origin: 'p' }], [{ to: 1, origin: 'p' }], [{ to: 1, origin: 'm' }], [{ to: 1, origin: 'm' }]];
  const at = s.ort / 100;
  const yc = y0 + len * at;
  // Centromere verbinden die Schwesterchromatiden
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = Math.max(3, width * 0.35);
  for (const [a, b] of [
    [0, 1],
    [2, 3],
  ] as const) {
    g.beginPath();
    g.moveTo(xs[a]!, y0 + len * CENTROMERE);
    g.lineTo(xs[b]!, y0 + len * CENTROMERE);
    g.stroke();
  }
  plain.forEach((p, i) => strand(v, xs[i]!, y0, len, width, p, i < 2 ? -1 : 1));
  // Überkreuzung der beiden inneren Chromatiden
  g.lineCap = 'round';
  g.lineWidth = width * 0.6;
  const h = Math.min(22, len * 0.06);
  for (const [from, to, origin] of [
    [1, 2, 'p'],
    [2, 1, 'm'],
  ] as const) {
    g.strokeStyle = originColor(v, origin);
    g.beginPath();
    g.moveTo(xs[from]!, yc - h);
    g.bezierCurveTo(xs[from]!, yc, xs[to]!, yc, xs[to]!, yc + h);
    g.stroke();
  }
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 2;
  g.setLineDash([6, 4]);
  g.beginPath();
  g.moveTo(xs[0]! - width * 2.6, yc);
  g.lineTo(xs[3]! + width * 2.6, yc);
  g.stroke();
  g.setLineDash([]);
  label(v, T(v, 'Bruchstelle', 'break point'), cx, yc - h - 18, { size: 12, align: 'center', halo: true });
  label(v, T(v, 'vom Vater', 'from the father'), (xs[0]! + xs[1]!) / 2, y0 + len + 22, { size: 12.5, align: 'center', weight: 600 });
  label(v, T(v, 'von der Mutter', 'from the mother'), (xs[2]! + xs[3]!) / 2, y0 + len + 22, { size: 12.5, align: 'center', weight: 600 });
  paragraph(v, T(v, 'Getauscht wird zwischen Nicht-Schwesterchromatiden.', 'The exchange happens between non-sister chromatids.'), r.x + 16, y0 + len + 34, r.w - 32, { size: 12.5, maxH: 34, color: v.th.muted });
}

function resultCard(v: BioView, r: Rect, s: CoState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const top = cardTitle(v, r, T(v, 'Die vier Chromatiden in den Keimzellen', 'The four chromatids in the gametes'), accent, T(v, 'In den Keimzellen', 'In the gametes'));
  const list: GameteAlleles[] = recombine(s.ort / 100);
  const news = list.filter((c) => c.isNew).length;
  const narrow = r.w < 300;
  const foot = 62;
  const h = r.y + r.h - top - foot;
  const cw = (r.w - 16) / 4;
  const len = Math.max(50, h - 74);
  const width = Math.max(8, Math.min(18, len * 0.07, cw * 0.18));
  list.forEach((c, i) => {
    const cx = r.x + 8 + cw * (i + 0.5);
    const rect = { x: cx - cw / 2 + 3, y: top - 2, w: cw - 6, h: h - 2 };
    const g = v.g;
    roundRect(g, rect.x, rect.y, rect.w, rect.h, 10);
    g.fillStyle = !s.hidden && c.isNew ? withAlpha(v.th.series[3]!, v.th.dark ? 0.22 : 0.16) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = !s.hidden && c.isNew ? v.th.series[3]! : withAlpha(v.th.text, 0.15);
    g.lineWidth = !s.hidden && c.isNew ? 2 : 1;
    g.stroke();
    strand(v, cx - width * 0.7, top + 14, len, width, c.pieces, 1);
    label(v, c.alleles, cx, top + len + 36, { size: narrow ? 16 : 18, weight: 750, align: 'center' });
    label(v, s.hidden ? '?' : c.isNew ? T(v, 'neu', 'new') : T(v, 'wie bisher', 'as before'), cx, top + len + 55, { size: cw < 76 ? 10.5 : 12, align: 'center', color: v.th.muted });
  });
  const between = s.ort / 100 > LOCUS_A && s.ort / 100 < LOCUS_B;
  const text = s.hidden
    ? T(v, 'Welche Kombinationen sind neu, und warum?', 'Which combinations are new, and why?')
    : between
      ? T(v, `Die Bruchstelle liegt zwischen den Genorten A und B: ${news} von 4 Chromatiden tragen eine neue Kombination.`, `The break point lies between the gene loci A and B: ${news} of 4 chromatids carry a new combination.`)
      : T(v, 'Die Bruchstelle liegt außerhalb der Strecke zwischen A und B: Stücke werden getauscht, aber keine neue Kombination entsteht.', 'The break point lies outside the stretch between A and B: pieces are exchanged, but no new combination arises.');
  paragraph(v, text, r.x + 14, r.y + r.h - foot + 4, r.w - 28, { size: 14, maxH: foot - 24, weight: 600 });
  legend(v, r.x + 14, r.y + r.h - 12, r.w - 28, [originColor(v, 'p'), originColor(v, 'm')], [T(v, 'väterlich', 'paternal'), T(v, 'mütterlich', 'maternal')]);
}

export function drawCoView(v: BioView, r: Rect, s: CoState): void {
  const inner = inset(r, 12);
  const gap = 10;
  if (r.w >= 640) {
    const left = Math.round(inner.w * 0.48);
    pairCard(v, { x: inner.x, y: inner.y, w: left, h: inner.h }, s);
    resultCard(v, { x: inner.x + left + gap, y: inner.y, w: inner.w - left - gap, h: inner.h }, s);
  } else {
    const a = Math.round((inner.h - gap) * 0.52);
    pairCard(v, { x: inner.x, y: inner.y, w: inner.w, h: a }, s);
    resultCard(v, { x: inner.x, y: inner.y + a + gap, w: inner.w, h: inner.h - a - gap }, s);
  }
}
