/**
 * Bausteine mehrerer Ansichten: Meldung, Textfeld in Festbreite, Säulendiagramm
 * der Häufigkeiten mit Marken für die Sprache, Liste mit Balken.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, wrap, type View } from './common';

export type Tone = 'info' | 'ok' | 'no';

export const textColor = (v: View): string => v.th.series[0]!;
export const cipherColor = (v: View): string => v.th.series[3]!;
export const refColor = (v: View): string => v.th.series[1]!;

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone = 'info', minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : '') + s;
  const size = v.compact ? 13 : 13.5;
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

/** Text in Festbreite mit farbiger Kante; gibt die Höhe zurück. */
export function textBlock(v: View, x: number, y: number, w: number, s: string, color: string, o: { size?: number; maxLines?: number; done?: number } = {}): number {
  const size = o.size ?? 14;
  const lh = Math.round(size * 1.45);
  // Folgen ohne Leerzeichen (Gegenmittel) zeichenweise teilen
  const fit = Math.max(8, Math.floor((w - 22) / measure(v, 'M', size, 700, true)));
  const broken = s.replace(new RegExp(`[^ ]{${fit},}`, 'g'), (word) => word.match(new RegExp(`.{1,${fit}}`, 'g'))!.join(' '));
  const all = wrap(v, broken, w - 22, size, 700, true);
  const lines = all.slice(0, o.maxLines ?? 6);
  if (all.length > lines.length) lines[lines.length - 1] = `${lines[lines.length - 1]!.replace(/.{2}$/, '')} …`;
  const h = lines.length * lh + 12;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.18 : 0.09);
  g.fill();
  g.fillStyle = color;
  g.fillRect(x, y + 4, 3, h - 8);
  g.restore();
  // Schon gezählte Zeichen (vom Anfang) sind kräftig, der Rest blass
  let left = o.done ?? Infinity;
  lines.forEach((ln, i) => {
    const ty = y + 6 + size + i * lh - 2;
    const head = ln.slice(0, Math.max(0, left));
    text(v, head, x + 12, ty, { size, weight: 700, mono: true });
    if (head.length < ln.length) text(v, ln.slice(head.length), x + 12 + (head ? measure(v, head, size, 700, true) : 0), ty, { size, weight: 700, mono: true, color: v.th.muted });
    left -= ln.length + 1;
  });
  return h;
}

export interface ChartOptions {
  /** Säulenhöhen in Prozent. */
  values: readonly number[];
  /** Marken der Sprache in Prozent (gleiche Länge). */
  marks?: readonly number[] | null;
  labels: readonly string[];
  /** Zweite Beschriftungszeile (z. B. Geheimbuchstaben). */
  labels2?: readonly string[] | null;
  color: string;
  /** Hervorgehobene Säule. */
  active?: number | null;
  max?: number;
  /** Feste Achse in Prozent je Teilstrich. */
  hit?: (i: number, r: Rect) => void;
}

/** Schönes Achsenende: 5, 10, 15, 20, 25, 30, … */
export const niceMax = (values: readonly number[]): number => Math.max(5, Math.ceil(Math.max(0, ...values) / 5) * 5);

