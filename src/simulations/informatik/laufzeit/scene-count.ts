/** Ansicht „Schritte zählen“: Programm mit markierter Zeile, Punktbild, Verdopplungstest. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { big } from './chart';
import { chip, heading, paragraph, text, type View } from './common';
import { TERM, type Growth } from './growth';
import { DOUBLE_OF, DOUBLINGS, dotsOf, PROGRAM, programCode, type Doubling, type ProgramId } from './model';
import { codeBox, deepColor, footer, mainColor, panel, stats, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface CountState {
  id: ProgramId;
  n: number;
  guess: Doubling | null;
  /** So viele Ausführungen sind beim Abspielen schon gezeigt; `null` = alle. */
  shown: number | null;
  hidden: boolean;
}
const TILE: Record<ProgramId, ImageKey> = { formel: 'rechner', schleife: 'zaehler', zwei: 'zaehler', doppelt: 'eier', paare: 'glaeser', halb: 'papier', nhalb: 'papier', auswahl: 'reis' };

export function countMessage(v: Tv, s: CountState): Message {
  if (s.shown !== null) return { text: v.tr('cRun', { k: s.shown }), tone: 'info' };
  const p = PROGRAM[s.id];
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (!s.guess) return { text: v.tr('cAsk', { n: s.n, m: 2 * s.n }), tone: 'info' };
  const [a, b] = [p.count(s.n), p.count(2 * s.n)];
  const right = DOUBLE_OF[p.growth] === s.guess;
  const vars = { n: s.n, m: 2 * s.n, a: big(v, a), b: big(v, b), t: TERM[p.growth] };
  return { text: `${v.tr(right ? 'cYes' : 'cNo')} ${whyText(v, s.id, s.n, vars)}`, tone: right ? 'ok' : 'no' };
}

/** Faktor, dem sich der Verdopplungstest bei großem n nähert. */
const LIMIT: Partial<Record<Growth, number>> = { n: 2, n2: 4, nlog: 2 };

/**
 * Begründung zum Verdopplungstest. Weicht der Faktor bei diesem n um mehr als
 * 10 % vom Grenzwert ab, steht der wirkliche Faktor da.
 */
export function whyText(v: Pick<Tv, 'tr' | 'fmt'>, id: ProgramId, n: number, vars: Record<string, string | number>): string {
  const p = PROGRAM[id];
  const [a, b] = [p.count(n), p.count(2 * n)];
  const limit = LIMIT[p.growth];
  if (limit === undefined) return v.tr(`cWhy_${p.growth}`, vars);
  if (a === 0) return v.tr('cWhy_zero', vars);
  if (Math.abs(b / a - limit) <= 0.1 * limit) return v.tr(`cWhy_${p.growth}`, vars);
  return v.tr('cWhy_off', { ...vars, f: v.fmt.num(b / a, 1), e: limit });
}

export function drawDots(v: View, r: Rect, s: CountState): void {
  const g = v.g;
  panel(v, r);
  // Verdeckt: Die Felder ließen sich sonst abzählen
  if (s.hidden) {
    text(v, '?', r.x + r.w / 2, r.y + r.h / 2, { size: 28, align: 'center' });
    return;
  }
  const d = dotsOf(s.id, s.n);
  const box = { x: r.x + 12, y: r.y + 12, w: r.w - 24, h: r.h - 38 };
  const cell = Math.min(box.w / d.cols, box.h / d.rows, 46);
  const x0 = box.x + (box.w - cell * d.cols) / 2;
  const y0 = box.y + (box.h - cell * d.rows) / 2;
  const limit = s.shown ?? d.cells.length;
  d.cells.forEach((c, i) => {
    const on = i < limit;
    const col = c.tone ? deepColor(v) : mainColor(v);
    const pad = Math.max(0.6, cell * 0.1);
    g.save();
    roundRect(g, x0 + c.x * cell + pad, y0 + c.y * cell + pad, cell - 2 * pad, cell - 2 * pad, Math.min(4, cell / 5));
    g.fillStyle = on ? withAlpha(col, i === limit - 1 && s.shown !== null ? 1 : 0.7) : withAlpha(v.th.text, 0.07);
    g.fill();
    g.restore();
  });
  text(v, v.tr(`cDots_${s.id}`), r.x + r.w / 2, r.y + r.h - 10, { size: 12, color: v.th.muted, align: 'center' });
}

/** Programmtext mit Hinweis an den gezählten Zeilen. */
export function markedCode(id: ProgramId, n: number, note: string): string {
  const { marks } = PROGRAM[id];
  return programCode(id, n)
    .split('\n')
    .map((l, i) => (marks.includes(i + 1) ? `${l}  # ${note}` : l))
    .join('\n');
}

export function drawCount(v: View, r: Rect, s: CountState): void {
  const wide = !v.compact;
  const p = PROGRAM[s.id];
  titleRow(v, v.tr('cTitle'), r.w);
  const bottom = footer(v, r, countMessage(v, s));
  const code = markedCode(s.id, s.n, v.tr('cMark'));
  const covered = s.hidden || s.shown !== null;
  const count = s.shown !== null ? String(s.shown) : s.hidden ? '?' : v.fmt.num(p.count(s.n));
  const items = [
    { label: v.tr('cN'), value: String(s.n) },
    { label: v.tr('cCount'), value: count, color: mainColor(v) },
    // Die Formel würde den Verdopplungstest verraten
    { label: v.tr('cFormula'), value: s.guess && !covered ? p.formula : '?' },
  ];
  const chipH = 50;
  const chips = (x: number, y: number, w: number) => {
    heading(v, v.tr('cQuestion'), x, y + 12);
    const cols = 3;
    const cw = (w - (cols - 1) * 6) / cols;
    DOUBLINGS.forEach((d, i) => {
      const box: Rect = { x: x + (i % cols) * (cw + 6), y: y + 20 + Math.floor(i / cols) * (chipH + 6), w: cw, h: chipH };
      const right = s.guess && !covered ? (DOUBLE_OF[p.growth] === d ? 'ok' : s.guess === d ? 'no' : null) : null;
      chip(v, box, v.tr(`d_${d}`), { active: s.guess === d, mark: right, size: wide ? 13 : 12 });
      v.hit(`d-${d}`, box, v.tr('cGuess', { a: v.tr(`d_${d}`) }));
    });
  };
  if (wide) {
    const lw = 352;
    let y = 34;
    y += codeBox(v, { x: 8, y, w: lw, maxH: 190 }, code, p.marks[0]) + 10;
    stats(v, { x: 8, y, w: lw, h: 58 }, items);
    y += 68;
    chips(8, y, lw);
    const x = lw + 20;
    const w = r.w - x - 8;
    drawDots(v, { x, y: 34, w, h: 236 }, s);
    const ty = 280;
    drawTile(v, { x, y: ty, w: 150, h: bottom - ty }, TILE[s.id]);
    paragraph(v, v.tr(`cStory_${s.id}`), x + 164, ty, w - 164, { size: 13.5, maxLines: 7 });
    return;
  }
  let y = 32;
  y += codeBox(v, { x: 8, y, w: r.w - 16, maxH: 170 }, code, p.marks[0]) + 8;
  const rest = bottom - y - 58 - 132 - 16;
  drawDots(v, { x: 8, y, w: r.w - 16, h: rest }, s);
  y += rest + 8;
  stats(v, { x: 8, y, w: r.w - 16, h: 54 }, items);
  chips(8, y + 60, r.w - 16);
}
