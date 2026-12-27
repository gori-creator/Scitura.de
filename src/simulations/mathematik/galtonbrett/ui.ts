/** Zeichenhilfen aller Ansichten: Text, Holzbrett, Nägel, Kugeln (Farben aus dem Farbschema). */
import { drawImageFit, roundRect, softShadow, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Theme = SimContext<unknown>['theme'];
export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Tippfläche anmelden (auch für die Tastatur). */
  hit: (id: string, r: Rect, label: string) => void;
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOpts {
  size?: number;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
}

export const fontOf = (v: View, size: number, weight = 400): string => `${weight} ${size}px ${v.th.font}`;

export function measure(v: View, s: string, size: number, weight = 400): number {
  v.g.font = fontOf(v, size, weight);
  return v.g.measureText(s).width;
}

/** Einzeiliger Text, mittig zur Höhe y; wird bei Platzmangel bis 8,5 px verkleinert. */
export function label(v: View, s: string, x: number, y: number, maxW: number, o: TextOpts = {}): number {
  let size = o.size ?? 13;
  const weight = o.weight ?? 500;
  while (size > 8.5 && measure(v, s, size, weight) > maxW) size -= 0.5;
  const g = v.g;
  g.save();
  g.font = fontOf(v, size, weight);
  g.textAlign = o.align ?? 'center';
  g.textBaseline = 'middle';
  g.fillStyle = o.color ?? v.th.text;
  g.fillText(s, x, y);
  g.restore();
  return size;
}

/** Text auf heller Plakette (lesbar über Holz, Nägeln und Kugeln). */
export function pill(v: View, s: string, x: number, y: number, maxW: number, o: TextOpts & { fill?: string } = {}): void {
  let size = o.size ?? 12.5;
  const weight = o.weight ?? 700;
  while (size > 8.5 && measure(v, s, size, weight) > maxW - 10) size -= 0.5;
  const w = measure(v, s, size, weight) + 10;
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
  box(v, { x: x0, y: y - size * 0.72, w, h: size * 1.44 }, 6, o.fill ?? withAlpha(v.th.bg, v.th.dark ? 0.84 : 0.9));
  label(v, s, x0 + w / 2, y + 0.5, w, { size, weight, color: o.color ?? (o.fill ? textOn(o.fill, v.th) : v.th.text) });
}

export function box(v: View, r: Rect, radius: number, fill: string, stroke?: string, lw = 1): void {
  if (r.w <= 0 || r.h <= 0) return;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.max(0, Math.min(radius, r.w / 2, r.h / 2)));
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
  g.restore();
}

export function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  if (r <= 0) return;
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** Holzbrett (Foto, sonst gezeichnete Maserung) mit Rahmen und Glasglanz. */
export function woodBoard(v: View, r: Rect): void {
  if (r.w < 4 || r.h < 4) return;
  const g = v.g;
  const dark = v.th.dark;
  g.save();
  softShadow(g, dark, 24, 8);
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(16, r.h / 2, r.w / 2));
  g.fillStyle = dark ? '#2a2119' : '#d9b98a';
  g.fill();
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(16, r.h / 2, r.w / 2));
  g.clip();
  const wood = v.image('board');
  if (wood) {
    drawImageFit(g, wood, r, 'cover');
    if (dark) {
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  } else {
    const grad = g.createLinearGradient(r.x, 0, r.x + r.w, 0);
    const base = dark ? ['#3a2c20', '#2c2118', '#3a2c20'] : ['#e3c697', '#d2ad78', '#e0c08e'];
    base.forEach((c, i) => grad.addColorStop(i / 2, c));
    g.fillStyle = grad;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = dark ? 'rgba(0,0,0,0.25)' : 'rgba(120,80,40,0.10)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 26; i++) {
      const x = r.x + (r.w * (i + 0.5)) / 26;
      g.beginPath();
      g.moveTo(x, r.y);
      for (let y = r.y; y <= r.y + r.h; y += 24) g.lineTo(x + Math.sin(y * 0.021 + i * 1.7) * 5 + Math.sin(y * 0.007 + i) * 7, y);
      g.stroke();
    }
  }
  const shine = g.createLinearGradient(r.x, r.y, r.x + r.w * 0.6, r.y + r.h);
  shine.addColorStop(0, 'rgba(255,255,255,0.16)');
  shine.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = shine;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
  // Holzleiste als Rahmen
  g.save();
  roundRect(g, r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3, Math.min(15, r.h / 2 - 1.5, r.w / 2 - 1.5));
  g.strokeStyle = dark ? '#5a4430' : '#a97c4a';
  g.lineWidth = 3;
  g.stroke();
  g.restore();
}

/** Messingnagel mit Schatten. */
export function peg(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  if (r <= 0) return;
  disc(g, x + 1, y + 1.5, r, 'rgba(0,0,0,0.25)');
  const grad = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
  grad.addColorStop(0, '#fff6d5');
  grad.addColorStop(0.45, '#d4a73c');
  grad.addColorStop(1, '#7a5a17');
  disc(g, x, y, r, grad);
}

