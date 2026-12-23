/** Ansicht „Anwendungen“: Gaszelle, Lichtmodulator und Nachweis eines Hindernisses ohne Berührung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawApparatus, type Photon } from './apparatus';
import { chips, d1Color, d2Color, frame, lightColor, line, nm, paragraph, percent, segment, table, text, upperColor, type Message, type Tv, type View } from './common';
import {
  airIndexMinusOne,
  BITS,
  bitVoltage,
  detectionWithoutAbsorption,
  gasFringes,
  gasPath,
  HALF_WAVE_VOLT,
  HENE,
  intensity1,
  modulatorOutput,
  modulatorPhase,
  NORMAL_PRESSURE,
  obstacle,
  percentParts,
  photonOutcomes,
  tally,
} from './model';
import { axes, bar, curve } from './parts';
import { photos } from './tiles';

export type App = 'gas' | 'mod' | 'obst';
export const appOf = (v: unknown): App => (v === 'mod' || v === 'obst' ? v : 'gas');

export interface AnwendungState {
  app: App;
  /** Druck in der Gaszelle in hPa. */
  pressure: number;
  /** Länge der Gaszelle in cm. */
  length: number;
  /** Spannung am Modulator in V. */
  volt: number;
  /** Hindernis im Weg? */
  obstacle: boolean;
  count: number;
  seed: number;
  shown: number;
  hidden: boolean;
}

export function gasValues(s: Pick<AnwendungState, 'pressure' | 'length'>) {
  const path = gasPath(s.pressure, s.length);
  const fringes = gasFringes(s.pressure, s.length);
  const d1 = intensity1(2 * Math.PI * fringes);
  const [p1 = 0, p2 = 0] = percentParts([d1, 1 - d1]);
  return { nm1: airIndexMinusOne(s.pressure), path, fringes, d1, p1, p2 };
}

export function modValues(volt: number) {
  const phase = (modulatorPhase(volt) * 180) / Math.PI;
  const d1 = modulatorOutput(volt);
  const [p1 = 0, p2 = 0] = percentParts([d1, 1 - d1]);
  return { phase, d1, p1, p2 };
}

export function obstacleData(s: Pick<AnwendungState, 'obstacle' | 'count' | 'seed' | 'shown'>) {
  const o = obstacle(s.obstacle);
  const list = photonOutcomes([o.d1, o.d2, o.absorbed], s.count, s.seed);
  const n = Math.min(s.count, s.shown);
  const [d1 = 0, d2 = 0, lost = 0] = tally(list, 3, n);
  return { o, list, n, d1, d2, lost };
}

export function anwendungMessage(t: Tv, s: AnwendungState): Message {
  if (s.app === 'gas') {
    const g = gasValues(s);
    const base = t.tr('aGas', { p: t.fmt.num(s.pressure, 0), l: t.fmt.num(s.length, 1) });
    return { tone: 'info', text: s.hidden ? `${base} ${t.tr('aGasHidden')}` : `${base} ${t.tr('aGasN', { n: t.fmt.fixed(g.fringes, 2), d: nm(t, g.path) })}` };
  }
  if (s.app === 'mod') {
    const m = modValues(s.volt);
    if (s.hidden) return { tone: 'info', text: t.tr('aModHidden', { u: t.fmt.num(s.volt, 1) }) };
    return { tone: 'info', text: t.tr('aMod', { u: t.fmt.num(s.volt, 1), p: t.fmt.num(m.phase, 1), a: percent(t, m.p1) }) };
  }
  if (s.hidden) return { tone: 'info', text: t.tr(s.obstacle ? 'aObHiddenIn' : 'aObHiddenOut') };
  return { tone: s.obstacle ? 'ok' : 'info', text: t.tr(s.obstacle ? 'aObIn' : 'aObOut') };
}

