/**
 * Zustandsdiagramm zeichnen: Zustände als Kreise (Endzustand doppelt),
 * Startpfeil, gebogene Pfeile mit gesammelten Beschriftungen, Schleifen dort,
 * wo am meisten Platz ist. Der aktuelle Zustand ist an Farbe, dickem Rand und
 * dem gefüllten Punkt zu erkennen, nicht nur an der Farbe.
 */
import { roundRect, withAlpha } from '../../draw';
import type { Rect } from '../../surface';
import type { Theme } from '../../theme';
import { DFA_H, DFA_W, stateName, type Dfa } from './dfa';

export interface Pt {
  x: number;
  y: number;
}

export interface DfaGeom {
  x: number;
  y: number;
  /** Pixel je Rastereinheit. */
  u: number;
  /** Pixel je Einheit senkrecht, wenn abweichend (nur bei der Anzeige). */
  uy?: number;
  /** Radius eines Zustands. */
  r: number;
}

/** Ganzes Raster in das Rechteck einpassen (Editor). */
export function dfaGeom(r: Rect): DfaGeom {
  const u = Math.min(r.w / DFA_W, r.h / DFA_H);
  return { x: r.x + (r.w - DFA_W * u) / 2, y: r.y + (r.h - DFA_H * u) / 2, u, r: Math.min(26, Math.max(19, u * 1.35)) };
}

/** Nur die vorhandenen Zustände einpassen (Anzeige ohne Bearbeiten). */
export function dfaFit(r: Rect, d: Dfa): DfaGeom {
  if (!d.states.length) return dfaGeom(r);
  const xs = d.states.map((s) => s.x);
  const ys = d.states.map((s) => s.y);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0;
  const h = Math.max(...ys) - y0;
  // Rand für Schleifen, Startpfeil und Namen
  const mx = Math.min(74, r.w * 0.17);
  const my = Math.min(74, r.h * 0.29);
  // Breite und Höhe dürfen etwas verschieden gestreckt sein: So bleibt auch auf dem Handy Platz für Pfeile
  const fx = Math.max(6, Math.min(30, w ? (r.w - 2 * mx) / w : 30));
  const fy = Math.max(6, Math.min(30, h ? (r.h - 2 * my) / h : 30));
  const u = Math.min(fx, fy * 1.9);
  const uy = Math.min(fy, fx * 1.5);
  return { x: r.x + r.w / 2 - (x0 + w / 2) * u, y: r.y + r.h / 2 - (y0 + h / 2) * uy, u, uy, r: Math.min(27, Math.max(19, Math.min(u, h ? uy : u) * 1.35)) };
}

export const statePx = (gm: DfaGeom, p: Pt): Pt => ({ x: gm.x + p.x * gm.u, y: gm.y + p.y * (gm.uy ?? gm.u) });

export interface EdgePath {
  from: number;
  to: number;
  /** Zeichen auf diesem Pfeil (Nummern im Alphabet). */
  syms: number[];
  pts: Pt[];
  text: string;
  label: Rect;
}

export interface DfaLayout {
  gm: DfaGeom;
  centers: Pt[];
  edges: EdgePath[];
  start: { from: Pt; to: Pt } | null;
  /** Platz der Namen neben den Zuständen (leer ohne Namen). */
  names: Rect[];
}

/** Pfeile gleicher Richtung zusammenfassen. */
export function edgeGroups(d: Dfa): { from: number; to: number; syms: number[] }[] {
  const out: { from: number; to: number; syms: number[] }[] = [];
  d.delta.forEach((row, from) =>
    row.forEach((to, sym) => {
      if (to === null) return;
      const e = out.find((q) => q.from === from && q.to === to);
      if (e) e.syms.push(sym);
      else out.push({ from, to, syms: [sym] });
    }),
  );
  return out;
}

const curve = (a: Pt, b: Pt, bend: number): Pt[] => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  // Links von der Fahrtrichtung ausbiegen: Hin- und Rückpfeil liegen getrennt
  const c = { x: (a.x + b.x) / 2 + (dy / len) * 2 * bend, y: (a.y + b.y) / 2 - (dx / len) * 2 * bend };
  return Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const s = 1 - t;
    return { x: s * s * a.x + 2 * s * t * c.x + t * t * b.x, y: s * s * a.y + 2 * s * t * c.y + t * t * b.y };
  });
};

