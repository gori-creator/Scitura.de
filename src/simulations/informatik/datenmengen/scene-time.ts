/** Ansicht „Übertragung“: vier Verbindungen laden dieselbe Datei im Zeitraffer. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, text, type View } from './common';
import { footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { guesses, seconds, short, sizeText, timeText } from './size';
import { fileOf, FILES, lineOf, LINES, type Line, type Thing } from './things';
import { drawTile } from './tiles';

/** So lange dauert die gewählte Übertragung im Zeitraffer (Sekunden). */
export const RUN = 5;
export interface TimeView {
  file: Thing;
  line: Line;
  /** Anteil der gewählten Übertragung, 0 bis 1. */
  at: number;
  /** Dauer der gewählten Übertragung in Sekunden. */
  total: number;
  /** Geschätzte Zeit (Nummer in `guesses`) oder −1. */
  guess: number;
  /** Welche Zeiten zur Wahl stehen. */
  variant: number;
  hidden: boolean;
  /** Verdeckt wurde „Abspielen“ oder „Zum Ende“ gedrückt. */
  blocked?: boolean;
}
export function timeView(file: string, line: string, at: number, guess: number): Omit<TimeView, 'hidden' | 'blocked'> {
  const f = fileOf(file);
  const l = lineOf(line);
  // Bei sehr kurzen Zeiten keine Millionstelsekunden anbieten
  const place = FILES.indexOf(f) + LINES.indexOf(l);
  return { variant: f.bytes < 5e6 ? place % 2 : place % 3, file: f, line: l, at: Math.min(1, Math.max(0, at)), total: seconds(f.bytes, l.mbit), guess: guess >= 0 && guess < 4 ? guess : -1 };
}
/** Fortschritt jeder Verbindung zum selben Zeitpunkt. */
export const progress = (s: Pick<TimeView, 'line' | 'at'>, l: Line): number => Math.min(1, (s.at * l.mbit) / s.line.mbit);
export function timeMessage(tv: Tv, s: TimeView): Message {
  const { tr, lang } = tv;
  if (s.hidden) return { text: tr(s.blocked ? 'dLocked' : 'hiddenMsg'), tone: 'info' };
  const vars = { r: short(s.line.mbit, lang), b: short(s.line.mbit / 8, lang), t: timeText(s.total, lang), s: sizeText(s.file.bytes, lang) };
  if (s.at >= 1) return { text: tr('dDone', vars), tone: 'ok' };
  if (s.at > 0) return { text: tr('dRun', { ...vars, now: timeText(s.at * s.total, lang) }), tone: 'info' };
  if (s.guess < 0) return { text: tr('dStart', vars), tone: 'info' };
  const { time, factor } = guesses(s.total, s.variant)[s.guess]!;
  const g = timeText(time, lang);
  if (factor === 1) return { text: tr('dRight', vars), tone: 'ok' };
  return { text: tr(factor > 1 ? 'dLong' : factor === 1 / 8 ? 'dBits' : 'dShort', { ...vars, g }), tone: 'no' };
}
/** Solange noch geschätzt werden darf, bleiben Zeiten und Rechenweg verborgen. */
export const asking = (s: Pick<TimeView, 'at' | 'guess' | 'hidden'>): boolean => !s.hidden && s.at === 0 && s.guess < 0;
export const timeSteps = (tv: Tv, s: TimeView): string[] => {
  const { lang, tr } = tv;
  const mb = s.file.bytes / 1e6;
  const per = s.line.mbit / 8;
  return [
    tr('dStep1', { r: short(s.line.mbit, lang), b: short(per, lang) }),
    tr('dStep2', { m: short(mb, lang), b: short(per, lang), s: short(s.total, lang, 4), t: s.total < 60 ? '' : ` ${s.total < 3600 && Number.isInteger(s.total) ? '=' : '≈'} ${timeText(s.total, lang)}` }),
  ];
};
export function drawTime(v: View, r: Rect, s: TimeView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('dTitle', { f: s.file.name[v.lang][0]!.toUpperCase() + s.file.name[v.lang].slice(1), s: sizeText(s.file.bytes, v.lang) }), r.w, s.hidden ? '' : timeText(s.at * s.total, v.lang));
  const bottom = footer(v, r, timeMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 44 : 40;
  heading(v, v.tr('dRace'), 8, y);
  y += 8;
  const h = wide ? 50 : 62;
  const lab = wide ? 190 : 0;
  const bh = wide ? 26 : 20;
  LINES.forEach((l) => {
    const on = l === s.line;
    const p = s.hidden ? 0 : progress(s, l);
    const q: Rect = { x: 8, y, w, h: h - 4 };
    if (on) {
      v.g.fillStyle = withAlpha(warmColor(v), v.th.dark ? 0.16 : 0.1);
      v.g.fillRect(q.x, q.y, q.w, q.h);
      v.g.fillStyle = warmColor(v);
      v.g.fillRect(q.x, q.y, 4, q.h);
    }
    text(v, l.name[v.lang], q.x + 12, y + (wide ? 20 : 17), { size: 14, weight: on ? 700 : 500 });
    const rate = v.tr('dRate', { r: short(l.mbit, v.lang) });
    if (wide) text(v, rate, q.x + 12, y + 37, { size: 12.5, color: v.th.muted });
    else text(v, rate, q.x + 160, y + 17, { size: 12.5, color: v.th.muted });
    const bar: Rect = { x: q.x + 12 + lab, y: y + (wide ? 10 : 28), w: w - 24 - lab - 106, h: bh };
    v.g.fillStyle = withAlpha(v.th.text, 0.1);
    v.g.fillRect(bar.x, bar.y, bar.w, bar.h);
    v.g.fillStyle = p >= 1 ? okColor(v) : on ? warmColor(v) : v.th.muted;
    v.g.fillRect(bar.x, bar.y, bar.w * p, bar.h);
    const t = s.hidden || asking(s) ? '?' : `${p >= 1 ? '✓ ' : ''}${timeText(seconds(s.file.bytes, l.mbit), v.lang)}`;
    text(v, t, q.x + w - 8, bar.y + bh / 2 + 1, { size: 13, weight: 600, align: 'right', base: 'middle' });
    v.hit(`l-${l.key}`, q, v.tr('dPick', { l: l.name[v.lang], r: short(l.mbit, v.lang) }));
    y += h;
  });
  y += 12;
  heading(v, v.tr(asking(s) ? 'dGuess' : 'nWay'), 8, y);
  if (asking(s)) {
    const per = wide ? 4 : 2;
    const cw = (w - 8 * (per - 1)) / per;
    guesses(s.total, s.variant).forEach(({ time: t }, i) => {
      const q: Rect = { x: 8 + (i % per) * (cw + 8), y: y + 8 + Math.floor(i / per) * 54, w: cw, h: 48 };
      chip(v, q, timeText(t, v.lang), { size: 14 });
      v.hit(`g-${i}`, q, v.tr('dTry', { t: timeText(t, v.lang) }));
    });
    y += 8 + (4 / per) * 54 + 6;
  } else if (s.hidden) {
    chip(v, { x: 8, y: y + 8, w, h: 46 }, '?', { size: 20 });
    y += 62;
  } else {
    for (const line of timeSteps(v, s)) {
      text(v, line, 8, y + 22, { size: wide ? 15 : 13, weight: 600 });
      y += 23;
    }
    y += 14;
  }
  if (bottom - y > 64) drawTile(v, { x: 8, y, w, h: Math.min(190, bottom - y) }, 'router');
}
