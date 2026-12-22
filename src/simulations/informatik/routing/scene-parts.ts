/**
 * Bausteine der Ansichten: Meldung, Schild, Titelzeile, Netzplan mit Routern,
 * Leitungen, Wegen und Paketen. Wege sind blau, Ankunft grün, Fehler pink.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDevice } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';
import { HOST_AT, LINES, nameOf, NODES, type HostId, type NodeId, type RouterId } from './model';

export type Tone = 'info' | 'ok' | 'no';
export type Pt = { x: number; y: number };

export const wayColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? okColor(v) : tone === 'no' ? badColor(v) : wayColor(v);
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '! ' : '') + s;
  const size = v.compact ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

/** Pfeilspitze am Punkt b, Richtung von a nach b. */
export function arrowHead(v: View, a: Pt, b: Pt, color: string, s = 9): void {
  const w = Math.atan2(b.y - a.y, b.x - a.x);
  const g = v.g;
  g.save();
  g.translate(b.x, b.y);
  g.rotate(w);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-s, -s * 0.55);
  g.lineTo(-s, s * 0.55);
  g.closePath();
  g.fill();
  g.restore();
}

/** Schild mit deckendem Grund, bleibt innerhalb von x0 … x1. */
export function tag(v: View, s: string, x: number, y: number, color: string, x0: number, x1: number, size = 12): Rect {
  let fs = size;
  while (fs > 11 && measure(v, s, fs, 700) + 14 > x1 - x0) fs -= 0.5;
  const w = measure(v, s, fs, 700) + 14;
  const h = fs + 9;
  const left = Math.max(x0, Math.min(x1 - w, x - w / 2));
  const g = v.g;
  g.save();
  roundRect(g, left, y - h / 2, w, h, 6);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  text(v, s, left + w / 2, y + 0.5, { size: fs, weight: 700, color, align: 'center', base: 'middle' });
  return { x: left, y: y - h / 2, w, h };
}

