/** Ansicht „Venusphasen“: Anblick im Fernrohr, Lage im Modell und Vergleich mit dem ptolemäischen Bild. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, box, chips, dot, frame, hotColor, line, mainColor, segment, table, text, type Message, type Tv, type View } from './common';
import { earthPos, planetPos, synodic, venusPhase, FLAT, PLANETS, PTOLEMY_C, type Phase, type Weltbild } from './model';
import { axes, legend, orbitMap, path, ring, sunDisc, ticks, unknown, type Axes } from './parts';
import { earthColor, planetColor, visText } from './scene-sonne';
import { wrapTau } from './scene-stell';
import { photos } from './tiles';

export interface VenusState {
  t: number;
  model: Weltbild;
  hidden: boolean;
}

export type PhaseName = 'neu' | 'sichel' | 'halb' | 'mehr' | 'voll';

export function phaseName(lit: number): PhaseName {
  if (lit < 0.02) return 'neu';
  if (lit < 0.47) return 'sichel';
  if (lit <= 0.53) return 'halb';
  if (lit <= 0.98) return 'mehr';
  return 'voll';
}

export function venusMessage(t: Tv, s: VenusState): Message {
  if (s.hidden) return { tone: 'info', text: t.tr('vHidden') };
  const ph = venusPhase(s.t, s.model);
  const phase = t.tr(`ph_${phaseName(ph.lit)}`);
  if (s.model === 'ptolemaeus') return { tone: 'no', text: t.tr('vPtol', { phase }) };
  return { tone: 'ok', text: t.tr('vCop', { phase, size: t.fmt.fixed(ph.size, 0) }) };
}

export function venusRows(t: Tv, s: VenusState): string[][] {
  const q = (x: string) => (s.hidden ? '?' : x);
  const ph = venusPhase(s.t, s.model);
  return [
    [t.tr('rowLit'), q(`${t.fmt.fixed(ph.lit * 100, 0)} %`)],
    [t.tr('rowSize'), q(`${t.fmt.fixed(ph.size, 1)}″`)],
    [t.tr('rowDist'), q(s.model === 'kopernikus' ? `${t.fmt.fixed(ph.dist, 3)} AE` : `${t.fmt.fixed(ph.dist, 3)} ${t.tr('sunDist')}`)],
    [t.tr('rowElong'), q(`${t.fmt.fixed(ph.elong, 1)}°`)],
    [t.tr('rowVis'), q(visText(t, PLANETS.venus, s.t, FLAT))],
  ];
}

/**
 * Scheibe mit beleuchtetem Anteil. `right`: Licht von rechts (Sonne rechts, also Venus östlich der
 * Sonne, Norden oben, Osten links).
 */
export function phaseDisc(v: View, x: number, y: number, radius: number, lit: number, right: boolean): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  if (!right) g.scale(-1, 1);
  g.beginPath();
  g.arc(0, 0, radius, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.text, 0.2);
  g.fill();
  g.beginPath();
  g.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2);
  const k = 1 - 2 * lit;
  for (let i = 0; i <= 40; i++) {
    const phi = Math.PI / 2 - (i / 40) * Math.PI;
    g.lineTo(k * radius * Math.cos(phi), radius * Math.sin(phi));
  }
  g.closePath();
  g.fillStyle = v.th.series[3]!;
  g.fill();
  g.beginPath();
  g.arc(0, 0, radius, 0, Math.PI * 2);
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

function telescope(v: View, r: Rect, ph: Phase, hidden: boolean): void {
  box(v, r, { fill: withAlpha(v.th.text, v.th.dark ? 0.03 : 0.07) });
  line(v, v.tr('vScope'), r.x + 8, r.y + 16, r.w - 16, { size: 13, weight: 700 });
  const cx = r.x + r.w / 2;
  const cy = r.y + 22 + (r.h - 42) / 2;
  const field = Math.max(20, Math.min(r.w, r.h - 42) / 2 - 4);
  ring(v, cx, cy, field, withAlpha(v.th.text, 0.35), 1.5);
  if (hidden) text(v, '?', cx, cy, { size: 30, weight: 700, align: 'center', base: 'middle' });
  else {
    // Maßstab: 66″ füllen das Gesichtsfeld, damit die größte Sichel hineinpasst
    const radius = Math.max(2, (ph.size / 66) * field);
    phaseDisc(v, cx, cy, radius, ph.lit, ph.east);
  }
  line(v, v.tr('vScale'), r.x + r.w / 2, r.y + r.h - 6, r.w - 8, { size: 12, color: v.th.muted, align: 'center' });
}

