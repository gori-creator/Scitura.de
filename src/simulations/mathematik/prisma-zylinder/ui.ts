/** Zeichenhilfen der flachen und schrägen Ansichten (Farben nur aus dem Farbschema). */
import { mixColor, NBSP, subText, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import type { Pt } from './model';

export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: 'de' | 'en';
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Lösung ausgeblendet (Aufgabenmodus oder „Rechnung im Bild“ aus). */
  veiled: boolean;
}

/** Leerzeichen um Rechenzeichen und vor Einheiten schützen, damit Formeln nicht umbrechen. */
export const glue = (s: string): string =>
  s
    .replace(/ (?=[=≈·×÷:+−²³]( |$))/g, NBSP)
    .replace(/([=≈·×÷:+−]) /g, `$1${NBSP}`)
    .replace(/(\d|\?|π) (?=(mm|cm|dm|m|l|ml|g|kg|t|cm²|cm³|m²|m³|dm³)(?![A-Za-zÄÖÜäöü]))/g, `$1${NBSP}`);

export const tone = (color: string, amount: number): string => mixColor(color, amount >= 0 ? '#ffffff' : '#000000', Math.abs(amount));

export interface LabelOpts {
  size?: number;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
  /** Höchstbreite; die Schrift wird bis 11 px verkleinert und der Text ins Bild geschoben. */
  maxW?: number;
}

/** Text mittig auf y, mit Rand in der Hintergrundfarbe (bleibt auf Linien lesbar). */
export function label(v: View, s: string, x: number, y: number, o: LabelOpts = {}): void {
  const g = v.g;
  let size = o.size ?? 13;
  const weight = o.weight ?? 600;
  g.save();
  g.font = `${weight} ${size}px ${v.th.font}`;
  while (o.maxW !== undefined && size > 11 && g.measureText(s).width > o.maxW) g.font = `${weight} ${(size -= 0.5)}px ${v.th.font}`;
  if (s.includes('_')) {
    // Index (h_g) tiefgestellt
    subText(g, s, x, y, { size, weight, family: v.th.font, color: o.color ?? v.th.text, align: o.align ?? 'center', halo: v.th.bg });
    g.restore();
    return;
  }
  g.textAlign = o.align ?? 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 3.5;
  g.strokeStyle = v.th.bg;
  g.strokeText(s, x, y);
  g.fillStyle = o.color ?? v.th.text;
  g.fillText(s, x, y);
  g.restore();
}

export function path(g: CanvasRenderingContext2D, pts: readonly Pt[]): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

export function line(v: View, a: Pt, b: Pt, color: string, width = 1.5, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.restore();
}

/**
 * Maßlinie zu der Strecke a–b, um `off` (Pixel) abgerückt, mit Beschriftung
 * außen. So liegen Zahlen nie auf den Kanten.
 */
export function dim(v: View, a: Pt, b: Pt, text: string, off: Pt, o: LabelOpts = {}): void {
  const p: Pt = [a[0] + off[0], a[1] + off[1]];
  const q: Pt = [b[0] + off[0], b[1] + off[1]];
  const color = o.color ?? v.th.muted;
  line(v, p, q, color, 1.3);
  const len = Math.hypot(off[0], off[1]) || 1;
  const n: Pt = [off[0] / len, off[1] / len];
  for (const c of [p, q]) line(v, [c[0] - n[0] * 4, c[1] - n[1] * 4], [c[0] + n[0] * 4, c[1] + n[1] * 4], color, 1.3);
  // schräg verlaufende Maße: Text neben die Linie, nicht darauf
  const side = Math.abs(n[0]) > 0.4;
  label(v, text, (p[0] + q[0]) / 2 + n[0] * (side ? 7 : 11), (p[1] + q[1]) / 2 + n[1] * 11, {
    ...o,
    color: o.color ?? v.th.text,
    align: side ? (n[0] > 0 ? 'left' : 'right') : 'center',
  });
}

/**
 * Gerades Prisma in Schrägsicht: `front` ist die Grundfläche vorn (Bildschirm-
 * koordinaten), `depth` die Verschiebung nach hinten. Verdeckte Kanten gestrichelt.
 */
export function obliquePrism(v: View, front: readonly Pt[], depth: Pt, color: string, frontColor = color): Pt[] {
  const g = v.g;
  const n = front.length;
  const back = front.map(([x, y]) => [x + depth[0], y + depth[1]] as Pt);
  const orient = Math.sign(front.reduce((s, p, i) => s + p[0] * front[(i + 1) % n]![1] - front[(i + 1) % n]![0] * p[1], 0)) || 1;
  const normals = front.map((p, i) => {
    const q = front[(i + 1) % n]!;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(orient * (q[1] - p[1])) / len, (-orient * (q[0] - p[0])) / len] as Pt;
  });
  const seen = normals.map(([x, y]) => x * depth[0] + y * depth[1] > 1e-6);
  const edge = tone(color, v.th.dark ? 0.35 : -0.45);
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 1.6;
  g.strokeStyle = edge;
  front.forEach((p, i) => {
    if (!seen[i]) return;
    const j = (i + 1) % n;
    path(g, [p, front[j]!, back[j]!, back[i]!]);
    g.fillStyle = tone(color, -normals[i]![1] * 0.3 - 0.06);
    g.fill();
    g.stroke();
  });
  path(g, front);
  g.fillStyle = frontColor;
  g.fill();
  g.stroke();
  g.restore();
  const hidden = tone(color, v.th.dark ? 0.45 : -0.3);
  front.forEach((p, i) => {
    const j = (i + 1) % n;
    if (!seen[i]) line(v, back[i]!, back[j]!, hidden, 1.1, [4, 4]);
    if (!seen[i] && !seen[(i + n - 1) % n]) line(v, p, back[i]!, hidden, 1.1, [4, 4]);
  });
  return back;
}

