/** Ansicht „Zyklus für Zyklus“: Stammbaum der Stränge und Diagramm der Anzahl. */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, fit, frame, label, legend, lineIcon, paragraph, type PanelView } from '../../../sim-core/bio';
import { panel, strandColors } from './common';
import { duplexes, MAX_CYCLES, PLATEAU, realDuplexes, strandKind, targetDuplexes, tree, type Duplex, type Strand } from './model';

export interface CyclesState {
  n: number;
  start: number;
  log: boolean;
}

/** große Zahlen lesbar: bis 10 Millionen genau, darüber in Millionen oder Milliarden */
export function amount(v: PanelView, x: number): string {
  if (x < 1e7) return v.fmt.num(Math.round(x), 0);
  if (x < 1e9) return v.tr('aMio', { x: v.fmt.num(x / 1e6, 0) });
  if (x < 1e12) return v.tr('aMrd', { x: v.fmt.num(x / 1e9, x < 1e11 ? 1 : 0) });
  return v.tr('aBio', { x: v.fmt.num(x / 1e12, 1) });
}

function duplex(v: PanelView, d: Duplex, x: number, y: number, len: number, width: number): void {
  const g = v.g;
  const col = strandColors(v);
  const color = (s: Strand) => ({ orig: col.orig, lang: col.long, ziel: col.target })[strandKind(s)];
  if (strandKind(d.top) === 'ziel' && strandKind(d.bottom) === 'ziel') {
    roundRect(g, x + len * d.top.a - 3, y - 7, len * (d.top.b - d.top.a) + 6, 21, 6);
    g.fillStyle = withAlpha(col.target, 0.2);
    g.fill();
  }
  for (const [s, yy, dir] of [
    [d.top, y, 1],
    [d.bottom, y + 7, -1],
  ] as const) {
    const a = x + len * s.a;
    const b = x + len * s.b;
    g.strokeStyle = color(s);
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(a, yy);
    g.lineTo(b, yy);
    g.stroke();
    // Pfeilspitze am 3′-Ende
    if (len > 26) {
      g.fillStyle = color(s);
      drawArrowHead(g, dir > 0 ? b + 2 : a - 2, yy, dir > 0 ? 0 : Math.PI, 6);
    }
  }
}

function treeCard(v: PanelView, r: Rect, s: CyclesState, narrow: boolean): void {
  const g = v.g;
  const col = strandColors(v);
  const a = panel(v, r, v.tr('zTree'), v.th.series[4]!, v.tr('zTreeShort'));
  const max = narrow ? 3 : 4;
  const items = (['orig', 'long', 'target'] as const).map((k) => ({ text: v.tr(`k_${k}`), icon: lineIcon(v, col[k]) }));
  const lh = legend(v, items, a.x, 0, a.w, false);
  legend(v, items, a.x, a.y + a.h - lh, a.w);
  const noteH = narrow ? 36 : 22;
  const note = s.n > max ? v.tr('zMore', { k: max }) : v.tr('zStart');
  paragraph(v, note, a.x, a.y + a.h - lh - noteH, a.w, { size: 12, color: v.th.muted, maxH: noteH });
  const h = a.h - lh - noteH - 6;
  const rows = max + 1;
  const rh = h / rows;
  const lw = narrow ? 52 : 62;
  for (let k = 0; k < rows; k++) {
    const y = a.y + k * rh;
    const done = k <= s.n;
    if (k === Math.min(s.n, max)) {
      roundRect(g, a.x - 4, y + 1, a.w + 8, rh - 2, 9);
      g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.18 : 0.09);
      g.fill();
    }
    label(v, v.tr('zCycle', { k }), a.x, y + rh / 2 - 8, { size: 12.5, weight: 700, color: done ? v.th.text : v.th.muted });
    label(v, `2${'⁰¹²³⁴'[k]} = ${2 ** k}`, a.x, y + rh / 2 + 9, { size: 11.5, color: v.th.muted });
    const x0 = a.x + lw;
    const w = a.w - lw;
    const count = 2 ** k;
    const cw = w / count;
    const len = Math.min(120, cw - (count > 8 ? 5 : 10));
    if (done)
      tree(k).forEach((d, i) => duplex(v, d, x0 + i * cw + (cw - len) / 2, y + rh / 2 - 4, len, count > 8 ? 3 : 4));
    else
      for (let i = 0; i < count; i++) {
        g.save();
        g.strokeStyle = withAlpha(v.th.muted, 0.35);
        g.setLineDash([3, 4]);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x0 + i * cw + (cw - len) / 2, y + rh / 2);
        g.lineTo(x0 + i * cw + (cw + len) / 2, y + rh / 2);
        g.stroke();
        g.restore();
      }
    v.hit(`n_${k}`, { x: a.x, y, w: a.w, h: rh }, v.tr('zCycle', { k }));
  }
}