const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const inRect = (r: Rect, x: number, y: number) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Richtung mit dem meisten Platz; bei Gleichstand die zuerst genannte. */
function freeAngle(prefer: readonly number[], busy: readonly number[], blocked: (a: number) => boolean): number {
  let best = prefer[0]!;
  let score = -Infinity;
  for (const a of prefer) {
    const s = Math.min(1, ...busy.map((b) => angDist(a, b))) - (blocked(a) ? 3 : 0);
    if (s > score + 0.05) {
      score = s;
      best = a;
    }
  }
  return best;
}

const UP = -Math.PI / 2;
const Q = Math.PI / 4;

/** Alle Wege und Beschriftungen berechnen. `measure` liefert die Textbreite. */
export function layoutDfa(
  d: Dfa,
  gm: DfaGeom,
  measure: (s: string) => number,
  name: (sym: number) => string,
  box?: Rect,
  names?: readonly string[],
  /** Eigene Beschriftung je Pfeil (z. B. „Eingabe / Ausgabe“), Zeilen mit `\n` getrennt; leer = keine. */
  edgeText?: (from: number, syms: readonly number[]) => string,
  /** Zustände, deren Schleife am liebsten unten liegt (ohne Angabe überall oben). */
  loopDown?: (state: number) => boolean,
): DfaLayout {
  const c = d.states.map((s) => statePx(gm, s));
  const groups = edgeGroups(d);
  const R = gm.r;
  const outside = (p: Pt, m: number) => !!box && (p.x < box.x + m || p.x > box.x + box.w - m || p.y < box.y + m || p.y > box.y + box.h - m);
  const near = (p: Pt, except: readonly number[], dist: number) => c.some((q, i) => !except.includes(i) && Math.hypot(p.x - q.x, p.y - q.y) < dist);

  const paths = new Map<(typeof groups)[number], Pt[]>();
  const busy: number[][] = d.states.map(() => []);
  for (const e of groups) {
    if (e.from === e.to) continue;
    const a = c[e.from]!;
    const b = c[e.to]!;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const back = groups.some((q) => q.from === e.to && q.to === e.from);
    const bends = back ? [Math.max(12, dist * 0.13), dist * 0.26, dist * 0.4] : [0, dist * 0.2, -dist * 0.2, dist * 0.34, -dist * 0.34, dist * 0.48, -dist * 0.48];
    let best: Pt[] = [];
    let bad = Infinity;
    for (const bend of bends) {
      const pts = curve(a, b, bend);
      const n = pts.filter((p) => near(p, [e.from, e.to], R + 9)).length * 3 + pts.filter((p) => outside(p, 4)).length;
      if (n < bad) {
        bad = n;
        best = pts;
      }
      if (!n) break;
    }
    const cut = best.filter((p) => Math.hypot(p.x - a.x, p.y - a.y) > R + 1 && Math.hypot(p.x - b.x, p.y - b.y) > R + 2);
    paths.set(e, cut.length > 1 ? cut : best);
    const p1 = cut[0] ?? b;
    const p2 = cut[cut.length - 1] ?? a;
    busy[e.from]!.push(Math.atan2(p1.y - a.y, p1.x - a.x));
    busy[e.to]!.push(Math.atan2(p2.y - b.y, p2.x - b.x));
  }

  // Startpfeil, am liebsten von links
  let start: DfaLayout['start'] = null;
  if (d.start !== null && c[d.start]) {
    const p = c[d.start]!;
    const len = R + 26;
    const at = (a: number, l: number): Pt => ({ x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l });
    const a = freeAngle([Math.PI, Math.PI + Q, Math.PI - Q, UP, -UP, 0, UP + Q, -UP - Q], busy[d.start]!, (x) => outside(at(x, len), 2) || near(at(x, len), [d.start!], R + 4));
    start = { from: at(a, len), to: at(a, R + 2) };
    busy[d.start]!.push(a);
  }

  const textOf = (e: { from: number; syms: number[] }) => (edgeText ? edgeText(e.from, e.syms) : e.syms.map(name).join(', '));
  const widthOf = (s: string) => Math.max(...s.split('\n').map(measure));

  // Schleifen, am liebsten oben
  for (const e of groups) {
    if (e.from !== e.to) continue;
    const p = c[e.from]!;
    const prefer = loopDown?.(e.from) ? [-UP, UP, -UP - Q, -UP + Q, UP + Q, UP - Q, 0, Math.PI] : [UP, -UP, UP + Q, UP - Q, -UP - Q, -UP + Q, 0, Math.PI];
    const a = freeAngle(prefer, busy[e.from]!, (x) => {
      const tip = { x: p.x + Math.cos(x) * R * 2.7, y: p.y + Math.sin(x) * R * 2.7 };
      // Auch die Beschriftung muss noch in den Rahmen passen
      const half = (widthOf(textOf(e)) + 8) / 2;
      const lx = tip.x + Math.cos(x) * half * 0.6;
      return outside(tip, 6) || near(tip, [e.from], R + 8) || (!!box && (lx - half < box.x || lx + half > box.x + box.w));
    });
    busy[e.from]!.push(a);
    const w = 0.42;
    const at = (t: number, l: number): Pt => ({ x: p.x + Math.cos(t) * l, y: p.y + Math.sin(t) * l });
    const [p0, p1, p2, p3] = [at(a - w, R + 1), at(a - 0.62, R * 2.75), at(a + 0.62, R * 2.75), at(a + w, R + 2)];
    paths.set(
      e,
      Array.from({ length: 33 }, (_, i) => {
        const t = i / 32;
        const s = 1 - t;
        const k = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
        return { x: k[0]! * p0!.x + k[1]! * p1!.x + k[2]! * p2!.x + k[3]! * p3!.x, y: k[0]! * p0!.y + k[1]! * p1!.y + k[2]! * p2!.y + k[3]! * p3!.y };
      }),
    );
  }

  // Namen der Zustände: am liebsten darunter, sonst dort, wo kein Pfeil liegt
  const placed: Rect[] = [];
  const nameRects: Rect[] = names
    ? c.map((p, i) => {
        const w = measure(names[i] ?? '') + 6;
        const h = 18;
        const side = w / 2 + 7;
        let best: Rect = { x: p.x - w / 2, y: p.y + R + 4, w, h };
        let bad = Infinity;
        for (const [dx, dy, cost] of [
          [0, R + 13, 0],
          [side, R + 9, 0.6],
          [-side, R + 9, 0.6],
          [0, -R - 13, 0.8],
          [side, -R - 9, 1],
          [-side, -R - 9, 1],
          [w / 2 + R + 6, 0, 1.2],
          [-w / 2 - R - 6, 0, 1.2],
          [w / 2 + R * 1.2, -R * 1.25, 1.3],
          [-w / 2 - R * 1.2, -R * 1.25, 1.3],
          [w / 2 + R * 1.2, R * 1.25, 1.3],
          [-w / 2 - R * 1.2, R * 1.25, 1.3],
          [0, R + 28, 1.6],
        ] as const) {
          const q: Rect = { x: p.x + dx - w / 2, y: p.y + dy - h / 2, w, h };
          const grow: Rect = { x: q.x - 2, y: q.y - 2, w: w + 4, h: h + 4 };
          let n: number = cost;
          for (const pts of paths.values()) n += pts.filter((z) => z.x > grow.x && z.x < grow.x + grow.w && z.y > grow.y && z.y < grow.y + grow.h).length ? 3 : 0;
          if (start && i === d.start && Array.from({ length: 6 }, (_, k) => k / 5).some((t) => inRect(grow, start!.from.x + (start!.to.x - start!.from.x) * t, start!.from.y + (start!.to.y - start!.from.y) * t))) n += 3;
          n += placed.filter((o) => overlap(o, q)).length * 6;
          if (c.some((s, k) => k !== i && Math.abs(s.x - (q.x + w / 2)) < R + w / 2 && Math.abs(s.y - (q.y + h / 2)) < R + h / 2)) n += 6;
          if (outside({ x: q.x, y: q.y }, 1) || outside({ x: q.x + w, y: q.y + h }, 1)) n += 8;
          if (n < bad) {
            bad = n;
            best = q;
          }
        }
        placed.push(best);
        return best;
      })
    : [];

  if (edgeText) {
    const spots = groups.map((e) => {
      const text = textOf(e);
      return { ...e, pts: paths.get(e)!, text, label: { x: 0, y: 0, w: text ? widthOf(text) + 8 : 0, h: text ? 19 + 16 * (text.split('\n').length - 1) : 0 } };
    });
    placeFree(spots, c, R, start, nameRects, box);
    return { gm, centers: c, edges: spots, start, names: nameRects };
  }

  // Beschriftungen neben die Kurve, möglichst frei
  // Schleifen zuerst: Sie haben die wenigsten Möglichkeiten
  const labelled: EdgePath[] = [...groups]
    .sort((a, b) => Number(b.from === b.to) - Number(a.from === a.to))
    .map((e) => {
      const pts = paths.get(e)!;
      const text = textOf(e);
      if (!text) return { ...e, pts, text, label: { x: 0, y: 0, w: 0, h: 0 } };
      const w = widthOf(text) + 8;
      const h = 19 + 16 * (text.split('\n').length - 1);
      let label: Rect = { x: 0, y: 0, w, h };
      let bad = Infinity;
      const self = e.from === e.to;
      for (const t of self ? [0.5] : [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73]) {
        const i = Math.min(pts.length - 2, Math.max(1, Math.round(t * (pts.length - 1))));
        const p = pts[i]!;
        const tx = pts[i + 1]!.x - pts[i - 1]!.x;
        const ty = pts[i + 1]!.y - pts[i - 1]!.y;
        const l = Math.hypot(tx, ty) || 1;
        for (const [side, more] of [
          [1, 0],
          [-1, 0],
          [1, 18],
          [-1, 18],
        ] as const) {
          const nx = (ty / l) * side;
          const ny = (-tx / l) * side;
          const off = 3 + more + (Math.abs(nx) * w) / 2 + (Math.abs(ny) * h) / 2;
          const q: Rect = { x: p.x + nx * off - w / 2, y: p.y + ny * off - h / 2, w, h };
          const mid = { x: q.x + w / 2, y: q.y + h / 2 };
          let n = (side === 1 ? 0 : 0.5) + (more ? 2 : 0);
          if (self && Math.hypot(mid.x - c[e.from]!.x, mid.y - c[e.from]!.y) < Math.hypot(p.x - c[e.from]!.x, p.y - c[e.from]!.y)) n += 20;
          if (c.some((s) => Math.abs(s.x - mid.x) < R + w / 2 && Math.abs(s.y - mid.y) < R + h / 2)) n += 6;
          n += placed.filter((o) => overlap(o, q)).length * 8;
          for (const [o, op] of paths) if (o !== e && op.some((z) => z.x > q.x && z.x < q.x + w && z.y > q.y && z.y < q.y + h)) n += 3;
          if (outside({ x: q.x, y: q.y }, 0) || outside({ x: q.x + w, y: q.y + h }, 0)) n += 5;
          if (n < bad) {
            bad = n;
            label = q;
          }
        }
      }
      placed.push(label);
      return { ...e, pts, text, label };
    });
  const edges = groups.map((e) => labelled.find((q) => q.from === e.from && q.to === e.to)!);
  return { gm, centers: c, edges, start, names: nameRects };
}

