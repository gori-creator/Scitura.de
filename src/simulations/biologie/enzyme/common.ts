/** Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Aufteilung, Diagramm, Legende, verdeckte Flächen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, measure, type BioView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export interface EnzView extends BioView {
  /** Aufgabenmodus: Lösungen verdeckt */
  hide: boolean;
  /** Ziehfläche anmelden; `move` bekommt logische Koordinaten */
  grab: (id: string, r: Rect, move: (x: number, y: number) => void, end?: () => void) => void;
}

export interface Frame {
  narrow: boolean;
  pad: number;
  gap: number;
  /** Innenabstand der Karten */
  inner: number;
}

export function frame(r: Rect): Frame {
  const narrow = r.w < 540 || r.w / r.h < 1.05;
  return narrow ? { narrow, pad: 8, gap: 8, inner: 12 } : { narrow, pad: 12, gap: 12, inner: 14 };
}

/** Kartengrund als Wasser: weicher Verlauf, auf den gezeichnet wird; Inhalt wird auf die Karte beschnitten */
export function fluidCard(v: EnzView, r: Rect, draw: () => void): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  g.fillStyle = fluid(v, r);
  g.fillRect(r.x, r.y, r.w, r.h);
  // Lichtflecken, damit die Flüssigkeit Tiefe bekommt
  for (const [fx, fy, fr] of [
    [0.18, 0.2, 0.42],
    [0.85, 0.7, 0.5],
  ] as const) {
    const rad = Math.max(r.w, r.h) * fr;
    const gr = g.createRadialGradient(r.x + r.w * fx, r.y + r.h * fy, 0, r.x + r.w * fx, r.y + r.h * fy, rad);
    gr.addColorStop(0, withAlpha('#ffffff', v.th.dark ? 0.05 : 0.5));
    gr.addColorStop(1, withAlpha('#ffffff', 0));
    g.fillStyle = gr;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  draw();
  g.restore();
}

export function fluid(v: EnzView, r: Rect): CanvasGradient {
  const c = v.th.series[0]!;
  const base = v.th.dark ? '#0d1420' : '#ffffff';
  const gr = v.g.createLinearGradient(0, r.y, 0, r.y + r.h);
  gr.addColorStop(0, mixColor(c, base, v.th.dark ? 0.86 : 0.92));
  gr.addColorStop(1, mixColor(c, base, v.th.dark ? 0.74 : 0.8));
  return gr;
}

/* ---------- Diagramm ---------- */

export interface Axes {
  left: number;
  right: number;
  top: number;
  bottom: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  invX: (px: number) => number;
}

export interface ChartOptions {
  title: string;
  short?: string;
  accent: string;
  x1: number;
  y1: number;
  xTicks: readonly number[];
  yTicks: readonly number[];
  xLabel: string;
  yLabel: string;
  /** Platz unter den Achsenzahlen, z. B. für eine Farbleiste */
  extraBottom?: number;
  /** Platz unter der Überschrift für eine Legende */
  extraTop?: number;
}