function chartCard(v: PanelView, r: Rect, s: CyclesState, narrow: boolean, hide: boolean): void {
  const g = v.g;
  const a = panel(v, r, v.tr('zChart'), v.th.series[0]!, v.tr('zChartShort'));
  const cw = Math.min(110, (a.w - 8) / 2);
  (['lin', 'log'] as const).forEach((id, i) => {
    const q: Rect = { x: a.x + i * (cw + 8), y: a.y, w: cw, h: 26 };
    chip(v, q, v.tr(id), s.log === (id === 'log'), v.th.series[0]!, 12.5);
    v.hit(`scale_${id}`, q, v.tr(id));
  });
  const statH = narrow ? 76 : 114;
  const left = a.x + 46;
  const right = a.x + a.w - 10;
  const top = a.y + 40;
  const bottom = a.y + a.h - statH - 20;
  const top10 = Math.ceil(Math.log10(duplexes(MAX_CYCLES, s.start)));
  const linMax = (() => {
    // verdeckt: feste Achse, damit sie das Ergebnis nicht verrät
    const x = hide ? PLATEAU : Math.max(8, 1.15 * realDuplexes(Math.max(3, s.n), s.start));
    const p = 10 ** Math.floor(Math.log10(x));
    return [1, 2, 4, 5, 10].map((k) => k * p).find((k) => k >= x)!;
  })();
  const X = (n: number) => left + (n / MAX_CYCLES) * (right - left);
  const Y = (N: number) => bottom - (s.log ? Math.log10(Math.max(1, N)) / top10 : N / linMax) * (bottom - top);
  const lead = Math.round(linMax / 10 ** Math.floor(Math.log10(linMax)));
  const parts = lead === 4 ? 4 : 5;
  const ticks = s.log ? Array.from({ length: Math.floor(top10 / 3) + 1 }, (_, i) => 10 ** (3 * i)) : Array.from({ length: parts + 1 }, (_, i) => (i * linMax) / parts);
  const tickText = (N: number): string => {
    if (s.log) return `10${[...String(Math.round(Math.log10(N)))].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')}`;
    if (N >= 1e9) return v.tr('aMrdShort', { x: v.fmt.num(N / 1e9, 1) });
    if (N >= 1e6) return v.tr('aMioShort', { x: v.fmt.num(N / 1e6, 1) });
    return v.fmt.num(N, Number.isInteger(N) ? 0 : 1);
  };
  g.lineWidth = 1;
  for (const N of ticks) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(left, Y(N));
    g.lineTo(right, Y(N));
    g.stroke();
    const t = tickText(N);
    label(v, t, left - 6, Y(N), { size: fit(v, t, 11.5, 46), align: 'right', color: v.th.muted });
  }
  for (const n of [0, 5, 10, 15, 20, 25, 30, 35]) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(X(n), top);
    g.lineTo(X(n), bottom);
    g.stroke();
    label(v, String(n), X(n), bottom + 11, { size: 11.5, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  const line = (f: (n: number) => number, color: string, dash: number[]) => {
    g.save();
    g.beginPath();
    g.rect(left, top - 4, right - left + 2, bottom - top + 6);
    g.clip();
    g.beginPath();
    for (let n = 0; n <= MAX_CYCLES; n += 0.25) {
      if (n === 0) g.moveTo(X(n), Y(f(n)));
      else g.lineTo(X(n), Y(f(n)));
    }
    g.strokeStyle = color;
    g.lineWidth = 2.6;
    g.setLineDash(dash);
    g.stroke();
    g.restore();
  };
  if (!hide) {
    line((n) => duplexes(n, s.start), v.th.series[3]!, [6, 4]);
    line((n) => realDuplexes(n, s.start), v.th.series[0]!, []);
    for (const [N, c] of [
      [duplexes(s.n, s.start), v.th.series[3]!],
      [realDuplexes(s.n, s.start), v.th.series[0]!],
    ] as const) {
      if (Y(N) < top - 4) continue;
      g.beginPath();
      g.arc(X(s.n), Y(N), 5.5, 0, Math.PI * 2);
      g.fillStyle = c;
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 2;
      g.stroke();
    }
  }
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(X(s.n), top);
  g.lineTo(X(s.n), bottom);
  g.stroke();
  g.restore();
  label(v, v.tr('zAxis'), right, bottom + 26, { size: 11.5, align: 'right', color: v.th.muted });

  const y = a.y + a.h - statH + 20;
  const q = '?';
  const rows = [
    [v.th.series[3]!, v.tr('zIdeal'), hide ? q : amount(v, duplexes(s.n, s.start))],
    [v.th.series[0]!, v.tr('zReal'), hide ? q : amount(v, realDuplexes(s.n, s.start))],
    [strandColors(v).target, v.tr('zTarget'), hide ? q : amount(v, targetDuplexes(s.n, s.start))],
  ] as const;
  const rh = narrow ? 20 : 24;
  rows.forEach(([c, name, value], i) => {
    const yy = y + i * rh;
    g.fillStyle = c;
    g.beginPath();
    g.arc(a.x + 6, yy, 5, 0, Math.PI * 2);
    g.fill();
    label(v, name, a.x + 17, yy, { size: fit(v, name, 12.5, a.w * 0.56) });
    label(v, value, a.x + a.w, yy, { size: fit(v, value, 13.5, a.w * 0.4, 700), weight: 700, align: 'right' });
  });
  if (!narrow && s.n >= 1) paragraph(v, v.tr('zAfter', { n: s.n }), a.x, y + 3 * rh - 6, a.w, { size: 11.5, color: v.th.muted, maxH: a.y + a.h - (y + 3 * rh - 6) });
}

export function drawCycles(v: PanelView, r: Rect, s: CyclesState): void {
  const { pad, gap, narrow } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (narrow) {
    const th = Math.round(H * 0.49);
    treeCard(v, { x: pad, y: pad, w: W, h: th }, s, true);
    chartCard(v, { x: pad, y: pad + th + gap, w: W, h: H - th - gap }, s, true, v.hide);
  } else {
    const tw = Math.round(W * 0.57);
    treeCard(v, { x: pad, y: pad, w: tw, h: H }, s, false);
    chartCard(v, { x: pad + tw + gap, y: pad, w: W - tw - gap, h: H }, s, false, v.hide);
  }
}
