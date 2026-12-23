/** Ansicht „Himmelsbahn“: Weg des Planeten vor den Sternen als Schleife, S-Bogen oder Linie. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, chips, dot, frame, hotColor, mainColor, paragraph, signed, table, type Message, type Tv, type View } from './common';
import { deltaLon, geocentric, retrograde, shape, shownRetro, skyPath, windowOf, type Shape } from './model';
import { arrowHead, axes, legend, legendHeight, path, ring, square, stars, ticks, unknown, type Axes } from './parts';
import { days, planetChips, planetColor, planetName, type SkyState } from './scene-sonne';
import { photos, type ImageKey } from './tiles';

export const shapeText = (t: Tv, k: Shape): string => t.tr(`shape_${k}`);

export function himmelMessage(t: Tv, s: SkyState): Message {
  const p = planetName(t, s.planet);
  if (s.hidden) return { tone: 'info', text: t.tr('hHidden', { p }) };
  const k = shape(s.planet, s.orient);
  return { tone: k === 'linie' ? 'info' : 'ok', text: t.tr(`h_${k}`, { p }) };
}

export function himmelRows(t: Tv, s: SkyState): string[][] {
  const q = (x: string) => (s.hidden ? '?' : x);
  const r = shownRetro(s.planet, s.orient);
  return [
    [t.tr('rowShape'), q(shapeText(t, shape(s.planet, s.orient)))],
    [t.tr('rowLat0'), q(`${signed(t, geocentric(s.planet, 0, s.orient).lat, 2)}°`)],
    [t.tr('rowDuration'), q(`${t.fmt.fixed(r.days, 1)} d`)],
    [t.tr('rowArc'), q(`${t.fmt.fixed(r.arc, 1)}°`)],
    [t.tr('rowNow'), q(`${signed(t, deltaLon(s.planet, s.t, s.orient), 1)}° | ${signed(t, geocentric(s.planet, s.t, s.orient).lat, 2)}°`)],
  ];
}

interface Chart {
  ax: Axes;
  /** Wie viel stärker die Breite gegenüber der Länge gedehnt ist. */
  stretch: number;
}

