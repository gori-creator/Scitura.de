/** Gemeinsame Teile der Ansichten: Farben, Meldung, Zeichen, Eingabekästen, Verbindungen, Rechenkreis und Diagramm. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { firingArea, neuronLine, neuronOutput, type Neuron, type PlotBox } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';
import type { PointSet } from './data';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
type HasTheme = Pick<View, 'th'>;
export const mainColor = (v: HasTheme): string => v.th.series[0]!;
export const badColor = (v: HasTheme): string => v.th.series[1]!;
export const okColor = (v: HasTheme): string => v.th.series[2]!;
/** Farbe der Ausgabe 1 (Raute) und 0 (Kreis). */
export const outColor = (v: HasTheme, out: number): string => v.th.series[out ? 3 : 0]!;

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message, minH = 0): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  let size = v.compact ? 13 : 14;
  if (wrap(v, label, w - 20, size, 600).length * size * 1.4 > minH && v.compact) size = 12;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 10);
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
export function titleRow(v: View, s: string, w: number, right = ''): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}
/** Heller Kasten als Untergrund. */
export function panel(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.restore();
}

/** Zeichen einer Ausgabe: Raute für 1, Kreis für 0; hohl = gewünschte, aber nicht erreichte Ausgabe. */
export function marker(v: View, out: number, x: number, y: number, r: number, o: { hollow?: boolean } = {}): void {
  const g = v.g;
  const col = outColor(v, out);
  g.save();
  g.beginPath();
  if (out) {
    const d = r * 1.25;
    g.moveTo(x, y - d);
    g.lineTo(x + d, y);
    g.lineTo(x, y + d);
    g.lineTo(x - d, y);
    g.closePath();
  } else g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = o.hollow ? v.th.bg : col;
  g.fill();
  g.strokeStyle = o.hollow ? col : v.th.bg;
  g.lineWidth = o.hollow ? 2 : 1;
  g.stroke();
  g.restore();
}
/** Legende der beiden Gruppen (Soll); gibt die Breite zurück. */
export function setLegend(v: View, set: PointSet, x: number, y: number): number {
  let cx = x;
  for (const t of [1, 0] as const) {
    marker(v, t, cx + 6, y, 5);
    const name = set.logic ? v.tr(t ? 'legOne' : 'legZero') : (t ? set.one : set.zero)[v.lang];
    text(v, name, cx + 17, y + 0.5, { size: 12, weight: 500, base: 'middle' });
    cx += 17 + measure(v, name, 12, 500) + 12;
  }
  return cx - x;
}

/** Kasten mit Beschriftung und Wert; antippbar, wenn `id` gesetzt ist. */
export function valueBox(v: View, r: Rect, label: string, value: number, o: { id?: string; aria?: string; col?: string; big?: boolean } = {}): void {
  const g = v.g;
  const col = o.col ?? outColor(v, value);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(col, value ? (v.th.dark ? 0.3 : 0.16) : v.th.dark ? 0.1 : 0.04);
  g.fill();
  g.strokeStyle = value ? col : withAlpha(v.th.text, 0.3);
  g.lineWidth = value ? 2.2 : 1.2;
  g.stroke();
  g.restore();
  const vw = o.big ? 0 : 24;
  const mid = r.y + r.h / 2;
  if (label) {
    let size = 13;
    let lines = wrap(v, label, r.w - vw - 14, size, 600);
    while (lines.length * size * 1.2 > r.h - 4 && size > 11) {
      size -= 0.5;
      lines = wrap(v, label, r.w - vw - 14, size, 600);
    }
    lines.slice(0, 3).forEach((ln, k, all) => text(v, ln, r.x + 9, mid + (k - (all.length - 1) / 2) * size * 1.2, { size, weight: 600, base: 'middle' }));
  }
  text(v, v.fmt.num(value, 2), label ? r.x + r.w - 15 : r.x + r.w / 2, mid + 0.5, { size: 17, weight: 700, align: 'center', base: 'middle' });
  if (o.id) v.hit(o.id, r, o.aria ?? label);
}