function modelView(v: View, r: Rect, s: VenusState): void {
  const venus = PLANETS.venus;
  const g = v.g;
  box(v, r);
  line(v, v.tr(s.model === 'kopernikus' ? 'vModelC' : 'vModelP'), r.x + 8, r.y + 16, r.w - 16, { size: 13, weight: 700 });
  const inner: Rect = { x: r.x, y: r.y + 22, w: r.w, h: r.h - 24 };
  const map = orbitMap(inner, 1.08, 4);
  const e = earthPos(s.t);
  g.save();
  g.beginPath();
  g.rect(inner.x + 1, inner.y, inner.w - 2, inner.h);
  g.clip();
  let S: [number, number];
  let E: [number, number];
  let V: [number, number];
  if (s.model === 'kopernikus') {
    ring(v, map.cx, map.cy, map.s, withAlpha(earthColor(v), 0.5), 1.2);
    ring(v, map.cx, map.cy, venus.a * map.s, withAlpha(planetColor(v), 0.55), 1.2);
    S = [map.cx, map.cy];
    E = map.px(e);
    V = map.px(planetPos(venus, s.t, FLAT));
  } else {
    ring(v, map.cx, map.cy, map.s, withAlpha(v.th.series[3]!, 0.6), 1.2);
    const q = planetPos(venus, s.t, FLAT);
    E = [map.cx, map.cy];
    S = map.px([-e[0], -e[1], 0]);
    const c = map.px([-e[0] * PTOLEMY_C, -e[1] * PTOLEMY_C, 0]);
    segment(v, E[0], E[1], S[0], S[1], withAlpha(v.th.text, 0.4), 1, [3, 3]);
    ring(v, c[0], c[1], PTOLEMY_C * venus.a * map.s, withAlpha(altColor(v), 0.8), 1.2, [4, 3]);
    dot(v, c[0], c[1], 2.5, altColor(v));
    V = map.px([(q[0] - e[0]) * PTOLEMY_C, (q[1] - e[1]) * PTOLEMY_C, 0]);
  }
  segment(v, E[0], E[1], V[0], V[1], planetColor(v), 1.5, [5, 4]);
  sunDisc(v, S[0], S[1], 6);
  dot(v, E[0], E[1], 5.5, earthColor(v));
  dot(v, V[0], V[1], 5, planetColor(v));
  g.restore();
}

function litChart(v: View, r: Rect, s: VenusState): void {
  const S = synodic(PLANETS.venus);
  const ax: Axes = axes(v, r, [-S / 2, S / 2], [0, 100], {
    xTicks: ticks(-S / 2, S / 2, v.compact ? 4 : 6),
    yTicks: [0, 25, 50, 75, 100],
    fx: (x) => v.fmt.num(x, 0),
    fy: (y) => `${y} %`,
    head: v.tr('vLitHead'),
    xName: 't / d',
  });
  if (s.hidden) {
    unknown(v, ax);
    return;
  }
  const curve = (m: Weltbild) => Array.from({ length: 201 }, (_, i) => -S / 2 + (S * i) / 200).map((tau) => [tau, venusPhase(tau, m).lit * 100] as [number, number]);
  path(v, ax, curve('kopernikus'), { color: mainColor(v), width: s.model === 'kopernikus' ? 2.8 : 1.4 });
  path(v, ax, curve('ptolemaeus'), { color: hotColor(v), width: s.model === 'ptolemaeus' ? 2.8 : 1.4, dash: [6, 4] });
  const now = wrapTau(s.t, S);
  segment(v, ax.x(now), ax.area.y, ax.x(now), ax.area.y + ax.area.h, planetColor(v), 1.4);
  dot(v, ax.x(now), ax.y(venusPhase(now, s.model).lit * 100), 4.5, planetColor(v));
  v.hit(`syn:${ax.area.x}:${ax.area.w}:${Math.round(S)}`, ax.area);
}

export function drawVenus(v: View, r: Rect, s: VenusState): void {
  const a = frame(v, r, v.tr('tVenus'), venusMessage(v, s));
  const chipH = chips(
    v,
    a.x,
    a.y,
    a.w,
    [
      { id: 'vm-kopernikus', label: v.tr('vCopChip'), active: s.model === 'kopernikus' },
      { id: 'vm-ptolemaeus', label: v.tr('vPtolChip'), active: s.model === 'ptolemaeus' },
    ],
    2,
    30,
  );
  const top = a.y + chipH + 8;
  const free = a.bottom - top;
  const ph = venusPhase(s.t, s.model);
  const rows = venusRows(v, s);
  const rowH = v.compact ? 17 : 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const half = (a.w - 8) / 2;
  const legendH = 19;
  const items = [
    { label: v.tr('vCopChip'), color: mainColor(v) },
    { label: v.tr('vPtolChip'), color: hotColor(v), dash: [6, 4] },
  ];
  if (v.compact) {
    const rest = Math.max(240, free - tableH - legendH - 10);
    const viewH = Math.min(half * 1.2, rest * 0.58);
    telescope(v, { x: a.x, y: top, w: half, h: viewH }, ph, s.hidden);
    modelView(v, { x: a.x + half + 8, y: top, w: half, h: viewH }, s);
    const chartH = rest - viewH;
    litChart(v, { x: a.x, y: top + viewH + 4, w: a.w, h: chartH }, s);
    legend(v, a.x + 4, top + rest + 4, a.w - 8, items);
    table(v, a.x, top + rest + legendH + 8, a.w, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1, 1.2], rowH });
  } else {
    const viewH = Math.min(half, free - tableH - 12);
    telescope(v, { x: a.x, y: top, w: half, h: viewH }, ph, s.hidden);
    modelView(v, { x: a.x + half + 8, y: top, w: half, h: viewH }, s);
    const by = top + viewH + 8;
    const tw = a.w * 0.4;
    litChart(v, { x: a.x, y: by, w: a.w - tw - 10, h: a.bottom - by - legendH }, s);
    legend(v, a.x + 4, a.bottom - legendH + 2, a.w - tw - 18, items);
    table(v, a.x + a.w - tw, by, tw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1, 1.2], rowH });
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['venus', 'altfernrohr', 'teleskop', 'mond', 'kamera', 'fernglas']);
}

