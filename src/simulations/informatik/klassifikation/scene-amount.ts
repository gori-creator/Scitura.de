/**
 * Ansicht „Datenmenge“: Lernkurve (Testfehler gegen Zahl der Trainingsbeispiele,
 * über mehrere Durchläufe gemittelt), falsche Beschriftungen und einseitige Daten.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bottomBanner, heading, table, text, type Message, type View, type Words } from './common';
import { AMOUNT_FEATURES, amountSample, boundary, CURVE_SIZES, learningCurve, percentText, train, type CurveConfig } from './model';
import { axes, frameOf, legend, line, mark, shapeOf, type LegendItem } from './plot';
import { drawTiles } from './tiles';

export interface AmountState {
  cfg: CurveConfig;
  /** Index der gewählten Größe in `CURVE_SIZES`. */
  k: number;
  hidden: boolean;
}

const referenceOf = (c: CurveConfig): CurveConfig => ({ ...c, noise: 0, fit: 'passend' });
const differs = (c: CurveConfig): boolean => c.noise > 0 || c.fit !== 'passend';

export function amountMessage(v: Words, s: AmountState): Message {
  if (s.hidden) return { text: v.tr('amountHidden'), tone: 'info' };
  const curve = learningCurve(s.cfg);
  const ref = learningCurve(referenceOf(s.cfg));
  const first = curve[0]!;
  const last = curve[curve.length - 1]!;
  const pct = (x: number) => percentText(x, v.lang);
  if (s.cfg.fit === 'einseitig') return { text: v.tr('amountOneSided', { a: pct(last), b: pct(ref[ref.length - 1]!) }), tone: 'no' };
  if (s.cfg.noise > 0) {
    const r = percentText(s.cfg.noise, v.lang);
    const clean = ref[ref.length - 1]!;
    if (s.cfg.method === 'mittel' && last > clean + 3) return { text: v.tr('amountNoiseMuch', { r, a: pct(last), b: pct(clean) }), tone: 'no' };
    return s.cfg.method === 'nachbar'
      ? { text: v.tr('amountNoiseNear', { r, a: pct(last) }), tone: 'no' }
      : { text: v.tr('amountNoiseMeans', { r, a: pct(last), b: pct(first) }), tone: 'info' };
  }
  return { text: v.tr('amountClean', { a: pct(first), b: pct(last), c: pct(Math.floor(Math.min(...curve))) }), tone: 'ok' };
}

export function curveRows(v: Words, s: AmountState, narrow: boolean): string[][] {
  const curve = learningCurve(s.cfg);
  const sizes = CURVE_SIZES.map((n) => String(n));
  const errs = curve.map((e) => (s.hidden ? '?' : `${Math.round(e)}`));
  if (!narrow) return [[v.tr('curveRow'), ...sizes], [`${v.tr('curveRowE')} in %`, ...errs]];
  const half = 5;
  return [
    [v.tr('curveRow'), ...sizes.slice(0, half)],
    [`${v.tr('curveRowE')} in %`, ...errs.slice(0, half)],
    [v.tr('curveRow'), ...sizes.slice(half), ''],
    [`${v.tr('curveRowE')} in %`, ...errs.slice(half), ''],
  ];
}

function curvePlot(v: View, r: Rect, s: AmountState): void {
  const g = v.g;
  const th = v.th;
  const curve = learningCurve(s.cfg);
  const ref = differs(s.cfg) ? learningCurve(referenceOf(s.cfg)) : null;
  const top = 20;
  const left = 34;
  const bottomH = 32;
  const area: Rect = { x: r.x + left, y: r.y + top, w: r.w - left - 10, h: r.h - top - bottomH };
  const maxY = Math.max(50, Math.ceil(Math.max(...curve, ...(ref ?? [])) / 10) * 10);
  const px = (i: number) => area.x + 8 + (i / (CURVE_SIZES.length - 1)) * (area.w - 16);
  const py = (e: number) => area.y + area.h - (e / maxY) * area.h;
  text(v, v.tr('curveY'), r.x + 2, r.y + 13, { size: 12, weight: 600, color: th.muted });
  g.save();
  g.strokeStyle = th.grid;
  g.lineWidth = 1;
  for (let e = 0; e <= maxY; e += 10) {
    g.beginPath();
    g.moveTo(area.x, py(e));
    g.lineTo(area.x + area.w, py(e));
    g.stroke();
    text(v, String(e), area.x - 6, py(e), { size: 12, align: 'right', base: 'middle', color: th.muted });
  }
  // gewählte Größe
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.2 : 0.1);
  g.fillRect(px(s.k) - 9, area.y, 18, area.h);
  CURVE_SIZES.forEach((n, i) => {
    text(v, String(n), px(i), area.y + area.h + 14, { size: 12, align: 'center', color: i === s.k ? th.text : th.muted, weight: i === s.k ? 700 : 400 });
    v.hit(`size${i + 1}`, { x: px(i) - 14, y: area.y, w: 28, h: area.h + 18 }, `${v.tr('curveX')}: ${n}`);
  });
  if (!s.hidden) {
    const path = (list: number[], color: string, dash: boolean) => {
      g.save();
      g.strokeStyle = color;
      g.lineWidth = 2.4;
      if (dash) g.setLineDash([6, 5]);
      g.beginPath();
      list.forEach((e, i) => (i ? g.lineTo(px(i), py(e)) : g.moveTo(px(i), py(e))));
      g.stroke();
      g.restore();
    };
    if (ref) path(ref, th.muted, true);
    path(curve, th.series[0]!, false);
    curve.forEach((e, i) => mark(v, px(i), py(e), { shape: 'circle', color: th.series[0]!, size: i === s.k ? 6 : 3.5, selected: false }));
  }
  g.strokeStyle = th.axis;
  g.strokeRect(area.x, area.y, area.w, area.h);
  g.restore();
  text(v, v.tr('curveX'), area.x + area.w, area.y + area.h + 29, { size: 12, align: 'right', weight: 600, color: th.muted, max: area.w });
}

