/**
 * Ansichten „Phasen“ und „Zählen“: die große Zelle mit Zeitleiste; bei
 * „Zählen“ dazu Chromosomen, Chromatiden und die Kurve des DNA-Gehalts.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, paragraph, T, type BioView } from '../../../sim-core/bio';
import { drawCell, originColor } from './cell';
import { chip, swatch } from './common';
import { counts, dnaContent, phaseAt, SEGMENTS } from './model';
import { PHASE_NAME, phaseText, SHORT } from './texts';

export interface PhaseState {
  t: number;
  plant: boolean;
  hidden: boolean;
  labels: boolean;
  human: boolean;
}

/** Sprungziele der Zeitleiste (auch für „Schritt weiter“) */
export const STOPS: readonly { key: keyof typeof SHORT; from: number; to: number; at: number }[] = [
  { key: 'inter', from: 0, to: 32, at: 6 },
  { key: 'pro', from: 32, to: 48, at: 42 },
  { key: 'meta', from: 48, to: 60, at: 55 },
  { key: 'ana', from: 60, to: 74, at: 67 },
  { key: 'telo', from: 74, to: 90, at: 82 },
  { key: 'two', from: 90, to: 100.1, at: 96 },
];
/** Schritte mit den Abschnitten der Interphase */
export const STEPS: readonly number[] = [6, 20, 29, 42, 55, 67, 82, 96];

function cellCard(v: BioView, r: Rect, s: PhaseState): void {
  card(v, r, v.th.series[4]!);
  label(v, s.plant ? T(v, 'Pflanzenzelle', 'Plant cell') : T(v, 'Tierzelle', 'Animal cell'), r.x + 16, r.y + 22, { size: 15, weight: 700 });
  if (r.w > 330) label(v, T(v, 'Modell mit 2n = 4', 'model with 2n = 4'), r.x + r.w - 14, r.y + 22, { size: 12, align: 'right', color: v.th.muted });
  const box: Rect = { x: r.x + 8, y: r.y + 36, w: r.w - 16, h: r.h - 44 };
  drawCell(v, box, { t: s.t, plant: s.plant, labels: s.labels && !s.hidden });
}

/** Zeitleiste mit antippbaren Phasen */
function timeline(v: BioView, r: Rect, s: PhaseState): void {
  const two = r.w < 520;
  const cols = two ? 3 : 6;
  const gap = 6;
  const bar = 12;
  const rows = two ? 2 : 1;
  const h = (r.h - bar - (rows - 1) * gap) / rows;
  const w = (r.w - (cols - 1) * gap) / cols;
  STOPS.forEach((st, i) => {
    const rect: Rect = { x: r.x + (i % cols) * (w + gap), y: r.y + Math.floor(i / cols) * (h + gap), w, h };
    chip(v, rect, loc(v, SHORT[st.key]), `t:${st.at}`, { active: !s.hidden && s.t >= st.from && s.t < st.to, color: v.th.series[4]!, size: 13 });
  });
  // Balken mit Stand auf der Zeitleiste
  const y = r.y + r.h - 4;
  const g = v.g;
  g.fillStyle = withAlpha(v.th.text, 0.12);
  roundRect(g, r.x, y - 2, r.w, 5, 2.5);
  g.fill();
  // im Aufgabenmodus verrät der Stand die Phase
  if (s.hidden) return;
  g.fillStyle = v.th.series[4]!;
  roundRect(g, r.x, y - 2, Math.max(5, (r.w * s.t) / 100), 5, 2.5);
  g.fill();
}

function legend(v: BioView, x: number, y: number, w: number): number {
  const a = swatch(v, x, y, originColor(v, 'p'), T(v, 'vom Vater', 'from the father'));
  if (a + 130 < w) {
    swatch(v, x + a + 16, y, originColor(v, 'm'), T(v, 'von der Mutter', 'from the mother'));
    return 18;
  }
  swatch(v, x, y + 18, originColor(v, 'm'), T(v, 'von der Mutter', 'from the mother'));
  return 36;
}

