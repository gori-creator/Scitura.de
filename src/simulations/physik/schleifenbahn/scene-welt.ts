/** Ansicht „Weltbilder“: Deferent und Epizykel (geozentrisch) neben der Sonne in der Mitte (heliozentrisch). */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, box, chips, dot, frame, hotColor, line, segment, signed, table, type Message, type Tv, type View } from './common';
import { deltaLon, epicycle, geocentric, isInner, planetPos, earthPos, skyOfVector, windowOf, wrap180, FLAT, type Planet } from './model';
import { legend, legendHeight, orbitMap, ring, sunDisc, orbitRing } from './parts';
import { earthColor, planetChips, planetColor, planetName, type SkyState } from './scene-sonne';
import { photos, type ImageKey } from './tiles';

export type WeltView = 'beide' | 'geo' | 'helio';

export interface WeltState extends SkyState {
  view: WeltView;
  trail: boolean;
}

/** Richtung Erde → Planet als Δλ aus dem jeweiligen Modell. */
export function modelDirections(p: Planet, tau: number): { geo: number; helio: number; diff: number } {
  const helio = deltaLon(p, tau, FLAT);
  const geo = helio + wrap180(skyOfVector(epicycle(p, tau).pos).lon - geocentric(p, tau, FLAT).lon);
  return { geo, helio, diff: geo - helio };
}

export function weltMessage(t: Tv, s: WeltState): Message {
  const p = planetName(t, s.planet);
  if (s.hidden) return { tone: 'info', text: t.tr('wHidden', { p }) };
  return { tone: 'ok', text: t.tr(isInner(s.planet) ? 'wInner' : 'wOuter', { p }) };
}

export function weltRows(t: Tv, s: WeltState): string[][] {
  const q = (x: string) => (s.hidden ? '?' : x);
  const d = modelDirections(s.planet, s.t);
  const e = epicycle(s.planet, s.t);
  return [
    [t.tr('rowGeo'), q(`${signed(t, d.geo, 2)}°`)],
    [t.tr('rowHelio'), q(`${signed(t, d.helio, 2)}°`)],
    [t.tr('rowDiff'), q(`${signed(t, Math.round(d.geo * 100) / 100 - Math.round(d.helio * 100) / 100, 2)}°`)],
    [t.tr('rowDeferent'), `${t.fmt.fixed(e.deferent, 2)} AE`],
    [t.tr('rowEpi'), `${t.fmt.fixed(e.epicycle, 2)} AE`],
  ];
}

/** Sichtlinie von der Erde in Richtung des Planeten bis an den Rand des Kreises mit Radius `R`. */
function sight(v: View, x0: number, y0: number, dx: number, dy: number, len: number): void {
  const n = Math.hypot(dx, dy) || 1;
  segment(v, x0, y0, x0 + (dx / n) * len, y0 - (dy / n) * len, planetColor(v), 1.8, [6, 4]);
}

function geoPanel(v: View, r: Rect, s: WeltState): void {
  const p = s.planet;
  const g = v.g;
  box(v, r);
  line(v, v.tr('wGeoHead'), r.x + 8, r.y + 16, r.w - 16, { size: 13, weight: 700 });
  const inner: Rect = { x: r.x, y: r.y + 22, w: r.w, h: r.h - 22 };
  const e = epicycle(p, s.t);
  const map = orbitMap(inner, (e.deferent + e.epicycle) * 1.04, 4);
  g.save();
  g.beginPath();
  g.rect(inner.x + 1, inner.y, inner.w - 2, inner.h - 1);
  g.clip();
  ring(v, map.cx, map.cy, e.deferent * map.s, withAlpha(v.th.text, 0.4), 1.2);
  const c = map.px(e.center);
  ring(v, c[0], c[1], e.epicycle * map.s, withAlpha(altColor(v), 0.8), 1.2, [4, 3]);
  if (s.trail) {
    const W = windowOf(p) * (isInner(p) ? 1.6 : 1.8);
    g.beginPath();
    for (let k = 0; k <= 320; k++) {
      const tau = s.t - W + (W * k) / 320;
      const q = map.px(epicycle(p, tau).pos);
      if (k) g.lineTo(q[0], q[1]);
      else g.moveTo(q[0], q[1]);
    }
    g.strokeStyle = hotColor(v);
    g.lineWidth = 2;
    g.stroke();
  }
  const q = map.px(e.pos);
  segment(v, map.cx, map.cy, c[0], c[1], withAlpha(v.th.text, 0.45), 1);
  segment(v, c[0], c[1], q[0], q[1], altColor(v), 1.4);
  sight(v, map.cx, map.cy, e.pos[0], e.pos[1], Math.max(inner.w, inner.h));
  const sunPos = earthPos(s.t);
  const sun = map.px([-sunPos[0], -sunPos[1], 0]);
  if (!isInner(p)) ring(v, map.cx, map.cy, map.s, withAlpha(v.th.series[3]!, 0.6), 1);
  sunDisc(v, sun[0], sun[1], 5);
  dot(v, c[0], c[1], 3, altColor(v));
  dot(v, map.cx, map.cy, 6, earthColor(v));
  dot(v, q[0], q[1], 5.5, planetColor(v));
  g.restore();
}