/** Stahlkugel (Foto, sonst glänzender Farbverlauf). */
export function ball(v: View, x: number, y: number, r: number, hue = 215, alpha = 1): void {
  if (r <= 0) return;
  const g = v.g;
  const img = v.image('ball');
  g.save();
  g.globalAlpha = alpha;
  disc(g, x + r * 0.22, y + r * 0.3, r * 0.94, 'rgba(40,24,8,0.28)');
  if (img) g.drawImage(img, x - r, y - r, r * 2, r * 2);
  else {
    const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, `hsl(${hue} 55% 72%)`);
    grad.addColorStop(1, `hsl(${hue} 60% 34%)`);
    disc(g, x, y, r, grad);
  }
  g.restore();
}

export interface PegBoard {
  n: number;
  dx: number;
  dy: number;
  cx: number;
  top: number;
  pegR: number;
  ballR: number;
  bins: Rect;
  x: (row: number, j: number) => number;
  y: (row: number) => number;
  binX: (k: number) => number;
}

/** Maße eines Bretts mit n Nagelreihen in `r`; unten `binsH` Platz für die Fächer. */
export function pegBoard(r: Rect, n: number, binsH: number, headH = 26): PegBoard {
  const dx = Math.max(1, Math.min((r.w - 16) / (n + 1.3), 76));
  const dy = Math.max(1, Math.min(dx * 0.95, (r.h - binsH - headH - 14) / Math.max(n, 1)));
  const used = headH + dy * n + binsH + 8;
  const top = r.y + headH + Math.max(0, (r.h - used) / 2);
  const cx = r.x + r.w / 2;
  const bins = { x: cx - (dx * (n + 1)) / 2, y: top + (n - 1) * dy + Math.max(12, dy * 0.75), w: dx * (n + 1), h: binsH };
  return {
    n,
    dx,
    dy,
    cx,
    top,
    pegR: Math.max(1.6, Math.min(dx * 0.075, dy * 0.12, 4.6)),
    ballR: Math.max(2.5, Math.min(dx * 0.17, dy * 0.3, 10)),
    bins,
    x: (row, j) => cx + (j - row / 2) * dx,
    y: (row) => top + row * dy,
    binX: (k) => cx + (k - n / 2) * dx,
  };
}

export function allPegs(v: View, b: PegBoard): void {
  for (let row = 0; row < b.n; row++) for (let j = 0; j <= row; j++) peg(v.g, b.x(row, j), b.y(row), b.pegR);
}

/** Trennwände der Fächer. */
export function binWalls(v: View, b: PegBoard): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.dark ? 'rgba(220,200,170,0.55)' : 'rgba(70,45,20,0.7)';
  g.lineWidth = 2;
  g.beginPath();
  for (let k = 0; k <= b.n + 1; k++) {
    const x = b.binX(k) - b.dx / 2;
    g.moveTo(x, b.bins.y);
    g.lineTo(x, b.bins.y + b.bins.h);
  }
  g.moveTo(b.bins.x, b.bins.y + b.bins.h);
  g.lineTo(b.bins.x + b.bins.w, b.bins.y + b.bins.h);
  g.stroke();
  g.restore();
}

/** Nummern der Fächer (bei engen Fächern nur jede zweite). */
export function binNumbers(v: View, b: PegBoard, y: number, o: { mark?: (k: number) => string | null } = {}): void {
  const every = b.dx >= 17 ? 1 : 2;
  for (let k = 0; k <= b.n; k++) {
    const color = o.mark?.(k) ?? null;
    if (k % every && !color) continue;
    pill(v, String(k), b.binX(k), y, Math.max(20, b.dx * every), { size: Math.max(9, Math.min(13, b.dx * 0.42)), ...(color ? { fill: color } : {}) });
  }
}

/** Punkte eines Weges: Einlauf, Nägel (Oberkante) und das Fach. */
export function pathPoints(b: PegBoard, path: readonly number[]): [number, number][] {
  const lift = b.pegR + b.ballR * 0.75;
  const pts: [number, number][] = [[b.cx, b.top - Math.max(14, b.dy * 0.7)]];
  let j = 0;
  for (let row = 0; row < b.n; row++) {
    pts.push([b.x(row, j), b.y(row) - lift]);
    j += path[row] ?? 0;
  }
  pts.push([b.binX(j), b.bins.y + b.ballR + 2]);
  return pts;
}

export function polyline(v: View, pts: readonly [number, number][], color: string, width: number, dash: number[] = []): void {
  if (pts.length < 2) return;
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (x: number): string => String(x).replace(/\d/g, (d) => SUP[Number(d)]!);

/** Prozentwert mit passend vielen Stellen und „=“ bzw. „≈“: „≈ 21,9 %“. */
export function percent(fmt: Formatter, share: number): string {
  const x = share * 100;
  if (x > 0 && x < 0.0001) return `< ${fmt.num(0.0001, 4)}\u00a0%`;
  const d = x >= 0.995 || x === 0 ? 1 : x >= 0.00995 ? 2 : x >= 0.0000995 ? 4 : 8;
  return `${fmt.rel(x, d)} ${fmt.num(x, d)}\u00a0%`;
}

/** Malzeichen der Sprache. */
export const times = (lang: string): string => (lang === 'en' ? '×' : '·');

/** Potenzschreibweise eines Weges: „0,7³ · 0,3²“ (bei p = 0,5: „0,5⁵“). */
export function powers(fmt: Formatter, p: number, r: number, l: number): string {
  if (Math.abs(p - 0.5) < 1e-9) return `${fmt.num(0.5, 1)}${sup(r + l)}`;
  return `${fmt.num(p, 2)}${sup(r)} ${times(fmt.lang)} ${fmt.num(1 - p, 2)}${sup(l)}`;
}