/** Sternkarte mit Weg; die Länge wächst nach links (wie am Himmel nach Süden geblickt: Osten links). */
export function skyChart(v: View, r: Rect, s: SkyState): Chart {
  const p = s.planet;
  const W = Math.max(windowOf(p), Math.ceil(Math.abs(s.t) / 10) * 10);
  const pts = skyPath(p, s.orient, -W, W, 220);
  const lons = pts.map((q) => q[0]);
  const lo = Math.min(...lons);
  const hi = Math.max(...lons);
  const padX = Math.max(2, (hi - lo) * 0.07);
  const latMax = Math.max(2, ...pts.map((q) => Math.abs(q[1]))) * 1.18;
  const items = [
    { label: v.tr('lForward'), color: mainColor(v) },
    { label: v.tr('lAfter'), color: mainColor(v), dash: [7, 4] },
    { label: v.tr('lRetro'), color: hotColor(v) },
    { label: v.tr('lStation'), color: v.th.text },
    { label: planetName(v, p), color: planetColor(v) },
  ];
  const legendH = legendHeight(v, r.w - 12, items) + 2;
  const xd = [hi + padX, lo - padX] as const;
  const xt = ticks(xd[1], xd[0], v.compact ? 4 : 7).reverse();
  const yt = ticks(-latMax, latMax, v.compact ? 4 : 6);
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legendH }, xd, [-latMax, latMax], {
    xTicks: xt,
    yTicks: yt,
    fx: (x) => `${v.fmt.num(x, 0)}°`,
    fy: (y) => `${v.fmt.num(y, 1)}°`,
    head: v.tr('hHead'),
    xName: 'Δλ',
  });
  const stretch = (ax.area.h / (2 * latMax)) / (ax.area.w / (xd[0] - xd[1]));
  stars(v, ax.area, Math.round((ax.area.w * ax.area.h) / 3200));
  path(v, ax, [[xd[0], 0], [xd[1], 0]], { color: withAlpha(v.th.series[3]!, 0.8), width: 1, dash: [2, 4] });
  if (s.hidden) {
    unknown(v, ax);
  } else {
    const at = (tau: number): [number, number] => [deltaLon(p, tau, s.orient), geocentric(p, tau, s.orient).lat];
    const piece = (a: number, b: number) => skyPath(p, s.orient, a, b, 110);
    const r0 = retrograde(p, s.orient);
    path(v, ax, piece(-W, r0.start), { color: mainColor(v), width: 2.2 });
    path(v, ax, piece(r0.start, r0.end), { color: hotColor(v), width: 4 });
    path(v, ax, piece(r0.end, W), { color: mainColor(v), width: 2.2, dash: [7, 4] });
    for (const tau of [-W * 0.75, W * 0.75]) {
      const a = at(tau - 1);
      const b = at(tau + 1);
      arrowHead(v, ax.x((a[0] + b[0]) / 2), ax.y((a[1] + b[1]) / 2), ax.x(b[0]) - ax.x(a[0]), ax.y(b[1]) - ax.y(a[1]), mainColor(v), 9);
    }
    for (const tau of [r0.start, r0.end]) {
      const q = at(tau);
      ring(v, ax.x(q[0]), ax.y(q[1]), 6, v.th.text, 2);
    }
    const zero = at(0);
    square(v, ax.x(zero[0]), ax.y(zero[1]), 5, v.th.text);
    const now = at(s.t);
    dot(v, ax.x(now[0]), ax.y(now[1]), 6, planetColor(v));
  }
  legend(v, r.x + 6, r.y + r.h - legendH + 2, r.w - 12, items);
  return { ax, stretch };
}

export function drawHimmel(v: View, r: Rect, s: SkyState): void {
  const a = frame(v, r, v.tr('tHimmel'), himmelMessage(v, s));
  const chipH = planetChips(v, a.x, a.y, a.w, s.planet);
  const node = s.orient.nf === 0 ? 'flach' : s.orient.u0 === 0 ? 'knoten' : s.orient.u0 === 90 ? 'weit' : '';
  const shapeH = chips(
    v,
    a.x,
    a.y + chipH + 6,
    a.w,
    [
      { id: 'sh-weit', label: v.tr('cFar'), active: node === 'weit' },
      { id: 'sh-knoten', label: v.tr('cNode'), active: node === 'knoten' },
      { id: 'sh-flach', label: v.tr('cFlat'), active: node === 'flach' },
    ],
    3,
    30,
  );
  const top = a.y + chipH + shapeH + 14;
  const rows = himmelRows(v, s);
  const rowH = v.compact ? 17 : 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const free = a.bottom - top;
  const chartR: Rect = v.compact ? { x: a.x, y: top, w: a.w, h: Math.max(130, free - tableH - 6) } : { x: a.x, y: top, w: a.w * 0.67, h: free };
  const chart = skyChart(v, chartR, s);
  const tx = v.compact ? a.x : a.x + chartR.w + 10;
  const tw = v.compact ? a.w : a.w - chartR.w - 10;
  const ty = v.compact ? chartR.y + chartR.h + 4 : top;
  table(v, tx, ty, tw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1, 1.05], rowH });
  if (!v.compact) {
    const info = v.tr('hStretch', { k: v.fmt.num(chart.stretch, chart.stretch < 3 ? 1 : 0) });
    const y = ty + tableH + 8;
    if (y + 70 <= a.bottom) {
      box(v, { x: tx, y, w: tw, h: Math.min(a.bottom - y, 92) });
      paragraph(v, info, tx + 8, y + 6, tw - 16, { size: 12.5 });
    }
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [s.planet.id as ImageKey, 'sterne', 'kamera', 'stativ', 'kompass', 'globus', 'lineal']);
}