/** Ein einzelnes Training: Punkte, falsche Beschriftungen, Trennlinie. */
function samplePlot(v: View, r: Rect, s: AmountState): void {
  const n = CURVE_SIZES[s.k]!;
  const { items, wrong } = amountSample(n, 1, s.cfg);
  const sc = axes(v, r, frameOf(AMOUNT_FEATURES, v.lang));
  const col = (cls: number) => v.th.series[cls === 0 ? 0 : 3]!;
  for (const it of items) mark(v, sc.px(it.x), sc.py(it.y), { shape: shapeOf(it.cls), color: col(it.cls), size: n > 40 ? 3.2 : 5, wrong: wrong.has(it.id) && !s.hidden });
  if (s.cfg.method === 'mittel') {
    const ends = boundary(train(items, 'mittel', AMOUNT_FEATURES));
    if (ends && !s.hidden) line(v, sc, ends, v.th.text, true);
  }
}

export function drawAmount(v: View, r: Rect, s: AmountState): void {
  const n = CURVE_SIZES[s.k]!;
  const curve = learningCurve(s.cfg);
  const name = v.tr(s.cfg.method === 'mittel' ? 'meansName' : 'nearName');
  text(v, `${v.tr(v.compact ? 'curveShort' : 'curveTitle')} · ${name}`, 8, 19, { size: v.compact ? 13.5 : 16, weight: 700, max: r.w - 16 });
  const msg = amountMessage(v, s);
  const bottom = bottomBanner(v, r, msg) - 6;
  const items: LegendItem[] = [
    { label: v.tr('curveNow'), draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.series[0]! }) },
    ...(differs(s.cfg)
      ? [
          {
            label: v.tr('curveRef'),
            draw: (w: View, x: number, y: number) => {
              w.g.save();
              w.g.strokeStyle = w.th.muted;
              w.g.lineWidth = 2;
              w.g.setLineDash([4, 3]);
              w.g.beginPath();
              w.g.moveTo(x - 8, y);
              w.g.lineTo(x + 8, y);
              w.g.stroke();
              w.g.restore();
            },
          },
        ]
      : []),
  ];
  const meanText = v.tr('curveMean', { r: s.cfg.runs });
  const at = v.tr('errorAt', { n, e: s.hidden ? '?' : percentText(curve[s.k]!, v.lang) });
  const sampleItems: LegendItem[] = [
    { label: v.lang === 'de' ? 'Äpfel' : 'apples', draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.series[0]! }) },
    { label: v.lang === 'de' ? 'Birnen' : 'pears', draw: (w, x, y) => mark(w, x, y, { shape: 'square', color: w.th.series[3]! }) },
    ...(s.cfg.noise > 0 && !s.hidden ? [{ label: v.tr('sampleWrong'), draw: (w: View, x: number, y: number) => mark(w, x, y, { shape: 'circle', color: w.th.muted, wrong: true }) }] : []),
  ];
  if (!v.compact) {
    const lw = Math.round(r.w * 0.56);
    const lh = legend(v, 8, 28, lw, items);
    const tableH = 2 * 24 + 4;
    curvePlot(v, { x: 6, y: 30 + lh, w: lw, h: bottom - 30 - lh - tableH - 22 }, s);
    let y = bottom - tableH - 18;
    heading(v, `${meanText} · ${at}`, 10, y + 12, { color: v.th.text, max: lw });
    y += 18;
    table(v, { x: 8, y, w: lw - 4, h: 0 }, curveRows(v, s, false), { widths: [2.4, ...CURVE_SIZES.map(() => 1)], size: 12.5, mark: undefined });
    const x = 8 + lw + 10;
    const w = r.w - x - 8;
    let sy = 28;
    heading(v, v.tr('sampleTitle', { n }), x, sy + 12, { max: w });
    sy += 18;
    sy += legend(v, x, sy, w, sampleItems);
    const ph = Math.min(300, bottom - sy - 80);
    samplePlot(v, { x, y: sy + 2, w, h: ph }, s);
    sy += ph + 8;
    drawTiles(v, { x, y: sy, w, h: bottom - sy }, [{ key: 'apfel' }, { key: 'birne' }, { key: 'kiste' }]);
    return;
  }
  const lh = legend(v, 8, 26, r.w - 16, items);
  const rows = curveRows(v, s, true);
  const tableH = rows.length * 20;
  const headH = 20;
  const sampleH = Math.max(170, Math.min(230, (bottom - 28 - lh - tableH - 2 * headH - 24) * 0.45));
  const curveH = bottom - 28 - lh - tableH - 2 * headH - 40 - sampleH;
  let y = 28 + lh;
  curvePlot(v, { x: 2, y, w: r.w - 4, h: curveH }, s);
  y += curveH + 4;
  heading(v, at, 10, y + 12, { color: v.th.text, max: r.w - 20 });
  heading(v, meanText, 10, y + 28, { max: r.w - 20 });
  y += headH + 16;
  table(v, { x: 8, y, w: r.w - 16, h: 0 }, rows, { widths: [2.2, 1, 1, 1, 1, 1], size: 12, rowH: 20, head: false });
  y += tableH + 4;
  heading(v, v.tr('sampleTitle', { n }), 10, y + 12, { max: r.w - 20 });
  y += headH;
  y += legend(v, 10, y, r.w - 20, sampleItems);
  samplePlot(v, { x: 2, y, w: r.w - 4, h: bottom - y }, s);
}