/** Fläche, mit der ein Rechteck einen Kreis berührt (grob: Tiefe des Eindringens). */
export function circleDepth(q: Rect, p: Pt, r: number): number {
  const dx = Math.max(q.x - p.x, 0, p.x - q.x - q.w);
  const dy = Math.max(q.y - p.y, 0, p.y - q.y - q.h);
  return Math.max(0, r - Math.hypot(dx, dy));
}

const DIRS = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 4), y: Math.sin((i * Math.PI) / 4), diagonal: i % 2 }));

/**
 * Freie Lage für eigene (breite, mehrzeilige) Beschriftungen suchen: entlang des
 * eigenen Pfeils in acht Richtungen und mit wachsendem Abstand. Kreise, andere
 * Beschriftungen und der Rahmen wiegen schwer, gekreuzte Pfeile weniger. Ein
 * zweiter Durchgang rückt jede Beschriftung noch einmal, wenn alle liegen.
 */
function placeFree(edges: EdgePath[], c: readonly Pt[], R: number, start: DfaLayout['start'], names: readonly Rect[], box: Rect | undefined): void {
  const startPts = start ? Array.from({ length: 9 }, (_, k) => ({ x: start.from.x + ((start.to.x - start.from.x) * k) / 8, y: start.from.y + ((start.to.y - start.from.y) * k) / 8 })) : [];
  const order = edges.filter((e) => e.text).sort((a, b) => Number(b.from === b.to) - Number(a.from === a.to) || b.label.w - a.label.w);
  const done = new Set<EdgePath>();
  for (let pass = 0; pass < 2; pass++) {
    for (const e of order) {
      const { w, h } = e.label;
      const candidates: { q: Rect; cost: number }[] = [];
      for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.12, 0.88]) {
        const p = e.pts[Math.round(t * (e.pts.length - 1))]!;
        for (const d of DIRS) {
          for (const gap of [3, 9, 17, 28]) {
            const off = gap + Math.abs(d.x) * (w / 2) + Math.abs(d.y) * (h / 2);
            const q: Rect = { x: p.x + d.x * off - w / 2, y: p.y + d.y * off - h / 2, w, h };
            candidates.push({ q, cost: Math.abs(t - 0.5) * 8 + gap * 0.3 + d.diagonal });
          }
        }
      }
      candidates.sort((a, b) => a.cost - b.cost);
      let bad = Infinity;
      for (const { q, cost } of candidates) {
        if (cost >= bad) break;
        let n = cost;
        if (box) {
          const over = Math.max(0, box.x + 2 - q.x) + Math.max(0, q.x + w - box.x - box.w + 2) + Math.max(0, box.y + 2 - q.y) + Math.max(0, q.y + h - box.y - box.h + 2);
          if (over) n += 200 + over * 4;
        }
        for (const p of c) {
          const depth = circleDepth(q, p, R + 1);
          if (depth) n += 60 + depth * 2;
        }
        for (const o of names) if (overlap(o, q)) n += 80;
        for (const o of edges) if (o !== e && done.has(o) && overlap(o.label, q)) n += 90;
        if (startPts.some((z) => inRect(q, z.x, z.y))) n += 20;
        if (n >= bad) continue;
        // Pfeile: der eigene darf nicht durchgestrichen werden, fremde möglichst auch nicht
        for (const o of edges) {
          if (o.pts.some((z) => inRect(q, z.x, z.y))) n += o === e ? 30 : 18;
          if (n >= bad) break;
        }
        if (n < bad) {
          bad = n;
          e.label = q;
        }
      }
      done.add(e);
    }
  }
}

