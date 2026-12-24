/** Ansicht „Messen und Kalibrieren“: Messwerte, Ausgleichsgerade, Genauigkeit und Auflösung. */
import type { Rect } from '../../../sim-core';
import { axes, chips, dot, mainColor, okColor, polyline, say, table, text, title, warnColor, type Message, type View } from './common';
import { page, tail } from './layout';
import { photoGrid } from './tiles';
import { datasheetTemperature, fitLine, indicated, measurements, RANGES, sensitivity, worstError, type CalSetup, type Line } from './model';

export interface MeasureState extends CalSetup {
  /** Eigene Ausgleichsgerade statt Datenblatt. */
  cal: boolean;
  hidden: boolean;
}

export const lineOf = (s: MeasureState): Line | null => (s.cal ? fitLine(measurements(s)) : null);

export interface Row {
  t: number;
  u: number;
  shown: number;
  diff: number;
}

const r1 = (x: number): number => Math.round(x * 10) / 10;

/** Messreihe mit angezeigter Temperatur; die Abweichung wird aus den gerundeten Zahlen gebildet. */
export function measureRows(s: MeasureState): Row[] {
  const line = lineOf(s);
  return measurements(s).map((p) => {
    const t = r1(p.t);
    const shown = r1(indicated(p.u, line));
    return { t, u: p.u, shown, diff: r1(shown - t) };
  });
}

export function quality(s: MeasureState): { sens: number; step: number; worst: number } {
  const [a, b] = RANGES[s.range];
  const sens = sensitivity((a + b) / 2);
  // Die genannte größte Abweichung darf nie kleiner sein als ein Wert der Tabelle (mit Streuung).
  const worst = Math.max(worstError(s, lineOf(s)), ...measureRows(s).map((row) => Math.abs(row.diff)));
  return { sens, step: s.resolution / sens, worst };
}

export function measureMessage(v: Pick<View, 'lang' | 'fmt'>, s: MeasureState): Message {
  const f = v.fmt;
  const q = quality(s);
  if (s.hidden) return { tone: 'info', text: say(v, 'Passt die Gerade zu allen Punkten? Überlege auch, was die letzte Stelle der Anzeige verspricht.', 'Does the line fit all points? Also think about what the last digit of the display promises.') };
  if (!s.cal && Math.abs(s.offset) >= 0.02)
    return {
      tone: 'no',
      text: say(v, `Das Messgerät zeigt immer ${f.num(Math.round(s.offset * 1000), 0)} mV daneben. Feine Stufen helfen nicht: Die Anzeige liegt bis zu ${f.fixed(q.worst, 1)} K falsch.`, `The meter is always off by ${f.num(Math.round(s.offset * 1000), 0)} mV. Fine steps do not help: the display is wrong by up to ${f.fixed(q.worst, 1)} K.`),
    };
  if (s.cal && s.range === 'weit')
    return {
      tone: 'no',
      text: say(v, `Die Kennlinie ist gekrümmt: Eine Gerade passt im weiten Bereich nur mit bis zu ${f.fixed(q.worst, 1)} K Abweichung.`, `The characteristic is curved: over the wide range a straight line is off by up to ${f.fixed(q.worst, 1)} K.`),
    };
  return {
    tone: 'ok',
    text: say(v, `Größte Abweichung im Bereich: ${f.fixed(q.worst, 1)} K (${s.cal ? 'kalibriert' : 'nach Datenblatt'}).`, `Largest deviation in the range: ${f.fixed(q.worst, 1)} K (${s.cal ? 'calibrated' : 'datasheet'}).`),
  };
}

function drawChart(v: View, r: Rect, s: MeasureState): void {
  const [a0, b0] = RANGES[s.range];
  const points = measurements(s);
  const us = points.map((p) => p.u);
  const lo = Math.max(0, Math.floor((Math.min(...us) - 0.2) * 2) / 2);
  const hi = Math.min(5, Math.ceil((Math.max(...us) + 0.2) * 2) / 2);
  const yLo = a0 - 10;
  const yHi = b0 + 10;
  const a = axes(v, r, { min: lo, max: hi, label: say(v, 'abgelesene Spannung U in V', 'measured voltage U in V') }, { min: yLo, max: yHi, label: say(v, 'ϑ in °C', 'ϑ in °C') });
  const clip = (t: number): number => Math.min(yHi, Math.max(yLo, t));
  const curve = (fn: (u: number) => number, col: string, dash: number[] = []) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 80; i++) {
      const u = lo + ((hi - lo) * i) / 80;
      const t = fn(u);
      if (u > 0.01 && u < 4.99 && t >= yLo && t <= yHi) pts.push([a.x(u), a.y(clip(t))]);
    }
    polyline(v, pts, col, 2.2, dash);
  };
  const line = lineOf(s);
  curve(datasheetTemperature, line ? v.th.muted : mainColor(v), line ? [6, 4] : []);
  if (line) curve((u) => line.m * u + line.c, mainColor(v));
  for (const p of points) dot(v, a.x(p.u), a.y(clip(p.t)), 5, warnColor(v));
}