/** Säulendiagramm mit Prozentachse; Buchstaben unter den Säulen. */
export function barChart(v: View, r: Rect, o: ChartOptions): void {
  const g = v.g;
  const n = o.values.length;
  const max = o.max ?? niceMax([...o.values, ...(o.marks ?? [])]);
  const left = 34;
  const bottom = o.labels2 ? 34 : n > 40 ? 6 : 18;
  const plot: Rect = { x: r.x + left, y: r.y + 8, w: r.w - left - 2, h: r.h - 8 - bottom };
  const yOf = (p: number) => plot.y + plot.h - (plot.h * Math.min(max, p)) / max;
  const step = max > 30 ? 10 : max > 10 ? 5 : max > 5 ? 2 : 1;
  g.save();
  g.lineWidth = 1;
  for (let p = 0; p <= max + 1e-9; p += step) {
    g.strokeStyle = withAlpha(v.th.text, p === 0 ? 0.45 : 0.12);
    g.beginPath();
    g.moveTo(plot.x, yOf(p));
    g.lineTo(plot.x + plot.w, yOf(p));
    g.stroke();
    text(v, `${p}${v.lang === 'en' ? '%' : ' %'}`, plot.x - 4, yOf(p), { size: 11, align: 'right', base: 'middle', color: v.th.muted });
  }
  const cw = plot.w / n;
  o.values.forEach((val, i) => {
    const bx = plot.x + i * cw + (cw > 6 ? 1.5 : 0);
    const bw = Math.max(1, cw - (cw > 6 ? 3 : 0.5));
    if (val > 0) {
      g.fillStyle = withAlpha(o.color, i === o.active ? 1 : 0.72);
      g.fillRect(bx, yOf(val), bw, plot.y + plot.h - yOf(val));
    }
    const m = o.marks?.[i];
    if (m !== undefined) {
      g.strokeStyle = refColor(v);
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(bx - 1, yOf(m));
      g.lineTo(bx + bw + 1, yOf(m));
      g.stroke();
      g.lineWidth = 1;
    }
    const lx = plot.x + (i + 0.5) * cw;
    if (n <= 40) {
      text(v, o.labels[i] ?? '', lx, plot.y + plot.h + 14, { size: Math.min(13, Math.max(11, cw * 0.8)), weight: i === o.active ? 700 : 400, align: 'center', mono: true });
      if (o.labels2) text(v, o.labels2[i] ?? '', lx, plot.y + plot.h + 29, { size: Math.min(13, Math.max(11, cw * 0.8)), weight: 700, align: 'center', mono: true, color: cipherColor(v) });
    }
    o.hit?.(i, { x: plot.x + i * cw, y: plot.y, w: cw, h: plot.h + bottom });
  });
  g.restore();
}

/** Legende: Säulenfarbe und Strich der Sprache. Gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, bar: string, color: string, mark: string | null): number {
  const g = v.g;
  const one = measure(v, bar, 12, 600) + 18;
  const two = mark ? measure(v, mark, 12, 600) + 24 : 0;
  const stacked = one + two + 14 > w;
  g.save();
  g.fillStyle = color;
  g.fillRect(x, y + 3, 12, 11);
  g.restore();
  text(v, bar, x + 18, y + 13, { size: 12, weight: 600, color: v.th.muted });
  if (mark) {
    const mx = stacked ? x : x + one + 16;
    const my = stacked ? y + 18 : y;
    g.save();
    g.strokeStyle = refColor(v);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(mx, my + 9);
    g.lineTo(mx + 14, my + 9);
    g.stroke();
    g.restore();
    text(v, mark, mx + 20, my + 13, { size: 12, weight: 600, color: v.th.muted });
  }
  return stacked ? 36 : 18;
}

/** Rangliste mit waagerechten Balken: Eintrag, Balken, Anzahl. */
export function rankList(v: View, r: Rect, items: readonly { item: string; n: number }[], color: string, rowH: number): void {
  const g = v.g;
  const max = Math.max(1, ...items.map((i) => i.n));
  const lw = Math.max(36, ...items.map((i) => measure(v, i.item, 13.5, 700, true) + 10));
  items.forEach((it, k) => {
    const y = r.y + k * rowH;
    text(v, it.item, r.x, y + rowH / 2, { size: 13.5, weight: 700, mono: true, base: 'middle' });
    const bw = Math.max(3, ((r.w - lw - 34) * it.n) / max);
    g.save();
    roundRect(g, r.x + lw, y + 3, bw, rowH - 6, 3);
    g.fillStyle = withAlpha(color, 0.7);
    g.fill();
    g.restore();
    text(v, `${it.n}×`, r.x + lw + bw + 5, y + rowH / 2, { size: 12, base: 'middle', color: v.th.muted });
  });
}
