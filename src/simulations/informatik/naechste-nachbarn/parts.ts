/** Gemeinsame Teile der Ansichten: Klassenzeichen, Merkmalsraum mit Punkten, Flächen und Beschriftungen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { pointName, value, type DataSet } from './data';
import { cellCentre, classGrid, GRID, type Cls, type Metric, type Point, type Query, type Scale } from './model';

export const classColor = (v: Pick<View, 'th'>, c: Cls): string => v.th.series[[1, 3, 2][c]!]!;

/** Zeichen der Klasse: Kreis, Dreieck, Quadrat. */
export function marker(v: View, c: Cls, x: number, y: number, r: number, o: { hollow?: boolean } = {}): void {
  const g = v.g;
  const col = classColor(v, c);
  g.save();
  g.beginPath();
  if (c === 0) g.arc(x, y, r, 0, Math.PI * 2);
  else if (c === 1) {
    g.moveTo(x, y - r * 1.3);
    g.lineTo(x + r * 1.2, y + r * 0.85);
    g.lineTo(x - r * 1.2, y + r * 0.85);
    g.closePath();
  } else g.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
  g.fillStyle = o.hollow ? v.th.bg : col;
  g.fill();
  g.strokeStyle = o.hollow ? col : v.th.bg;
  g.lineWidth = o.hollow ? 2 : 1.2;
  g.stroke();
  g.restore();
}
/** Legende der drei Klassen; bricht bei Bedarf um und gibt die Höhe zurück. */
export function legend(v: View, set: DataSet, x: number, y: number, w: number, extra = ''): number {
  let cx = x;
  let cy = y;
  const put = (draw: (x: number, y: number) => void, name: string) => {
    const need = 17 + measure(v, name, 12, 500) + 12;
    if (cx > x && cx + need - 12 > x + w) {
      cx = x;
      cy += 18;
    }
    draw(cx + 6, cy + 8);
    text(v, name, cx + 17, cy + 8.5, { size: 12, weight: 500, base: 'middle' });
    cx += need;
  };
  ([0, 1, 2] as const).forEach((c) => put((a, b) => marker(v, c, a, b, 5), set.classes[c]![v.lang]));
  if (extra) put((a, b) => queryMark(v, a, b, 5), extra);
  return cy - y + 18;
}
/** Zeichen des neuen Punkts: Fadenkreuz mit Fragezeichen-Ring. */
export function queryMark(v: View, x: number, y: number, r = 9): void {
  const g = v.g;
  g.save();
  for (const [w, c] of [
    [4.5, v.th.bg],
    [2.2, v.th.text],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.moveTo(x - r * 1.6, y);
    g.lineTo(x - r * 0.5, y);
    g.moveTo(x + r * 0.5, y);
    g.lineTo(x + r * 1.6, y);
    g.moveTo(x, y - r * 1.6);
    g.lineTo(x, y - r * 0.5);
    g.moveTo(x, y + r * 0.5);
    g.lineTo(x, y + r * 1.6);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Beschriftungen ohne Überlappung                                      */
/* ------------------------------------------------------------------ */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const overlaps = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Abstand eines Punktes zum Rand eines Kastens (innen 0). */
export const boxDistance = (b: Box, x: number, y: number): number => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));
/** Kleine Kästen entlang einer Strecke, als Hindernisse. */
export function lineBoxes(x0: number, y0: number, x1: number, y1: number): Box[] {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / n - 1.5, y: y0 + ((y1 - y0) * i) / n - 1.5, w: 3, h: 3 }));
}
/**
 * Freie Stelle für eine Beschriftung um einen Punkt: erst nah, dann weiter weg.
 * `null`, wenn nichts frei ist (die Tabelle daneben nennt den Punkt trotzdem).
 */
