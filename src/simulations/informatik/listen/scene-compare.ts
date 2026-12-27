/** Ansicht „Vergleich“: Aufwand von Feld und Liste für sieben Arbeiten, erst vorhersagen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, wrap, type View } from './common';
import { costOf, GROWS, JOBS, winnerOf, WINNERS, type JobId, type Winner } from './linked';
import { deepColor, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface CompareState {
  job: JobId;
  n: number;
  /** Vorhersage je Arbeit. */
  guesses: Partial<Record<JobId, Winner>>;
  hidden: boolean;
}
const TILE: Record<JobId, ImageKey> = { lesen: 'playlist', vorn: 'domino', bekannt: 'karabiner', stelle: 'wegweiser', hinten: 'lagerregal', wegvorn: 'karteikasten', suchen: 'schatztruhe' };

/** Vorhersagen als kurzer Text: je Arbeit ein Zeichen, `-` = offen. */
const CODE: Record<Winner, string> = { feld: 'f', gleich: 'g', liste: 'l' };
export const encodeGuesses = (g: CompareState['guesses']): string =>
  JOBS.map((j) => (g[j] ? CODE[g[j]] : '-'))
    .join('')
    .replace(/-+$/, '');
export function decodeGuesses(raw: string): CompareState['guesses'] {
  const out: CompareState['guesses'] = {};
  JOBS.forEach((j, i) => {
    const w = WINNERS.find((x) => CODE[x] === raw[i]);
    if (w) out[j] = w;
  });
  return out;
}

export function compareMessage(v: Tv, s: CompareState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const g = s.guesses[s.job];
  const job = v.tr(`j_${s.job}`);
  if (!g) return { text: v.tr('vAsk', { job, n: v.fmt.num(s.n) }), tone: 'info' };
  const c = costOf(s.job, s.n);
  const right = winnerOf(c) === g;
  return { text: `${v.tr(right ? 'cYes' : 'cNo')} ${v.tr(`vWhy_${s.job}`, { a: v.fmt.num(c.field), b: v.fmt.num(c.list), n: v.fmt.num(s.n), h: v.fmt.num(s.n / 2) })}`, tone: right ? 'ok' : 'no' };
}

function drawTable(v: View, r: Rect, s: CompareState): void {
  const g = v.g;
  const rh = r.h / (JOBS.length + 0.55);
  const c1 = r.x + r.w - (v.compact ? 118 : 150);
  const c2 = r.x + r.w - (v.compact ? 36 : 46);
  text(v, v.tr('vField'), c1, r.y + 15, { size: 12.5, weight: 700, align: 'center', color: mainColor(v) });
  text(v, v.tr('vList'), c2, r.y + 15, { size: 12.5, weight: 700, align: 'center', color: deepColor(v) });
  JOBS.forEach((j, i) => {
    const box: Rect = { x: r.x, y: r.y + rh * (i + 0.55), w: r.w, h: rh };
    const sel = j === s.job;
    g.save();
    roundRect(g, box.x, box.y + 1.5, box.w, box.h - 3, 7);
    g.fillStyle = sel ? withAlpha(warmColor(v), v.th.dark ? 0.24 : 0.14) : withAlpha(v.th.text, i % 2 ? 0.02 : 0.05);
    g.fill();
    if (sel) {
      g.strokeStyle = warmColor(v);
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    const mid = box.y + rh / 2;
    const lines = wrap(v, v.tr(`j_${j}`), c1 - 46 - box.x, 13, sel ? 700 : 500).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, box.x + 10, mid + (k - (lines.length - 1) / 2) * 16, { size: 13, weight: sel ? 700 : 500, base: 'middle' }));
    const open = !s.guesses[j] || s.hidden;
    const c = costOf(j, s.n);
    const win = winnerOf(c);
    const show = (x: number, val: number, grows: boolean, best: boolean) => {
      text(v, open ? '?' : v.fmt.num(val) + (best ? ' ✓' : ''), x, mid - (open ? 0 : 6), { size: 14, weight: 700, align: 'center', base: 'middle', mono: true, color: best && !open ? okColor(v) : undefined });
      if (!open) text(v, grows ? 'O(n)' : 'O(1)', x, mid + 10, { size: 11.5, align: 'center', base: 'middle', color: v.th.muted });
    };
    show(c1, c.field, GROWS[j].field, win === 'feld');
    show(c2, c.list, GROWS[j].list, win === 'liste');
    v.hit(`j-${j}`, box, v.tr('vPick', { job: v.tr(`j_${j}`) }));
  });
}

function drawBars(v: View, r: Rect, s: CompareState): void {
  panel(v, r);
  const c = costOf(s.job, s.n);
  const open = !s.guesses[s.job] || s.hidden;
  const max = Math.max(c.field, c.list);
  const bh = Math.min(26, (r.h - 34) / 2);
  heading(v, v.tr('vBars', { n: v.fmt.num(s.n) }), r.x + 10, r.y + 17);
  (
    [
      ['vField', c.field, mainColor(v)],
      ['vList', c.list, deepColor(v)],
    ] as const
  ).forEach(([key, val, col], i) => {
    const y = r.y + 26 + i * (bh + 6);
    text(v, v.tr(key), r.x + 10, y + bh / 2, { size: 13, weight: 600, base: 'middle' });
    const x = r.x + 62;
    const full = r.w - 62 - 62;
    const w = open ? full * 0.5 : Math.max(3, (val / max) * full);
    const g = v.g;
    g.save();
    roundRect(g, x, y, w, bh, 4);
    g.fillStyle = withAlpha(col, open ? 0.12 : 0.75);
    g.fill();
    g.restore();
    text(v, open ? '?' : v.fmt.num(val), x + w + 8, y + bh / 2, { size: 14, weight: 700, mono: true, base: 'middle' });
  });
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('vTitle'), r.w);
  const bottom = footer(v, r, compareMessage(v, s));
  const chips = (x: number, y: number, w: number) => {
    heading(v, v.tr('vQuestion'), x, y + 12);
    const cw = (w - 12) / 3;
    const g = s.guesses[s.job];
    const right = winnerOf(costOf(s.job, s.n));
    WINNERS.forEach((k, i) => {
      const box: Rect = { x: x + i * (cw + 6), y: y + 20, w: cw, h: 50 };
      const mark = g && !s.hidden ? (k === right ? 'ok' : k === g ? 'no' : null) : null;
      chip(v, box, v.tr(`w_${k}`), { active: g === k, mark });
      v.hit(`w-${k}`, box, v.tr('vGuess', { a: v.tr(`w_${k}`) }));
    });
  };
  if (wide) {
    const tw = 400;
    drawTable(v, { x: 8, y: 30, w: tw, h: bottom - 30 }, s);
    const x = tw + 22;
    const w = r.w - x - 8;
    chips(x, 30, w);
    drawBars(v, { x, y: 112, w, h: 96 }, s);
    const ty = 218;
    drawTile(v, { x, y: ty, w: 130, h: bottom - ty }, TILE[s.job]);
    paragraph(v, v.tr(s.guesses[s.job] && !s.hidden ? `vStory_${s.job}` : 'thinkFirst'), x + 142, ty, w - 142, { size: 13, maxLines: 10 });
    return;
  }
  drawTable(v, { x: 8, y: 28, w: r.w - 16, h: 7.55 * 46 }, s);
  let y = 28 + 7.55 * 46 + 4;
  chips(8, y, r.w - 16);
  y += 76;
  if (bottom - y > 60) drawBars(v, { x: 8, y, w: r.w - 16, h: Math.min(96, bottom - y) }, s);
}
