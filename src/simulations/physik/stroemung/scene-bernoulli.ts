/** Ansicht „Bernoulli“: Steigrohre, Energiehöhen und Venturi-Messung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, fixed, layout, line, paragraph, pressColor, q, text, title, values, warnColor, waterColor, type Message, type Row, type Tv, type View } from './common';
import { dotAt, drawPipe, hash, pipeHalf, pipeX, positionAt, travelTable, type PipeGeo } from './draw';
import { axes, curve, dot, segment } from './graph';
import { P_ATM, P_VAPOR, venturi, venturiSpeed, G, type Venturi } from './model';
import { foot, type ImageKey } from './tiles';

export type BernoulliShow = 'hoehen' | 'energie';

export interface BernoulliState {
  v1: number;
  ratio: number;
  d: number;
  /** Wasserstand im ersten Steigrohr in cm. */
  h1: number;
  friction: boolean;
  /** Vermutung „in der Engstelle ist der Druck höher“ zum Vergleich zeigen. */
  wrong: boolean;
  show: BernoulliShow;
  time: number;
  hidden: boolean;
}

export const BERNOULLI_PHOTOS: ImageKey[] = ['strahlpumpe', 'spruehflasche', 'pumpe', 'ventilator'];

export const bernoulliValues = (s: BernoulliState): Venturi => venturi({ d: s.d, ratio: s.ratio, v1: s.v1, h1: s.h1 / 100, friction: s.friction });

/** Wasserstände in cm mit einer Nachkommastelle. */
export const heightsCm = (s: BernoulliState): [number, number, number] => {
  const w = bernoulliValues(s);
  const r = (x: number) => Math.round(x * 1000) / 10;
  return [r(w.h[0]), r(w.h[1]), r(w.h[2])];
};

export function bernoulliMessage(t: Tv, s: BernoulliState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const w = bernoulliValues(s);
  if (w.cavitation) return { text: t.tr('berCav'), tone: 'no' };
  if (s.wrong) return { text: t.tr('berWrong'), tone: 'no' };
  if (s.ratio >= 0.999) return { text: t.tr(s.friction ? 'berEvenFriction' : 'berEven'), tone: 'info' };
  if (w.h[1] < 0) return { text: t.tr('berSuction'), tone: 'ok' };
  if (s.friction) return { text: t.tr('berFriction'), tone: 'info' };
  return { text: t.tr('berIdeal'), tone: 'ok' };
}

export function bernoulliRows(t: Tv, s: BernoulliState): Row[] {
  const w = bernoulliValues(s);
  const [a, b, c] = heightsCm(s);
  const h = s.hidden;
  const cm = (x: number) => `${h ? '?' : fixed(t, x, 1)}\u00A0cm`;
  const dh = Math.round((a - b) * 10) / 10;
  const rows: Row[] = [
    { label: t.tr('rowH1'), value: cm(a) },
    { label: t.tr('rowH2'), value: b < 0 ? (h ? '?' : t.tr('noColumn')) : cm(b), strong: true },
    { label: t.tr('rowH3'), value: cm(c) },
    // Ohne Säule in der Engstelle lässt sich kein Höhenunterschied ablesen
    { label: t.tr('rowDh'), value: b < 0 && !h ? '–' : cm(dh) },
    { label: t.tr('rowV2'), value: q(t, w.v2, 'm/s', h) },
  ];
  if (w.cavitation) rows.push({ label: t.tr('rowP2abs'), value: h ? '?' : t.tr('cavitation'), strong: true });
  else rows.push({ label: t.tr('rowP2'), value: q(t, w.p[1] / 1000, 'kPa', h), strong: true });
  if (w.h[1] < 0 && !w.cavitation) rows.push({ label: t.tr('rowP2abs'), value: q(t, (P_ATM + w.p[1]) / 1000, 'kPa', h) });
  const measured = venturiSpeed((w.h[0] - w.h[1]), s.ratio);
  if (s.ratio < 0.999 && b >= 0) rows.push({ label: t.tr('rowVenturi'), value: q(t, measured, 'm/s', h) });
  return rows;
}

const TUBES = [0.17, 0.5, 0.83] as const;