function helioPanel(v: View, r: Rect, s: WeltState): void {
  const p = s.planet;
  const g = v.g;
  box(v, r);
  line(v, v.tr('wHelioHead'), r.x + 8, r.y + 16, r.w - 16, { size: 13, weight: 700 });
  const inner: Rect = { x: r.x, y: r.y + 22, w: r.w, h: r.h - 22 };
  const map = orbitMap(inner, Math.max(1, p.a) * 1.12, 4);
  g.save();
  g.beginPath();
  g.rect(inner.x + 1, inner.y, inner.w - 2, inner.h - 1);
  g.clip();
  orbitRing(v, map, 1, 118, earthColor(v));
  orbitRing(v, map, p.a, 62, planetColor(v));
  const e = earthPos(s.t);
  const q = planetPos(p, s.t, FLAT);
  const E = map.px(e);
  const Q = map.px(q);
  sight(v, E[0], E[1], q[0] - e[0], q[1] - e[1], Math.max(inner.w, inner.h));
  sunDisc(v, map.cx, map.cy, 6);
  dot(v, E[0], E[1], 6, earthColor(v));
  dot(v, Q[0], Q[1], 5.5, planetColor(v));
  g.restore();
}

export function drawWelt(v: View, r: Rect, s: WeltState): void {
  const a = frame(v, r, v.tr('tWelt'), weltMessage(v, s));
  const chipH = planetChips(v, a.x, a.y, a.w, s.planet);
  const viewH = chips(
    v,
    a.x,
    a.y + chipH + 6,
    a.w,
    [
      { id: 'wb-beide', label: v.tr('wBoth'), active: s.view === 'beide' },
      { id: 'wb-geo', label: v.tr('wGeo'), active: s.view === 'geo' },
      { id: 'wb-helio', label: v.tr('wHelio'), active: s.view === 'helio' },
    ],
    3,
    30,
  );
  const top = a.y + chipH + viewH + 14;
  const rows = weltRows(v, s);
  const rowH = v.compact ? 17 : 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const items = [
    { label: v.tr('lEarth'), color: earthColor(v) },
    { label: planetName(v, s.planet), color: planetColor(v) },
    { label: v.tr('lSun'), color: v.th.series[3]! },
    { label: v.tr('lEpi'), color: altColor(v), dash: [4, 3] },
    { label: v.tr('lTrail'), color: hotColor(v) },
  ];
  const panels = s.view === 'beide' ? ['geo', 'helio'] : [s.view];
  let tableY: number;
  let tableX = a.x;
  let tableW = a.w;
  if (v.compact) {
    // Schmal: beide Bilder nebeneinander, darunter Legende und Tabelle
    const legendH = legendHeight(v, a.w - 8, items);
    const h = Math.max(110, a.bottom - top - legendH - tableH - 8);
    const pw = (a.w - (panels.length - 1) * 6) / panels.length;
    panels.forEach((k, i) => (k === 'geo' ? geoPanel : helioPanel)(v, { x: a.x + i * (pw + 6), y: top, w: pw, h }, s));
    legend(v, a.x + 4, top + h + 4, a.w - 8, items);
    tableY = top + h + legendH + 6;
  } else {
    tableW = Math.min(250, a.w * 0.34);
    const lw = a.w - tableW - 18;
    const legendH = legendHeight(v, lw, items) + 2;
    const free = a.bottom - top - legendH;
    const pw = (a.w - tableW - 10 - (panels.length - 1) * 8) / panels.length;
    panels.forEach((k, i) => (k === 'geo' ? geoPanel : helioPanel)(v, { x: a.x + i * (pw + 8), y: top, w: pw, h: free }, s));
    tableX = a.x + a.w - tableW;
    tableY = top;
    legend(v, a.x + 4, top + free + 3, lw, items);
  }
  table(v, tableX, tableY, tableW, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1.3, 1], rowH });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['armillar', 'orrery', 'karussell', s.planet.id as ImageKey, 'globus', 'sonne']);
}