export interface CylOpts {
  color: string;
  /** Wasserstand 0 … 1: Dann ist der Körper durchsichtig. */
  water?: number;
  /** verdeckten Teil des Bodens gestrichelt zeigen */
  hidden?: boolean;
}

export const ellipse = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, from = 0, to = Math.PI * 2, ccw = false): void => {
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, from, to, ccw);
};

/** Stehender Zylinder mit Mittelachse cx, Deckelmitte top, Bodenmitte bottom, Halbachsen rx/ry. */
export function cylinder(v: View, cx: number, top: number, bottom: number, rx: number, ry: number, o: CylOpts): void {
  if (rx <= 0 || bottom <= top) return;
  const g = v.g;
  const edge = tone(o.color, v.th.dark ? 0.35 : -0.45);
  const side = () => {
    g.beginPath();
    g.moveTo(cx - rx, top);
    g.lineTo(cx - rx, bottom);
    ellipse(g, cx, bottom, rx, ry, Math.PI, 0, true);
    g.lineTo(cx + rx, top);
    ellipse(g, cx, top, rx, ry, 0, Math.PI, false);
    g.closePath();
  };
  const grad = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
  const clear = o.water !== undefined;
  g.save();
  if (clear) g.globalAlpha = 0.22;
  grad.addColorStop(0, tone(o.color, -0.25));
  grad.addColorStop(0.32, tone(o.color, 0.35));
  grad.addColorStop(1, tone(o.color, -0.3));
  side();
  g.fillStyle = grad;
  g.fill();
  g.restore();
  if (o.water !== undefined && o.water > 0) {
    const y = bottom - (bottom - top) * Math.min(1, o.water);
    const water = v.th.series[0]!;
    g.save();
    g.globalAlpha = 0.6;
    g.beginPath();
    g.moveTo(cx - rx, y);
    g.lineTo(cx - rx, bottom);
    ellipse(g, cx, bottom, rx, ry, Math.PI, 0, true);
    g.lineTo(cx + rx, y);
    ellipse(g, cx, y, rx, ry, 0, Math.PI, false);
    g.fillStyle = water;
    g.fill();
    g.beginPath();
    ellipse(g, cx, y, rx, ry);
    g.fillStyle = tone(water, 0.35);
    g.fill();
    g.restore();
  }
  g.save();
  g.strokeStyle = edge;
  g.lineWidth = 1.6;
  side();
  g.stroke();
  g.beginPath();
  ellipse(g, cx, top, rx, ry);
  if (!clear) {
    g.fillStyle = tone(o.color, 0.45);
    g.fill();
  }
  g.stroke();
  if (o.hidden) {
    g.setLineDash([4, 4]);
    g.lineWidth = 1.1;
    g.beginPath();
    ellipse(g, cx, bottom, rx, ry, Math.PI, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/** Liegendes Rohr von x0 bis x1, Achse cy, Außenradius R, Innenradius r (Pixel); offenes Ende rechts. */
export function lyingTube(v: View, x0: number, x1: number, cy: number, R: number, r: number, color: string): void {
  if (R <= 0 || x1 <= x0) return;
  const g = v.g;
  const ex = R * 0.34;
  const ix = r * 0.34;
  const edge = tone(color, v.th.dark ? 0.35 : -0.5);
  g.save();
  g.lineWidth = 1.6;
  g.strokeStyle = edge;
  g.beginPath();
  g.moveTo(x0, cy - R);
  g.lineTo(x1, cy - R);
  ellipse(g, x1, cy, ex, R, -Math.PI / 2, Math.PI / 2);
  g.lineTo(x0, cy + R);
  ellipse(g, x0, cy, ex, R, Math.PI / 2, Math.PI * 1.5);
  g.closePath();
  const grad = g.createLinearGradient(0, cy - R, 0, cy + R);
  grad.addColorStop(0, tone(color, -0.1));
  grad.addColorStop(0.28, tone(color, 0.4));
  grad.addColorStop(1, tone(color, -0.35));
  g.fillStyle = grad;
  g.fill();
  g.stroke();
  g.beginPath();
  ellipse(g, x1, cy, ex, R);
  g.fillStyle = tone(color, 0.2);
  g.fill();
  g.stroke();
  g.beginPath();
  ellipse(g, x1, cy, ix, r);
  g.fillStyle = tone(color, -0.6);
  g.fill();
  g.stroke();
  // verdeckte Kanten: Innenwand und hinteres Ende
  g.setLineDash([4, 4]);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x0, cy - r);
  g.lineTo(x1, cy - r);
  g.moveTo(x0, cy + r);
  g.lineTo(x1, cy + r);
  g.stroke();
  g.beginPath();
  ellipse(g, x0, cy, ix, r);
  g.stroke();
  g.restore();
}

/** Größtes Rechteck im Verhältnis w : h, mittig in `r`: Maßstab und linke obere Ecke. */
export function fit(r: Rect, w: number, h: number): { k: number; x: number; y: number } {
  const k = Math.max(0, Math.min(r.w / w, r.h / h));
  return { k, x: r.x + (r.w - w * k) / 2, y: r.y + (r.h - h * k) / 2 };
}
