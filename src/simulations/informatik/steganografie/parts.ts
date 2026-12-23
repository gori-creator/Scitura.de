/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Balken, Kästen, Pfeile, Wertezeilen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, wrap, type View } from './common';
import { bits, IMG_H, IMG_W, type Pixels } from './model';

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
export const warmColor = (v: HasTheme): string => v.th.series[3]!;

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
  let size = v.compact ? 14 : 16;
  while (size > 11 && measure(v, s, size, 700) > w - 16) size -= 0.5;
  text(v, s, 8, 21, { size, weight: 700 });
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
/** Höhe der Meldung am unteren Rand (fester Platz, damit nichts springt). */
export const bannerH = (v: View): number => (v.compact ? 62 : 46);
/** Meldung am unteren Rand; gibt die Unterkante des freien Platzes zurück. */
export function footer(v: View, r: Rect, m: Message): number {
  const h = bannerH(v);
  banner(v, 8, r.h - h - 8, r.w - 16, m, h);
  return r.h - h - 18;
}

/** Größtes Rechteck im Seitenverhältnis des Pixelbilds, das in `r` passt (oben links). */
export function fitImage(r: Rect): Rect {
  const s = Math.max(0.5, Math.min(r.w / IMG_W, r.h / IMG_H));
  return { x: r.x, y: r.y, w: IMG_W * s, h: IMG_H * s };
}
/** Kanten auf ganze Bildpunkte gerundet, damit keine Fugen entstehen. */
function cells(r: Rect, paint: (i: number) => string, g: CanvasRenderingContext2D): void {
  const px = (x: number) => Math.round(r.x + (x * r.w) / IMG_W);
  const py = (y: number) => Math.round(r.y + (y * r.h) / IMG_H);
  for (let y = 0; y < IMG_H; y++)
    for (let x = 0; x < IMG_W; x++) {
      g.fillStyle = paint(y * IMG_W + x);
      g.fillRect(px(x), py(y), px(x + 1) - px(x), py(y + 1) - py(y));
    }
}
const border = (v: View, r: Rect): void => {
  v.g.save();
  v.g.strokeStyle = withAlpha(v.th.text, 0.35);
  v.g.lineWidth = 1;
  v.g.strokeRect(r.x - 0.5, r.y - 0.5, r.w + 1, r.h + 1);
  v.g.restore();
};
export const rgb = (p: Pixels, i: number): string => `rgb(${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]})`;
/** Pixelbild in Farbe. */
export function drawPixels(v: View, r: Rect, p: Pixels): void {
  cells(r, (i) => rgb(p, i), v.g);
  border(v, r);
}
/** Schwarz-Weiß-Bild aus Bits (1 = hell). */
export function drawBits(v: View, r: Rect, plane: readonly number[]): void {
  const [dark, light] = v.th.dark ? [v.th.bg, v.th.text] : [v.th.text, v.th.bg];
  cells(r, (i) => (plane[i] ? light : dark), v.g);
  border(v, r);
}
/** Rahmen um ein Pixel, mindestens 9 groß, damit man es findet. */
export function markPixel(v: View, r: Rect, i: number): void {
  const s = r.w / IMG_W;
  const box = Math.max(9, s + 4);
  const cx = r.x + ((i % IMG_W) + 0.5) * s;
  const cy = r.y + (Math.floor(i / IMG_W) + 0.5) * s;
  v.g.save();
  v.g.strokeStyle = v.th.bg;
  v.g.lineWidth = 5;
  v.g.strokeRect(cx - box / 2, cy - box / 2, box, box);
  v.g.strokeStyle = badColor(v);
  v.g.lineWidth = 2.5;
  v.g.strokeRect(cx - box / 2, cy - box / 2, box, box);
  v.g.restore();
}
/** Dualzahl in Kästchen; die letzten `k` Bits sind hervorgehoben. Gibt die Breite zurück. */
export function drawByte(v: View, x: number, y: number, size: number, value: number, k: number, o: { hidden?: boolean; flips?: number } = {}): number {
  const g = v.g;
  const list = bits(value);
  const w = size * 0.78;
  [...list].forEach((b, i) => {
    const low = i >= 8 - k;
    const flipped = !!((o.flips ?? 0) & (1 << (7 - i)));
    const q: Rect = { x: x + i * (w + 2) + (i > 3 ? 4 : 0), y, w, h: size };
    g.save();
    roundRect(g, q.x, q.y, q.w, q.h, 4);
    g.fillStyle = low ? withAlpha(warmColor(v), v.th.dark ? 0.35 : 0.2) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
    g.fill();
    g.strokeStyle = low ? warmColor(v) : withAlpha(v.th.text, 0.25);
    g.lineWidth = low ? 1.6 : 1;
    g.stroke();
    g.restore();
    text(v, low && o.hidden ? '?' : b, q.x + w / 2, y + size / 2 + 1, { size: size * 0.62, weight: low ? 700 : 400, align: 'center', base: 'middle', mono: true });
    // Geänderte Bits tragen zusätzlich einen Strich, nicht nur Farbe
    if (flipped && !o.hidden) {
      g.fillStyle = badColor(v);
      g.fillRect(q.x + 1, q.y + size - 3, w - 2, 3);
    }
  });
  return 8 * (w + 2) + 2;
}
/** Kleines Farbfeld mit Rand. */
export function swatch(v: View, r: Rect, color: string): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 6);
  v.g.fillStyle = color;
  v.g.fill();
  v.g.strokeStyle = withAlpha(v.th.text, 0.4);
  v.g.lineWidth = 1;
  v.g.stroke();
  v.g.restore();
}
/** Zeichen lesbar machen: Leerzeichen und Steuerzeichen. */
export const showChar = (c: string): string => (c === ' ' ? '␣' : c < ' ' || (c >= '\u007f' && c <= '\u00a0') ? '□' : c);
/** Nachricht als Reihe von Kästchen mit Umbruch; gibt die Höhe zurück. */
export function drawMessage(v: View, x: number, y: number, w: number, chars: readonly string[], active: number, size = 24): number {
  const g = v.g;
  const cw = size * 0.86;
  const cols = Math.max(1, Math.floor((w + 3) / (cw + 3)));
  chars.forEach((c, i) => {
    const q: Rect = { x: x + (i % cols) * (cw + 3), y: y + Math.floor(i / cols) * (size + 4), w: cw, h: size };
    const on = i === active;
    g.save();
    roundRect(g, q.x, q.y, q.w, q.h, 4);
    g.fillStyle = on ? withAlpha(mainColor(v), v.th.dark ? 0.35 : 0.18) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
    g.fill();
    g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.25);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    g.restore();
    text(v, showChar(c), q.x + cw / 2, q.y + size / 2 + 1, { size: size * 0.62, weight: 700, align: 'center', base: 'middle', mono: true });
  });
  return Math.ceil(chars.length / cols) * (size + 4);
}