/** Verbindung mit Gewicht: dick = großer Betrag, gestrichelt = negativ, blass = Eingabe 0. */
export function link(v: View, x0: number, y0: number, x1: number, y1: number, w: number, on: boolean, at = 0.4, label?: string): void {
  const g = v.g;
  const col = w < 0 ? badColor(v) : w > 0 ? okColor(v) : v.th.muted;
  g.save();
  g.strokeStyle = withAlpha(col, on ? 0.95 : 0.35);
  g.lineWidth = Math.max(1, Math.min(7, 1 + Math.abs(w) * 1.8));
  g.setLineDash(w < 0 ? [7, 5] : w === 0 ? [2, 5] : []);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
  const s = label ?? v.fmt.num(w, 2);
  const tw = measure(v, s, 13, 700) + 10;
  const x = x0 + (x1 - x0) * at;
  const y = y0 + (y1 - y0) * at;
  g.save();
  roundRect(g, x - tw / 2, y - 10, tw, 20, 6);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = withAlpha(col, 0.7);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  text(v, s, x, y + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle' });
}

/** Rechenkreis: oben die Summe, unten der Schwellenwert; gefüllt, wenn das Neuron 1 ausgibt. */
export function neuronCircle(v: View, x: number, y: number, r: number, sum: string, s: string, out: number | null, title = ''): void {
  const g = v.g;
  const col = out === null ? v.th.muted : outColor(v, out);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(col, out ? (v.th.dark ? 0.35 : 0.2) : 0.07);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = out ? 3 : 1.8;
  g.stroke();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - r * 0.8, y);
  g.lineTo(x + r * 0.8, y);
  g.stroke();
  g.restore();
  const big = r > 34;
  text(v, `Σ ${sum}`, x, y - r * 0.33, { size: big ? 15 : 12, weight: 700, align: 'center', base: 'middle' });
  text(v, `S ${s}`, x, y + r * 0.36, { size: big ? 13.5 : 11.5, weight: 600, align: 'center', base: 'middle', color: v.th.muted });
  if (title) text(v, title, x, y - r - 8, { size: 12, weight: 700, align: 'center', color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Diagramm mit Trenngerade                                             */
/* ------------------------------------------------------------------ */

export interface PlaneLook {
  /** Hervorgehobener Punkt. */
  selected?: number | null;
  /** Punkte antippbar? */
  tap?: boolean;
  /** Frühere Gerade (gestrichelt). */
  old?: Neuron | null;
  /** Flächen und falsche Punkte verdecken. */
  hidden?: boolean;
  /** Gerade und Flächen weglassen. */
  bare?: boolean;
  /** Sollausgaben weglassen (Zeichnung und Vorlesetext). */
  noTarget?: boolean;
  /** Kleine Zeichnung ohne Achsenzahlen. */
  mini?: boolean;
  /** Eigene Vorhersage statt eines einzelnen Neurons (Netz). */
  predict?: (x: readonly number[]) => number;
  lines?: readonly Neuron[];
}
export const boxOf = (set: Pick<PointSet, 'logic'>): PlotBox => (set.logic ? { x0: -0.4, x1: 1.6, y0: -0.4, y1: 1.6 } : { x0: -0.05, x1: 1.1, y0: -0.05, y1: 1.1 });

export function drawPlane(v: View, r: Rect, set: PointSet, n: Neuron, look: PlaneLook = {}): void {
  const g = v.g;
  const th = v.th;
  const m = look.mini ? 6 : 30;
  const box = boxOf(set);
  const p: Rect = { x: r.x + (look.mini ? 4 : 26), y: r.y + (look.mini ? 4 : 20), w: r.w - (look.mini ? 8 : 32), h: r.h - m - (look.mini ? 2 : 24) };
  const px = (x: number) => p.x + ((x - box.x0) / (box.x1 - box.x0)) * p.w;
  const py = (y: number) => p.y + p.h - ((y - box.y0) / (box.y1 - box.y0)) * p.h;
  const showLine = !look.bare;
  g.save();
  g.beginPath();
  g.rect(p.x, p.y, p.w, p.h);
  g.clip();
  if (showLine && !look.hidden) {
    g.fillStyle = withAlpha(outColor(v, 0), th.dark ? 0.17 : 0.09);
    g.fillRect(p.x, p.y, p.w, p.h);
    const paint = (pts: readonly (readonly [number, number])[], col: string) => {
      if (pts.length < 3) return;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y))));
      g.closePath();
      g.fillStyle = col;
      g.fill();
    };
    if (look.predict) {
      // Netz: Raster statt Vieleck, weil der Bereich ein Streifen ist
      const k = 60;
      g.fillStyle = withAlpha(outColor(v, 1), th.dark ? 0.3 : 0.2);
      g.beginPath();
      for (let i = 0; i < k; i++)
        for (let j = 0; j < k; j++) {
          const x = box.x0 + ((i + 0.5) / k) * (box.x1 - box.x0);
          const y = box.y0 + ((j + 0.5) / k) * (box.y1 - box.y0);
          if (look.predict([x, y])) g.rect(p.x + (i / k) * p.w, p.y + p.h - ((j + 1) / k) * p.h, p.w / k + 0.6, p.h / k + 0.6);
        }
      g.fill();
    } else {
      g.save();
      const area = firingArea(n, box);
      if (area.length > 2) {
        g.beginPath();
        area.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y))));
        g.closePath();
        g.fillStyle = th.bg;
        g.fill();
      }
      g.restore();
      paint(area, withAlpha(outColor(v, 1), th.dark ? 0.3 : 0.2));
    }
  }
  g.strokeStyle = withAlpha(th.text, 0.14);
  g.lineWidth = 1;
  const ticks = set.logic ? [0, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1];
  for (const t of ticks) {
    g.beginPath();
    g.moveTo(px(t), p.y);
    g.lineTo(px(t), p.y + p.h);
    g.moveTo(p.x, py(t));
    g.lineTo(p.x + p.w, py(t));
    g.stroke();
  }
  const line = (q: Neuron, dash: number[], alpha: number, width: number) => {
    const l = neuronLine(q, box);
    if (!l) return;
    g.save();
    g.strokeStyle = withAlpha(th.text, alpha);
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(px(l[0][0]), py(l[0][1]));
    g.lineTo(px(l[1][0]), py(l[1][1]));
    g.stroke();
    g.restore();
  };
  if (showLine) {
    if (look.old) line(look.old, [6, 5], 0.5, 1.6);
    for (const q of look.lines ?? [n]) line(q, [], 0.9, 2.4);
    if (!look.lines && !look.mini) drawArrow(v, n, box, px, py);
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.lineWidth = 1.2;
  g.strokeRect(p.x, p.y, p.w, p.h);
  g.restore();
  if (!look.mini) {
    for (const t of ticks) {
      text(v, v.fmt.num(t, 1), px(t), p.y + p.h + 14, { size: 11.5, align: 'center', color: th.muted });
      text(v, v.fmt.num(t, 1), p.x - 5, py(t) + 0.5, { size: 11.5, align: 'right', base: 'middle', color: th.muted });
    }
    const [a, b] = axisNames(v, set);
    text(v, `${a} →`, p.x + p.w, p.y + p.h + 29, { size: 12, weight: 600, align: 'right', color: th.muted });
    text(v, `↑ ${b}`, r.x + 2, r.y + 12, { size: 12, weight: 600, color: th.muted });
  }
  const size = look.mini ? 5.5 : set.logic ? 9 : 5.5;
  const says = look.predict ?? ((x: readonly number[]) => neuronOutput(n, x));
  set.rows.forEach((row, i) => {
    const x = px(row.x[0]!);
    const y = py(row.x[1]!);
    if (look.selected === i) {
      g.save();
      g.strokeStyle = withAlpha(th.text, 0.85);
      g.lineWidth = 2;
      g.strokeRect(x - size - 6, y - size - 6, 2 * size + 12, 2 * size + 12);
      g.restore();
    }
    if (look.noTarget) {
      g.save();
      g.beginPath();
      g.arc(x, y, size, 0, Math.PI * 2);
      g.fillStyle = th.muted;
      g.fill();
      g.restore();
    } else marker(v, row.t, x, y, size);
    if (showLine && !look.hidden && !look.mini && says(row.x) !== row.t) {
      g.save();
      g.strokeStyle = badColor(v);
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(x, y, size + 5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    if (look.tap) v.hit(`pt-${i}`, { x: x - 23, y: y - 23, w: 46, h: 46 }, look.noTarget ? v.tr('pointPlain', { a: v.fmt.num(row.x[0]!, 2), b: v.fmt.num(row.x[1]!, 2) }) : pointName(v, set, i));
  });
}
/** Pfeil senkrecht zur Geraden, zeigt zur Seite mit Ausgabe 1. */
function drawArrow(v: View, n: Neuron, box: PlotBox, px: (x: number) => number, py: (y: number) => number): void {
  const l = neuronLine(n, box);
  if (!l) return;
  const x = px((l[0][0] + l[1][0]) / 2);
  const y = py((l[0][1] + l[1][1]) / 2);
  const dx = n.w[0]! * (px(1) - px(0));
  const dy = n.w[1]! * (py(1) - py(0));
  // Auf dem Schirm senkrecht zur gezeichneten Geraden
  let ux = -(py(l[1][1]) - py(l[0][1]));
  let uy = px(l[1][0]) - px(l[0][0]);
  if (ux * dx + uy * dy < 0) {
    ux = -ux;
    uy = -uy;
  }
  const len = Math.hypot(ux, uy) || 1;
  const [ex, ey] = [x + (ux / len) * 30, y + (uy / len) * 30];
  const g = v.g;
  g.save();
  g.strokeStyle = outColor(v, 1);
  g.fillStyle = outColor(v, 1);
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(ex, ey);
  g.stroke();
  g.translate(ex, ey);
  g.rotate(Math.atan2(uy, ux));
  g.beginPath();
  g.moveTo(7, 0);
  g.lineTo(-4, -5);
  g.lineTo(-4, 5);
  g.closePath();
  g.fill();
  g.restore();
}
export const axisNames = (v: Tv, set: PointSet): [string, string] => (set.logic ? ['x₁', 'x₂'] : [`${set.inputs[0][v.lang]} x₁`, `${set.inputs[1][v.lang]} x₂`]);
/** „Punkt (0,8 | 0,6), Soll 1“ */
export function pointName(v: Tv, set: PointSet, i: number): string {
  const row = set.rows[i]!;
  return v.tr('point', { a: v.fmt.num(row.x[0]!, 2), b: v.fmt.num(row.x[1]!, 2), t: row.t });
}
