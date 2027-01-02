/**
 * Ansicht „Neu gemischt“: Die Paare in der Metaphase I umdrehen oder würfeln
 * und die entstandenen Keimzellen sammeln (ohne Crossing-over).
 */
import { mixColor, roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, drawChromosome, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { originColor } from './cell';
import { inset, legend } from './common';
import { code, combinations, split, type Origin } from './model';

export interface MixState {
  n: number;
  /** Bit i: Paar i umgedreht */
  o: number;
  /** schon gefundene Keimzellen (Nummern) */
  found: ReadonlySet<number>;
  hidden: boolean;
}

const LEN = [1, 0.62, 0.82, 0.48];

/** Die Chromosomen einer Keimzelle nebeneinander */
function set(v: BioView, cell: readonly Origin[], x: number, y: number, w: number, len: number, two: boolean, alpha = 1): void {
  const step = w / cell.length;
  cell.forEach((origin, i) => {
    const color = originColor(v, origin);
    const piece = [{ to: 1, color }];
    drawChromosome(v.g, v.th, x + step * (i + 0.5), y, {
      length: len * LEN[i]!,
      width: Math.max(2.5, Math.min(len * 0.13, step * (two ? 0.2 : 0.3))),
      chromatids: two ? [piece, piece] : [piece],
      centromere: 0.42,
      alpha,
    });
  });
}

function cellDisk(v: BioView, cx: number, cy: number, rx: number, ry: number): void {
  const g = v.g;
  const c = bioColors(v.th);
  const grad = g.createRadialGradient(cx - rx * 0.35, cy - ry * 0.4, 4, cx, cy, Math.max(rx, ry) * 1.15);
  grad.addColorStop(0, mixColor(c.cytoplasm, '#ffffff', v.th.dark ? 0.06 : 0.6));
  grad.addColorStop(1, mixColor(c.cytoplasm, c.protein, 0.14));
  g.save();
  softShadow(g, v.th.dark, 12, 4);
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.restore();
  g.strokeStyle = c.membrane;
  g.lineWidth = 2.5;
  g.stroke();
}

/** Metaphase I: jedes Paar ist antippbar und lässt sich umdrehen. */
function plateCard(v: BioView, r: Rect, s: MixState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const top = cardTitle(v, r, T(v, 'Metaphase I: Paar antippen dreht es um', 'Metaphase I: tap a pair to flip it'), accent, T(v, 'Metaphase I', 'Metaphase I'));
  const g = v.g;
  const cx = r.x + r.w / 2;
  const h = r.y + r.h - top - 10;
  const cy = top + h / 2;
  const ry = h / 2 - 4;
  const rx = Math.min(r.w / 2 - 14, ry * 1.25);
  cellDisk(v, cx, cy, rx, ry);
  // Äquatorebene und Pole
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.setLineDash([4, 5]);
  g.beginPath();
  g.moveTo(cx, cy - ry * 0.92);
  g.lineTo(cx, cy + ry * 0.92);
  g.stroke();
  g.setLineDash([]);
  const [left, right] = split(s.n, s.o);
  const row = (ry * 1.64) / s.n;
  const len = Math.min(row * 0.9, rx * 0.55, 110);
  const dx = Math.min(rx * 0.2, len * 0.34);
  for (let i = 0; i < s.n; i++) {
    const y = cy - ry * 0.82 + row * (i + 0.5);
    for (const [e, origin] of [
      [-1, left[i]!],
      [1, right[i]!],
    ] as const) {
      g.strokeStyle = withAlpha(bioColors(v.th).protein, 0.8);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(cx + e * rx * 0.88, cy);
      g.lineTo(cx + e * dx, y - len * LEN[i]! * 0.08);
      g.stroke();
      const color = originColor(v, origin);
      drawChromosome(g, v.th, cx + e * dx, y - len * LEN[i]! * 0.08, { length: len * LEN[i]!, width: Math.max(3, Math.min(11, len * 0.12)), chromatids: [[{ to: 1, color }], [{ to: 1, color }]], centromere: 0.42 });
    }
    const hw = Math.min(rx * 0.62, dx + len * 0.45);
    const rect = { x: cx - hw, y: y - row / 2 + 2, w: 2 * hw, h: row - 4 };
    g.strokeStyle = withAlpha(v.th.text, 0.2);
    g.lineWidth = 1;
    roundRect(g, rect.x, rect.y, rect.w, rect.h, 10);
    g.stroke();
    v.hit(`flip:${i}`, rect, T(v, `Paar ${i + 1} umdrehen`, `flip pair ${i + 1}`));
  }
  for (const e of [-1, 1]) {
    g.fillStyle = bioColors(v.th).protein;
    g.beginPath();
    g.arc(cx + e * rx * 0.88, cy, 4, 0, Math.PI * 2);
    g.fill();
  }
}

/** Die beiden Sorten Keimzellen dieser Anordnung */
function resultCard(v: BioView, r: Rect, s: MixState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const top = cardTitle(v, r, T(v, 'Daraus entstehen die Keimzellen', 'This gives the gametes'), accent, T(v, 'Keimzellen', 'Gametes'));
  const cells = split(s.n, s.o);
  const h = r.y + r.h - top - 8;
  const ry = Math.max(20, Math.min(h / 2 - 2, 80));
  const rx = Math.min(r.w / 4 - 12, ry * 1.15);
  cells.forEach((cell, k) => {
    const cx = r.x + r.w * (0.27 + 0.46 * k);
    const cy = top + h / 2;
    cellDisk(v, cx, cy, rx, ry);
    set(v, cell, cx - rx * 0.78, cy, rx * 1.56, ry * 1.05, false);
    label(v, '2 ×', cx - rx - 4, cy - ry * 0.7, { size: 13, weight: 700, align: 'right' });
  });
}

/** Sammlung aller möglichen Verteilungen */
function collectionCard(v: BioView, r: Rect, s: MixState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const total = combinations(s.n);
  let y = cardTitle(v, r, T(v, `Gefunden: ${s.found.size} von ${s.hidden ? '?' : total}`, `Found: ${s.found.size} of ${s.hidden ? '?' : total}`), accent);
  const x = r.x + 12;
  const w = r.w - 24;
  const foot = 82;
  const h = r.y + r.h - y - foot;
  // im Aufgabenmodus nur die gefundenen Felder, sonst alle möglichen
  const list = s.hidden ? [...s.found] : Array.from({ length: total }, (_, i) => i);
  const cols = list.length <= 4 ? 2 : 4;
  const rows = Math.max(1, Math.ceil(list.length / cols));
  const cw = (w - (cols - 1) * 6) / cols;
  const ch = Math.min((h - (rows - 1) * 6) / rows, cw * 0.95, 110);
  const current = new Set(split(s.n, s.o).map(code));
  list.forEach((id, i) => {
    const rect = { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (ch + 6), w: cw, h: ch };
    const has = s.found.has(id);
    v.g.save();
    roundRect(v.g, rect.x, rect.y, rect.w, rect.h, 8);
    v.g.fillStyle = has ? withAlpha(accent, v.th.dark ? 0.2 : 0.09) : withAlpha(v.th.text, 0.03);
    v.g.fill();
    v.g.strokeStyle = current.has(id) ? accent : withAlpha(v.th.text, 0.18);
    v.g.lineWidth = current.has(id) ? 2.5 : 1;
    if (!has) v.g.setLineDash([3, 4]);
    v.g.stroke();
    v.g.restore();
    const cell = Array.from({ length: s.n }, (_, k): Origin => ((id >> k) & 1 ? 'm' : 'p'));
    if (has) set(v, cell, rect.x + 4, rect.y + rect.h / 2, rect.w - 8, rect.h * 0.7, false);
    else label(v, '?', rect.x + rect.w / 2, rect.y + rect.h / 2, { size: Math.min(22, ch * 0.5), align: 'center', color: v.th.muted });
  });
  y = r.y + r.h - foot + 6;
  const formula = s.hidden
    ? T(v, 'Wie viele verschiedene Keimzellen sind möglich?', 'How many different gametes are possible?')
    : T(v, `${s.n} ${s.n === 1 ? 'Paar' : 'Paare'}: 2^${s.n} = ${total} Möglichkeiten. Mensch mit 23 Paaren: 2^23 = ${v.fmt.num(2 ** 23, 0)}.`, `${s.n} ${s.n === 1 ? 'pair' : 'pairs'}: 2^${s.n} = ${total} possibilities. Humans with 23 pairs: 2^23 = ${v.fmt.num(2 ** 23, 0)}.`).replace(/2\^23/g, '2²³').replace(`2^${s.n}`, `2${'⁰¹²³⁴'[s.n]}`);
  paragraph(v, formula, x, y, w, { size: 13, maxH: 44, weight: 600 });
  legend(v, x, r.y + r.h - (w < 270 ? 30 : 14), w, [originColor(v, 'p'), originColor(v, 'm')], [T(v, 'vom Vater', 'from the father'), T(v, 'von der Mutter', 'from the mother')]);
}

export function drawMixView(v: BioView, r: Rect, s: MixState): void {
  const inner = inset(r, 12);
  const gap = 10;
  if (r.w >= 640) {
    const left = Math.round(inner.w * 0.56);
    const rh = Math.round(inner.h * 0.3);
    plateCard(v, { x: inner.x, y: inner.y, w: left, h: inner.h - rh - gap }, s);
    resultCard(v, { x: inner.x, y: inner.y + inner.h - rh, w: left, h: rh }, s);
    collectionCard(v, { x: inner.x + left + gap, y: inner.y, w: inner.w - left - gap, h: inner.h }, s);
  } else {
    const a = Math.round(inner.h * 0.4);
    const b = Math.round(inner.h * 0.17);
    plateCard(v, { x: inner.x, y: inner.y, w: inner.w, h: a }, s);
    resultCard(v, { x: inner.x, y: inner.y + a + gap, w: inner.w, h: b }, s);
    collectionCard(v, { x: inner.x, y: inner.y + a + b + 2 * gap, w: inner.w, h: inner.h - a - b - 2 * gap }, s);
  }
}
