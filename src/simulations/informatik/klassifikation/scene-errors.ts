/**
 * Ansicht „Fehlerarten“: ein Messwert, ein Schwellenwert, die vier Felder der
 * Konfusionsmatrix und die Kennzahlen; Spamfilter und Rauchmelder mit
 * unterschiedlich schlimmen Fehlern.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bottomBanner, heading, paragraph, text, type Message, type View, type Words } from './common';
import { bestThreshold, CASES, caseItems, costOf, matrixAt, MAX_T, metrics, percentText, type CaseId, type Matrix } from './model';
import { confusion, legend, mark, matrixHeight, type LegendItem } from './plot';
import { drawTile, type ImageKey } from './tiles';

export interface ErrorState {
  id: CaseId;
  t: number;
  kfn: number;
  kfp: number;
  hidden: boolean;
}

export function errorsMessage(v: Words, s: ErrorState): Message {
  const c = CASES[s.id];
  const items = caseItems(s.id);
  const m = matrixAt(items, s.t);
  if (s.hidden) return { text: v.tr('errHidden'), tone: 'info' };
  const vars = { p: c.positive[v.lang], n: c.negative[v.lang] };
  if (m.tn + m.fn === 0) return { text: v.tr('errAll', vars), tone: 'no' };
  if (m.tp + m.fp === 0) return { text: v.tr('errNone', vars), tone: 'no' };
  const best = bestThreshold(items, s.kfn, s.kfp);
  const worse = s.kfn >= s.kfp ? c.falseNeg : c.falsePos;
  const parts = [v.tr('errFn', { t: c.falseNeg[v.lang] }), v.tr('errFp', { t: c.falsePos[v.lang] })];
  if (s.kfn !== s.kfp) parts.push(v.tr('errWorse', { t: worse[v.lang] }));
  if (costOf(m, s.kfn, s.kfp) === best.cost) parts.push(v.tr('errBest'));
  return { text: parts.join(' '), tone: costOf(m, s.kfn, s.kfp) === best.cost ? 'ok' : 'info' };
}

/** Kennzahlen als Sätze „Name: a : b = p“. */
export function metricLines(v: Words, m: Matrix): { name: string; value: string; hint: string }[] {
  const x = metrics(m);
  const n = m.tp + m.fp + m.fn + m.tn;
  const line = (part: number, whole: number, p: number | null) => (p === null ? `${part} ${v.lang === 'de' ? ':' : '÷'} ${whole} → ${percentText(null, v.lang)}` : v.tr('fraction', { a: part, b: whole, p: percentText(p, v.lang) }));
  return [
    { name: v.tr('accuracy'), value: line(m.tp + m.tn, n, x.accuracy), hint: v.tr('accuracyHint') },
    { name: v.tr('recall'), value: line(m.tp, m.tp + m.fn, x.recall), hint: v.tr('recallHint') },
    { name: v.tr('precision'), value: line(m.tp, m.tp + m.fp, x.precision), hint: v.tr('precisionHint') },
  ];
}

/** Zeichnet die Kennzahlen; `hints` = mit Formel in Worten. Gibt die Höhe zurück. */
export function drawMetrics(v: View, x: number, y: number, w: number, m: Matrix, o: { hidden?: boolean; hints?: boolean; dry?: boolean } = {}): number {
  let cy = y;
  for (const l of metricLines(v, m)) {
    if (!o.dry) {
      text(v, l.name, x, cy + 13, { size: 13.5, weight: 700, max: w * 0.46 });
      text(v, o.hidden ? '?' : l.value, x + w, cy + 13, { size: 13.5, align: 'right', max: w * 0.54 });
    }
    cy += 18;
    if (o.hints) {
      if (!o.dry) text(v, l.hint, x, cy + 11, { size: 12, color: v.th.muted, max: w });
      cy += 16;
    }
    cy += 3;
  }
  return cy - y;
}

const PHOTOS: Record<CaseId, ImageKey[]> = { spam: ['brief', 'briefkasten'], rauch: ['rauchmelder', 'waage'] };

