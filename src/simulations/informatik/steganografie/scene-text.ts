/** Ansicht „Im Text“: Botschaft in einem harmlosen Brief finden. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, text, type View } from './common';
import { LETTERS, type Letter } from './data';
import { LAST, letterAt, readLines } from './model';
import { badColor, drawMessage, footer, mainColor, panel, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface TextState {
  letter: Letter;
  at: number;
  hidden: boolean;
}
export const textState = (id: unknown, at: number, hidden: boolean): TextState => ({ letter: LETTERS.find((l) => l.id === id) ?? LETTERS[0]!, at: Math.min(LAST, Math.max(1, at)), hidden });
export const readNow = (v: Pick<Tv, 'lang'>, s: TextState): string => readLines(s.letter[v.lang], s.at);
export function textMessage(v: Tv, s: TextState): Message {
  if (s.hidden) return { text: v.tr('tAsk'), tone: 'info' };
  const word = readNow(v, s);
  const which = v.tr(s.at === LAST ? 'tWhichLast' : 'tWhich', { n: s.at });
  return s.at === s.letter.at ? { text: v.tr('tFound', { q: which, w: word }), tone: 'ok' } : { text: v.tr('tNothing', { q: which, w: word }), tone: 'info' };
}
export function drawText(v: View, r: Rect, s: TextState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('tTitle'), r.w);
  const end = footer(v, r, textMessage(v, s));
  const w = wide ? r.w - 236 : r.w - 16;
  // Briefe wählen
  const bw = (w - 12) / 3;
  LETTERS.forEach((l, i) => {
    const q: Rect = { x: 8 + i * (bw + 6), y: 32, w: bw, h: 44 };
    chip(v, q, l.name[v.lang], { active: l.id === s.letter.id });
    v.hit(`l${i}`, q, l.name[v.lang]);
  });
  const lines = s.letter[v.lang];
  const lh = wide ? (lines.length > 5 ? 28 : 34) : 40;
  const paper: Rect = { x: 8, y: 86, w, h: lines.length * lh + 24 };
  drawPaper(v, paper, lines, lh, s);
  let y = paper.y + paper.h + 12;
  heading(v, v.tr('tPick'), 8, y + 10);
  y += 18;
  const cw = (w - 24) / 5;
  for (let n = 1; n <= LAST; n++) {
    const q: Rect = { x: 8 + (n - 1) * (cw + 6), y, w: cw, h: 44 };
    chip(v, q, n === LAST ? v.tr('tLast') : `${n}.`, { active: n === s.at, size: wide ? 13 : 12 });
    v.hit(`n${n}`, q, v.tr(n === LAST ? 'tWhichLast' : 'tWhich', { n }));
  }
  y += 56;
  if (end - y > 30 && !s.hidden) y += drawMessage(v, 8, y, w, [...readNow(v, s)], -1, wide ? 26 : 30) + 8;
  if (wide) drawTile(v, { x: r.w - 218, y: 32, w: 210, h: end - 32 }, 'brief', v.tr('tPhoto'));
  else if (end - y > 90) drawTile(v, { x: 8, y, w, h: Math.min(170, end - y) }, 'brief', v.tr('tPhoto'));
}
/** Brief mit Linien; der gewählte Buchstabe jeder Zeile ist unterstrichen und fett. */
function drawPaper(v: View, r: Rect, lines: readonly string[], lh: number, s: TextState): void {
  const g = v.g;
  panel(v, r);
  let size = v.compact ? 15 : 17;
  while (size > 11 && lines.some((l) => measure(v, l, size, 400) > r.w - 24)) size -= 0.5;
  lines.forEach((line, i) => {
    const y = r.y + 12 + (i + 0.5) * lh;
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(r.x + 12, y + lh / 2 - 3);
    g.lineTo(r.x + r.w - 12, y + lh / 2 - 3);
    g.stroke();
    const hit = s.hidden ? null : letterAt(line, s.at);
    if (hit) {
      const x = r.x + 12 + measure(v, line.slice(0, hit.index), size);
      const w = measure(v, hit.char, size);
      g.save();
      roundRect(g, x - 3, y - size * 0.72, w + 6, size * 1.44, 4);
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.4 : 0.2);
      g.fill();
      g.fillStyle = badColor(v);
      g.fillRect(x - 1, y + size * 0.55, w + 2, 2.5);
      g.restore();
    }
    text(v, line, r.x + 12, y, { size, base: 'middle' });
  });
}
