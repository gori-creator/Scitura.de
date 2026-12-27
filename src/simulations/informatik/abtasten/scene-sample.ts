/** Ansicht „Abtasten“: Nur an einzelnen Zeitpunkten wird gemessen, dazwischen ist nichts gespeichert. */
import type { Rect } from '../../../sim-core';
import { heading, type View } from './common';
import { analog, axes, dots, drawLine, legend, plotRect, stairs } from './chart';
import { footer, mainColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { curveAt, joinedAt, meanGap, peakOf, sampleCurve, SCALES, toScale, type Curve, type Fill } from './signal';
import { drawTile, type ImageKey } from './tiles';

export interface SampleView {
  curve: Curve;
  /** Lücken als Treppe oder mit geraden Strecken füllen. */
  fill: Fill;
  samples: readonly number[];
  /** Ausgewählter Messpunkt (ab 0). */
  k: number;
  /** Mittlere Abweichung der gefüllten Messwerte von der Kurve (Anteil der Skala). */
  gap: number;
  /** Höchster Wert der Kurve und der Messwerte. */
  peak: number;
  seen: number;
  hidden: boolean;
}
export function sampleView(curve: Curve, n: number, k: number, fill: Fill = 'treppe'): Omit<SampleView, 'hidden'> {
  const samples = sampleCurve(curve, n);
  return { curve, fill, samples, k: Math.min(n, Math.max(1, k)) - 1, gap: meanGap(curve, samples, fill), peak: peakOf(curve), seen: Math.max(...samples) };
}
/** Wert mit Einheit, zum Beispiel „12,4 °C“. */
/** Einheit mit Abstand; im Englischen steht das Prozentzeichen direkt an der Zahl. */
export const unitOf = (tv: Tv, curve: Curve): string => (SCALES[curve].unit === '%' && tv.lang === 'en' ? '%' : ` ${SCALES[curve].unit}`);
export const withUnit = (tv: Tv, curve: Curve, u: number, digits = curve === 'herz' ? 2 : 1): string => `${tv.fmt.num(toScale(curve, u), digits)}${unitOf(tv, curve)}`;
/** Zeitpunkt eines Messwerts mit Einheit. */
export const timeOf = (tv: Tv, curve: Curve, i: number, n: number): string => (curve === 'temp' ? clock((i / n) * 24 * 60) : `${tv.fmt.num((i / n) * SCALES[curve].span, 2)} ${SCALES[curve].time}`);
/** Uhrzeit aus Minuten seit Mitternacht. */
const clock = (min: number): string => [Math.floor(Math.round(min) / 60), Math.round(min) % 60].map((x) => String(x).padStart(2, '0')).join(':');
/** Abtastrate in Worten: je Sekunde, bei der Temperatur der Abstand in Minuten. */
export function rateText(tv: Tv, curve: Curve, n: number): string {
  const { fmt, tr } = tv;
  if (curve === 'temp') return tr('sEvery', { x: fmt.num(1440 / n, 1) });
  return tr('sRate', { x: fmt.num(n / (curve === 'herz' ? 2 : 0.01), 1) });
}
/** Fehlt mehr als ein Zehntel der Skala, ist die Spitze zwischen zwei Messungen verschwunden. */
export const missesPeak = (s: Pick<SampleView, 'peak' | 'seen'>): boolean => s.peak - s.seen > 0.1;

export function sampleMessage(tv: Tv, s: SampleView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('sHidden', { n: s.samples.length }), tone: 'info' };
  // Alle Messwerte gleich: Von der Schwingung ist nichts übrig
  if (s.samples.every((u) => Math.abs(u - s.samples[0]!) < 1e-9)) return { text: tr('sFlat', { a: withUnit(tv, s.curve, s.samples[0]!) }), tone: 'no' };
  if (missesPeak(s)) return { text: tr('sMissed', { a: withUnit(tv, s.curve, s.peak), b: withUnit(tv, s.curve, s.seen) }), tone: 'no' };
  if (s.gap > 0.04) return { text: tr(s.fill === 'linie' ? 'sCoarseLine' : 'sCoarse', { n: s.samples.length }), tone: 'info' };
  return { text: tr(s.fill === 'linie' ? 'sFineLine' : 'sFine', { n: s.samples.length }), tone: 'ok' };
}
const PHOTO: Record<Curve, ImageKey> = { ton: 'stimmgabel', klang: 'mikrofon', temp: 'thermometer', herz: 'oszilloskop' };

export function drawSample(v: View, r: Rect, s: SampleView): void {
  const { tr, fmt } = v;
  const n = s.samples.length;
  titleRow(v, tr('sTitle'), r.w, rateText(v, s.curve, n));
  const bottom = footer(v, r, sampleMessage(v, s));
  const p = plotRect(v.compact, r);
  axes(v, p, s.curve);
  analog(v, p, s.curve);
  if (!s.hidden && s.fill === 'linie') drawLine(v, p, (t) => joinedAt(s.samples, t), { color: warmColor(v) });
  else if (!s.hidden) stairs(v, p, s.samples);
  dots(v, p, s.samples, s.k);
  v.hit('sample', p, tr('labSample'));
  const side: Rect = v.compact ? { x: 8, y: p.y + p.h + 26, w: r.w - 16, h: 0 } : { x: p.x + p.w + 20, y: 40, w: r.w - p.x - p.w - 28, h: 0 };
  let y = side.y;
  const at = s.k / n;
  heading(v, tr('sPoint', { k: s.k + 1, n }), side.x, y + 11);
  y += 18;
  y +=
    valueRows(
      v,
      { ...side, y },
      [
        [tr('sTime'), timeOf(v, s.curve, s.k, n)],
        [tr('sValue'), withUnit(v, s.curve, curveAt(s.curve, at))],
        [tr('sPeak'), withUnit(v, s.curve, s.peak)],
        [tr('sSeen'), s.hidden ? '?' : withUnit(v, s.curve, s.seen)],
        [tr('sGap'), s.hidden ? '?' : `${fmt.num(s.gap * 100, 1)}${v.lang === 'de' ? '\u00a0' : ''}%`],
      ],
      v.compact ? 20 : 23,
    ) + 8;
  const names = [
    { name: tr('lineAnalog'), color: mainColor(v) },
    { name: tr(s.fill === 'linie' ? 'lineJoined' : 'lineStairs'), color: warmColor(v) },
  ];
  if (v.compact) {
    y += legend(v, side.x, y, s.hidden ? names.slice(0, 1) : names) + 6;
    if (bottom - y > 70) drawTile(v, { x: side.x, y, w: side.w, h: bottom - y }, PHOTO[s.curve]);
    return;
  }
  legend(v, p.x, p.y + p.h + 28, s.hidden ? names.slice(0, 1) : names);
  drawTile(v, { x: side.x, y, w: side.w, h: bottom - y }, PHOTO[s.curve], tr(`pic_${s.curve}`));
  drawTile(v, { x: p.x + 230, y: p.y + p.h + 24, w: p.w - 230, h: Math.max(24, bottom - p.y - p.h - 24) }, 'stoppuhr');
}
