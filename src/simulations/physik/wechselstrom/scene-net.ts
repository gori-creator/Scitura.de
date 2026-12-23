/** Ansicht „Stromnetz“: Transformator, Leitungsverluste und die Pendelbewegung der Elektronen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, chips, iColor, layout, legend, num, pColor, q, scaled, text, title, uColor, values, type Message, type Row, type Tv, type View } from './common';
import { arrow, axes, currentArrow, curve, dot, segment, symbol, wire } from './graph';
import { dcDrift, drift, GRID_FREQUENCY, line, LINE_VOLTAGES, peakOfSine, transformer } from './model';
import { symmetric } from './scale';
import { foot, type ImageKey } from './tiles';

export type NetTopic = 'trafo' | 'leitung' | 'elektronen';
export const NET_TOPICS: readonly NetTopic[] = ['trafo', 'leitung', 'elektronen'];

export interface NetState {
  topic: NetTopic;
  n1: number;
  n2: number;
  u1: number;
  load: boolean;
  rl: number;
  /** Übertragene Leistung in W. */
  pt: number;
  /** Übertragungsspannung in V. */
  ut: number;
  /** Widerstand der Leitung in Ω. */
  rv: number;
  /** Stromstärke (effektiv) im Draht in A. */
  ie: number;
  /** Querschnitt in m². */
  area: number;
  theta: number;
  hidden: boolean;
}

export const NET_PHOTOS: Record<NetTopic, ImageKey[]> = {
  trafo: ['trafo', 'ladegeraet', 'umspannwerk', 'ortsnetz'],
  leitung: ['mast', 'umspannwerk', 'kraftwerk', 'ortsnetz'],
  elektronen: ['zange', 'steckdose', 'laptop', 'mast'],
};

export const trafoValues = (s: NetState) => transformer(s.n1, s.n2, s.u1, s.load ? s.rl : null);
export const lineValues = (s: NetState) => line(s.pt, s.ut, s.rv);
export const driftValues = (s: NetState) => ({ ...drift(s.ie, s.area, GRID_FREQUENCY), dc: dcDrift(s.ie, s.area) });

export function netMessage(t: Tv, s: NetState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.topic === 'trafo') {
    const w = trafoValues(s);
    const way = s.n2 < s.n1 ? t.tr('down') : s.n2 > s.n1 ? t.tr('up') : t.tr('same');
    return { text: `${t.tr(s.load ? 'trafoLoad' : 'trafoIdle', { way })}${w.u2 > 60 ? ` ${t.tr('safety')}` : ''}`, tone: w.u2 > 60 ? 'no' : 'info' };
  }
  if (s.topic === 'leitung') {
    const w = lineValues(s);
    if (!w.possible) return { text: t.tr('lineImpossible'), tone: 'no' };
    return { text: t.tr(w.share < 0.05 ? 'lineGood' : 'lineBad', { s: num(t, w.share * 100) }), tone: w.share < 0.05 ? 'ok' : 'no' };
  }
  return { text: t.tr('electronMsg'), tone: 'ok' };
}

export function netRows(t: Tv, s: NetState): Row[] {
  const h = s.hidden;
  if (s.topic === 'trafo') {
    const w = trafoValues(s);
    return [
      { label: t.tr('turnsRatio'), value: `${s.n1} : ${s.n2}` },
      { label: t.tr('u1'), value: q(t, s.u1, 'V') },
      { label: t.tr('u2'), value: q(t, w.u2, 'V', h), strong: true },
      { label: t.tr('i2'), value: scaled(t, w.i2, 'A', h) },
      { label: t.tr('i1'), value: scaled(t, w.i1, 'A', h) },
      { label: t.tr('powerT'), value: scaled(t, w.p, 'W', h) },
    ];
  }
  if (s.topic === 'leitung') {
    const w = lineValues(s);
    return [
      { label: t.tr('transP'), value: scaled(t, s.pt, 'W') },
      { label: t.tr('transU'), value: scaled(t, s.ut, 'V') },
      { label: 'I = P/U', value: scaled(t, w.current, 'A', h) },
      { label: t.tr('lineR'), value: q(t, s.rv, 'Ω') },
      { label: t.tr('loss'), value: scaled(t, w.loss, 'W', h), strong: true },
      { label: t.tr('lossShare'), value: h ? '?' : `${num(t, w.share * 100)} %` },
    ];
  }
  const w = driftValues(s);
  return [
    { label: t.tr('current'), value: q(t, s.ie, 'A') },
    { label: t.tr('crossSection'), value: q(t, s.area * 1e6, 'mm²') },
    { label: t.tr('speedPeak'), value: scaled(t, w.speed, 'm/s', h) },
    { label: t.tr('swing'), value: scaled(t, w.amplitude, 'm', h), strong: true },
    { label: t.tr('dcSpeed'), value: scaled(t, w.dc, 'm/s', h) },
  ];
}