export function drawAnwendung(v: View, r: Rect, s: AnwendungState): void {
  const a = frame(v, r, v.tr('tAnwendung'), anwendungMessage(v, s));
  const list = (['gas', 'mod', 'obst'] as const).map((x) => ({ id: `app-${x}`, label: v.tr(`app_${x}`), active: s.app === x }));
  const y = a.y + chips(v, a.x, a.y, a.w, list, 3, 28) + 6;
  const area: Rect = { x: a.x, y, w: a.w, h: a.bottom - y };
  if (s.app === 'gas') drawGas(v, area, s);
  else if (s.app === 'mod') drawModulator(v, area, s);
  else drawObstacle(v, area, s);
  photos(
    v,
    a.x,
    a.photoY,
    a.w,
    a.photoBottom,
    s.app === 'gas' ? ['zelle', 'mano', 'pumpe', 'glasrohr', 'laser'] : s.app === 'mod' ? ['faser', 'modulator', 'router', 'kabel', 'server'] : ['detektor', 'auge', 'kamera', 'quelle', 'schutz'],
  );
}

function drawGas(v: View, r: Rect, s: AnwendungState): void {
  const g = gasValues(s);
  const wide = !v.compact;
  const appW = wide ? r.w * 0.55 : r.w;
  const appH = wide ? r.h * 0.58 : Math.max(148, Math.min(210, r.h * 0.4));
  drawApparatus(v, { x: r.x, y: r.y, w: appW, h: appH }, {
    bs2: true,
    cells: true,
    shares: s.hidden ? null : { d1: g.d1, d2: 1 - g.d1 },
    d1Text: s.hidden ? '?' : percent(v, g.p1),
    d2Text: s.hidden ? '?' : percent(v, g.p2),
    phaseText: v.tr('lCell', { p: v.fmt.num(s.pressure, 0) }),
  });
  const q = (value: string) => (s.hidden ? '?' : value);
  const rows = [
    ['n − 1', v.fmt.num(g.nm1 * 1e4, 2) + ' · 10⁻⁴'],
    ['Δ = (n − 1) · ℓ', q(nm(v, g.path))],
    [v.tr('rFringes', { l: HENE }), q(v.fmt.fixed(g.fringes, 2))],
    ['D1 / D2', q(`${percent(v, g.p1)} / ${percent(v, g.p2)}`)],
  ];
  const x = wide ? r.x + appW + 12 : r.x;
  const w = wide ? r.w - appW - 12 : r.w;
  let ty = wide ? r.y : r.y + appH + 4;
  ty += table(v, x, ty, w, [v.tr('cQuantity'), v.tr('cValue')], rows, { widths: [1.2, 1.2], rowH: wide ? 22 : 18 }) + 6;
  // Detektorsignal in einem Druckfenster um den eingestellten Wert
  const lo = Math.max(0, Math.min(NORMAL_PRESSURE - 80, s.pressure - 40));
  const span = 80;
  const gr: Rect = wide ? { x: r.x, y: r.y + appH + 6, w: r.w, h: r.h - appH - 6 } : { x: r.x, y: ty, w: r.w, h: r.y + r.h - ty };
  if (gr.h < 68) return;
  const ax = axes(v, gr, [lo, lo + span], [0, 1.08], {
    xTicks: [0, 0.25, 0.5, 0.75, 1].map((f) => lo + f * span),
    yTicks: gr.h > 96 ? [0, 0.5, 1] : [0, 1],
    fx: (u) => v.fmt.num(u, 0),
    head: v.tr('axGas'),
    xName: gr.h > 110 ? v.tr('axPressure') : undefined,
  });
  if (!s.hidden) {
    curve(v, ax, lo, lo + span, (p) => intensity1(2 * Math.PI * gasFringes(p, s.length)), { color: d1Color(v), width: 2.4 });
    segment(v, ax.x(s.pressure), ax.area.y, ax.x(s.pressure), ax.area.y + ax.area.h, withAlpha(v.th.text, 0.6), 1.4);
  }
}

