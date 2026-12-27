/** Karte der Punkte, Legende, Liniendiagramm und Fotoreihe. Beschriftungen stehen nur außerhalb der Zeichenfläche. */
import { withAlpha, type Rect } from '../../../sim-core';
import { count } from '../../../sim-core/info';
import { centre, dot, groupColor, measure, text, wrap, type View } from './common';
import type { Pt } from './model';

export interface MapOptions {
  points: readonly Pt[];
  labels: readonly number[] | null;
  centers?: readonly Pt[] | null;
  /** Zentren vor dem Verschieben: gestrichelt, mit Weg zum neuen Ort. */
  before?: readonly Pt[] | null;
  /** Strecke von jedem Punkt zu seinem Zentrum. */
  spokes?: boolean;
  /** Punkte mit diesen Nummern bekommen einen Ring (gerade gewechselt). */
  ring?: ReadonlySet<number>;
  range: readonly [number, number, number, number];
  /** Namen der Achsen (außerhalb der Fläche); fehlt bei kleinen Karten. */
  axes?: readonly [string, string];
  /** Gleicher Maßstab auf beiden Achsen. */
  square?: boolean;
  /** Tippfläche mit dieser Kennung anlegen. */
  tap?: string;
}

export interface MapGeometry {
  plot: Rect;
  px: (x: number) => number;
  py: (y: number) => number;
}

/** Lage der Zeichenfläche in einer Karte. */
export function mapGeometry(r: Rect, o: Pick<MapOptions, 'range' | 'axes' | 'square'>): MapGeometry {
  const named = !!o.axes;
  let plot: Rect = named ? { x: r.x + 26, y: r.y + 20, w: r.w - 34, h: r.h - 52 } : { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 6 };
  if (o.square) {
    const s = Math.min(plot.w, plot.h);
    plot = { x: plot.x + (plot.w - s) / 2, y: plot.y + (plot.h - s) / 2, w: s, h: s };
  }
  const [x0, x1, y0, y1] = o.range;
  return {
    plot,
    px: (x) => plot.x + ((x - x0) / (x1 - x0)) * plot.w,
    py: (y) => plot.y + plot.h - ((y - y0) / (y1 - y0)) * plot.h,
  };
}