/** Eisenkern mit zwei Wicklungen; die Zahl der gezeichneten Windungen wächst mit N. */
export const drawnTurns = (n: number): number => Math.max(3, Math.min(12, Math.round(3 + Math.log10(n / 10) * 4.5)));

function trafoScene(v: View, r: Rect, s: NetState): void {
  const th = v.th;
  const cx = r.x + r.w * 0.45;
  const cy = r.y + r.h / 2;
  const cw = Math.min(150, r.w * 0.42);
  const ch = Math.min(r.h - 34, 130);
  box(v, { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch }, { fill: withAlpha(th.text, 0.3), stroke: th.text });
  box(v, { x: cx - cw / 2 + 22, y: cy - ch / 2 + 20, w: cw - 44, h: ch - 40 }, { fill: th.bg, stroke: th.text });
  const coil = (x: number, turns: number, color: string) => {
    const h = ch - 50;
    for (let i = 0; i < turns; i++) {
      const y = cy - h / 2 + (i * h) / Math.max(1, turns - 1);
      segment(v, x - 16, y + 3, x + 16, y - 3, color, 4);
    }
  };
  coil(cx - cw / 2 + 11, drawnTurns(s.n1), uColor(v));
  coil(cx + cw / 2 - 11, drawnTurns(s.n2), pColor(v));
  const lx = cx - cw / 2 - 34;
  wire(v, [[cx - cw / 2 - 5, cy - ch / 2 + 26], [lx, cy - ch / 2 + 26], [lx, cy + ch / 2 - 26], [cx - cw / 2 - 5, cy + ch / 2 - 26]]);
  symbol(v, 'Q', lx, cy);
  const rx = cx + cw / 2 + 44;
  wire(v, [[cx + cw / 2 + 5, cy - ch / 2 + 26], [rx, cy - ch / 2 + 26], [rx, s.load ? cy - 16 : cy - 12]]);
  wire(v, [[cx + cw / 2 + 5, cy + ch / 2 - 26], [rx, cy + ch / 2 - 26], [rx, s.load ? cy + 16 : cy + 12]]);
  if (s.load) symbol(v, 'R', rx, cy, true);
  else {
    dot(v, rx, cy - 12, th.text, 3.5);
    dot(v, rx, cy + 12, th.text, 3.5);
  }
  text(v, `N₁ = ${s.n1}`, cx - cw / 2 + 6, cy + ch / 2 + 16, { size: 12.5, weight: 700, align: 'center', color: uColor(v) });
  text(v, `N₂ = ${s.n2}`, cx + cw / 2 - 6, cy + ch / 2 + 16, { size: 12.5, weight: 700, align: 'center', color: pColor(v) });
  text(v, s.load ? `${num(v, s.rl)} Ω` : v.tr('idle'), rx, cy + ch / 2 - 6, { size: 12, color: th.muted, align: 'center' });
}

function trafoGraph(v: View, r: Rect, s: NetState): void {
  const w = trafoValues(s);
  const up1 = peakOfSine(s.u1);
  const up2 = peakOfSine(w.u2);
  const lg = legend(v, r.x, r.y, r.w, [
    { label: 'u₁(t)', color: uColor(v) },
    { label: 'u₂(t)', color: pColor(v) },
  ]);
  const t = symmetric(Math.max(up1, s.hidden ? 0 : up2));
  const fmt = (x: number) => v.fmt.num(x, 3);
  const xTicks = [0, 10, 20, 30, 40];
  const ax = axes(v, { x: r.x, y: r.y + lg, w: r.w, h: r.h - lg }, { xMax: 40, yMin: t[0]!, yMax: t[4]!, xTicks, yTicks: t, xLabel: v.tr('axisT'), yLabel: v.tr('axisU'), format: fmt });
  curve(v, ax, (ms) => up1 * Math.sin((2 * Math.PI * ms) / 20), 0, 40, uColor(v));
  if (!s.hidden) curve(v, ax, (ms) => up2 * Math.sin((2 * Math.PI * ms) / 20), 0, 40, pColor(v));
  const now = (s.theta / (2 * Math.PI)) * 20;
  dot(v, ax.X(now), ax.Y(up1 * Math.sin(s.theta)), uColor(v));
  if (!s.hidden) dot(v, ax.X(now), ax.Y(up2 * Math.sin(s.theta)), pColor(v));
}