export function freeSpot(x: number, y: number, w: number, h: number, taken: readonly Box[], inside: Box, others: readonly (readonly [number, number])[] = []): Box | null {
  for (const gap of [8, 13, 19, 26])
    for (const [dx, dy] of [
      [1, -1],
      [-1, -1],
      [1, 1],
      [-1, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      const d = dx && dy ? gap * 0.75 : gap;
      const box = { x: x + (dx > 0 ? d : dx < 0 ? -d - w : -w / 2), y: y + (dy > 0 ? d : dy < 0 ? -d - h : -h / 2), w, h };
      if (box.x < inside.x || box.y < inside.y || box.x + box.w > inside.x + inside.w || box.y + box.h > inside.y + inside.h) continue;
      if (taken.some((t) => overlaps(box, t))) continue;
      // Die Beschriftung muss zu ihrem Punkt näher liegen als zu jedem anderen
      const own = boxDistance(box, x, y);
      if (others.every(([ox, oy]) => (ox === x && oy === y) || boxDistance(box, ox, oy) > own + 1)) return box;
    }
  return null;
}

/**
 * Wenn neben dem Punkt nichts frei ist: Beschriftung weiter außen mit einer
 * Führungslinie, die weder Punkte noch Beschriftungen oder Linien schneidet.
 */
export function leaderSpot(x: number, y: number, w: number, h: number, taken: readonly Box[], inside: Box): { box: Box; line: [number, number, number, number] } | null {
  // Eigener Punkt zählt für die Führungslinie nicht als Hindernis
  const obstacles = taken.filter((t) => !(x > t.x && x < t.x + t.w && y > t.y && y < t.y + t.h));
  for (const radius of [24, 28, 34, 40, 47, 54, 62, 70])
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2 - Math.PI / 4;
      const cx = x + radius * Math.cos(a);
      const cy = y + radius * Math.sin(a);
      const box = { x: cx - w / 2, y: cy - h / 2, w, h };
      if (box.x < inside.x || box.y < inside.y || box.x + box.w > inside.x + inside.w || box.y + box.h > inside.y + inside.h) continue;
      if (taken.some((t) => overlaps(box, t))) continue;
      const end = radius - Math.min(w, h) / 2 - 1;
      const line: [number, number, number, number] = [x + 10 * Math.cos(a), y + 10 * Math.sin(a), x + end * Math.cos(a), y + end * Math.sin(a)];
      if (lineBoxes(...line).some((s) => obstacles.some((t) => overlaps(s, t)))) continue;
      return { box, line };
    }
  return null;
}

/* ------------------------------------------------------------------ */
/* Merkmalsraum                                                         */
/* ------------------------------------------------------------------ */

export interface PlotLook {
  set: DataSet;
  points: readonly Point[];
  /** Neuer Punkt. */
  query?: Query | null;
  /** Eingefärbte Fläche: k und Abstandsmaß. */
  region?: { k: number; metric: Metric } | null;
  /** Punkte mit Linie zum neuen Punkt. */
  lines?: readonly number[];
  /** Punkte eingekreist (die k nächsten). */
  rings?: readonly number[];
  /** Punkte mit Namen. */
  names?: readonly number[];
  /** Form gleicher Entfernung: Radius in Vergleichseinheiten. */
  shape?: { key: number; metric: Metric; scale: Scale } | null;
  /** Testpunkte (hohl). */
  test?: readonly Point[];
  /** Antippbar; die ID ist `pt-<Nummer>`. */
  tap?: boolean;
  selected?: number | null;
  /** Ohne Achsenbeschriftung. */
  mini?: boolean;
}
export interface Frame {
  /** Innere Zeichenfläche (quadratisch). */
  p: Box;
  px: (i: number) => number;
  py: (i: number) => number;
  /** Rasterwert zu einer Stelle der Zeichenfläche. */
  at: (px: number, py: number) => Query;
}
/** Zellen je Seite der eingefärbten Fläche. */
export const CELLS = 50;
let cache: { key: string; grid: Uint8Array } | null = null;
export function cachedGrid(points: readonly Point[], k: number, metric: Metric): Uint8Array {
  const key = `${k}${metric}${points.map((p) => `${p.x},${p.y},${p.c}`).join(';')}`;
  if (cache?.key !== key) cache = { key, grid: classGrid(points, k, metric, CELLS) };
  return cache.grid;
}

/** Größtes Quadrat mit Achsen, mittig in `r`. */
export function frameOf(r: Rect, mini = false): Frame {
  const [left, bottom, top] = mini ? [2, 2, 2] : [40, 36, 20];
  const side = Math.max(40, Math.min(r.w - left - 6, r.h - bottom - top));
  const p = { x: r.x + left + (r.w - left - 6 - side) / 2, y: r.y + top, w: side, h: side };
  return {
    p,
    px: (i) => p.x + (i / GRID) * p.w,
    py: (i) => p.y + p.h - (i / GRID) * p.h,
    at: (x, y) => ({ x: ((x - p.x) / p.w) * GRID, y: ((p.y + p.h - y) / p.h) * GRID }),
  };
}

function drawRegion(v: View, f: Frame, points: readonly Point[], k: number, metric: Metric): void {
  const g = v.g;
  const grid = cachedGrid(points, k, metric);
  const s = f.p.w / CELLS;
  g.save();
  for (let row = 0; row < CELLS; row++)
    for (let col = 0; col < CELLS; col++) {
      const c = grid[row * CELLS + col]! as Cls;
      const centre = cellCentre(col, row, CELLS);
      const x = f.px(centre.x) - s / 2;
      const y = f.py(centre.y) - s / 2;
      g.fillStyle = withAlpha(classColor(v, c), v.th.dark ? 0.24 : 0.17);
      g.fillRect(x, y, s + 0.6, s + 0.6);
      // Muster je Klasse, damit die Flächen nicht nur an der Farbe zu erkennen sind
      if (row % 2 === 0 && col % 2 === 0 && c !== 0) {
        g.strokeStyle = g.fillStyle = withAlpha(v.th.text, 0.34);
        g.lineWidth = 1;
        if (c === 1) {
          g.beginPath();
          g.moveTo(x, y + s);
          g.lineTo(x + s, y);
          g.stroke();
        } else g.fillRect(x + s / 2 - 1, y + s / 2 - 1, 2, 2);
      }
    }
  // Grenze: Kanten zwischen Zellen verschiedener Klassen
  g.strokeStyle = withAlpha(v.th.text, 0.75);
  g.lineWidth = 1.5;
  g.beginPath();
  for (let row = 0; row < CELLS; row++)
    for (let col = 0; col < CELLS; col++) {
      const c = grid[row * CELLS + col];
      const x = f.p.x + col * s;
      const y = f.p.y + f.p.h - row * s;
      if (col + 1 < CELLS && grid[row * CELLS + col + 1] !== c) {
        g.moveTo(x + s, y);
        g.lineTo(x + s, y - s);
      }
      if (row + 1 < CELLS && grid[(row + 1) * CELLS + col] !== c) {
        g.moveTo(x, y - s);
        g.lineTo(x + s, y - s);
      }
    }
  g.stroke();
  g.restore();
}

/** Linie gleicher Entfernung: Kreis oder Raute, bei ungleichen Gewichten gestaucht. */
function drawShape(v: View, f: Frame, q: Query, s: NonNullable<PlotLook['shape']>): void {
  const g = v.g;
  const { wx, wy } = { n: { wx: 1, wy: 1 }, g: { wx: 50, wy: 1 }, kg: { wx: 1, wy: 20 } }[s.scale];
  const radius = s.metric === 'm' ? s.key : Math.sqrt(s.key);
  const rx = ((radius / wx) * f.p.w) / GRID;
  const ry = ((radius / wy) * f.p.h) / GRID;
  const x = f.px(q.x);
  const y = f.py(q.y);
  g.save();
  g.beginPath();
  g.rect(f.p.x, f.p.y, f.p.w, f.p.h);
  g.clip();
  g.beginPath();
  if (s.metric === 'e') g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  else {
    g.moveTo(x + rx, y);
    g.lineTo(x, y - ry);
    g.lineTo(x - rx, y);
    g.lineTo(x, y + ry);
    g.closePath();
  }
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.18 : 0.1);
  g.fill();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

export function drawPlot(v: View, r: Rect, look: PlotLook): Frame {
  const g = v.g;
  const th = v.th;
  const f = frameOf(r, look.mini);
  const p = f.p;
  const [fx, fy] = look.set.features;
  if (look.region) drawRegion(v, f, look.points, look.region.k, look.region.metric);
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.1);
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 10; i < GRID; i += 10) {
    g.moveTo(f.px(i), p.y);
    g.lineTo(f.px(i), p.y + p.h);
    g.moveTo(p.x, f.py(i));
    g.lineTo(p.x + p.w, f.py(i));
  }
  g.stroke();
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.strokeRect(p.x, p.y, p.w, p.h);
  g.restore();
  if (!look.mini) {
    for (let i = 0; i <= GRID; i += p.w < 220 ? 20 : 10) {
      text(v, v.fmt.num(value(fx, i), fx.digits), f.px(i), p.y + p.h + 15, { size: 12, align: 'center', color: th.muted });
      text(v, v.fmt.num(value(fy, i), fy.digits), p.x - 5, f.py(i) + 0.5, { size: 12, align: 'right', base: 'middle', color: th.muted });
    }
    const name = (x: typeof fx) => `${x.name[v.lang]}${x.unit[v.lang] ? ` in ${x.unit[v.lang]}` : ''}`;
    text(v, `${name(fx)} →`, p.x + p.w, p.y + p.h + 31, { size: 12, weight: 600, align: 'right', color: th.muted });
    text(v, `↑ ${name(fy)}`, Math.max(r.x, p.x - 34), p.y - 7, { size: 12, weight: 600, color: th.muted });
  }
  const q = look.query;
  if (look.shape && q) drawShape(v, f, q, look.shape);
  const size = look.mini ? 3.5 : p.w < 300 ? 4.5 : 6;
  if (q) {
    g.save();
    g.strokeStyle = withAlpha(th.text, 0.5);
    g.lineWidth = 1.2;
    for (const i of look.lines ?? []) {
      const n = look.points[i]!;
      g.beginPath();
      g.moveTo(f.px(q.x), f.py(q.y));
      g.lineTo(f.px(n.x), f.py(n.y));
      g.stroke();
    }
    g.restore();
  }
  look.test?.forEach((t) => marker(v, t.c, f.px(t.x), f.py(t.y), size - 1, { hollow: true }));
  look.points.forEach((n, i) => {
    const x = f.px(n.x);
    const y = f.py(n.y);
    marker(v, n.c, x, y, size);
    if (look.rings?.includes(i) || look.selected === i) {
      g.save();
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.setLineDash(look.selected === i ? [3, 3] : []);
      g.beginPath();
      g.arc(x, y, size + 4.5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    if (look.tap) v.hit(`pt-${i}`, { x: x - 14, y: y - 14, w: 28, h: 28 }, v.tr('pointLabel', { n: pointName(i), a: v.fmt.num(value(fx, n.x), fx.digits), b: v.fmt.num(value(fy, n.y), fy.digits), c: look.set.classes[n.c][v.lang] }));
  });
  if (q) queryMark(v, f.px(q.x), f.py(q.y), look.mini ? 6 : 9);
  if (look.names?.length) {
    // Mit Ring braucht ein Punkt mehr Platz: Der Buchstabe soll neben dem Ring stehen, nicht darauf
    const taken: Box[] = look.points.map((n, i) => {
      const d = look.rings?.includes(i) ? size + 5 : size + 1;
      return { x: f.px(n.x) - d, y: f.py(n.y) - d, w: 2 * d, h: 2 * d };
    });
    if (q) {
      taken.push({ x: f.px(q.x) - 14, y: f.py(q.y) - 14, w: 28, h: 28 });
      for (const i of look.lines ?? []) taken.push(...lineBoxes(f.px(q.x), f.py(q.y), f.px(look.points[i]!.x), f.py(look.points[i]!.y)));
    }
    const all = look.points.map((n) => [f.px(n.x), f.py(n.y)] as const);
    for (const i of look.names) {
      const n = look.points[i]!;
      const s = pointName(i);
      const w = measure(v, s, 12, 700) + 4;
      const near = freeSpot(f.px(n.x), f.py(n.y), w, 14, taken, p, all);
      const far = near ? null : leaderSpot(f.px(n.x), f.py(n.y), w, 14, taken, p);
      const box = near ?? far?.box;
      if (!box) continue;
      taken.push(box);
      g.save();
      if (far) {
        const [x0, y0, x1, y1] = far.line;
        taken.push(...lineBoxes(x0, y0, x1, y1));
        g.strokeStyle = th.text;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
      g.fillStyle = withAlpha(th.bg, 0.88);
      g.fillRect(box.x, box.y, box.w, box.h);
      g.restore();
      text(v, s, box.x + box.w / 2, box.y + box.h / 2 + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle' });
    }
  }
  return f;
}
