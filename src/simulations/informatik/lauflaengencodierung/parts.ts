/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Bilder aus Pixeln, Balken. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, wrap, type View } from './common';
import type { Shade } from './motifs';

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
export const deepColor = (v: HasTheme): string => v.th.series[4]!;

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
/** Höhe der Meldung am unteren Rand (fester Platz, damit nichts springt). */
export const bannerH = (v: View): number => (v.compact ? 62 : 46);
/** Meldung am unteren Rand; gibt die Unterkante des freien Platzes zurück. */
export function footer(v: View, r: Rect, m: Message): number {
  const h = bannerH(v);
  banner(v, 8, r.h - h - 8, r.w - 16, m, h);
  return r.h - h - 18;
}

/* ---------------- Bildfarben ---------------- */
type Rgb = readonly [number, number, number];
const css = (c: Rgb): string => `rgb(${c.map(Math.round).join(', ')})`;
/** Farben der Pixel sind Inhalt des Bildes und bleiben deshalb hell wie dunkel gleich: weiß, schwarz, lila, gelb. */
const INKS: readonly Rgb[] = [
  [250, 250, 250],
  [28, 32, 40],
  [122, 92, 214],
  [250, 204, 72],
];
export const inkColor = (i: number): string => css(INKS[i]!);
/** Lesbare Schrift auf der Bildfarbe. */
export const onInk = (i: number): string => css(i === 1 || i === 2 ? INKS[0]! : INKS[1]!);
/** Farbverläufe der Bilder mit 16 Stufen: Stützstellen von dunkel nach hell. */
const RAMPS: Record<Shade, readonly Rgb[]> = {
  abend: [
    [24, 26, 66],
    [92, 48, 120],
    [214, 92, 88],
    [252, 178, 84],
    [255, 246, 196],
  ],
  kugel: [
    [18, 28, 46],
    [20, 84, 110],
    [48, 164, 172],
    [214, 250, 244],
  ],
  foto: [
    [22, 48, 32],
    [44, 96, 50],
    [112, 150, 74],
    [150, 196, 222],
    [226, 240, 252],
  ],
};
/** Farbe einer Stufe von 0 bis 15 (auch Zwischenwerte). */
export function rampColor(shade: Shade, x: number): string {
  const stops = RAMPS[shade];
  const t = (Math.max(0, Math.min(15, x)) / 15) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t));
  const [a, b] = [stops[i]!, stops[i + 1]!];
  return css([0, 1, 2].map((k) => a[k]! + (b[k]! - a[k]!) * (t - i)) as unknown as Rgb);
}

/** Bild aus Pixeln mit Rahmen. */
export function drawPixels(v: View, r: Rect, w: number, colors: readonly string[]): number {
  const g = v.g;
  const cell = r.w / w;
  g.save();
  colors.forEach((c, i) => {
    g.fillStyle = c;
    // Überlappung vermeidet helle Fugen; die nächste Zelle malt darüber
    const [col, row] = [i % w, Math.floor(i / w)];
    g.fillRect(r.x + col * cell, r.y + row * cell, cell + (col < w - 1 ? 1 : 0), cell + ((row + 1) * w < colors.length ? 1 : 0));
  });
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  g.strokeRect(r.x, r.y, r.w, (colors.length / w) * cell);
  g.restore();
  return cell;
}

/** Zwei Balken übereinander: Größe ohne und mit Packen. */
export function sizeBars(v: View, r: Rect, plain: number | null, packed: number | null, label: (n: number) => string): void {
  const g = v.g;
  const names = [v.tr('plain'), v.tr('packed')];
  const left = Math.max(...names.map((n) => measure(v, n, 13, 600))) + 10;
  const right = Math.max(measure(v, label(plain ?? 0), 13, 700), measure(v, label(packed ?? 0), 13, 700), 40) + 10;
  const unit = (r.w - left - right) / Math.max(plain ?? 0, packed ?? 0, 1);
  const h = r.h / 2;
  [plain, packed].forEach((n, i) => {
    const y = r.y + i * h;
    text(v, names[i]!, r.x, y + h / 2, { size: 13, weight: 600, base: 'middle' });
    if (n !== null) {
      const col = i === 0 || plain === null ? v.th.muted : n > plain ? badColor(v) : n < plain ? okColor(v) : mainColor(v);
      g.fillStyle = withAlpha(col, 0.75);
      g.fillRect(r.x + left, y + 3, Math.max(1, n * unit), h - 7);
    }
    const x = r.x + left + (n ?? 0) * unit + 7;
    text(v, n === null ? '?' : label(n), x, y + h / 2, { size: 13, weight: 700, base: 'middle' });
  });
}