function mast(v: View, x: number, base: number, h: number): void {
  const c = withAlpha(v.th.text, 0.7);
  segment(v, x - h * 0.18, base, x - h * 0.05, base - h, c, 2);
  segment(v, x + h * 0.18, base, x + h * 0.05, base - h, c, 2);
  segment(v, x - h * 0.3, base - h * 0.9, x + h * 0.3, base - h * 0.9, c, 2);
  segment(v, x - h * 0.13, base - h * 0.35, x + h * 0.08, base - h * 0.7, c, 1.3);
  segment(v, x + h * 0.13, base - h * 0.35, x - h * 0.08, base - h * 0.7, c, 1.3);
}

function lineScene(v: View, r: Rect, s: NetState): void {
  const g = v.g;
  const w = lineValues(s);
  const base = r.y + r.h - 22;
  const h = Math.min(r.h - 50, 90);
  const x0 = r.x + 26;
  const x1 = r.x + r.w - 30;
  // Kraftwerk
  box(v, { x: x0 - 22, y: base - 40, w: 42, h: 40 }, { fill: withAlpha(v.th.text, 0.2) });
  box(v, { x: x0 - 16, y: base - 66, w: 10, h: 26 }, { fill: withAlpha(v.th.series[1]!, 0.5) });
  // Haus
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.3);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x1 - 20, base);
  g.lineTo(x1 - 20, base - 28);
  g.lineTo(x1, base - 46);
  g.lineTo(x1 + 20, base - 28);
  g.lineTo(x1 + 20, base);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  const m1 = x0 + (x1 - x0) * 0.33;
  const m2 = x0 + (x1 - x0) * 0.66;
  mast(v, m1, base, h);
  mast(v, m2, base, h);
  const heat = s.hidden ? 0 : Math.min(1, Math.sqrt(w.share));
  const y = base - h * 0.9;
  const pts: [number, number][] = [[x0 + 20, base - 36], [m1, y], [m2, y], [x1 - 20, base - 32]];
  wire(v, pts);
  if (heat > 0.02) {
    g.save();
    g.strokeStyle = withAlpha(v.th.series[1]!, heat);
    g.lineWidth = 3 + 7 * heat;
    g.lineCap = 'round';
    g.beginPath();
    pts.forEach(([x, py], i) => (i ? g.lineTo(x, py) : g.moveTo(x, py)));
    g.stroke();
    g.restore();
  }
  currentArrow(v, (m1 + m2) / 2, y + 16, Math.sin(s.theta), iColor(v), 34);
  text(v, v.tr('plant'), x0 - 24, base + 17, { size: 12, color: v.th.muted });
  text(v, v.tr('house'), x1 + 24, base + 17, { size: 12, color: v.th.muted, align: 'right' });
  text(v, scaled(v, s.ut, 'V'), (m1 + m2) / 2, base + 17, { size: 12.5, weight: 700, align: 'center' });
}