function infoCard(v: BioView, r: Rect, s: PhaseState): void {
  const id = phaseAt(s.t);
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const x = r.x + 16;
  const w = r.w - 32;
  let y = cardTitle(v, r, s.hidden ? T(v, 'Welche Phase ist das?', 'Which phase is this?') : loc(v, PHASE_NAME[id]), accent);
  const roomy = r.h > 190;
  const bottom = r.y + r.h - 12;
  const text = s.hidden
    ? T(v, 'Sieh dir die Chromosomen an: Wie liegen sie? Gibt es eine Kernhülle? Bestehen sie aus einem oder zwei Chromatiden?', 'Look at the chromosomes: how are they arranged? Is there a nuclear envelope? Do they consist of one or two chromatids?')
    : loc(v, phaseText(id, s.plant));
  const reserve = roomy ? (r.h > 270 ? 118 : 82) : 26;
  y += paragraph(v, text, x, y, w, { size: 14.5, maxH: Math.max(40, bottom - y - reserve) }) + 10;
  if (roomy) {
    const c = counts(s.t);
    const each = c.cells === 2 ? T(v, ' je Zelle', ' per cell') : '';
    label(v, T(v, 'Chromosomen', 'Chromosomes') + each, x, y + 8, { size: 13, color: v.th.muted });
    label(v, s.hidden ? '?' : String(c.chromosomes), r.x + r.w - 16, y + 8, { size: 17, weight: 700, align: 'right' });
    label(v, T(v, 'Chromatiden', 'Chromatids') + each, x, y + 32, { size: 13, color: v.th.muted });
    label(v, s.hidden ? '?' : String(c.chromatids), r.x + r.w - 16, y + 32, { size: 17, weight: 700, align: 'right' });
    y += 58;
    if (y + 40 <= bottom) legend(v, x, y, w);
    else swatch(v, x, bottom - 6, originColor(v, 'p'), T(v, 'väterlich / rot: mütterlich', 'paternal / red: maternal'), 11.5);
  } else if (y + 14 <= bottom) legend(v, x, Math.min(y + 4, bottom - 6), w);
}

export function drawPhaseView(v: BioView, r: Rect, s: PhaseState): void {
  const pad = 12;
  const gap = 10;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (r.w >= 640) {
    const tl = 58;
    const side = Math.max(220, Math.min(320, inner.w * 0.29));
    const h = inner.h - tl - gap;
    cellCard(v, { x: inner.x, y: inner.y, w: inner.w - side - gap, h }, s);
    infoCard(v, { x: inner.x + inner.w - side, y: inner.y, w: side, h }, s);
    timeline(v, { x: inner.x, y: inner.y + inner.h - tl, w: inner.w, h: tl }, s);
  } else {
    const cellH = Math.round(Math.min(inner.h * 0.52, inner.w * 0.95));
    const tl = 86;
    cellCard(v, { x: inner.x, y: inner.y, w: inner.w, h: cellH }, s);
    timeline(v, { x: inner.x, y: inner.y + cellH + gap, w: inner.w, h: tl }, s);
    infoCard(v, { x: inner.x, y: inner.y + cellH + tl + 2 * gap, w: inner.w, h: inner.h - cellH - tl - 2 * gap }, s);
  }
}

/* ------------------------------------------------------------------ */
/* Zählen                                                              */
/* ------------------------------------------------------------------ */

function counterCard(v: BioView, r: Rect, s: PhaseState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const c = counts(s.t, s.human ? 46 : 4);
  const title = s.human ? T(v, 'Mensch, 2n = 46', 'Human, 2n = 46') : T(v, 'Modellzelle, 2n = 4', 'Model cell, 2n = 4');
  const y = cardTitle(v, r, c.cells === 2 ? `${title} · ${T(v, 'je Zelle', 'per cell')}` : title, accent, title);
  const items: [string, string, string][] = [
    [T(v, 'Chromosomen', 'Chromosomes'), String(c.chromosomes), v.th.text],
    [T(v, 'Chromatiden', 'Chromatids'), String(c.chromatids), v.th.text],
    [T(v, 'DNA-Gehalt', 'DNA content'), `${v.fmt.num(dnaContent(s.t), dnaContent(s.t) % 1 ? 1 : 0)} C`, v.th.series[4]!],
  ];
  const w = (r.w - 24) / 3;
  const big = Math.min(34, w * 0.34, Math.max(20, (r.y + r.h - y) * 0.45));
  const mid = y + Math.max(16, (r.y + r.h - y - 8) / 2 - 8);
  items.forEach(([name, value, color], i) => {
    const cx = r.x + 12 + w * (i + 0.5);
    label(v, s.hidden ? '?' : value, cx, mid, { size: big, weight: 750, align: 'center', color });
    label(v, name, cx, mid + big * 0.55 + 10, { size: 12.5, align: 'center', color: v.th.muted });
  });
}