/** Wellenleiter mit zwei Armen und Elektroden. */
function chipDrawing(v: View, r: Rect, s: AnwendungState): void {
  const g = v.g;
  const cy = r.y + r.h / 2;
  const h = Math.min(34, r.h / 2 - 14);
  const x = (f: number) => r.x + f * r.w;
  const m = modValues(s.volt);
  g.save();
  roundRect(g, r.x, r.y + 2, r.w, r.h - 4, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.restore();
  const light = lightColor(v);
  const paths: [number, number][][] = [
    [[x(0.02), cy], [x(0.2), cy]],
    [[x(0.2), cy], [x(0.33), cy - h], [x(0.67), cy - h], [x(0.8), cy]],
    [[x(0.2), cy], [x(0.33), cy + h], [x(0.67), cy + h], [x(0.8), cy]],
    [[x(0.8), cy], [x(0.98), cy]],
  ];
  paths.forEach((p, i) => {
    const share = i === 0 ? 1 : i === 3 ? (s.hidden ? 0.5 : m.d1) : 0.5;
    for (let k = 1; k < p.length; k++) segment(v, p[k - 1]![0], p[k - 1]![1], p[k]![0], p[k]![1], withAlpha(light, 0.18 + 0.72 * share), 2 + 4 * share);
  });
  // Elektroden am oberen Arm
  for (const dy of [-h - 9, -h + 9]) segment(v, x(0.38), cy + dy, x(0.62), cy + dy, upperColor(v), 4);
  text(v, `U = ${v.fmt.num(s.volt, 1)} V`, x(0.5), cy - h + 26, { size: 12.5, align: 'center', weight: 700, color: upperColor(v) });
  text(v, v.tr('lIn'), x(0.02), cy - 10, { size: 12, color: v.th.muted });
  text(v, v.tr('lOut'), x(0.98), cy - 10, { size: 12, color: v.th.muted, align: 'right' });
}

function drawModulator(v: View, r: Rect, s: AnwendungState): void {
  const wide = !v.compact;
  const chipH = wide ? r.h * 0.34 : Math.max(96, Math.min(120, r.h * 0.28));
  chipDrawing(v, { x: r.x, y: r.y, w: wide ? r.w * 0.55 : r.w, h: Math.max(96, chipH) }, s);
  const m = modValues(s.volt);
  const q = (value: string) => (s.hidden ? '?' : value);
  const rows = [
    [`Δφ = 180° · U/${HALF_WAVE_VOLT} V`, q(`${v.fmt.num(m.phase, 1)}°`)],
    [v.tr('rOutOne'), q(percent(v, m.p1))],
    [v.tr('rOutTwo'), q(percent(v, m.p2))],
  ];
  const x = wide ? r.x + r.w * 0.55 + 12 : r.x;
  const w = wide ? r.w * 0.45 - 12 : r.w;
  let y = wide ? r.y : r.y + Math.max(96, chipH) + 4;
  y += table(v, x, y, w, [v.tr('cQuantity'), v.tr('cValue')], rows, { widths: [1.5, 1], rowH: 18 }) + 6;
  const top = wide ? r.y + Math.max(96, chipH) + 8 : y;
  const rest = r.y + r.h - top;
  const curveW = wide ? r.w * 0.5 : r.w;
  const curveH = wide ? rest : rest * 0.52;
  if (curveH >= 68) {
    const ax = axes(v, { x: r.x, y: top, w: curveW, h: curveH }, [0, 8], [0, 1.08], {
      xTicks: [0, 2, 4, 6, 8],
      yTicks: curveH > 100 ? [0, 0.5, 1] : [0, 1],
      fx: (u) => `${u} V`,
      head: v.tr('axMod'),
    });
    if (!s.hidden) {
      curve(v, ax, 0, 8, (u) => modulatorOutput(u), { color: d1Color(v), width: 2.6 });
      segment(v, ax.x(s.volt), ax.area.y, ax.x(s.volt), ax.area.y + ax.area.h, withAlpha(v.th.text, 0.6), 1.4);
    }
  }
  const br: Rect = wide ? { x: r.x + curveW + 14, y: top, w: r.w - curveW - 14, h: rest } : { x: r.x, y: top + curveH + 2, w: r.w, h: rest - curveH - 2 };
  if (br.h >= 62 && !s.hidden) bitStream(v, br);
}

/** Acht Bits: Spannung (U = 0 für 1, U = U_π für 0) und Licht am Ausgang. */
function bitStream(v: View, r: Rect): void {
  line(v, v.tr('axBits'), r.x, r.y + 13, r.w, { size: 13, weight: 700 });
  const left = 34;
  const cw = (r.w - left) / BITS.length;
  const rowH = Math.min(30, (r.h - 36) / 2);
  if (rowH < 10) return;
  const y1 = r.y + 36;
  const y2 = y1 + rowH + 6;
  text(v, 'U', r.x, y1 + rowH - 3, { size: 12, color: v.th.muted });
  text(v, v.tr('lLight'), r.x, y2 + rowH - 6, { size: 12, color: v.th.muted });
  const pos = v.time > 0 ? Math.floor(v.time * 2) % BITS.length : -1;
  BITS.forEach((bit, i) => {
    const x = r.x + left + i * cw;
    const volt = bitVoltage(bit);
    text(v, String(bit), x + cw / 2, y1 - 6, { size: 12, align: 'center', weight: i === pos ? 800 : 500 });
    const vh = (volt / HALF_WAVE_VOLT) * (rowH - 3) + 2;
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(upperColor(v), 0.7);
    g.fillRect(x + 2, y1 + rowH - vh, cw - 4, vh);
    g.fillStyle = withAlpha(lightColor(v), 0.12 + 0.8 * modulatorOutput(volt));
    g.fillRect(x + 2, y2, cw - 4, rowH - 2);
    if (i === pos) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.strokeRect(x + 1, y1 - 1, cw - 2, y2 + rowH - y1);
    }
    g.restore();
  });
}

