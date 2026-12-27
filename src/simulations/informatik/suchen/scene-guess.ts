/**
 * Ansicht „Zahlen raten“: Zahlenstrahl mit dem Bereich, der noch möglich ist,
 * Tipp mit großen Tasten und der Verlauf aller Tipps als schrumpfende Balken.
 * Entweder rätst du die Zahl des Computers, oder er rät deine (immer die Mitte).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, heading, measure, paragraph, text, type View } from './common';
import { drawTile } from './tiles';
import { maxBinary, remaining, solved, type GuessGame, type GuessTry } from './model';

export interface GuessState {
  role: 'du' | 'comp';
  game: GuessGame;
  /** Eingestellter Tipp (Rolle „du“) bzw. Tipp des Computers. */
  tip: number;
  /** Höchstzahl verdecken (Aufgabenlink, noch nicht aufgedeckt). */
  hidden: boolean;
  /** Bühnenbereich des Zahlenstrahls (für Tippen auf eine Stelle), wird beim Zeichnen gesetzt. */
  line: { x: number; w: number };
}

/** Satz zum Stand des Spiels (auch zum Vorlesen). */
export function guessMessage(v: Pick<View, 'tr' | 'fmt'>, s: GuessState): { text: string; tone: 'info' | 'ok' | 'no' } {
  const g = s.game;
  const num = (x: number) => v.fmt.num(x, 0);
  const last = g.tries[g.tries.length - 1];
  const best = maxBinary(g.max);
  if (solved(g)) {
    const k = g.tries.length;
    const key = s.role === 'comp' ? 'gCompDone' : k <= best ? 'gDone' : 'gDoneMore';
    return { text: v.tr(k === 1 ? (s.role === 'comp' ? 'gCompLucky' : 'gLucky') : key, { v: num(last!.guess), k, b: best }), tone: 'ok' };
  }
  if (g.lo > g.hi) return { text: v.tr('gContra'), tone: 'no' };
  if (s.role === 'comp') return { text: v.tr(last ? 'gCompNext' : 'gCompStart', { max: num(g.max), n: num(remaining(g)) }), tone: 'info' };
  if (!last) return { text: v.tr('gStart', { max: num(g.max) }), tone: 'info' };
  const head = v.tr(last.answer === 'low' ? 'gLow' : 'gHigh', { v: num(last.guess) });
  if (last.useless) return { text: `${head} ${v.tr('gUseless')}`, tone: 'no' };
  const n = remaining(g);
  return { text: `${head} ${n === 1 ? v.tr('gLeft1') : v.tr('gLeft', { n: num(n), lo: num(g.lo), hi: num(g.hi) })}`, tone: 'info' };
}

/** Balken 1 … max mit hervorgehobenem Bereich lo … hi. */
function rangeBar(v: View, r: Rect, max: number, lo: number, hi: number, strong: boolean): (k: number) => number {
  const g = v.g;
  const X = (k: number) => r.x + ((k - 0.5) / max) * r.w;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(8, r.h / 2));
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.09 : 0.06);
  g.fill();
  if (lo <= hi) {
    const a = X(lo - 0.5);
    const b = X(hi + 0.5);
    const c = v.th.series[0]!;
    roundRect(g, a, r.y, Math.max(3, b - a), r.h, Math.min(8, r.h / 2, Math.max(3, b - a) / 2));
    g.fillStyle = withAlpha(c, v.th.dark ? 0.5 : 0.32);
    g.fill();
    if (strong) {
      g.strokeStyle = c;
      g.lineWidth = 2;
      g.stroke();
    }
  }
  g.restore();
  return X;
}