/** Punktreihen: oben wirklich positiv, unten wirklich negativ; der Schwellenwert als senkrechte Linie. */
function strip(v: View, r: Rect, s: ErrorState): void {
  const c = CASES[s.id];
  const g = v.g;
  const items = caseItems(s.id);
  const x0 = r.x + 8;
  const w = r.w - 16;
  const px = (val: number) => x0 + (Math.min(100, val) / 100) * w;
  const bin = v.compact ? 5 : 3;
  const dot = v.compact ? 3.4 : 4;
  const head = 36;
  const labelH = 18;
  const axisH = 36;
  const rowH = (r.h - head - axisH - 2 * labelH) / 2;
  const rows = [
    { positive: true, label: v.tr('realRow', { c: c.positive[v.lang] }), color: v.th.series[1]!, shape: 'square' as const },
    { positive: false, label: v.tr('realRow', { c: c.negative[v.lang] }), color: v.th.series[0]!, shape: 'circle' as const },
  ];
  const tx = x0 + (Math.min(MAX_T - 1, s.t) / 100) * w - (w * 0.5) / 100;
  const lineX = Math.max(x0 - 4, Math.min(x0 + w + 4, s.t >= MAX_T ? x0 + w + 4 : s.t <= 0 ? x0 - 4 : tx));
  // Kopf: Schwellenwert als Text über der Grafik
  text(v, v.tr('thresholdLabel', { t: s.t, p: c.positive[v.lang] }), r.x + r.w / 2, r.y + 14, { size: 13, weight: 700, align: 'center', max: r.w - 8 });
  text(v, v.tr('belowSays', { n: c.negative[v.lang] }), r.x + r.w / 2, r.y + 30, { size: 12, align: 'center', color: v.th.muted, max: r.w - 8 });
  rows.forEach((row, i) => {
    const top = r.y + head + i * (rowH + labelH);
    text(v, row.label, x0, top + 13, { size: 12.5, weight: 700, color: row.color });
    const area = { y: top + labelH, h: rowH };
    g.fillStyle = withAlpha(row.color, v.th.dark ? 0.1 : 0.05);
    g.fillRect(x0 - 6, area.y, w + 12, area.h);
    // Fläche, die das Modell als positiv meldet
    g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.16 : 0.11);
    g.fillRect(lineX, area.y, x0 + w + 6 - lineX, area.h);
    const stack = new Map<number, number>();
    const list = items.filter((it) => it.positive === row.positive).sort((a, b) => a.value - b.value);
    const tallest = Math.max(
      1,
      ...[...list.reduce((m, it) => m.set(Math.floor(it.value / bin), (m.get(Math.floor(it.value / bin)) ?? 0) + 1), new Map<number, number>()).values()],
    );
    const stepY = Math.min(dot * 2 + 1.5, (area.h - 2 * dot - 2) / Math.max(1, tallest - 1));
    for (const it of list) {
      const k = Math.floor(it.value / bin);
      const n = stack.get(k) ?? 0;
      stack.set(k, n + 1);
      const said = it.value >= s.t;
      mark(v, px(it.value), area.y + area.h - dot - 2 - n * stepY, { shape: row.shape, color: row.color, size: dot, hollow: said !== it.positive && !s.hidden });
    }
    // Trennlinie nur im Punktfeld, nie über die Überschrift
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(lineX, area.y);
    g.lineTo(lineX, area.y + area.h);
    g.stroke();
    g.restore();
  });
  const ay = r.y + r.h - axisH;
  g.fillStyle = v.th.axis;
  g.fillRect(x0 - 6, ay + 2, w + 12, 1);
  for (let t = 0; t <= 100; t += 20) {
    g.fillRect(px(t), ay + 2, 1, 5);
    text(v, String(t), px(t), ay + 20, { size: 12, align: 'center', color: v.th.muted });
  }
  text(v, v.tr('errAxis', { f: c.feature[v.lang], p: c.positive[v.lang] }), r.x + r.w / 2, ay + 34, { size: 12, align: 'center', color: v.th.muted, max: r.w - 8 });
  // Antippen setzt den Schwellenwert
  const stripes = 25;
  for (let i = 0; i < stripes; i++) v.hit(`t${Math.round((i * 100) / stripes + 2)}`, { x: x0 + (i * w) / stripes, y: r.y + head, w: w / stripes, h: r.h - head - axisH });
}

