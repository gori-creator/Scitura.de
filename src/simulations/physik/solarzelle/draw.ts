/**
 * Zeichnungen: Schaltzeichen nach DIN EN 60617 (Widerstand als Rechteck), Solarmodule,
 * Stromschaltungen und Kennliniendiagramme.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, dot, label, mainColor, polyline, text, warnColor, type Axes, type View } from './common';

/** Werte eines Arbeitspunkts, so gerundet, wie sie angezeigt werden. */
export interface Shown {
  U: string;
  I: string;
  P: string;
}

export const decimals = (dach: boolean): { U: number; I: number; P: number } => (dach ? { U: 1, I: 2, P: 1 } : { U: 2, I: 3, P: 2 });

const round = (x: number, d: number): number => Math.round(x * 10 ** d + 1e-9) / 10 ** d;

/** Spannung, Strom und Leistung; die Leistung entsteht aus den gerundeten Werten. */
export function shown(v: Pick<View, 'fmt'>, p: { U: number; I: number }, dach: boolean): Shown {
  const d = decimals(dach);
  const U = round(p.U, d.U);
  const I = round(p.I, d.I);
  return { U: v.fmt.fixed(U, d.U), I: v.fmt.fixed(I, d.I), P: v.fmt.fixed(round(U * I, d.P), d.P) };
}

/* ---------------- Schaltzeichen ---------------- */

function ink(v: View, width = 2): CanvasRenderingContext2D {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.text;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return g;
}

export function wire(v: View, pts: readonly (readonly [number, number])[]): void {
  polyline(v, pts, v.th.text, 2);
}

/** Widerstand als Rechteck, waagerecht; mit Pfeil: einstellbar. */
export function resistor(v: View, cx: number, cy: number, variable = false): void {
  const g = ink(v);
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.rect(cx - 22, cy - 9, 44, 18);
  g.fill();
  g.stroke();
  g.restore();
  if (variable) arrow(v, cx - 17, cy + 16, cx + 19, cy - 17, v.th.text, 1.8);
}

/** Messgerät als Kreis mit Buchstaben. */
export function meter(v: View, cx: number, cy: number, letter: 'A' | 'V'): void {
  const g = ink(v);
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.arc(cx, cy, 12, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  text(v, letter, cx, cy + 1, { size: 13, weight: 700, align: 'center', base: 'middle' });
}

/** Solarzelle: Quelle aus langem dünnem und kurzem dickem Strich mit zwei Lichtpfeilen. */
export function solarSymbol(v: View, cx: number, cy: number): void {
  const g = ink(v);
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.rect(cx - 6, cy - 17, 12, 34);
  g.fill();
  g.beginPath();
  g.moveTo(cx - 6, cy - 16);
  g.lineTo(cx - 6, cy + 16);
  g.stroke();
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(cx + 4, cy - 8);
  g.lineTo(cx + 4, cy + 8);
  g.stroke();
  g.restore();
  for (const k of [0, 1]) arrow(v, cx - 34 + k * 9, cy - 30, cx - 18 + k * 9, cy - 15, warnColor(v), 1.6);
}

/** Diode (Bypass), senkrecht gedacht waagerecht: Dreieck mit Strich. */
export function diode(v: View, cx: number, cy: number, on: boolean): void {
  const col = on ? badColor(v) : v.th.text;
  const g = v.g;
  g.save();
  g.strokeStyle = col;
  g.fillStyle = on ? col : v.th.bg;
  g.lineWidth = on ? 2.4 : 1.8;
  g.beginPath();
  g.moveTo(cx - 6, cy - 7);
  g.lineTo(cx + 6, cy);
  g.lineTo(cx - 6, cy + 7);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(cx + 6, cy - 8);
  g.lineTo(cx + 6, cy + 8);
  g.stroke();
  g.restore();
}

/** Punkte, die den Strom (technische Stromrichtung) entlang eines Leiters zeigen. */
export function flowDots(v: View, pts: readonly (readonly [number, number])[], phase: number, strength: number): void {
  if (strength <= 0) return;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const gap = 26;
  for (let s = (phase * gap) % gap; s < total; s += gap) {
    let rest = s;
    let i = 0;
    while (rest > seg[i]!) rest -= seg[i++]!;
    const [x1, y1] = pts[i]!;
    const [x2, y2] = pts[i + 1]!;
    const t = seg[i] ? rest / seg[i]! : 0;
    dot(v, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2 + strength * 1.5, warnColor(v));
  }
}

/* ---------------- Solarmodul ---------------- */

export interface ModuleDraw {
  cols: number;
  rows: number;
  /** Helligkeit 0 … 1 (Bestrahlung). */
  light: number;
  /** Anteil des abgedeckten Lichts je Spalte (0 … 1). */
  shade?: (col: number) => number;
}

/** Ein Modul von vorn: Rahmen, Zellen und dunkle Schattenfelder. */
export function moduleArt(v: View, r: Rect, o: ModuleDraw): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.35 : 0.16);
  g.fillRect(r.x, r.y, r.w, r.h);
  const cw = (r.w - 6) / o.cols;
  const ch = (r.h - 6) / o.rows;
  for (let c = 0; c < o.cols; c++) {
    const s = o.shade?.(c) ?? 0;
    for (let row = 0; row < o.rows; row++) {
      const x = r.x + 3 + c * cw;
      const y = r.y + 3 + row * ch;
      g.fillStyle = withAlpha(mainColor(v), 0.25 + 0.65 * o.light);
      g.fillRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
      if (s > 0) {
        g.fillStyle = withAlpha(v.th.dark ? '#000000' : v.th.text, 0.25 + 0.55 * s);
        g.fillRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
      }
    }
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
}

/* ---------------- Diagramme ---------------- */

/** Kurve aus Weltkoordinaten, auf die Fläche der Achsen beschnitten. */
export function curve(v: View, a: Axes, pts: readonly (readonly [number, number])[], color: string, width = 2.4, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.area.x - 1, a.area.y - 2, a.area.w + 4, a.area.h + 3);
  g.clip();
  polyline(
    v,
    pts.map(([x, y]) => [a.x(x), a.y(y)] as [number, number]),
    color,
    width,
    dash,
  );
  g.restore();
}

/** Legende in einer Zeile rechts oben in der Karte. */
export function legend(v: View, r: Rect, items: readonly { text: string; color: string; dash?: boolean }[]): void {
  let x = r.x + r.w - 10;
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]!;
    const g = v.g;
    g.save();
    g.font = `600 12px ${v.th.font}`;
    const w = g.measureText(it.text).width;
    g.restore();
    x -= w;
    label(v, it.text, x, r.y + 26, { color: v.th.text });
    polyline(v, [[x - 22, r.y + 26], [x - 5, r.y + 26]], it.color, 3, it.dash ? [5, 3] : []);
    x -= 36;
  }
}
