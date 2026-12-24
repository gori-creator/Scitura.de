/** Ansicht „Sonnensystem“: Draufsicht mit Sichtlinien Erde → Planet und die sieben Blickrichtungen untereinander. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, chips, dot, frame, hotColor, segment, signed, table, type Message, type Tv, type View } from './common';
import { deltaLon, earthPos, elongation, isEast, lonRate, meanMotion, planetById, planetPos, retrograde, SHOWN, visibility, FLAT, type Orientation, type Planet } from './model';
import { axes, legend, legendHeight, orbitMap, orbitRing, path, ring, sunDisc, ticks, unknown } from './parts';
import { photos, type ImageKey } from './tiles';

export interface SkyState {
  planet: Planet;
  /** Zeit in Tagen relativ zur Opposition bzw. unteren Konjunktion. */
  t: number;
  /** Lage von Bahnebene und Knoten. */
  orient: Orientation;
  hidden: boolean;
}

export const planetColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const earthColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;

export const planetName = (t: Tv, p: Planet): string => t.tr(`p_${p.id}`);

/** Zeit als „−60 d“ bzw. „+12 d“. */
export const days = (t: Tv, x: number, d = 0): string => `${signed(t, x, d)} d`;

/** Auswahl des Planeten als Knopfreihe. */
export function planetChips(v: View, x: number, y: number, w: number, current: Planet): number {
  return chips(
    v,
    x,
    y,
    w,
    SHOWN.map((id) => ({ id: `pl-${id}`, label: v.tr(`p_${id}`), active: current.id === id })),
    SHOWN.length,
    v.compact ? 28 : 30,
  );
}

export const visText = (t: Tv, p: Planet, tau: number, o: Orientation): string => t.tr(`vis_${visibility(elongation(p, tau, o), isEast(p, tau, o))}`);

export function sonneMessage(t: Tv, s: SkyState): Message {
  if (s.hidden) return { tone: 'info', text: t.tr('sHidden', { p: planetName(t, s.planet) }) };
  const rate = lonRate(s.planet, s.t, s.orient);
  const vars = { p: planetName(t, s.planet), r: t.fmt.fixed(Math.abs(rate), 2) };
  if (Math.abs(rate) < 0.012) return { tone: 'info', text: t.tr('sStill', vars) };
  return rate < 0 ? { tone: 'no', text: t.tr('sRetro', vars) } : { tone: 'ok', text: t.tr('sPro', vars) };
}

export function sonneRows(t: Tv, s: SkyState): string[][] {
  const q = (x: string) => (s.hidden ? '?' : x);
  return [
    [t.tr('rowDay'), days(t, s.t)],
    [t.tr('rowAroundSun'), `${t.fmt.fixed(meanMotion(s.planet), 3)} °/d`],
    [t.tr('rowRate'), q(`${signed(t, lonRate(s.planet, s.t, s.orient), 3)} °/d`)],
    [t.tr('rowElong'), q(`${t.fmt.fixed(elongation(s.planet, s.t, s.orient), 0)}°`)],
    [t.tr('rowVis'), q(visText(t, s.planet, s.t, s.orient))],
  ];
}

/** Die sieben Zeitpunkte der nummerierten Blickrichtungen (gleiche Abstände um τ = 0). */
export function sightTimes(p: Planet): number[] {
  const r = retrograde(p, FLAT);
  const step = Math.round((r.end - r.start) * 0.3);
  return [-3, -2, -1, 0, 1, 2, 3].map((k) => k * step);
}

/** Draufsicht auf Sonne, Erde, Planet mit Blickrichtungen bis zum Sternring. */
function drawTop(v: View, r: Rect, s: SkyState, lines: boolean): void {
  const p = s.planet;
  const g = v.g;
  box(v, r);
  const reach = Math.max(1, p.a) * 1.22;
  const map = orbitMap(r, reach, 6);
  const radius = reach * map.s;
  ring(v, map.cx, map.cy, radius, withAlpha(v.th.text, 0.22), 1, [2, 4]);
  orbitRing(v, map, 1, 118, earthColor(v));
  orbitRing(v, map, p.a, 62, planetColor(v));
  g.save();
  g.beginPath();
  g.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  g.clip();
  const times = sightTimes(p);
  /** Strahl von der Erde durch den Planeten bis zum Sternring. */
  const ray = (tau: number): [[number, number], [number, number]] => {
    const e = earthPos(tau);
    const q = planetPos(p, tau, FLAT);
    const dx = q[0] - e[0];
    const dy = q[1] - e[1];
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const b = e[0] * ux + e[1] * uy;
    const far = -b + Math.sqrt(Math.max(0, b * b - (e[0] * e[0] + e[1] * e[1] - reach * reach)));
    return [map.px(e), map.px([e[0] + ux * far, e[1] + uy * far, 0])];
  };
  if (lines) {
    for (const tau of times) {
      const [e, end] = ray(tau);
      segment(v, e[0], e[1], end[0], end[1], withAlpha(planetColor(v), 0.3), 1);
      dot(v, e[0], e[1], 2.5, withAlpha(earthColor(v), 0.8));
      const q = map.px(planetPos(p, tau, FLAT));
      dot(v, q[0], q[1], 2.5, withAlpha(planetColor(v), 0.8));
      dot(v, end[0], end[1], 2.5, v.th.text);
    }
  }
  const [e, end] = ray(s.t);
  segment(v, e[0], e[1], end[0], end[1], planetColor(v), 2, [6, 4]);
  dot(v, end[0], end[1], 4.5, planetColor(v));
  sunDisc(v, map.cx, map.cy, Math.max(4, Math.min(8, map.s * p.a * 0.22)));
  dot(v, e[0], e[1], 5.5, earthColor(v));
  const q = map.px(planetPos(p, s.t, FLAT));
  dot(v, q[0], q[1], 5.5, planetColor(v));
  g.restore();
}