export interface DfaDrawOptions {
  /** Zustand, in dem der Automat gerade ist. */
  current?: number | null;
  /** Farbe des aktuellen Zustands (Reihe des Farbschemas). */
  currentSeries?: number;
  /** Zuletzt benutzter Pfeil. */
  active?: { from: number; sym: number } | null;
  selected?: number | null;
  /** Mögliche Ziele hervorheben. */
  targets?: boolean;
  /** Beschreibung unter dem Zustand. */
  names?: readonly string[];
  /** Schrift der Beschriftungen. */
  mono?: string;
  /** Eigene Namen in den Kreisen (sonst q0, q1, …). */
  stateLabels?: readonly string[];
  /** Mehrere gleichzeitig aktive Zustände (NEA). */
  currents?: readonly number[];
  /** Zweite Menge mit gestricheltem Ring (z. B. die Zielmenge). */
  marked?: readonly number[];
  /** Mehrere benutzte Pfeile. */
  actives?: readonly { from: number; sym: number }[];
}

function arrow(g: CanvasRenderingContext2D, pts: readonly Pt[], size: number): void {
  const e = pts[pts.length - 1]!;
  const b = pts[Math.max(0, pts.length - 4)]!;
  const a = Math.atan2(e.y - b.y, e.x - b.x);
  g.beginPath();
  g.moveTo(e.x, e.y);
  g.lineTo(e.x - size * Math.cos(a - 0.42), e.y - size * Math.sin(a - 0.42));
  g.lineTo(e.x - size * Math.cos(a + 0.42), e.y - size * Math.sin(a + 0.42));
  g.closePath();
  g.fill();
}