/** Verlustanteil bei allen Vergleichsspannungen als liegende Balken. */
function lineBars(v: View, r: Rect, s: NetState): void {
  text(v, v.tr('barsTitle'), r.x, r.y + 12, { size: 12.5, weight: 700 });
  const rows = LINE_VOLTAGES.map((u) => ({ u, w: line(s.pt, u, s.rv) }));
  const rowH = Math.min(34, (r.h - 22) / rows.length);
  const lw = 58;
  const vw = 86;
  const bw = r.w - lw - vw - 8;
  rows.forEach(({ u, w }, i) => {
    const y = r.y + 22 + i * rowH;
    const h = Math.min(18, rowH - 6);
    const active = u === s.ut;
    text(v, scaled(v, u, 'V'), r.x + lw - 6, y + h / 2 + 4, { size: 12.5, weight: active ? 800 : 400, align: 'right' });
    box(v, { x: r.x + lw, y, w: bw, h }, active ? { stroke: v.th.text, width: 2 } : {});
    if (!s.hidden) {
      const g = v.g;
      g.save();
      g.fillStyle = withAlpha(w.possible ? (w.share < 0.05 ? v.th.series[2]! : v.th.series[3]!) : v.th.series[1]!, 0.8);
      g.fillRect(r.x + lw + 2, y + 2, Math.max(1, (bw - 4) * Math.min(1, w.share)), h - 4);
      g.restore();
    }
    const label = s.hidden ? '?' : !w.possible ? v.tr('tooMuch') : `${num(v, w.share * 100)} %`;
    text(v, label, r.x + r.w, y + h / 2 + 4, { size: 12.5, weight: 700, align: 'right' });
  });
}

/** Elektronen im Draht pendeln um eine Ruhelage (Ausschlag stark vergrößert). */
function electronScene(v: View, r: Rect, s: NetState): void {
  const cy = r.y + r.h / 2;
  const x0 = r.x + 8;
  const x1 = r.x + r.w - 8;
  box(v, { x: x0, y: cy - 24, w: x1 - x0, h: 48 }, { fill: withAlpha(v.th.series[3]!, 0.18), stroke: v.th.series[3]! });
  const dx = -Math.cos(s.theta) * 16;
  const n = Math.floor((x1 - x0 - 50) / 30);
  for (let i = 0; i <= n; i++) {
    const base = x0 + 25 + i * 30;
    for (const off of [-10, 10]) {
      const x = base + (off > 0 ? 12 : 0);
      dot(v, Math.min(x1 - 22, x) + dx, cy + off, iColor(v), 5);
    }
    if (i === Math.floor(n / 2)) segment(v, base, cy - 34, base, cy - 26, v.th.text, 2);
  }
  arrow(v, x0 + 10, r.y + r.h - 16, x1 - 10, r.y + r.h - 16, pColor(v), 4);
  text(v, v.tr('energyFlow'), (x0 + x1) / 2, r.y + r.h - 23, { size: 12.5, weight: 700, align: 'center', color: pColor(v) });
  text(v, v.tr('magnified'), (x0 + x1) / 2, r.y + 14, { size: 12, align: 'center', color: v.th.muted });
}

function electronGraph(v: View, r: Rect, s: NetState): void {
  const w = driftValues(s);
  const um = w.amplitude * 1e6;
  const t = symmetric(s.hidden ? 1 : um);
  const xTicks = [0, 10, 20, 30, 40];
  const fmt = (x: number) => v.fmt.num(x, 3);
  const ax = axes(v, r, {
    xMax: 40,
    yMin: t[0]!,
    yMax: t[4]!,
    xTicks,
    yTicks: t,
    xLabel: v.tr('axisT'),
    yLabel: v.tr('axisS'),
    format: s.hidden ? (x) => (x === 0 ? '0' : xTicks.includes(x) ? fmt(x) : '?') : fmt,
  });
  if (s.hidden) return;
  const at = (ms: number) => -um * Math.cos((2 * Math.PI * ms) / 20);
  curve(v, ax, at, 0, 40, iColor(v));
  const now = (s.theta / (2 * Math.PI)) * 20;
  dot(v, ax.X(now), ax.Y(at(now)), iColor(v));
}

export function drawNet(v: View, r: Rect, s: NetState): void {
  title(v, v.tr(`net_${s.topic}`), r.w);
  chips(
    v,
    r.x + 8,
    30,
    r.w - 16,
    NET_TOPICS.map((k) => ({ id: `tn-${k}`, label: v.tr(`tn_${k}`), active: k === s.topic })),
  );
  const l = layout(v, r, 34, { a: 0.22, b: 0.27, t: 0.19 });
  if (s.topic === 'trafo') {
    trafoScene(v, l.a, s);
    trafoGraph(v, l.b, s);
  } else if (s.topic === 'leitung') {
    lineScene(v, l.a, s);
    lineBars(v, l.b, s);
  } else {
    electronScene(v, l.a, s);
    electronGraph(v, l.b, s);
  }
  values(v, l.t, netRows(v, s));
  foot(v, l.foot, netMessage(v, s), NET_PHOTOS[s.topic]);
}
