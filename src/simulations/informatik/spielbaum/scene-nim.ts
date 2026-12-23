/** Ansicht „NIM spielen“: ein Haufen Hölzer gegen den Rechner. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, card, chip, mainColor, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { nimBest, nimMoves, nimWinning, type NimGame } from './model';
import { drawTile } from './tiles';

export interface NimState {
  game: NimGame;
  /** Bewertung der Stellung zeigen. */
  hint: boolean;
  hidden: boolean;
}
export function nimMessage(v: Tv, s: NimState): Message {
  const g = s.game;
  const last = g.takes[g.takes.length - 1];
  if (g.over && g.winner) return { text: v.tr(g.winner === 'me' ? 'nimWon' : 'nimLost', { k: last ?? 0 }), tone: g.winner === 'me' ? 'ok' : 'no' };
  if (g.computerTurn) return { text: v.tr('nimWaiting'), tone: 'info' };
  const lastByComputer = g.takes.length > 0 && ((g.takes.length - 1) % 2 === 0) === g.computerStarts;
  const before = lastByComputer ? `${v.tr('nimTook', { k: last! })} ` : '';
  return { text: before + v.tr('nimYourTurn', { n: g.rest }), tone: 'info' };
}
/** Bewertung der Stellung für die spielende Person. */
export function nimAdvice(v: Tv, s: NimState): string {
  const g = s.game;
  if (s.hidden) return v.tr('guess');
  if (g.over || g.computerTurn) return '';
  const best = nimBest(g.rest, g.rules);
  if (nimWinning(g.rest, g.rules) && best !== null) return v.tr('nimAdviceWin', { k: best, r: g.rest - best });
  return v.tr('nimAdviceLose', { n: g.rest });
}

/** Die Hölzer in Reihen; die schon genommenen stehen blass da. */
function drawSticks(v: View, r: Rect, total: number, rest: number): number {
  const g = v.g;
  const th = v.th;
  let rows = 1;
  while (rows < 4 && r.w / Math.ceil(total / rows) < 26) rows++;
  const per = Math.ceil(total / rows);
  const cw = Math.min(46, r.w / per);
  const rh = Math.min(150, r.h / rows);
  for (let i = 0; i < total; i++) {
    const row = Math.floor(i / per);
    const x = r.x + (r.w - cw * per) / 2 + (i % per) * cw + cw / 2;
    const y = r.y + row * rh + 6;
    const h = rh - 14;
    const gone = i >= rest;
    const sw = Math.max(5, Math.min(10, cw * 0.28));
    g.save();
    g.globalAlpha = gone ? 0.22 : 1;
    roundRect(g, x - sw / 2, y + sw, sw, h - sw, 3);
    g.fillStyle = withAlpha(th.series[3]!, th.dark ? 0.55 : 0.5);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.55);
    g.lineWidth = 1;
    if (gone) g.setLineDash([3, 3]);
    g.stroke();
    g.beginPath();
    g.ellipse(x, y + sw * 0.9, sw * 0.8, sw * 1.15, 0, 0, Math.PI * 2);
    g.fillStyle = badColor(v);
    g.fill();
    g.stroke();
    g.restore();
  }
  return rows * rh;
}

export function drawNim(v: View, r: Rect, s: NimState): void {
  const game = s.game;
  const rules = game.rules;
  titleRow(v, v.tr('nimTitle'), r.w);
  const m = nimMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const wide = !v.compact;
  const side = wide ? 250 : 0;
  const main: Rect = { x: 8, y: 32, w: r.w - 16 - (wide ? side + 12 : 0), h: r.h - 32 - bh - 16 };
  let y = main.y;
  y += paragraph(v, v.tr(rules.misere ? 'nimRuleLose' : 'nimRuleWin', { m: rules.max }), main.x, y, main.w, { size: wide ? 14 : 13, color: v.th.muted }) + 6;
  text(v, v.tr('nimRest', { n: game.rest }), main.x, y + 18, { size: wide ? 20 : 17, weight: 700 });
  y += 28;
  const buttons = 56;
  const advice = s.hint ? nimAdvice(v, s) : '';
  const adviceH = s.hint ? (wide ? 48 : 62) : 0;
  const tileH = wide ? 0 : Math.min(170, Math.max(0, main.h - (y - main.y) - buttons - adviceH - 190));
  const sticksH = Math.max(80, main.y + main.h - y - buttons - adviceH - tileH - 8);
  y += drawSticks(v, { x: main.x, y, w: main.w, h: Math.min(sticksH, 340) }, game.n, game.rest) + 8;
  const moves = nimMoves(game.rest, rules);
  const count = rules.max;
  const bw = Math.min(110, (main.w - (count - 1) * 6) / count);
  const x0 = main.x + (main.w - bw * count - (count - 1) * 6) / 2;
  for (let k = 1; k <= count; k++) {
    const box: Rect = { x: x0 + (k - 1) * (bw + 6), y, w: bw, h: 46 };
    const can = moves.includes(k) && !game.computerTurn && !game.over;
    chip(v, box, bw < 70 ? `−${k}` : v.tr('nimTake', { k }), { disabled: !can, accent: mainColor(v), size: 15, active: can });
    if (can) v.hit(`take-${k}`, box, v.tr('nimTake', { k }));
  }
  y += buttons;
  if (s.hint) y += paragraph(v, advice, main.x, y, main.w, { size: 13, weight: 600, color: s.hidden ? v.th.muted : nimWinning(game.rest, rules) ? okColor(v) : badColor(v), maxLines: 4 }) + 4;
  const moveList = (x: number, top: number, w: number, max: number) => {
    text(v, v.tr('nimLog'), x, top + 14, { size: 13, weight: 700 });
    if (!game.takes.length) text(v, v.tr('nimNoMoves'), x, top + 34, { size: 12.5, color: v.th.muted });
    const from = Math.max(0, game.takes.length - max);
    let left = game.n - game.takes.slice(0, from).reduce((a, b) => a + b, 0);
    game.takes.slice(from).forEach((k, i) => {
      left -= k;
      const mine = ((from + i) % 2 === 0) !== game.computerStarts;
      text(v, v.tr(mine ? 'nimLogMe' : 'nimLogPc', { i: from + i + 1, k, r: left }), x, top + 34 + i * 18, { size: 12.5, color: mine ? v.th.text : v.th.muted });
    });
  };
  if (wide) {
    const col: Rect = { x: main.x + main.w + 12, y: 32, w: side, h: main.h };
    card(v, col, mainColor(v));
    moveList(col.x + 12, col.y + 8, col.w - 24, Math.max(3, Math.floor((col.h - 230) / 18)));
    drawTile(v, { x: col.x + 10, y: col.y + col.h - 170, w: col.w - 20, h: 160 }, game.over && game.winner === 'me' ? 'pokal' : 'streichhoelzer', v.tr(game.over && game.winner === 'me' ? 'capCup' : 'capSticks'));
  } else if (tileH > 70) {
    drawTile(v, { x: main.x, y: y + 4, w: main.w, h: Math.min(150, main.y + main.h - y - 4) }, game.over && game.winner === 'me' ? 'pokal' : 'streichhoelzer', v.tr(game.over && game.winner === 'me' ? 'capCup' : 'capSticks'));
  } else if (main.y + main.h - y > 60) moveList(main.x, y, main.w, Math.floor((main.y + main.h - y - 30) / 18));
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