function tubes(v: View, r: Rect, s: BernoulliState): void {
  const g = v.g;
  const th = v.th;
  const w = bernoulliValues(s);
  const geo: PipeGeo = { x0: r.x + 4, x1: r.x + r.w - 4, cy: r.y + r.h - 40, R: Math.min(26, r.h * 0.11), ratio: s.ratio };
  const top = r.y + 8;
  const scale = (geo.cy - geo.R - top) / Math.max(1.6, (s.h1 / 100) * 1.08);
  const tw = Math.max(10, Math.min(18, r.w * 0.045));
  const water = waterColor(v);
  TUBES.forEach((u, i) => {
    const x = pipeX(geo, u);
    const base = geo.cy - pipeHalf(geo, u);
    const h = w.h[i]!;
    const lv = s.hidden ? 0 : Math.max(0, h) * scale;
    g.save();
    g.fillStyle = withAlpha(water, 0.45);
    g.fillRect(x - tw / 2, base - lv, tw, lv);
    g.strokeStyle = th.text;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x - tw / 2, base);
    g.lineTo(x - tw / 2, top);
    g.moveTo(x + tw / 2, base);
    g.lineTo(x + tw / 2, top);
    g.stroke();
    g.restore();
    if (!s.hidden && h < 0) {
      // Unterdruck: Luft wird durch das Rohr hineingezogen
      for (let k = 0; k < 4; k++) {
        const t = (s.time * 0.8 + k / 4) % 1;
        dotAt(v, x + (hash(k, i) - 0.5) * tw * 0.6, top + t * (base - top), 2.6, warnColor(v));
      }
    }
    const value = s.hidden ? '?' : h < 0 ? v.tr('underShort') : `${fixed(v, heightsCm(s)[i]!, 1)} cm`;
    // „Unterdruck“ über dem weiten Rohr, damit keine Rohrwand durch die Schrift läuft
    const ly = h < 0 ? geo.cy - geo.R - 6 : Math.max(top + 12, base - lv - 6);
    text(v, value, x + tw / 2 + 4, ly, { size: 12.5, weight: 700, color: h < 0 ? warnColor(v) : water });
  });
  // Vermutung: das Wasser stünde in der Engstelle höher
  if (s.wrong && !s.hidden) {
    const x = pipeX(geo, 0.5);
    const guess = s.h1 / 100 + (w.v2 * w.v2 - s.v1 * s.v1) / (2 * G);
    const y = geo.cy - pipeHalf(geo, 0.5) - Math.min(guess * scale, geo.cy - geo.R - top);
    segment(v, x - tw, y, x + tw, y, pressColor(v), 2.5, [4, 3]);
    text(v, v.tr('guessShort'), x + tw, y - 5, { size: 12, weight: 700, color: pressColor(v) });
  }
  // Bezugslinie auf Höhe des ersten Wasserstands
  if (!s.hidden) {
    const y = geo.cy - geo.R - (s.h1 / 100) * scale;
    segment(v, pipeX(geo, 0.2), y, pipeX(geo, 0.8), y, th.muted, 1, [5, 4]);
  }
  drawPipe(v, geo, TUBES, tw);
  const table = travelTable(s.ratio);
  const total = table[table.length - 1]!;
  const speed = 0.12 * Math.sqrt(s.v1);
  for (let i = 0; i < 70; i++) {
    const u = positionAt(table, hash(i) * total + s.time * speed);
    dotAt(v, pipeX(geo, u), geo.cy + (hash(i, 2) * 1.8 - 0.9) * pipeHalf(geo, u), 2, water);
  }
  const names = ['before3', 'inNarrow', 'behind'];
  TUBES.forEach((u, i) => text(v, v.tr(names[i]!), pipeX(geo, u), geo.cy + geo.R + 18, { size: 12, color: th.muted, align: 'center' }));
}

/** Größte Geschwindigkeit im weiten Rohr, bei der das Wasser in der Engstelle noch flüssig bleibt. */
export function boilingSpeed(s: Pick<BernoulliState, 'd' | 'ratio' | 'h1' | 'friction'>): number {
  let lo = 0;
  let hi = 100;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (venturi({ d: s.d, ratio: s.ratio, v1: mid, h1: s.h1 / 100, friction: s.friction }).cavitation) hi = mid;
    else lo = mid;
  }
  return lo;
}

/** Absoluter Druck in der Engstelle über der Geschwindigkeit, bis das Wasser verdampft. */
function vapourLimit(v: View, r: Rect, s: BernoulliState): void {
  const top = paragraph(v, v.tr('noBars'), r.x, r.y - 2, r.w, { size: 13, color: warnColor(v) });
  const limit = boilingSpeed(s);
  const xMax = Math.max(1, Math.ceil(s.v1 * 1.1 * 2) / 2);
  const a = axes(v, { x: r.x, y: r.y + top + 10, w: r.w, h: Math.min(320, r.h - top - 10) }, {
    xMax,
    yMin: 0,
    yMax: 120,
    xTicks: [0, xMax / 2, xMax],
    yTicks: [0, 40, 80, 120],
    xLabel: v.tr('vapourX'),
    yLabel: v.tr('vapourY'),
    format: (x) => v.fmt.num(x, 2),
  });
  const p = (x: number) => (P_ATM + venturi({ d: s.d, ratio: s.ratio, v1: x, h1: s.h1 / 100, friction: s.friction }).p[1]) / 1000;
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(warnColor(v), 0.16);
  g.fillRect(a.X(limit), a.plot.y, a.plot.x + a.plot.w - a.X(limit), a.plot.h);
  g.restore();
  curve(v, a, p, 0, limit, waterColor(v));
  segment(v, a.X(limit), a.plot.y, a.X(limit), a.plot.y + a.plot.h, warnColor(v), 1.5, [5, 4]);
  dot(v, a.X(limit), a.Y(P_VAPOR / 1000), warnColor(v));
  text(v, v.tr('vapourZone'), Math.min(a.X(limit) + 8, a.plot.x + a.plot.w - 70), a.plot.y + 18, { size: 12.5, weight: 700, color: warnColor(v) });
  text(v, v.tr('vapourNow'), a.X(s.v1), a.plot.y + a.plot.h - 14, { size: 12, weight: 700, align: 'center' });
  dot(v, a.X(s.v1), a.Y(0), pressColor(v));
}