function curveCard(v: BioView, r: Rect, s: PhaseState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const top = cardTitle(v, r, T(v, 'DNA-Gehalt je Zelle', 'DNA content per cell'), accent);
  const g = v.g;
  const x0 = r.x + 42;
  const x1 = r.x + r.w - 14;
  const y0 = r.y + r.h - 40;
  const y1 = top + 10;
  if (y0 - y1 < 30) return;
  const X = (t: number) => x0 + ((x1 - x0) * t) / 100;
  const Y = (c: number) => y0 - ((y0 - y1) * c) / 4.4;
  // Abschnitte
  const bands: [number, number, string, number][] = [
    [0, 12, 'G₁', 0],
    [12, 24, 'S', 1],
    [24, 32, 'G₂', 0],
    [32, 90, T(v, 'Mitose', 'Mitosis'), 1],
    [90, 100, 'G₁', 0],
  ];
  for (const [a, b, name, odd] of bands) {
    g.fillStyle = withAlpha(accent, odd ? 0.13 : 0.05);
    g.fillRect(X(a), y1, X(b) - X(a), y0 - y1);
    label(v, name, (X(a) + X(b)) / 2, y0 + 11, { size: 12, align: 'center', weight: 600 });
  }
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x0, y1);
  g.lineTo(x0, y0);
  g.lineTo(x1, y0);
  g.stroke();
  for (const c of [2, 4]) {
    g.strokeStyle = withAlpha(v.th.text, 0.14);
    g.setLineDash([3, 4]);
    g.beginPath();
    g.moveTo(x0, Y(c));
    g.lineTo(x1, Y(c));
    g.stroke();
    g.setLineDash([]);
    label(v, `${c} C`, x0 - 6, Y(c), { size: 12, align: 'right', color: v.th.muted });
  }
  label(v, T(v, 'Zeit (Mitose gestreckt gezeichnet)', 'time (mitosis drawn stretched)'), (x0 + x1) / 2, y0 + 28, { size: 11, align: 'center', color: v.th.muted });
  if (s.hidden) {
    label(v, '?', (x0 + x1) / 2, (y0 + y1) / 2, { size: 40, weight: 700, align: 'center', color: v.th.muted });
    return;
  }
  g.lineJoin = 'round';
  for (const [to, width, alpha] of [
    [100, 2, 0.3],
    [s.t, 3.5, 1],
  ] as const) {
    g.strokeStyle = withAlpha(accent, alpha);
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(X(0), Y(2));
    for (let t = 0; t <= to; t += 0.5) {
      // Sprung bei der Teilung senkrecht zeichnen
      if (t === 90) g.lineTo(X(90), Y(4));
      g.lineTo(X(t), Y(dnaContent(t)));
    }
    g.stroke();
  }
  g.fillStyle = accent;
  g.beginPath();
  g.arc(X(s.t), Y(dnaContent(s.t)), 6, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.stroke();
  if (SEGMENTS.some((q) => q.id === 'telo' && s.t >= 82 && s.t < 96)) label(v, T(v, 'Teilung', 'division'), X(90) - 6, Y(3), { size: 11.5, align: 'right', halo: true });
}

export function drawCountView(v: BioView, r: Rect, s: PhaseState): void {
  const pad = 12;
  const gap = 10;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (r.w >= 640) {
    const tl = 58;
    const h = inner.h - tl - gap;
    const left = Math.round(inner.w * 0.54);
    const rw = inner.w - left - gap;
    const ch = Math.max(112, Math.min(150, h * 0.34));
    cellCard(v, { x: inner.x, y: inner.y, w: left, h }, s);
    counterCard(v, { x: inner.x + left + gap, y: inner.y, w: rw, h: ch }, s);
    curveCard(v, { x: inner.x + left + gap, y: inner.y + ch + gap, w: rw, h: h - ch - gap }, s);
    timeline(v, { x: inner.x, y: inner.y + inner.h - tl, w: inner.w, h: tl }, s);
  } else {
    const cellH = Math.round(Math.min(inner.h * 0.37, inner.w * 0.72));
    const tl = 78;
    const cnt = 108;
    cellCard(v, { x: inner.x, y: inner.y, w: inner.w, h: cellH }, s);
    counterCard(v, { x: inner.x, y: inner.y + cellH + gap, w: inner.w, h: cnt }, s);
    curveCard(v, { x: inner.x, y: inner.y + cellH + cnt + 2 * gap, w: inner.w, h: inner.h - cellH - cnt - tl - 3 * gap }, s);
    timeline(v, { x: inner.x, y: inner.y + inner.h - tl, w: inner.w, h: tl }, s);
  }
}