function halo(g: CanvasRenderingContext2D, th: Theme, s: string, x: number, y: number, color: string): void {
  g.lineJoin = 'round';
  g.lineWidth = 4;
  g.strokeStyle = th.bg;
  g.strokeText(s, x, y);
  g.fillStyle = color;
  g.fillText(s, x, y);
}

export function drawDfa(g: CanvasRenderingContext2D, th: Theme, d: Dfa, lay: DfaLayout, o: DfaDrawOptions = {}): void {
  const { gm, centers } = lay;
  const R = gm.r;
  const cur = th.series[o.currentSeries ?? 0]!;
  const used = [...(o.active ? [o.active] : []), ...(o.actives ?? [])];
  const hot = (e: EdgePath) => used.some((a) => e.from === a.from && e.syms.includes(a.sym));
  const isCurrent = (i: number) => o.current === i || !!o.currents?.includes(i);
  g.save();
  g.lineCap = 'round';
  for (const e of [...lay.edges].sort((a, b) => Number(hot(a)) - Number(hot(b)))) {
    const on = hot(e);
    const color = on ? cur : withAlpha(th.text, 0.72);
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = on ? 3.5 : 1.7;
    g.beginPath();
    e.pts.slice(0, -2).forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.stroke();
    arrow(g, e.pts, on ? 13 : 10);
  }
  if (lay.start) {
    const s = lay.start;
    g.strokeStyle = th.text;
    g.fillStyle = th.text;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(s.from.x, s.from.y);
    g.lineTo(s.to.x + (s.from.x - s.to.x) * 0.25, s.to.y + (s.from.y - s.to.y) * 0.25);
    g.stroke();
    arrow(g, [s.from, s.to], 11);
  }
  centers.forEach((p, i) => {
    const on = isCurrent(i);
    const sel = o.selected === i;
    const edge = on ? cur : sel ? th.series[4]! : th.text;
    g.beginPath();
    g.arc(p.x, p.y, R, 0, Math.PI * 2);
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = on ? withAlpha(cur, th.dark ? 0.5 : 0.3) : sel ? withAlpha(th.series[4]!, th.dark ? 0.35 : 0.16) : withAlpha(th.series[0]!, th.dark ? 0.14 : 0.06);
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = on ? 3.5 : sel ? 3 : 1.8;
    g.stroke();
    if (d.states[i]!.accept) {
      g.beginPath();
      g.arc(p.x, p.y, R - 5, 0, Math.PI * 2);
      g.lineWidth = 1.6;
      g.stroke();
    }
    if (o.marked?.includes(i)) {
      g.save();
      g.setLineDash([5, 3]);
      g.strokeStyle = th.series[4]!;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(p.x, p.y, R + 5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    if (o.targets) {
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = th.series[4]!;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, R + 5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    g.fillStyle = th.text;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `${on || sel ? 700 : 600} ${Math.max(13, Math.min(16, R * 0.66))}px ${th.font}`;
    g.fillText(o.stateLabels?.[i] ?? stateName(i), p.x, p.y + 1);
  });
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const e of lay.edges) {
    const on = hot(e);
    g.font = `${on ? 700 : 600} 14px ${o.mono ?? th.font}`;
    if (!e.text) continue;
    const lines = e.text.split('\n');
    lines.forEach((line, k) => halo(g, th, line, e.label.x + e.label.w / 2, e.label.y + e.label.h / 2 + 1 + (k - (lines.length - 1) / 2) * 16, on ? cur : th.text));
  }
  if (o.names) {
    g.font = `500 12.5px ${th.font}`;
    centers.forEach((p, i) => {
      const s = o.names![i];
      if (!s) return;
      const q = lay.names[i] ?? { x: p.x - 30, y: p.y + R + 4, w: 60, h: 18 };
      const on = isCurrent(i);
      roundRect(g, q.x, q.y, q.w, q.h, 6);
      g.fillStyle = th.bg;
      g.fill();
      g.fillStyle = on ? withAlpha(cur, th.dark ? 0.4 : 0.22) : withAlpha(th.text, 0.07);
      g.fill();
      g.fillStyle = th.text;
      g.fillText(s, q.x + q.w / 2, q.y + q.h / 2 + 1, q.w - 4);
    });
  }
  centers.forEach((p, i) => {
    if (!isCurrent(i)) return;
    // Zeichen am Kreis: aktueller Zustand auch ohne Farbe zu erkennen
    const x = p.x + R * 0.72;
    const y = p.y - R * 0.72;
    g.beginPath();
    g.arc(x, y, 7, 0, Math.PI * 2);
    g.fillStyle = cur;
    g.fill();
    g.strokeStyle = th.bg;
    g.lineWidth = 1.5;
    g.stroke();
  });
  g.restore();
}
