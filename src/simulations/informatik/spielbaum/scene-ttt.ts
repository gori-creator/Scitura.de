/** Ansicht „Tic-Tac-Toe“: gegen den Rechner, mit Bewertung jedes Zuges. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, card, drawColor, mainColor, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { boardValue, freeCells, isOver, moveValues, searchCount, toMove, winnerOf, type Board, type Mark, type Value } from './model';
import { drawTile } from './tiles';

export interface TttState {
  board: Board;
  human: Mark;
  /** Bewertungen der freien Felder zeigen. */
  rate: boolean;
  hidden: boolean;
}
export const valueWord = (v: Tv, value: Value): string => v.tr(value === 1 ? 'valWin' : value === 0 ? 'valDraw' : 'valLose');
export const cellName = (v: Tv, i: number): string => v.tr('cellName', { r: Math.floor(i / 3) + 1, c: (i % 3) + 1 });

export function tttMessage(v: Tv, s: TttState): Message {
  const w = winnerOf(s.board);
  if (w) return { text: v.tr(w.mark === s.human ? 'tttWon' : 'tttLost'), tone: w.mark === s.human ? 'ok' : 'no' };
  if (!s.board.includes('.')) return { text: v.tr('tttDrawn'), tone: 'ok' };
  if (toMove(s.board) !== s.human) return { text: v.tr('tttWaiting'), tone: 'info' };
  return { text: v.tr('tttYourTurn', { m: s.human.toUpperCase() }), tone: 'info' };
}
/** Was die Stellung wert ist, aus Sicht der Seite am Zug. */
export function tttVerdict(v: Tv, s: TttState): string {
  if (s.hidden) return v.tr('guess');
  if (isOver(s.board)) return '';
  return v.tr(`pos${boardValue(s.board) + 1}`, { m: toMove(s.board).toUpperCase() });
}

export function drawMark(v: View, m: string, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  g.lineWidth = Math.max(3, r * 0.22);
  g.lineCap = 'round';
  g.strokeStyle = m === 'x' ? mainColor(v) : badColor(v);
  g.beginPath();
  if (m === 'x') {
    g.moveTo(x - r, y - r);
    g.lineTo(x + r, y + r);
    g.moveTo(x + r, y - r);
    g.lineTo(x - r, y + r);
  } else g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

export interface BoardOptions {
  /** Bewertungen je Feld. */
  values?: ReadonlyMap<number, Value>;
  /** Feldnummern 1 bis 9 in freien Feldern. */
  numbers?: boolean;
  /** Freie Felder antippbar. */
  tap?: boolean;
}
export function drawBoard(v: View, r: Rect, b: Board, o: BoardOptions = {}): void {
  const g = v.g;
  const th = v.th;
  const side = Math.min(r.w, r.h);
  const x0 = r.x + (r.w - side) / 2;
  const cs = side / 3;
  const win = winnerOf(b);
  for (let i = 0; i < 9; i++) {
    const box: Rect = { x: x0 + (i % 3) * cs + 3, y: r.y + Math.floor(i / 3) * cs + 3, w: cs - 6, h: cs - 6 };
    const value = o.values?.get(i);
    const col = value === undefined ? withAlpha(th.text, 0.3) : value === 1 ? okColor(v) : value === 0 ? drawColor(v) : badColor(v);
    const inLine = win?.line.includes(i) ?? false;
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = inLine ? withAlpha(okColor(v), 0.22) : value === undefined ? withAlpha(th.text, th.dark ? 0.06 : 0.035) : withAlpha(col, 0.15);
    g.fill();
    g.strokeStyle = inLine ? okColor(v) : col;
    g.lineWidth = inLine ? 3 : value === undefined ? 1 : 2;
    g.setLineDash(value === -1 ? [5, 3] : []);
    g.stroke();
    g.restore();
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    if (b[i] !== '.') drawMark(v, b[i]!, cx, cy, box.w * 0.26);
    else {
      if (value !== undefined) {
        const word = box.w >= 74 ? valueWord(v, value) : v.tr(value === 1 ? 'shortWin' : value === 0 ? 'shortDraw' : 'shortLose');
        text(v, word, cx, cy, { size: box.w >= 74 ? 13 : 15, weight: 700, align: 'center', base: 'middle' });
      }
      if (o.numbers) text(v, String(i + 1), cx, cy, { size: 18, weight: 600, align: 'center', base: 'middle', color: th.muted });
      if (o.tap) v.hit(`cell-${i}`, box, cellName(v, i));
    }
  }
}

export function drawTtt(v: View, r: Rect, s: TttState): void {
  titleRow(v, v.tr('tttTitle'), r.w);
  const m = tttMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const wide = !v.compact;
  const area: Rect = { x: 8, y: 32, w: r.w - 16, h: r.h - 32 - bh - 16 };
  const mine = !isOver(s.board) && toMove(s.board) === s.human;
  const show = s.rate && !s.hidden && mine;
  const values = show ? new Map(moveValues(s.board).map((x) => [x.cell, x.value])) : undefined;
  const side = wide ? Math.min(area.h, area.w * 0.55, 460) : Math.min(area.w, area.h * 0.55);
  drawBoard(v, { x: wide ? area.x : area.x + (area.w - side) / 2, y: area.y, w: side, h: side }, s.board, { values, tap: mine });
  const info: Rect = wide ? { x: area.x + side + 14, y: area.y, w: area.w - side - 14, h: area.h } : { x: area.x, y: area.y + side + 6, w: area.w, h: area.h - side - 6 };
  if (wide) card(v, info, mainColor(v));
  const x = info.x + (wide ? 14 : 0);
  const w = info.w - (wide ? 28 : 0);
  let y = info.y + (wide ? 12 : 0);
  if (s.rate && !s.hidden) y += paragraph(v, v.tr('tttLegend'), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  const verdict = s.rate ? tttVerdict(v, s) : v.tr('tttNoRate');
  if (verdict) y += paragraph(v, verdict, x, y, w, { size: wide ? 15 : 13, weight: 700 }) + 6;
  if (!s.hidden && !isOver(s.board)) y += paragraph(v, v.tr('tttSearched', { n: v.fmt.num(searchCount(s.board)), f: freeCells(s.board).length }), x, y, w, { size: 12.5 }) + 8;
  const room = info.y + info.h - y - (wide ? 10 : 0);
  if (room > 80) drawTile(v, { x, y, w, h: Math.min(wide ? 240 : 150, room) }, 'xobrett', v.tr('capXo'));
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