function drawHistory(v: View, r: Rect, game: GuessGame): void {
  const rowH = 21;
  const fit = Math.max(1, Math.floor(r.h / rowH));
  const list = game.tries.slice(-fit);
  const first = game.tries.length - list.length;
  const labelW = v.compact ? 132 : 150;
  list.forEach((t: GuessTry, i) => {
    const y = r.y + i * rowH;
    const word = v.tr(t.answer === 'hit' ? 'gWHit' : t.answer === 'low' ? 'gWLow' : 'gWHigh');
    const color = t.answer === 'hit' ? v.th.series[2]! : t.useless ? v.th.series[1]! : v.th.text;
    text(v, `${first + i + 1}.`, r.x, y + 14, { size: 12, color: v.th.muted });
    text(v, v.fmt.num(t.guess, 0), r.x + 54, y + 14, { size: 13, weight: 700, mono: true, align: 'right' });
    text(v, `${t.answer === 'hit' ? '✓ ' : ''}${word}`, r.x + 62, y + 14, { size: 12.5, color });
    const bar: Rect = { x: r.x + labelW, y: y + 4, w: r.w - labelW, h: 12 };
    const X = rangeBar(v, bar, game.max, t.lo, t.hi, false);
    const px = X(t.guess);
    v.g.save();
    v.g.fillStyle = v.th.text;
    v.g.fillRect(px - 1.5, y + 1, 3, 18);
    v.g.restore();
  });
}

