/** Ansicht „Zu selten gemessen“: Zu denselben Messpunkten passt auch ein tieferer Ton. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { dots, drawLine, legend, plotRect, xAt } from './chart';
import { bars, badColor, footer, frame, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { fitOf, foldedTone, heardTone, type Fit } from './signal';
import { drawTile } from './tiles';

/** Gezeigter Ausschnitt in Sekunden. */
export const WINDOW = 0.01;
export interface AliasView {
  /** Frequenz des Tons und Abtastrate in Hertz. */
  f: number;
  rate: number;
  fit: Fit;
  /** Ton, der zu den Messpunkten passt (mit Vorzeichen). */
  folded: number;
  /** Frequenz, die beim Abspielen zu hören ist. */
  heard: number;
  hidden: boolean;
}
export const aliasView = (f: number, rate: number): Omit<AliasView, 'hidden'> => ({ f, rate, fit: fitOf(f, rate), folded: foldedTone(f, rate), heard: heardTone(f, rate) });
/** Sinus mit der Frequenz f, auf 0 bis 1 gestreckt. */
export const wave = (f: number, seconds: number): number => 0.5 + 0.45 * Math.sin(2 * Math.PI * f * seconds);

export function aliasMessage(tv: Tv, s: AliasView): Message {
  const { tr, fmt } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const vars = { f: fmt.num(s.f, 0), r: fmt.num(s.rate, 0), x: fmt.num(s.heard, 0) };
  if (s.fit === 'ok') return { text: tr('aOk', vars), tone: 'ok' };
  if (s.fit === 'half') return { text: tr('aHalf', vars), tone: 'no' };
  return { text: tr(s.heard === 0 ? 'aZero' : 'aWrong', vars), tone: 'no' };
}

export function drawAlias(v: View, r: Rect, s: AliasView): void {
  const { tr, fmt } = v;
  const hz = (x: number) => `${fmt.num(x, 0)} Hz`;
  titleRow(v, tr('aTitle'), r.w, tr('aRate', { x: fmt.num(s.rate, 0) }));
  const bottom = footer(v, r, aliasMessage(v, s));
  const p0 = plotRect(v.compact, r);
  const p: Rect = { ...p0, x: 8, w: p0.x + p0.w - 8 };
  frame(v, p);
  for (let ms = 0; ms <= 10; ms += 2) text(v, `${ms}${ms === 10 ? ' ms' : ''}`, xAt(p, ms / 10), p.y + p.h + 15, { size: 11.5, color: v.th.muted, align: ms ? (ms === 10 ? 'right' : 'center') : 'left' });
  drawLine(v, p, (t) => wave(s.f, t * WINDOW), { color: mainColor(v), width: 2, alpha: 0.8 });
  if (!s.hidden && s.fit !== 'ok') drawLine(v, p, (t) => wave(s.heard && s.folded, t * WINDOW), { color: badColor(v), width: 3.5, dash: [9, 5] });
  // Messpunkte: der erste bei 0; einer mehr, falls er genau auf dem rechten Rand liegt
  const count = Math.max(1, Math.round(s.rate * WINDOW));
  dots(
    v,
    p,
    Array.from({ length: count }, (_, i) => wave(s.f, i / s.rate)),
    -1,
    false,
  );
  const side: Rect = v.compact ? { x: 8, y: p.y + p.h + 24, w: r.w - 16, h: 0 } : { x: p.x + p.w + 20, y: 40, w: r.w - p.x - p.w - 28, h: 0 };
  let y = side.y;
  heading(v, tr('aTones'), side.x, y + 11);
  y += 18;
  bars(v, { x: side.x, y, w: side.w, h: 88 }, [
    { name: tr('aReal'), value: s.f, label: hz(s.f), color: mainColor(v) },
    { name: tr('aHalfRate'), value: s.rate / 2, label: hz(s.rate / 2), color: okColor(v) },
    { name: tr('aHeard'), value: s.hidden ? null : s.heard, label: hz(s.heard), color: badColor(v) },
  ]);
  y += 96;
  y += paragraph(v, tr('aRule'), side.x, y, side.w, { size: 13, color: v.th.muted, maxLines: 5 }) + 8;
  const names = [
    { name: tr('aReal'), color: mainColor(v) },
    { name: tr('aHeard'), color: badColor(v), dash: [7, 4] },
  ];
  const shown = !s.hidden && s.fit !== 'ok' ? names : names.slice(0, 1);
  if (v.compact) {
    if (bottom - y > 70) drawTile(v, { x: side.x, y, w: side.w, h: bottom - y }, 'lautsprecher');
    return;
  }
  legend(v, p.x, p.y + p.h + 28, shown);
  drawTile(v, { x: side.x, y, w: side.w, h: bottom - y }, 'lautsprecher');
  drawTile(v, { x: p.x + 230, y: p.y + p.h + 24, w: p.w - 230, h: Math.max(24, bottom - p.y - p.h - 24) }, 'kopfhoerer');
}
