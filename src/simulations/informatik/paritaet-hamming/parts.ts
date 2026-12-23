/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { paragraph, text, wrap, type View } from './common';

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
export interface TileOptions {
  /** Bit wurde unterwegs gekippt. */
  flipped?: boolean;
  /** Prüfbit statt Datenbit. */
  check?: boolean;
  /** Ring um die Stelle, die der Empfänger für falsch hält. */
  ring?: boolean;
  /** Kleine Beschriftung unter dem Bit. */
  sub?: string;
  size?: number;
  /** Ziffer nach rechts rücken, damit links oben Platz für die Stelle ist. */
  shift?: number;
}
/** Ein Bit als Kachel: Prüfbits warm gefärbt, gekippte gestrichelt mit Blitz. */
export function bitTile(v: View, r: Rect, bit: number, o: TileOptions = {}): void {
  const g = v.g;
  const col = o.check ? warmColor(v) : mainColor(v);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = withAlpha(col, bit ? (v.th.dark ? 0.42 : 0.3) : v.th.dark ? 0.12 : 0.07);
  g.fill();
  g.strokeStyle = o.flipped ? badColor(v) : withAlpha(col, 0.6);
  g.lineWidth = o.flipped ? 2.5 : 1.2;
  g.setLineDash(o.flipped ? [5, 3] : []);
  g.stroke();
  g.setLineDash([]);
  if (o.ring) {
    g.strokeStyle = okColor(v);
    g.lineWidth = 3;
    roundRect(g, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 5);
    g.stroke();
  }
  g.restore();
  const size = o.size ?? 20;
  text(v, String(bit), r.x + r.w / 2 + (o.shift ?? 0), r.y + r.h / 2 - (o.sub ? 7 : 0), { size, weight: 700, align: 'center', base: 'middle' });
  if (o.sub) text(v, o.sub, r.x + r.w / 2, r.y + r.h - 10, { size: 11, weight: 600, align: 'center', base: 'middle', color: v.th.muted });
}
/** Verteilt `n` Kacheln auf Reihen zu höchstens `per`. */
export function slots(r: { x: number; y: number; w: number }, n: number, per: number, h: number, maxW = 70, gap = 5): Rect[] {
  const w = Math.min(maxW, (r.w - gap * (per - 1)) / per);
  return Array.from({ length: n }, (_, i) => ({ x: r.x + (i % per) * (w + gap), y: r.y + Math.floor(i / per) * (h + gap), w, h }));
}