/** Karte mit Überschrift, Gitter, Achsen und Beschriftung */
export function chart(v: EnzView, r: Rect, o: ChartOptions): Axes {
  const g = v.g;
  card(v, r, o.accent);
  const y0 = cardTitle(v, r, o.title, o.accent, o.short) + (o.extraTop ?? 0);
  label(v, o.yLabel, r.x + 14, y0 + 6, { size: 12, color: v.th.muted });
  const left = r.x + 46;
  const right = r.x + r.w - 18;
  const top = y0 + 24;
  const bottom = r.y + r.h - 42 - (o.extraBottom ?? 0);
  const X = (x: number) => left + (x / o.x1) * (right - left);
  const Y = (y: number) => bottom - (y / o.y1) * (bottom - top);
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  // bei wenig Höhe nur jede zweite Zahl, damit sich die Zahlen nicht berühren
  const skip = (bottom - top) / Math.max(1, o.yTicks.length - 1) < 15 ? 2 : 1;
  o.yTicks.forEach((ty, i) => {
    g.beginPath();
    g.moveTo(left, Y(ty));
    g.lineTo(right, Y(ty));
    g.stroke();
    if (i % skip === 0) label(v, v.fmt.num(ty, 1), left - 7, Y(ty), { size: 12, align: 'right', color: v.th.muted });
  });
  for (const tx of o.xTicks) {
    g.beginPath();
    g.moveTo(X(tx), top);
    g.lineTo(X(tx), bottom);
    g.stroke();
    label(v, v.fmt.num(tx, 1), X(tx), bottom + 13, { size: 12, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(left, top - 6);
  g.lineTo(left, bottom);
  g.lineTo(right + 4, bottom);
  g.stroke();
  g.restore();
  label(v, o.xLabel, right, bottom + 30 + (o.extraBottom ?? 0), { size: 12, align: 'right', color: v.th.muted });
  return { left, right, top, bottom, X, Y, invX: (px) => ((px - left) / (right - left)) * o.x1 };
}

/** Funktionskurve, auf die Zeichenfläche beschnitten; optional mit Fläche darunter */
export function curve(v: EnzView, a: Axes, x1: number, f: (x: number) => number, color: string, o: { width?: number; dash?: number[]; fill?: boolean } = {}): void {
  const g = v.g;
  const n = 160;
  g.save();
  g.beginPath();
  g.rect(a.left, a.top - 8, a.right - a.left + 2, a.bottom - a.top + 9);
  g.clip();
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * x1;
    if (i) g.lineTo(a.X(x), a.Y(f(x)));
    else g.moveTo(a.X(x), a.Y(f(x)));
  }
  g.strokeStyle = color;
  g.lineWidth = o.width ?? 2.6;
  g.lineJoin = 'round';
  g.setLineDash(o.dash ?? []);
  g.stroke();
  if (o.fill) {
    g.lineTo(a.X(x1), a.bottom);
    g.lineTo(a.X(0), a.bottom);
    g.closePath();
    const gr = g.createLinearGradient(0, a.top, 0, a.bottom);
    gr.addColorStop(0, withAlpha(color, v.th.dark ? 0.3 : 0.2));
    gr.addColorStop(1, withAlpha(color, 0));
    g.fillStyle = gr;
    g.fill();
  }
  g.restore();
}

/** Ziehbarer Punkt auf der Kurve mit Lot zur x-Achse; bei verdeckter Lösung nur ein Griff auf der Achse */
export function handle(v: EnzView, a: Axes, x: number, y: number | null, color: string): void {
  const g = v.g;
  const px = a.X(x);
  const py = y === null ? a.bottom : a.Y(y);
  g.save();
  g.strokeStyle = withAlpha(color, 0.75);
  g.lineWidth = 1.4;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(px, y === null ? a.top : py);
  g.lineTo(px, a.bottom);
  if (y !== null) {
    g.moveTo(px, py);
    g.lineTo(a.left, py);
  }
  g.stroke();
  g.setLineDash([]);
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 2;
  g.beginPath();
  g.arc(px, py, 8, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  g.arc(px, py, 8, 0, Math.PI * 2);
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  g.restore();
}

/** Milchige Fläche mit Fragezeichen über einer verdeckten Lösung */
export function veil(v: EnzView, r: Rect, text: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.dark ? '#1a2331' : '#f2f5fa', 0.94);
  g.fill();
  g.strokeStyle = withAlpha(v.th.muted, 0.45);
  g.setLineDash([6, 5]);
  g.stroke();
  g.restore();
  const big = Math.min(54, r.h * 0.42);
  label(v, '?', r.x + r.w / 2, r.y + r.h / 2 - 8, { size: big, weight: 750, align: 'center', color: v.th.series[4] });
  if (r.h > 60) label(v, text, r.x + r.w / 2, r.y + r.h / 2 - 8 + big * 0.5 + 12, { size: fit(v, text, 13, r.w - 16), align: 'center', color: v.th.muted });
}

/** Teilchenbild im Aufgabenmodus: Schleier mit Fragezeichen, der Zustand der Enzyme bleibt offen */
export function veilField(v: EnzView, x: number, y: number, size: number): void {
  const g = v.g;
  g.save();
  const glow = g.createRadialGradient(x, y, size * 0.3, x, y, size);
  const base = v.th.dark ? '#1a2331' : '#f7f9fd';
  glow.addColorStop(0, withAlpha(base, 0.95));
  glow.addColorStop(1, withAlpha(base, 0));
  g.fillStyle = glow;
  g.beginPath();
  g.arc(x, y, size, 0, Math.PI * 2);
  g.fill();
  g.restore();
  label(v, '?', x, y, { size: size * 0.95, weight: 750, align: 'center', color: v.th.series[4] });
}

/** größte Schrift (höchstens `size`, mindestens 11), mit der der Text in die Breite passt */
export function fit(v: EnzView, s: string, size: number, width: number, weight: number | string = 400): number {
  let k = size;
  while (k > 11 && measure(v, s, k, weight) > width) k -= 0.5;
  return k;
}

export interface LegendItem {
  text: string;
  /** zeichnet das Zeichen um (x, y), höchstens 9 px Radius */
  icon: (x: number, y: number) => void;
}

/** Legende in Zeilen; gibt die Höhe zurück. Mit `draw: false` nur messen. */
export function legend(v: EnzView, items: readonly LegendItem[], x: number, y: number, w: number, draw = true): number {
  let cx = x;
  let cy = y + 10;
  for (const it of items) {
    const tw = measure(v, it.text, 12.5) + 24;
    if (cx > x && cx + tw > x + w) {
      cx = x;
      cy += 21;
    }
    if (draw) {
      it.icon(cx + 8, cy);
      label(v, it.text, cx + 21, cy, { size: fit(v, it.text, 12.5, w - 22) });
    }
    cx += tw + 12;
  }
  return cy + 10 - y;
}

/** Farbstrich als Legendenzeichen */
export const lineIcon =
  (v: EnzView, color: string, dash: number[] = []) =>
  (x: number, y: number): void => {
    v.g.save();
    v.g.strokeStyle = color;
    v.g.lineWidth = 3;
    v.g.setLineDash(dash);
    v.g.beginPath();
    v.g.moveTo(x - 9, y);
    v.g.lineTo(x + 9, y);
    v.g.stroke();
    v.g.restore();
  };

/** Runde Taste im Bild (gewählt oder nicht) */
export function chip(v: EnzView, r: Rect, text: string, on: boolean, color: string, size = 13): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(r.h / 2, 14));
  g.fillStyle = on ? withAlpha(color, v.th.dark ? 0.34 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.14);
  g.lineWidth = on ? 2 : 1;
  g.stroke();
  g.restore();
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 0.5, { size: fit(v, text, size, r.w - 12, 650), weight: 650, align: 'center' });
}