export function drawErrors(v: View, r: Rect, s: ErrorState): void {
  const c = CASES[s.id];
  const items = caseItems(s.id);
  const m = matrixAt(items, s.t);
  const msg = errorsMessage(v, s);
  text(v, c.label[v.lang], 8, 19, { size: v.compact ? 14 : 16, weight: 700 });
  text(v, v.tr('invented'), r.w - 8, 19, { size: 12, color: v.th.muted, align: 'right' });
  const bottom = bottomBanner(v, r, msg) - 6;
  const mt = { said: [c.said[0][v.lang], c.said[1][v.lang]] as [string, string], real: [c.positive[v.lang], c.negative[v.lang]] as [string, string] };
  const best = bestThreshold(items, s.kfn, s.kfp);
  const costText = s.hidden ? '?' : v.tr('cost', { fn: m.fn, kn: s.kfn, fp: m.fp, kp: s.kfp, c: costOf(m, s.kfn, s.kfp) });
  const bestText = s.hidden ? '' : v.tr(best.lo === best.hi ? 'costBestOne' : 'costBest', { c: best.cost, a: best.lo, b: best.hi });
  const items2: LegendItem[] = [
    { label: c.positive[v.lang], draw: (w, x, y) => mark(w, x, y, { shape: 'square', color: w.th.series[1]! }) },
    { label: c.negative[v.lang], draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.series[0]! }) },
    { label: v.tr('legendWrongHollow'), draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.muted, hollow: true }) },
  ];
  if (!v.compact) {
    const lw = Math.round(r.w * 0.52);
    const lh = legend(v, 8, 28, lw, items2);
    const sh = Math.min(330, bottom - 30 - lh - 50);
    strip(v, { x: 6, y: 30 + lh, w: lw, h: sh }, s);
    let ly = 30 + lh + sh + 6;
    ly += paragraph(v, costText, 10, ly, lw - 8, { size: 13.5, weight: 700 });
    if (bestText) paragraph(v, bestText, 10, ly, lw - 8, { size: 13 });
    const x = 8 + lw + 12;
    const w = r.w - x - 8;
    let y = 28;
    y += confusion(v, { x, y, w, h: matrixHeight(v) }, m, mt, s.hidden) + 8;
    const hints = bottom - y > 160;
    y += drawMetrics(v, x, y, w, m, { hidden: s.hidden, hints }) + 4;
    if (bottom - y > 64) drawPair(v, { x, y, w, h: Math.min(130, bottom - y) }, s.id);
    return;
  }
  const lh = legend(v, 8, 26, r.w - 16, items2);
  const mh = matrixHeight(v);
  const metricsH = drawMetrics(v, 0, 0, r.w - 20, m, { dry: true });
  const costH = 40;
  const sh = Math.max(190, Math.min(300, bottom - 28 - lh - mh - metricsH - costH - 8));
  let y = 28 + lh;
  strip(v, { x: 4, y, w: r.w - 8, h: sh }, s);
  y += sh + 4;
  y += confusion(v, { x: 8, y, w: r.w - 16, h: mh }, m, mt, s.hidden) + 4;
  y += drawMetrics(v, 10, y, r.w - 20, m, { hidden: s.hidden }) + 2;
  heading(v, costText, 10, y + 12, { color: v.th.text, max: r.w - 20 });
  if (bestText) text(v, bestText, 10, y + 29, { size: 12.5, color: v.th.muted, max: r.w - 20 });
  y += costH;
  if (bottom - y > 64) drawPair(v, { x: 8, y, w: r.w - 16, h: Math.min(110, bottom - y) }, s.id);
}

function drawPair(v: View, r: Rect, id: CaseId): void {
  const keys = PHOTOS[id];
  const w = (r.w - 8) / keys.length;
  keys.forEach((k, i) => drawTile(v, { x: r.x + i * (w + 8), y: r.y, w, h: r.h }, k));
}
