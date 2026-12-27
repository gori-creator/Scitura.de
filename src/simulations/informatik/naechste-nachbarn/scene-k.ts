/** Ansicht „k wählen“: Fläche zum gewählten k und die Fehler auf Testdaten gegen k. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, mainColor, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import type { DataSet } from './data';
import { bestK, errorCurve, mistakes, type Metric } from './model';
import { drawPlot, legend } from './parts';

export interface KState {
  set: DataSet;
  k: number;
  metric: Metric;
  hidden: boolean;
}
let curveCache: { key: string; test: number[]; train: number[] } | null = null;
export function curves(set: DataSet, metric: Metric): { test: number[]; train: number[] } {
  const key = set.id + metric;
  if (curveCache?.key !== key) curveCache = { key, test: errorCurve(set.train, set.test, metric), train: errorCurve(set.train, set.train, metric) };
  return curveCache;
}
export const percent = (e: number, n: number): number => Math.round((100 * e) / n);

export function kMessage(v: Tv, s: KState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const n = s.set.train.length;
  const k = Math.min(n, s.k);
  const curve = curves(s.set, s.metric);
  const best = bestK(curve.test);
  const vars = { k, e: mistakes(s.set.train, s.set.test, k, s.metric), t: s.set.test.length, b: best, n };
  const counts = [0, 1, 2].map((c) => s.set.train.filter((p) => p.c === c).length);
  const major = s.set.classes[counts.indexOf(Math.max(...counts))]![v.lang];
  if (k === n) return { text: v.tr('kAll', { ...vars, c: major }), tone: 'no' };
  if (k === 1) return { text: v.tr('kOne', vars), tone: 'info' };
  if (curve.test[k - 1] === curve.test[best - 1]) return { text: v.tr('kGood', vars), tone: 'ok' };
  if (k > n / 2) return { text: v.tr('kBig', vars), tone: 'no' };
  return { text: v.tr('kMid', vars), tone: 'info' };
}

export function drawChart(v: View, r: Rect, s: KState): void {
  const g = v.g;
  const th = v.th;
  const n = s.set.train.length;
  const curve = curves(s.set, s.metric);
  const p: Rect = { x: r.x + 36, y: r.y + 52, w: r.w - 42, h: r.h - 86 };
  const cw = p.w / n;
  const px = (k: number) => p.x + (k - 0.5) * cw;
  const py = (share: number) => p.y + p.h - (share / 0.7) * p.h;
  text(v, v.tr('kAxisY'), r.x, r.y + 12, { size: 12, weight: 600, color: th.muted });
  // Legende
  let lx = r.x;
  for (const [key, col, dash] of [
    ['lineTest', badColor(v), [6, 4]],
    ['lineTrain', mainColor(v), []],
  ] as const) {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.4;
    g.setLineDash([...dash]);
    g.beginPath();
    g.moveTo(lx, r.y + 26);
    g.lineTo(lx + 22, r.y + 26);
    g.stroke();
    g.restore();
    const name = v.tr(key);
    text(v, name, lx + 27, r.y + 26.5, { size: 12, base: 'middle' });
    g.save();
    g.font = `400 12px ${th.font}`;
    lx += 27 + g.measureText(name).width + 14;
    g.restore();
  }
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.13);
  g.lineWidth = 1;
  for (const e of [0, 0.2, 0.4, 0.6]) {
    g.beginPath();
    g.moveTo(p.x, py(e));
    g.lineTo(p.x + p.w, py(e));
    g.stroke();
    text(v, `${v.fmt.num(e * 100)}${v.lang === 'de' ? ' %' : '%'}`, p.x - 4, py(e) + 0.5, { size: 12, align: 'right', base: 'middle', color: th.muted });
  }
  g.fillStyle = withAlpha(mainColor(v), th.dark ? 0.24 : 0.12);
  g.fillRect(p.x + (Math.min(n, s.k) - 1) * cw, p.y, cw, p.h);
  g.restore();
  for (let k = 1; k <= n; k++) {
    if (k === 1 || k % 5 === 0) text(v, String(k), px(k), p.y + p.h + 15, { size: 12, align: 'center', color: th.muted });
    v.hit(`k-${k}`, { x: p.x + (k - 1) * cw, y: p.y, w: cw, h: p.h + 18 }, v.tr('kColumn', { k }));
  }
  text(v, v.tr('kAxisX'), p.x + p.w, p.y + p.h + 31, { size: 12, weight: 600, align: 'right', color: th.muted });
  if (s.hidden) {
    text(v, '?', p.x + p.w / 2, p.y + p.h / 2, { size: 26, weight: 700, align: 'center', base: 'middle', color: th.muted });
    return;
  }
  const line = (list: readonly number[], total: number, col: string, dash: number[], square: boolean) => {
    g.save();
    g.strokeStyle = g.fillStyle = col;
    g.lineWidth = 2.2;
    g.setLineDash(dash);
    g.beginPath();
    list.forEach((e, i) => {
      if (i) g.lineTo(px(i + 1), py(e / total));
      else g.moveTo(px(1), py(e / total));
    });
    g.stroke();
    g.setLineDash([]);
    list.forEach((e, i) => {
      g.beginPath();
      if (square) g.rect(px(i + 1) - 2.5, py(e / total) - 2.5, 5, 5);
      else g.arc(px(i + 1), py(e / total), 2.8, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();
  };
  line(curve.train, s.set.train.length, mainColor(v), [], false);
  line(curve.test, s.set.test.length, badColor(v), [6, 4], true);
  // Bestes k mit Stern über der Spalte
  const best = bestK(curve.test);
  text(v, '★', px(best), p.y - 3, { size: 13, align: 'center', color: okColor(v) });
}

export function drawK(v: View, r: Rect, s: KState): void {
  const n = s.set.train.length;
  const k = Math.min(n, s.k);
  titleRow(v, v.tr(v.compact ? 'kTitleShort' : 'kTitle'), r.w, `k = ${k}`);
  const m = kMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const top = 30;
  const bottom = r.h - bh - 14;
  const plotW = v.compact ? r.w - 16 : Math.min(r.w * 0.47, bottom - top);
  const lh = legend(v, s.set, 10, top, plotW - 4);
  const plotH = v.compact ? Math.min(plotW + 16, (bottom - top - lh) * 0.56) : bottom - top - lh;
  drawPlot(v, { x: 8, y: top + lh + 2, w: plotW, h: plotH - 2 }, { set: s.set, points: s.set.train, region: s.hidden ? null : { k, metric: s.metric } });
  const area: Rect = v.compact ? { x: 8, y: top + lh + plotH + 6, w: r.w - 16, h: bottom - top - lh - plotH - 6 } : { x: plotW + 22, y: top, w: r.w - plotW - 30, h: bottom - top };
  const curve = curves(s.set, s.metric);
  const facts = s.hidden
    ? ''
    : `${v.tr('kFactTest', { e: curve.test[k - 1]!, t: s.set.test.length, p: percent(curve.test[k - 1]!, s.set.test.length) })}\n${v.tr('kFactTrain', { e: curve.train[k - 1]!, t: n, p: percent(curve.train[k - 1]!, n) })}`;
  const chartH = v.compact ? area.h - (facts ? 40 : 0) : Math.min(330, area.h - 90);
  drawChart(v, { x: area.x, y: area.y, w: area.w, h: chartH }, s);
  if (facts) {
    const y = area.y + chartH + 2;
    const used = paragraph(v, facts, area.x, y, area.w, { size: v.compact ? 12.5 : 14, weight: 600 });
    if (!v.compact) paragraph(v, v.tr('kNote'), area.x, y + used + 6, area.w, { size: 12.5, color: v.th.muted, maxLines: 4 });
  }
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
