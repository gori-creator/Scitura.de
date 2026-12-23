/** Kurven über der Zeit: Achsen mit glatten Teilstrichen, Legende, Punkte, Marken. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';

export interface Series {
  points: readonly (readonly [number, number])[];
  color: string;
  label: string;
  dash?: boolean;
  /** Punkte an jeder Stelle; `only`: ohne Linie. */
  dots?: boolean | 'only';
  /** Treppe: Der Wert gilt bis zum nächsten. */
  bars?: boolean;
}
export interface ChartOptions {
  x: string;
  y: string;
  xMax: number;
  /** Feste Obergrenze; sonst aus den Werten. */
  yMax?: number;
  /** Waagerechte Linie mit Beschriftung. */
  level?: { y: number; label: string } | null;
  /** Werte über `yMax` abschneiden statt die Achse zu dehnen. */
  clip?: boolean;
  /** Senkrechte Linie. */
  at?: number | null;
}
/** Teilstrichabstand 1, 2 oder 5 mal Zehnerpotenz für höchstens `n` Abschnitte. */
export function niceStep(span: number, n: number): number {
  const raw = Math.max(1e-9, span) / Math.max(1, n);
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1.0001 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}
export interface Range {
  min: number;
  max: number;
  step: number;
}
/** Achsenbereich mit glatten Grenzen; die Null gehört immer dazu. */
export function axis(values: readonly number[], n: number, fixed?: number): Range {
  const ok = values.filter(Number.isFinite);
  const hi = Math.max(0, fixed ?? Math.max(0, ...ok));
  const lo = Math.min(0, ...ok);
  const step = niceStep(hi - lo || 1, n);
  return { min: Math.floor(lo / step + 1e-9) * step, max: Math.max(step, Math.ceil(hi / step - 1e-9) * step), step };
}

export function drawChart(v: View, r: Rect, list: readonly Series[], o: ChartOptions): void {
  const g = v.g;
  // Legende: umbrechen, wenn sie nicht in eine Zeile passt
  let lx = r.x;
  let ly = r.y + 10;
  for (const s of list) {
    const w = 26 + measure(v, s.label, 12) + 14;
    if (lx > r.x && lx + w > r.x + r.w + 10) {
      lx = r.x;
      ly += 17;
    }
    drawKey(v, lx, ly - 4, s);
    text(v, s.label, lx + 25, ly, { size: 12 });
    lx += w;
  }
  const top = ly + (o.y ? 30 : 16);
  const h = r.y + r.h - top - 32;
  if (h < 20 || r.w < 80) return;
  const all = list.flatMap((s) => s.points.map((p) => p[1]));
  if (o.level) all.push(o.level.y);
  if (!all.length) {
    text(v, '?', r.x + r.w / 2, top + h / 2, { size: 26, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const ay = axis(o.clip && o.yMax ? all.map((y) => Math.min(o.yMax!, Math.max(0, y))) : all, Math.max(2, Math.floor(h / 34)), o.yMax);
  const ticks: number[] = [];
  for (let y = ay.min; y <= ay.max + ay.step / 2; y += ay.step) ticks.push(y);
  const lab = (y: number) => v.fmt.num(y, ay.step < 1 ? 1 : 0);
  const left = r.x + Math.max(...ticks.map((y) => measure(v, lab(y), 11.5))) + 8;
  const w = r.x + r.w - 8 - left;
  const px = (x: number) => left + (x / o.xMax) * w;
  const py = (y: number) => top + h - ((y - ay.min) / (ay.max - ay.min)) * h;
  g.save();
  g.lineWidth = 1;
  for (const y of ticks) {
    g.strokeStyle = withAlpha(v.th.text, Math.abs(y) < 1e-9 ? 0.5 : 0.12);
    g.beginPath();
    g.moveTo(left, py(y));
    g.lineTo(left + w, py(y));
    g.stroke();
    text(v, lab(y), left - 6, py(y), { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  const sx = niceStep(o.xMax, Math.max(2, Math.floor(w / 44)));
  for (let x = 0; x <= o.xMax + 1e-6; x += sx) {
    g.strokeStyle = withAlpha(v.th.text, x === 0 ? 0.5 : 0.08);
    g.beginPath();
    g.moveTo(px(x), top);
    g.lineTo(px(x), top + h);
    g.stroke();
    text(v, v.fmt.num(x, 1), px(x), top + h + 14, { size: 11.5, align: 'center', color: v.th.muted });
  }
  if (o.y) text(v, o.y, r.x, top - 13, { size: 11.5, color: v.th.muted });
  text(v, o.x, left + w, top + h + 28, { size: 11.5, align: 'right', color: v.th.muted });
  g.beginPath();
  g.rect(left - 6, top - 6, w + 12, h + 12);
  g.clip();
  if (o.level) {
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.setLineDash([2, 4]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(left, py(o.level.y));
    g.lineTo(left + w, py(o.level.y));
    g.stroke();
    // Ganz oben steht die Beschriftung unter der Linie
    const below = py(o.level.y) - top < 16;
    text(v, o.level.label, left + w - 4, py(o.level.y) + (below ? 15 : -6), { size: 11.5, align: 'right', color: v.th.muted });
  }
  if (o.at !== null && o.at !== undefined) {
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.setLineDash([4, 4]);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(px(o.at), top);
    g.lineTo(px(o.at), top + h);
    g.stroke();
  }
  g.setLineDash([]);
  for (const s of list) {
    g.strokeStyle = s.color;
    g.fillStyle = s.color;
    if (s.bars) {
      const bw = Math.max(1, w / o.xMax - 2);
      g.fillStyle = withAlpha(s.color, 0.55);
      for (const [x, y] of s.points) g.fillRect(px(x) - bw / 2, Math.min(py(0), py(y)), bw, Math.abs(py(y) - py(0)));
      continue;
    }
    if (s.dots !== 'only') {
      g.lineWidth = 2.4;
      g.setLineDash(s.dash ? [7, 5] : []);
      g.beginPath();
      s.points.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y))));
      g.stroke();
      g.setLineDash([]);
    }
    if (s.dots)
      for (const [x, y] of s.points) {
        g.beginPath();
        g.arc(px(x), py(y), s.dots === 'only' ? 4.5 : 3.6, 0, Math.PI * 2);
        if (s.dots === 'only') {
          g.fillStyle = v.th.bg;
          g.fill();
          g.lineWidth = 2;
          g.stroke();
        } else g.fill();
      }
  }
  g.restore();
}
function drawKey(v: View, x: number, y: number, s: Series): void {
  const g = v.g;
  g.save();
  g.strokeStyle = s.color;
  g.fillStyle = s.color;
  g.lineWidth = 2.4;
  if (s.bars) {
    g.fillStyle = withAlpha(s.color, 0.55);
    g.fillRect(x + 2, y - 5, 7, 10);
    g.fillRect(x + 11, y - 2, 7, 7);
  } else if (s.dots === 'only') {
    g.beginPath();
    g.arc(x + 10, y, 4.5, 0, Math.PI * 2);
    g.stroke();
  } else {
    g.setLineDash(s.dash ? [6, 4] : []);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 20, y);
    g.stroke();
    g.setLineDash([]);
    if (s.dots) {
      g.beginPath();
      g.arc(x + 10, y, 3.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