export function drawMap(v: View, r: Rect, o: MapOptions): MapGeometry {
  const geo = mapGeometry(r, o);
  const { plot: p, px, py } = geo;
  const g = v.g;
  const th = v.th;
  const small = !o.axes;
  const [x0, x1, y0, y1] = o.range;
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.04 : 0.02);
  g.fillRect(p.x, p.y, p.w, p.h);
  g.strokeStyle = withAlpha(th.text, 0.1);
  g.lineWidth = 1;
  g.beginPath();
  for (const t of [0.25, 0.5, 0.75]) {
    g.moveTo(p.x + t * p.w, p.y);
    g.lineTo(p.x + t * p.w, p.y + p.h);
    g.moveTo(p.x, p.y + t * p.h);
    g.lineTo(p.x + p.w, p.y + t * p.h);
  }
  g.stroke();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.strokeRect(p.x, p.y, p.w, p.h);
  g.restore();
  if (o.axes) {
    for (const t of [0, 0.5, 1]) {
      const x = x0 + t * (x1 - x0);
      const y = y0 + t * (y1 - y0);
      text(v, v.fmt.num(x, 1), px(x), p.y + p.h + 14, { size: 12, align: 'center', color: th.muted });
      text(v, v.fmt.num(y, 1), p.x - 4, py(y) + (t === 1 ? 6 : t === 0 ? -4 : 0), { size: 12, align: 'right', base: 'middle', color: th.muted });
    }
    text(v, `${o.axes[0]} →`, p.x + p.w, p.y + p.h + 29, { size: 12, weight: 600, align: 'right', color: th.muted });
    text(v, `↑ ${o.axes[1]}`, Math.max(r.x, p.x - 22), p.y - 7, { size: 12, weight: 600, color: th.muted });
  }
  const size = small ? Math.max(3, Math.min(4.5, p.w / 40)) : Math.max(5, Math.min(7, p.w / 55));
  const { centers, labels } = o;
  if (o.spokes && centers && labels) {
    o.points.forEach((q, i) => {
      const c = centers[labels[i]!]!;
      g.save();
      g.strokeStyle = withAlpha(groupColor(v, labels[i]!), 0.4);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(px(q[0]!), py(q[1]!));
      g.lineTo(px(c[0]!), py(c[1]!));
      g.stroke();
      g.restore();
    });
  }
  o.points.forEach((q, i) => {
    dot(v, labels ? labels[i]! : -1, px(q[0]!), py(q[1]!), size);
    if (o.ring?.has(i)) {
      g.save();
      g.strokeStyle = th.text;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(px(q[0]!), py(q[1]!), size + 5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  });
  if (centers) {
    const big = small ? size * 2 : size * 1.9;
    o.before?.forEach((b, i) => {
      const c = centers[i]!;
      const from: [number, number] = [px(b[0]!), py(b[1]!)];
      const to: [number, number] = [px(c[0]!), py(c[1]!)];
      const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (len < 2) return;
      g.save();
      g.strokeStyle = groupColor(v, i);
      g.lineWidth = 1.6;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.arc(from[0], from[1], big * 0.8, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = th.text;
      g.beginPath();
      g.moveTo(from[0], from[1]);
      g.lineTo(to[0], to[1]);
      if (len > big + 8) {
        const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
        const tip = [to[0] - Math.cos(a) * (big + 2), to[1] - Math.sin(a) * (big + 2)] as const;
        for (const s of [-0.5, 0.5]) {
          g.moveTo(tip[0], tip[1]);
          g.lineTo(tip[0] - Math.cos(a + s) * 8, tip[1] - Math.sin(a + s) * 8);
        }
      }
      g.stroke();
      g.restore();
    });
    centers.forEach((c, i) => centre(v, i, px(c[0]!), py(c[1]!), big));
  }
  if (o.tap) v.hit(o.tap, p);
  return geo;
}

/**
 * Legende: Zeichen, Gruppenname und Anzahl; antippbar, wenn `active` gesetzt ist.
 * Gibt die belegte Höhe zurück.
 */
export function legend(v: View, x: number, y: number, w: number, counts: readonly (number | string)[], active: number | null = null): number {
  const n = counts.length;
  const cols = Math.max(1, Math.min(n, Math.floor(w / 112)));
  const cw = (w - (cols - 1) * 4) / cols;
  const h = active === null ? 22 : 34;
  counts.forEach((c, i) => {
    const r: Rect = { x: x + (i % cols) * (cw + 4), y: y + Math.floor(i / cols) * (h + 4), w: cw, h };
    if (active !== null) {
      const on = i === active;
      v.g.save();
      v.g.strokeStyle = on ? groupColor(v, i) : withAlpha(v.th.text, 0.2);
      v.g.lineWidth = on ? 2.4 : 1;
      v.g.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      v.g.restore();
      v.hit(`sel-${i + 1}`, r, v.tr('groupAria', { g: i + 1, n: count(c, v.tr('pointOne'), v.tr('pointMany')) }));
    }
    dot(v, i, r.x + 12, r.y + r.h / 2, 6);
    const label = v.tr('groupShort', { g: i + 1, n: c });
    text(v, label, r.x + 24, r.y + r.h / 2 + 0.5, { size: 12.5, weight: 600, base: 'middle' });
  });
  return Math.ceil(n / cols) * (h + 4);
}

export interface Series {
  values: readonly number[];
  /** Beschriftung unter jeder Stelle. */
  ticks: readonly string[];
  /** Hervorgehobene Stelle. */
  at: number;
  /** Nur bis zu dieser Stelle zeichnen. */
  upto?: number;
  /** Werte über den Punkten anschreiben (wenn Platz ist). */
  labels?: boolean;
  head: string;
  foot: string;
  tapPrefix?: string;
}

/** Liniendiagramm mit gleich breiten Spalten. */
export function drawSeries(v: View, r: Rect, s: Series): void {
  const g = v.g;
  const th = v.th;
  const n = s.ticks.length;
  const p: Rect = { x: r.x + 6, y: r.y + 34, w: r.w - 12, h: r.h - 68 };
  const top = Math.max(1e-9, ...s.values);
  const cw = p.w / n;
  const px = (i: number) => p.x + (i + 0.5) * cw;
  const py = (val: number) => p.y + p.h - (val / top) * p.h;
  text(v, s.head, r.x, r.y + 12, { size: 12.5, weight: 700, color: th.muted });
  g.save();
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.22 : 0.11);
  if (s.at >= 0) g.fillRect(p.x + s.at * cw, p.y - 16, cw, p.h + 16);
  g.strokeStyle = withAlpha(th.text, 0.5);
  g.beginPath();
  g.moveTo(p.x, p.y + p.h);
  g.lineTo(p.x + p.w, p.y + p.h);
  g.stroke();
  const upto = Math.min(s.upto ?? n - 1, s.values.length - 1);
  g.strokeStyle = th.series[0]!;
  g.lineWidth = 2.4;
  g.beginPath();
  for (let i = 0; i <= upto; i++) {
    if (i) g.lineTo(px(i), py(s.values[i]!));
    else g.moveTo(px(i), py(s.values[i]!));
  }
  g.stroke();
  g.fillStyle = th.series[0]!;
  for (let i = 0; i <= upto; i++) {
    g.beginPath();
    g.arc(px(i), py(s.values[i]!), i === s.at ? 5 : 3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // Nur so viele Zahlen, wie nebeneinander Platz haben; die gewählte immer
  const widest = Math.max(...s.ticks.map((t) => measure(v, t, 12, 700)));
  const every = Math.max(1, Math.ceil((widest + 6) / cw));
  s.ticks.forEach((t, i) => {
    if (i === s.at || (i % every === 0 && (s.at < 0 || Math.abs(i - s.at) >= every)))
      text(v, t, px(i), p.y + p.h + 15, { size: 12, align: 'center', weight: i === s.at ? 700 : 400, color: th.muted });
    if (s.tapPrefix) v.hit(`${s.tapPrefix}-${i}`, { x: p.x + i * cw, y: p.y - 16, w: cw, h: p.h + 34 }, `${t}: ${v.fmt.num(s.values[i] ?? 0, 1)}`);
  });
  if (s.labels && s.at >= 0 && s.at <= upto) {
    const label = v.fmt.num(s.values[s.at]!, 1);
    const lw = measure(v, label, 12.5, 700);
    text(v, label, Math.max(r.x + lw / 2, Math.min(r.x + r.w - lw / 2, px(s.at))), r.y + 29, { size: 12.5, weight: 700, align: 'center' });
  }
  text(v, s.foot, r.x + r.w, r.y + r.h - 3, { size: 12, align: 'right', color: th.muted });
}

/** Zeilen untereinander; gibt die Höhe zurück. */
export function lines(v: View, list: readonly string[], x: number, y: number, w: number, o: { size?: number; weight?: number; color?: string } = {}): number {
  let h = 0;
  const size = o.size ?? 13;
  for (const s of list) {
    for (const ln of wrap(v, s, w, size, o.weight)) {
      text(v, ln, x, y + h + size, { size, weight: o.weight, color: o.color });
      h += Math.round(size * 1.45);
    }
  }
  return h;
}