/** Titelzeile mit Schrittzähler rechts. */
export function titleRow(v: View, s: string, w: number, step?: { i: number; n: number | null }): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (step) text(v, step.n === null ? v.tr('stepOnly', { i: step.i }) : v.tr(v.compact ? 'stepShort' : 'stepOf', { i: step.i, n: step.n }), w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Netzplan                                                            */
/* ------------------------------------------------------------------ */

export interface MapOptions {
  cut?: ReadonlySet<string>;
  /** Hervorgehobener Weg. */
  route?: readonly NodeId[];
  routeColor?: string;
  /** Wege mehrerer Pakete, gepunktet nebeneinander. */
  ways?: { path: readonly NodeId[]; color: string }[];
  /** Alter Weg, gestrichelt. */
  ghost?: readonly NodeId[];
  /** Geräte mit farbigem Rahmen. */
  marks?: ReadonlyMap<NodeId, string>;
  /** Eigene Tabellen: Pfeil von jedem Router zur gewählten Station. */
  arrows?: { from: RouterId; to: NodeId; color: string }[];
  tapLines?: boolean;
  tapRouters?: readonly RouterId[];
  /** Beschriftung der Router für Tastatur und Bildschirmleser. */
  routerLabel?: (r: RouterId) => string;
  hideHosts?: boolean;
}

export type Place = (id: NodeId) => Pt;

/** Lage der Geräte im Rechteck. */
export function places(v: View, r: Rect): Place {
  const s = v.compact ? 40 : 46;
  const x0 = r.x + s / 2 + 3;
  const w = r.w - s - 6;
  const y0 = r.y + s / 2 + 2;
  const h = r.h - s - 16;
  return (id) => {
    const n = NODES.find((x) => x.id === id)!;
    const p = v.compact ? n.narrow : n.wide;
    return { x: x0 + p.x * w, y: y0 + p.y * h };
  };
}

function strokePath(v: View, at: Place, path: readonly NodeId[], color: string, width: number, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  path.forEach((id, i) => {
    const p = at(id);
    if (i) g.lineTo(p.x, p.y);
    else g.moveTo(p.x, p.y);
  });
  g.stroke();
  g.restore();
}

/** Ein Gerät mit Namensschild. */
export function node(v: View, id: NodeId, p: Pt, color?: string): void {
  const g = v.g;
  const s = v.compact ? 40 : 46;
  const host = id.length === 1;
  g.save();
  roundRect(g, p.x - s / 2, p.y - s / 2, s, s, s * 0.24);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = color ? withAlpha(color, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, 0.04);
  g.fill();
  g.strokeStyle = color ?? withAlpha(v.th.text, 0.28);
  g.lineWidth = color ? 2.2 : 1;
  g.stroke();
  drawDevice(g, host ? 'laptop' : 'router', p.x, p.y - 2, s * 0.76, withAlpha(v.th.text, 0.7), withAlpha(host ? v.th.series[3]! : v.th.series[0]!, v.th.dark ? 0.4 : 0.22));
  g.restore();
  tag(v, id.toUpperCase(), p.x, p.y + s / 2 + 1, color ?? v.th.text, p.x - 24, p.x + 24, 12);
}

/** Netzplan mit Leitungen, Laufzeiten und Geräten; gibt die Lage der Geräte zurück. */
export function drawMap(v: View, r: Rect, o: MapOptions = {}): Place {
  const g = v.g;
  const at = places(v, r);
  const cut = o.cut ?? new Set<string>();
  if (!o.hideHosts)
    for (const h of Object.keys(HOST_AT) as HostId[]) {
      strokePath(v, at, [h, HOST_AT[h]], withAlpha(v.th.text, 0.35), 2);
    }
  for (const l of LINES) strokePath(v, at, [l.a, l.b], cut.has(l.code) ? withAlpha(badColor(v), 0.7) : withAlpha(v.th.text, 0.35), 2, cut.has(l.code) ? [5, 6] : []);
  if (o.ghost) strokePath(v, at, o.ghost, withAlpha(v.th.text, 0.45), 5, [3, 8]);
  if (o.route) strokePath(v, at, o.route, withAlpha(o.routeColor ?? wayColor(v), 0.75), 6);
  const ways = o.ways ?? [];
  ways.forEach((w, k) => {
    const d = (k - (ways.length - 1) / 2) * 6;
    const shifted: Place = (id) => ({ x: at(id).x + d, y: at(id).y + d });
    strokePath(v, shifted, w.path, withAlpha(w.color, 0.8), 3.5, [1, 7]);
  });
  // Laufzeiten bzw. Trennstellen in der Mitte der Leitung
  for (const l of LINES) {
    const a = at(l.a);
    const b = at(l.b);
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const off = cut.has(l.code);
    const w = 24;
    const h = 20;
    g.save();
    roundRect(g, m.x - w / 2, m.y - h / 2, w, h, 6);
    g.fillStyle = v.th.bg;
    g.fill();
    g.strokeStyle = off ? badColor(v) : o.tapLines ? withAlpha(wayColor(v), 0.8) : withAlpha(v.th.text, 0.25);
    g.lineWidth = o.tapLines || off ? 1.6 : 1;
    g.stroke();
    g.restore();
    text(v, off ? '✗' : String(l.ms), m.x, m.y + 0.5, { size: 12.5, weight: 700, align: 'center', base: 'middle', color: off ? badColor(v) : v.th.text });
    if (o.tapLines) v.hit(`line-${l.code}`, { x: m.x - 23, y: m.y - 23, w: 46, h: 46 }, v.tr(off ? 'lineOff' : 'lineOn', { a: l.a.toUpperCase(), b: l.b.toUpperCase(), t: l.ms }));
  }
  for (const n of NODES) if (!(o.hideHosts && n.host)) node(v, n.id, at(n.id), o.marks?.get(n.id));
  const s = v.compact ? 40 : 46;
  for (const a of o.arrows ?? []) {
    const p = at(a.from);
    const q = at(a.to);
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    const e = { x: (q.x - p.x) / d, y: (q.y - p.y) / d };
    // Nach unten beginnt der Pfeil erst unter dem Namensschild
    const k = s * 0.62 + (e.y > 0.5 ? 9 : 0);
    const from = { x: p.x + e.x * k, y: p.y + e.y * k };
    const len = Math.max(18, Math.min(30, d / 2 - k - 12));
    const to = { x: from.x + e.x * len, y: from.y + e.y * len };
    g.save();
    g.strokeStyle = a.color;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.lineTo(to.x - e.x * 8, to.y - e.y * 8);
    g.stroke();
    g.restore();
    arrowHead(v, from, to, a.color, 13);
  }
  for (const id of o.tapRouters ?? []) {
    const p = at(id);
    v.hit(`router-${id}`, { x: p.x - 23, y: p.y - 23, w: 46, h: 46 }, o.routerLabel?.(id) ?? nameOf(id, v.lang));
  }
  return at;
}

/** Nummeriertes Paket; Mittelpunkt (x, y). */
export function parcel(v: View, x: number, y: number, label: string, color: string, s = 24): void {
  const g = v.g;
  g.save();
  roundRect(g, x - s / 2, y - s / 2, s, s, 5);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, v.th.dark ? 0.5 : 0.3);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, label, x, y + 0.5, { size: s * 0.56, weight: 700, align: 'center', base: 'middle' });
}

/** Tabellenzeile: Texte in Spalten; `x` sind die linken Kanten, `mark` hinterlegt die Zeile. */
export function row(v: View, r: Rect, cols: readonly { x: number; s: string; color?: string; bold?: boolean }[], mark?: string, size = 13): void {
  if (mark) {
    const g = v.g;
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 6);
    g.fillStyle = withAlpha(mark, v.th.dark ? 0.24 : 0.12);
    g.fill();
    g.restore();
  }
  for (const c of cols) text(v, c.s, c.x, r.y + r.h / 2 + 0.5, { size, base: 'middle', color: c.color, weight: c.bold ? 700 : 400 });
}