/** Säulen je Messstelle: Druckhöhe + Geschwindigkeitshöhe = Gesamthöhe. */
function energy(v: View, r: Rect, s: BernoulliState): void {
  const g = v.g;
  const th = v.th;
  const w = bernoulliValues(s);
  // Unter dem Dampfdruck gilt die Gleichung nicht mehr: statt der Säulen die Grenze zeigen
  if (w.cavitation && !s.hidden) {
    vapourLimit(v, r, s);
    return;
  }
  line(v, v.tr('energyHead'), r.x, r.y + 12, r.w, { size: 12.5, weight: 700, color: th.muted });
  const heights = heightsCm(s);
  const heads = w.head.map((x) => Math.round(x * 1000) / 10);
  const totals = heights.map((h, i) => Math.round((h + heads[i]!) * 10) / 10);
  const max = Math.max(1, ...totals, ...heads);
  const min = Math.min(0, ...heights);
  const plotTop = r.y + 40;
  const plotBot = r.y + r.h - 34;
  const unit = (plotBot - plotTop) / (max - min);
  const zero = plotTop + max * unit;
  const cw = r.w / 3;
  const bw = Math.min(46, cw * 0.4);
  const names = ['before3', 'inNarrow', 'behind'];
  for (let i = 0; i < 3; i++) {
    const x = r.x + cw * i + (cw - bw) / 2;
    if (!s.hidden) {
      const hp = heights[i]! * unit;
      const hv = heads[i]! * unit;
      g.save();
      // Druckhöhe (nach unten bei Unterdruck)
      g.fillStyle = withAlpha(waterColor(v), 0.7);
      g.fillRect(x, hp >= 0 ? zero - hp : zero, bw, Math.abs(hp));
      // Geschwindigkeitshöhe oben drauf bzw. von null aus
      const from = zero - Math.max(0, hp);
      g.fillStyle = withAlpha(pressColor(v), 0.7);
      g.fillRect(x, from - hv, bw, hv);
      g.restore();
      text(v, fixed(v, totals[i]!, 1), x + bw / 2, Math.max(plotTop - 6, from - hv - 5), { size: 12, weight: 700, align: 'center' });
    } else text(v, '?', x + bw / 2, zero - 8, { size: 14, weight: 700, align: 'center' });
    text(v, v.tr(names[i]!), x + bw / 2, r.y + r.h - 20, { size: 12, color: th.muted, align: 'center' });
  }
  segment(v, r.x, zero, r.x + r.w, zero, withAlpha(th.text, 0.55), 1);
  const g2 = v.g;
  const items: [string, string][] = [[v.tr('legendPressure'), waterColor(v)], [v.tr('legendSpeed'), pressColor(v)]];
  let x = r.x;
  for (const [label, col] of items) {
    g2.save();
    g2.fillStyle = withAlpha(col, 0.75);
    g2.fillRect(x, r.y + r.h - 12, 10, 10);
    g2.restore();
    text(v, label, x + 14, r.y + r.h - 3, { size: 12, color: th.muted });
    x += r.w / 2;
  }
}

export function drawBernoulli(v: View, r: Rect, s: BernoulliState): void {
  title(v, v.tr('berTitle'), r.w);
  // Umschalten nur am Handy – am Bildschirm sind beide Darstellungen zu sehen
  const h = v.compact
    ? chips(v, r.x + 8, 30, r.w - 16, [
        { id: 'bs-hoehen', label: v.tr('bs_hoehen'), active: s.show === 'hoehen' },
        { id: 'bs-energie', label: v.tr('bs_energie'), active: s.show === 'energie' },
      ])
    : 0;
  const l = layout(v, r, h + 4, { a: 0.3, b: 0.22, t: 0.22, wide: 0.6, body: 0.68 });
  if (v.compact) {
    // Am Handy: eine große Darstellung je Knopf, das spart Höhe
    const big: Rect = { x: l.a.x, y: l.a.y, w: l.a.w, h: l.b.y + l.b.h - l.a.y };
    if (s.show === 'hoehen') tubes(v, big, s);
    else energy(v, big, s);
  } else {
    tubes(v, l.a, s);
    energy(v, l.b, s);
  }
  values(v, l.t, bernoulliRows(v, s));
  foot(v, l.foot, bernoulliMessage(v, s), BERNOULLI_PHOTOS);
}
