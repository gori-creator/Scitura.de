/** Ansicht „In einer Sekunde“: größtes n in gegebener Zeit oder Dauer bei gegebenem n. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { big, STYLE } from './chart';
import { card, measure, paragraph, text, type View } from './common';
import { CLASSES, duration, grow, largestN, NAME, SPANS, TERM, type Growth, type Span } from './growth';
import { footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export type SecondView = 'groesse' | 'dauer';
export interface SecondState {
  view: SecondView;
  /** Schritte je Sekunde als Zehnerpotenz. */
  speed: number;
  /** So viel schneller ist der zweite Rechner. */
  factor: number;
  span: Span;
  n: number;
  hidden: boolean;
}
/** Größtes n mit dem alten und dem schnelleren Rechner. */
export function reach(s: Pick<SecondState, 'speed' | 'factor' | 'span'>, c: Growth): [number, number] {
  const steps = 10 ** s.speed * SPANS[s.span];
  return [largestN(c, steps), largestN(c, steps * s.factor)];
}
/** Dauer in Sekunden, alt und schneller. */
export function wait(s: Pick<SecondState, 'speed' | 'factor' | 'n'>, c: Growth): [number, number] {
  const t = grow(c, s.n) / 10 ** s.speed;
  return [t, t / s.factor];
}
export function durationText(v: Tv, seconds: number): string {
  if (!Number.isFinite(seconds)) return v.tr('uNever');
  const d = duration(seconds);
  if (d.unit === 'ewig') return v.tr(d.value < 10 ? 'uUniverse1' : 'uUniverse', { k: big(v, Math.floor(d.value)) });
  const x = d.value < 10 ? v.fmt.num(d.value, 1) : big(v, Math.round(d.value));
  return `${x} ${v.tr(x === '1' ? `u1_${d.unit}` : `u_${d.unit}`)}`;
}
const reachText = (v: Tv, n: number): string => (Number.isFinite(n) ? big(v, n) : v.tr('sAny'));

export function secondMessage(v: Tv, s: SecondState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (s.view === 'dauer') return { text: v.tr('sWait', { n: big(v, s.n), a: durationText(v, wait(s, 'n2')[0]), b: durationText(v, wait(s, '2n')[0]) }), tone: 'info' };
  const [a, b] = reach(s, '2n');
  if (s.factor === 1) return { text: v.tr('sReach', { a, q: reachText(v, reach(s, 'n2')[0]) }), tone: 'info' };
  return { text: v.tr('sFaster', { k: v.fmt.num(s.factor), d: b - a, a, b }), tone: 'info' };
}
const MACHINE: Record<number, ImageKey> = { 6: 'handy', 9: 'laptop', 12: 'server' };

export function drawSecond(v: View, r: Rect, s: SecondState): void {
  const wide = !v.compact;
  const g = v.g;
  titleRow(v, v.tr(s.view === 'dauer' ? 'sTitleWait' : 'sTitle', { n: big(v, s.n), t: v.tr(`span_${s.span}`) }), r.w);
  const bottom = footer(v, r, secondMessage(v, s));
  const side = wide ? 176 : 0;
  const w = r.w - 16 - (side ? side + 12 : 0);
  const two = s.factor > 1;
  const head = v.tr('sHead', { p: big(v, 10 ** s.speed) });
  const second = two ? v.tr('sHead2', { k: v.fmt.num(s.factor) }) : '';
  // Passt beides nicht nebeneinander (Handy), kommt der zweite Rechner in eine eigene Zeile
  const broken = two && measure(v, head + second, 12.5) > r.w - 16;
  const muted = { size: 12.5, color: v.th.muted };
  text(v, broken ? head : head + second, 8, 42, muted);
  if (broken) text(v, second.replace(/^[\s·]+/, ''), 8, 58, muted);
  const y0 = broken ? 68 : 52;
  const tileH = wide ? 0 : 96;
  const rowH = (bottom - y0 - (tileH ? tileH + 8 : 0) - 5 * 5) / 6;
  CLASSES.forEach((c, i) => {
    const row: Rect = { x: 8, y: y0 + i * (rowH + 5), w, h: rowH };
    const color = v.th.series[STYLE[c].series]!;
    card(v, row, c === '2n' ? color : undefined);
    const nameW = wide ? 120 : 92;
    text(v, `${STYLE[c].mark} ${TERM[c]}`, row.x + 12, row.y + rowH / 2 - 7, { size: wide ? 15 : 13, weight: 700, base: 'middle' });
    text(v, NAME[c][v.lang], row.x + 12, row.y + rowH / 2 + 12, { size: 11.5, base: 'middle', color: v.th.muted });
    const vals = s.view === 'dauer' ? wait(s, c) : reach(s, c);
    const label = (x: number) => (s.hidden ? '?' : s.view === 'dauer' ? durationText(v, x) : reachText(v, x));
    // Balken in Zehnerpotenzen: Dauer ab 1 ns, Größe ab 1
    const share = (x: number) => Math.max(0.01, Math.min(1, s.view === 'dauer' ? (Math.log10(Math.max(1e-9, x)) + 9) / 27 : Math.log10(Math.max(1, x)) / 18));
    const lines = two ? 2 : 1;
    const barH = Math.min(18, (rowH - 8) / lines - 2);
    const bx = row.x + nameW + 12;
    const bw = row.w - nameW - 22;
    for (let k = 0; k < lines; k++) {
      const y = row.y + rowH / 2 + (k - (lines - 1) / 2) * (barH + 5) - barH / 2;
      const col = k ? okColor(v) : mainColor(v);
      g.save();
      roundRect(g, bx, y, bw, barH, 4);
      g.fillStyle = withAlpha(v.th.text, 0.05);
      g.fill();
      if (!s.hidden) {
        roundRect(g, bx, y, Math.max(4, bw * share(vals[k]!)), barH, 4);
        g.fillStyle = withAlpha(col, 0.3);
        g.fill();
      }
      g.restore();
      text(v, (two ? (k ? '② ' : '① ') : '') + label(vals[k]!), bx + 8, y + barH / 2 + 0.5, { size: wide ? 13.5 : 12.5, weight: 600, base: 'middle' });
    }
  });
  const keys: ImageKey[] = [MACHINE[s.speed] ?? 'server', s.span === 's' ? 'stoppuhr' : 'sanduhr'];
  if (wide) {
    const x = r.w - side - 8;
    const h = (bottom - 34 - 10) / 2;
    drawTile(v, { x, y: 34, w: side, h }, keys[0]!, v.tr(`mach_${s.speed}`));
    drawTile(v, { x, y: 44 + h, w: side, h }, s.view === 'dauer' ? 'sanduhr' : keys[1]!, v.tr('sBars'));
  } else {
    const y = bottom - tileH;
    drawTile(v, { x: 8, y, w: 96, h: tileH }, keys[0]!);
    drawTile(v, { x: 112, y, w: 96, h: tileH }, s.view === 'dauer' ? 'sanduhr' : keys[1]!);
    const lines = [v.tr(`mach_${s.speed}`), v.tr('sBars')];
    let ty = y;
    for (const l of lines) ty += paragraph(v, l, 216, ty, r.w - 224, { size: 12, color: v.th.muted }) + 4;
  }
}
