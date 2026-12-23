/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Balken, Kästen, Pfeile, Wertezeilen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, wrap, type View } from './common';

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

/** Feld mit − und +: kleine Beschriftung, Wert in der Mitte. Die Tippflächen reichen über die ganze Höhe. */
export function stepper(v: View, r: Rect, label: string, value: string, id: string, o: { color?: string; fixed?: boolean } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.color ?? withAlpha(v.th.text, 0.22);
  g.lineWidth = o.color ? 1.8 : 1;
  g.stroke();
  g.restore();
  const cx = r.x + r.w / 2;
  text(v, label, cx, r.y + r.h / 2 - 9, { size: 11.5, align: 'center', base: 'middle', color: v.th.muted });
  text(v, value, cx, r.y + r.h / 2 + 8, { size: 14, weight: 700, align: 'center', base: 'middle' });
  if (o.fixed) return;
  const bw = Math.min(46, r.w * 0.32);
  for (const [sign, x, key] of [
    ['−', r.x, '-'],
    ['+', r.x + r.w - bw, '+'],
  ] as const) {
    text(v, sign, x + bw / 2, r.y + r.h / 2, { size: 20, weight: 700, align: 'center', base: 'middle', color: mainColor(v) });
    v.hit(id + key, { x, y: r.y, w: bw, h: r.h }, `${label} ${sign}`);
  }
}
/** Reihe von Ziffernfenstern, rechtsbündig ab `right`; `null` bleibt leer. */
export function windows(v: View, right: number, y: number, size: number, digits: readonly (string | null)[], color: string, marks: readonly number[] = []): Rect[] {
  const g = v.g;
  const w = size * 0.82;
  return digits.map((d, i) => {
    const r: Rect = { x: right - (digits.length - i) * (w + 4) + 4, y, w, h: size };
    const marked = marks.includes(i);
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 5);
    g.fillStyle = marked ? withAlpha(color, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.1 : 0.05);
    g.fill();
    g.strokeStyle = marked ? color : withAlpha(v.th.text, 0.35);
    g.lineWidth = marked ? 2 : 1;
    g.stroke();
    g.restore();
    if (d !== null) text(v, d, r.x + w / 2, y + size / 2 + 1, { size: size * 0.6, weight: 700, align: 'center', base: 'middle', mono: true });
    return r;
  });
}
/** Runde Lampe: an (gefüllt mit Strahlen) oder aus. */
export function lamp(v: View, x: number, y: number, r: number, on: boolean | null, color: string): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
  g.fillStyle = on ? color : withAlpha(v.th.text, 0.06);
  g.fill();
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.6;
  g.stroke();
  if (on) {
    g.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
      g.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7));
      g.stroke();
    }
  }
  g.restore();
}