function drawObstacle(v: View, r: Rect, s: AnwendungState): void {
  const d = obstacleData(s);
  const wide = !v.compact;
  const appW = wide ? r.w * 0.55 : r.w;
  const appH = wide ? r.h : Math.max(158, Math.min(214, r.h * 0.46));
  let photon: Photon | null = null;
  if (v.time > 0 && s.count && !s.hidden) {
    const cycle = 1;
    const k = Math.floor(v.time / cycle) % s.count;
    const end = d.list[k] ?? 0;
    const t = (v.time % cycle) / cycle;
    photon = { t: end === 2 ? Math.min(t, 0.5) : t, end: end as 0 | 1 | 2 };
  }
  drawApparatus(v, { x: r.x, y: r.y, w: appW, h: appH }, {
    bs2: true,
    shares: s.hidden ? null : { d1: d.o.d1, d2: d.o.d2 },
    d1Text: s.hidden ? '?' : v.fmt.num(d.d1, 0),
    d2Text: s.hidden ? '?' : v.fmt.num(d.d2, 0),
    obstacle: s.obstacle ? v.tr('lObstacle') : undefined,
    photon,
  });
  const x = wide ? r.x + appW + 12 : r.x;
  const w = wide ? r.w - appW - 12 : r.w;
  let y = wide ? r.y : r.y + appH + 4;
  const [p1 = 0, p2 = 0, pl = 0] = percentParts([d.o.d1, d.o.d2, d.o.absorbed]);
  const entries = [
    ['D1', d.o.d1, p1, d1Color(v)],
    ['D2', d.o.d2, p2, d2Color(v)],
    [v.tr('rLost'), d.o.absorbed, pl, v.th.text],
  ] as const;
  for (const [label, share, shown, color] of entries) {
    bar(v, { x, y, w, h: 20 }, label, s.hidden ? 0 : share, s.hidden ? '?' : percent(v, shown), color, Math.min(110, w * 0.34), 60);
    y += 23;
  }
  y += 2;
  const q = (value: string) => (s.hidden ? '?' : value);
  const rows = [[v.fmt.num(d.n, 0), q(v.fmt.num(d.d1, 0)), q(v.fmt.num(d.d2, 0)), q(v.fmt.num(d.lost, 0))]];
  y += table(v, x, y, w, [v.tr('cTotal'), 'D1', 'D2', v.tr('rLost')], rows, { rowH: 19 }) + 6;
  const bottom = r.y + r.h;
  if (bottom - y > 30) {
    const third = detectionWithoutAbsorption();
    paragraph(v, s.hidden ? v.tr('aObNoteHidden') : v.tr('aObNote', { p: v.fmt.num(third * 100, 1) }), x, y, w, { size: 12, color: v.th.muted });
  }
}