export function drawMeasure(v: View, r: Rect, s: MeasureState): void {
  title(v, say(v, 'Messen und Kalibrieren', 'Measuring and calibrating'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'cal-0', label: say(v, 'Datenblatt', 'datasheet'), active: !s.cal },
      { id: 'cal-1', label: say(v, 'eigene Ausgleichsgerade', 'own best-fit line'), active: s.cal },
    ],
    2,
    30,
  ) + 6;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'rg-schmal', label: '10 °C … 40 °C', active: s.range === 'schmal' },
      { id: 'rg-weit', label: '−20 °C … 90 °C', active: s.range === 'weit' },
    ],
    2,
    30,
  ) + 8;
  const p = page(v, r, y);
  const h = p.wide ? Math.min(330, p.limit - y - 4) : 190;
  drawChart(v, { x: p.left.x, y, w: p.left.w, h }, s);
  const f = v.fmt;
  const rows = measureRows(s);
  const q = quality(s);
  const max = v.compact ? 4 : 9;
  const pickRows = rows.length <= max ? rows : Array.from({ length: max }, (_, i) => rows[Math.round((i * (rows.length - 1)) / (max - 1))]!);
  const signed = (x: number): string => `${x > 0 ? '+' : ''}${f.fixed(x, 1)}`;
  const data = pickRows.map((row) => [f.fixed(row.t, 1), f.fixed(row.u, 3), s.hidden ? '?' : f.fixed(row.shown, 1), s.hidden ? '?' : signed(row.diff)]);
  const head = [say(v, 'wahr °C', 'true °C'), 'U in V', say(v, 'Anzeige', 'shown'), say(v, 'Abw. K', 'error K')];
  const rect = p.wide ? p.right : p.left;
  let ty = p.wide ? y : y + h + 6;
  ty += table(v, rect.x, ty, rect.w, head, data, { rowH: v.compact ? 18 : 21 }) + 6;
  const qRows = [
    [say(v, 'Empfindlichkeit', 'sensitivity'), `${f.num(q.sens * 1000, 1)} mV/K`],
    [say(v, 'Auflösung (Stufe)', 'resolution (step)'), `${f.num(q.step, q.step < 1 ? 2 : 1)} K`],
    [say(v, 'größte Abweichung', 'largest deviation'), s.hidden ? '?' : `${f.fixed(q.worst, 1)} K`],
  ];
  ty += table(v, rect.x, ty, rect.w, [say(v, 'Güte', 'quality'), ''], qRows, { widths: [1.3, 1], rowH: v.compact ? 18 : 21 }) + 6;
  if (p.wide) {
    const below = y + h + 6;
    text(v, say(v, 'Punkte: Vergleich mit dem Referenzthermometer', 'dots: comparison with the reference thermometer'), p.left.x + 6, below + 14, { size: 12, color: warnColor(v) });
    text(v, say(v, s.cal ? 'durchgezogen: Ausgleichsgerade, gestrichelt: Datenblatt' : 'Kurve: Umrechnung nach Datenblatt', s.cal ? 'solid: best-fit line, dashed: datasheet' : 'curve: conversion by datasheet'), p.left.x + 6, below + 32, { size: 12, color: s.cal ? okColor(v) : mainColor(v) });
    photoGrid(v, p.left.x, below + 44, p.left.w, p.bottom, [
      { key: 'fieber', caption: say(v, 'Fieberthermometer', 'fever thermometer') },
      { key: 'digitalwaage', caption: say(v, 'auch Waagen werden kalibriert', 'scales are calibrated too') },
      { key: 'kuechenwaage', caption: say(v, 'Küchenwaage', 'kitchen scale') },
    ], 160);
  }
  tail(v, p, ty, measureMessage(v, s), [
    { key: 'thermometer', caption: say(v, 'Referenzthermometer', 'reference thermometer') },
    { key: 'becherglas', caption: say(v, 'Wasserbad', 'water bath') },
    { key: 'heizplatte', caption: say(v, 'Heizplatte', 'hot plate') },
    { key: 'lineal', caption: say(v, 'auch ein Lineal hat Stufen', 'a ruler has steps too') },
  ]);
}