/** Blickrichtungen 1 … 7 untereinander: Länge waagerecht (wächst nach links). */
function drawStrip(v: View, r: Rect, s: SkyState): void {
  const p = s.planet;
  const times = sightTimes(p);
  const step = times[1]! - times[0]!;
  const lons = times.map((tau) => deltaLon(p, tau, FLAT));
  const lo = Math.min(...lons);
  const hi = Math.max(...lons);
  const pad = Math.max(2, (hi - lo) * 0.08);
  const ax = axes(v, r, [hi + pad, lo - pad], [7.6, 0.4], {
    xTicks: ticks(lo - pad, hi + pad, v.compact ? 4 : 6).reverse(),
    yTicks: [7, 6, 5, 4, 3, 2, 1],
    fx: (x) => `${v.fmt.num(x, 0)}°`,
    fy: (k) => String(k),
    head: v.tr('sStripHead'),
  });
  if (s.hidden) {
    unknown(v, ax);
    return;
  }
  const curve: [number, number][] = [];
  for (let k = 0; k <= 90; k++) {
    const tau = times[0]! + (k / 90) * (times[6]! - times[0]!);
    curve.push([deltaLon(p, tau, FLAT), 1 + (tau - times[0]!) / step]);
  }
  path(v, ax, curve, { color: withAlpha(planetColor(v), 0.6), width: 1.6 });
  const retro = retrograde(p, FLAT);
  path(
    v,
    ax,
    curve.filter((_, k) => {
      const tau = times[0]! + (k / 90) * (times[6]! - times[0]!);
      return tau >= retro.start && tau <= retro.end;
    }),
    { color: hotColor(v), width: 3.2 },
  );
  path(v, ax, lons.map((l, i) => [l, i + 1] as [number, number]), { color: v.th.text, dots: 4 });
  if (s.t >= times[0]! && s.t <= times[6]!) {
    const x = ax.x(deltaLon(p, s.t, FLAT));
    const y = ax.y(1 + (s.t - times[0]!) / step);
    ring(v, x, y, 8, planetColor(v), 2.5);
  }
}

export function drawSonne(v: View, r: Rect, s: SkyState, showLines: boolean): void {
  const a = frame(v, r, v.tr('tSonne'), sonneMessage(v, s));
  const chipH = planetChips(v, a.x, a.y, a.w, s.planet);
  const top = a.y + chipH + 8;
  const free = a.bottom - top;
  const rows = sonneRows(v, s);
  const rowH = v.compact ? 17 : 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const legendItems = [
    { label: v.tr('lEarth'), color: earthColor(v) },
    { label: planetName(v, s.planet), color: planetColor(v) },
    { label: v.tr('lSun'), color: v.th.series[3]! },
    { label: v.tr('lSight'), color: planetColor(v), dash: [6, 4] },
  ];
  const legendH = legendHeight(v, v.compact ? a.w - 8 : Math.min(a.w * 0.5, free - 22) - 8, legendItems);
  let topR: Rect;
  let stripR: Rect;
  let tableR: Rect;
  if (v.compact) {
    const rest = free - tableH - legendH - 9;
    const topH = Math.max(130, rest * 0.56);
    topR = { x: a.x, y: top, w: a.w, h: topH };
    stripR = { x: a.x, y: top + topH + legendH + 7, w: a.w, h: Math.max(84, rest - topH) };
    tableR = { x: a.x, y: stripR.y + stripR.h + 4, w: a.w, h: tableH };
  } else {
    const w = Math.min(a.w * 0.5, free - 22);
    topR = { x: a.x, y: top, w, h: free - legendH - 5 };
    const rx = a.x + w + 12;
    const rw = a.w - w - 12;
    stripR = { x: rx, y: top, w: rw, h: free - tableH - 10 };
    tableR = { x: rx, y: a.bottom - tableH, w: rw, h: tableH };
  }
  drawTop(v, topR, s, showLines);
  legend(v, topR.x + 4, topR.y + topR.h + 3, topR.w - 8, legendItems);
  drawStrip(v, stripR, s);
  table(v, tableR.x, tableR.y, tableR.w, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1.25, 1], rowH });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [s.planet.id as ImageKey, 'sonne', 'erde', 'teleskop', 'orrery', 'auto']);
}