export function drawGuess(v: View, r: Rect, s: GuessState): void {
  const wide = !v.compact && r.w >= 600;
  const pad = wide ? 14 : 8;
  const g = v.g;
  const game = s.game;
  const done = solved(game);
  const broken = game.lo > game.hi;
  const sideW = wide ? 206 : 0;
  const x = r.x + pad;
  const w = r.w - 2 * pad - (wide ? sideW + 18 : 0);
  let y = r.y + pad;
  const num = (k: number) => v.fmt.num(k, 0);

  text(v, v.tr(s.role === 'du' ? 'gTitle' : 'gTitleComp', { max: num(game.max) }), x, y + 15, { size: wide ? 17 : 15, weight: 700 });
  y += 26;
  const msg = guessMessage(v, s);
  const tone = msg.tone === 'ok' ? v.th.series[2]! : msg.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const tileW = 96;
  const msgW = wide ? w : w - tileW - 8;
  const msgH = wide ? 60 : 84;
  card(v, { x, y, w: msgW, h: msgH }, tone);
  paragraph(v, (msg.tone === 'ok' ? '✓ ' : '') + msg.text, x + 12, y + 9, msgW - 22, { size: wide ? 14.5 : 13.5, weight: 500, maxLines: wide ? 2 : 4 });
  if (!wide) drawTile(v, { x: x + w - tileW, y, w: tileW, h: msgH }, s.role === 'du' ? 'truhe' : 'nuesse', '');
  y += msgH + 30;

  // Zahlenstrahl
  const line: Rect = { x: x + 4, y, w: w - 8, h: 44 };
  s.line = { x: line.x, w: line.w };
  const X = rangeBar(v, line, game.max, game.lo, game.hi, true);
  const range = v.tr('gRange', { lo: num(game.lo), hi: num(game.hi) });
  if (!broken && !done && game.hi - game.lo > 0) {
    const mid = (X(game.lo) + X(game.hi)) / 2;
    const tw = measure(v, range, 13, 700) / 2;
    const cx = Math.max(line.x + tw, Math.min(line.x + line.w - tw, mid));
    text(v, range, cx, line.y - 24 + 6, { size: 13, weight: 700, align: 'center' });
  }
  for (const t of game.tries) {
    const px = X(t.guess);
    g.save();
    g.strokeStyle = t.answer === 'hit' ? v.th.series[2]! : withAlpha(v.th.text, 0.55);
    g.lineWidth = t.answer === 'hit' ? 4 : 2;
    g.beginPath();
    g.moveTo(px, line.y);
    g.lineTo(px, line.y + line.h);
    g.stroke();
    g.restore();
  }
  const showTip = !done && !broken;
  if (showTip) {
    const px = X(s.tip);
    g.save();
    g.fillStyle = v.th.series[3]!;
    g.beginPath();
    g.moveTo(px, line.y + 4);
    g.lineTo(px - 8, line.y - 10);
    g.lineTo(px + 8, line.y - 10);
    g.closePath();
    g.fill();
    g.fillRect(px - 1.5, line.y, 3, line.h);
    g.restore();
  }
  const ends = [1, Math.round(game.max / 2), game.max];
  ends.forEach((k, i) => text(v, num(k), X(k), line.y + line.h + 15, { size: 12, color: v.th.muted, align: i === 0 ? 'left' : i === 2 ? 'right' : 'center' }));
  if (s.role === 'du' && showTip) v.hit('line', line);
  y = line.y + line.h + 28;

  // Bedienung
  const bh = 46;
  if (showTip && s.role === 'du') {
    const big = game.max > 100 ? 100 : game.max > 31 ? 10 : 5;
    const steps = game.max > 100 ? [-big, -10, -1, 0, 1, 10, big] : [-big, -1, 0, 1, big];
    const gap = 5;
    const tipW = wide ? 78 : 58;
    const okW = wide ? 96 : 72;
    const bw = (w - okW - tipW - gap * steps.length) / (steps.length - 1);
    let bx = x;
    for (const d of steps) {
      if (d === 0) {
        g.save();
        roundRect(g, bx, y, tipW, bh, 9);
        g.strokeStyle = v.th.series[3]!;
        g.lineWidth = 2;
        g.stroke();
        g.restore();
        text(v, num(s.tip), bx + tipW / 2, y + bh / 2 + 1, { size: 20, weight: 700, mono: true, align: 'center', base: 'middle' });
        bx += tipW + gap;
        continue;
      }
      const rr: Rect = { x: bx, y, w: bw, h: bh };
      const label = `${d < 0 ? '−' : '+'}${Math.abs(d)}`;
      chip(v, rr, label, { size: bw < 40 ? 12 : 14 });
      v.hit(`tip${d}`, rr, v.tr(d < 0 ? 'gLess' : 'gMore', { d: Math.abs(d) }));
      bx += bw + gap;
    }
    const ok: Rect = { x: x + w - okW, y, w: okW, h: bh };
    chip(v, ok, v.tr('gGo'), { active: true, size: 14 });
    v.hit('go', ok, v.tr('gGoLabel', { v: s.tip }));
    y += bh + 14;
  } else if (showTip) {
    const tipText = v.tr('gCompAsk', { v: num(s.tip) });
    text(v, tipText, x, y + 16, { size: 17, weight: 700 });
    y += 28;
    const items: [string, string][] = [
      ['ans-high', v.tr('gAnsSmaller')],
      ['ans-hit', v.tr('gAnsHit')],
      ['ans-low', v.tr('gAnsLarger')],
    ];
    const bw = (w - 12) / 3;
    items.forEach(([id, label], i) => {
      const rr: Rect = { x: x + i * (bw + 6), y, w: bw, h: bh };
      chip(v, rr, label, { size: wide ? 14 : 12.5, active: i === 1 });
      v.hit(id, rr, label);
    });
    y += bh + 14;
  }

  // Verlauf
  const histBottom = r.y + r.h - pad;
  if (game.tries.length) {
    heading(v, v.tr('gHistory'), x, y + 10);
    drawHistory(v, { x, y: y + 18, w, h: histBottom - y - 18 }, game);
  } else paragraph(v, v.tr(s.role === 'du' ? 'gTip' : 'gTipComp'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 });

  // Seitenspalte
  if (wide) {
    const sx = r.x + r.w - pad - sideW;
    drawTile(v, { x: sx, y: r.y + pad, w: sideW, h: 190 }, s.role === 'du' ? 'truhe' : 'nuesse', v.tr(s.role === 'du' ? 'tileTruhe' : 'tileNuesse'));
    let sy = r.y + pad + 206;
    const rows: [string, string][] = [
      [v.tr('gTries'), String(game.tries.length)],
      [v.tr('gRest'), done ? '1' : num(remaining(game))],
      [v.tr('gBest'), s.hidden && !done ? '?' : String(maxBinary(game.max))],
    ];
    for (const [k, val] of rows) {
      text(v, k, sx, sy + 14, { size: 13, color: v.th.muted });
      text(v, val, sx + sideW, sy + 15, { size: 17, weight: 700, mono: true, align: 'right' });
      sy += 27;
    }
    if (game.tries.length > 0 && !broken) paragraph(v, v.tr('gWhy'), sx, sy + 8, sideW, { size: 12.5, color: v.th.muted, maxLines: 6 });
  }
}

/** Zahl unter der Bühnenstelle px. */
export function numberAt(line: { x: number; w: number }, max: number, px: number): number {
  return Math.max(1, Math.min(max, Math.floor(((px - line.x) / Math.max(1, line.w)) * max) + 1));
}

/** Sinnvoller Anfangstipp: bewusst nicht die Mitte, damit die Strategie selbst entdeckt wird. */
export function firstTip(max: number): number {
  return Math.max(1, Math.round(max / 5));
}
