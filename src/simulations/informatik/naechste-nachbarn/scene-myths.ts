/** Ansicht „Irrtümer“: fünf Behauptungen mit Gegenbeispiel. */
import type { Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, chip, okColor, paragraph, titleRow, type Message, type Tv, type View } from './common';
import { pointName, setOf } from './data';
import { neighbours, vote, type Query } from './model';
import { drawPlot, legend } from './parts';
import { drawChart } from './scene-k';
import { drawTile } from './tiles';

export const MYTHS = 5;
/** Neuer Punkt für das Beispiel zur Skalierung (190 g, 6,9 cm). */
export const UNIT_QUERY: Query = { x: 28, y: 29 };
/** Ein Gegenstand, der kein Obst ist: 60 g und 6,7 cm wie ein Tennisball. */
export const BALL_QUERY: Query = { x: 2, y: 27 };
export const DEFAULT_QUERY: Query = { x: 28, y: 40 };

export interface MythState {
  which: number;
  hidden: boolean;
}
/** Werte, die in den Gegenbeispielen stehen; alle aus den Daten berechnet. */
export function mythValues(v: Tv) {
  const set = setOf('obst');
  const cls = (c: number) => set.classes[c]![v.lang];
  const inGrams = neighbours(set.train, UNIT_QUERY, 'e', 'g');
  const norm = neighbours(set.train, UNIT_QUERY, 'e', 'n');
  const ball = vote(neighbours(set.train, BALL_QUERY), 3);
  return {
    g: pointName(inGrams[0]!.i),
    gc: cls(inGrams[0]!.c),
    n: pointName(norm[0]!.i),
    nc: cls(norm[0]!.c),
    ball: cls(ball.winner),
    votes: ball.counts[ball.winner]!,
    total: set.train.length,
  };
}
export function mythMessage(v: Tv, s: MythState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  return { text: v.tr(`myth${s.which}Truth`, mythValues(v)), tone: 'ok' };
}

export function drawMyths(v: View, r: Rect, s: MythState): void {
  titleRow(v, v.tr('mythTitle'), r.w);
  const set = setOf('obst');
  const m = mythMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const bottom = r.h - bh - 14;
  const cw = (r.w - 16 - (MYTHS - 1) * 6) / MYTHS;
  for (let i = 1; i <= MYTHS; i++) {
    const box: Rect = { x: 8 + (i - 1) * (cw + 6), y: 32, w: cw, h: 44 };
    chip(v, box, String(i), { active: i === s.which, size: 15 });
    v.hit(`myth-${i}`, box, `${v.tr('mythWord')} ${i}: ${v.tr(`myth${i}Claim`)}`);
  }
  let y = 86;
  const claim = v.tr(`myth${s.which}Claim`);
  const quoted = v.lang === 'de' ? `„${claim}“` : `“${claim}”`;
  y += paragraph(v, s.hidden ? quoted : `✗ ${quoted}`, 8, y, r.w - 16, { size: v.compact ? 16 : 20, weight: 700, color: s.hidden ? v.th.text : badColor(v) }) + 6;
  const area: Rect = { x: 8, y, w: r.w - 16, h: bottom - y };
  const wide = !v.compact;
  const half = wide ? (area.w - 14) / 2 : area.w;
  const left: Rect = { x: area.x, y: area.y, w: half, h: wide ? area.h : area.h * 0.62 };
  const right: Rect = wide ? { x: area.x + half + 14, y: area.y, w: half, h: area.h } : { x: area.x, y: area.y + left.h + 8, w: area.w, h: area.h - left.h - 8 };
  const plot = (q: Query, k: number, names: number[]) => {
    const lh = legend(v, set, left.x + 2, left.y, left.w - 4, v.tr('newPoint'));
    const near = neighbours(set.train, q);
    const marked = s.hidden ? [] : names.length ? names : near.slice(0, k).map((n) => n.i);
    drawPlot(v, { x: left.x, y: left.y + lh, w: left.w, h: left.h - lh }, { set, points: set.train, query: q, rings: marked, names: marked, lines: marked });
  };
  if (s.which === 1) drawChart({ ...v, hit: () => {} }, left, { set, k: set.train.length, metric: 'e', hidden: s.hidden });
  else if (s.which === 2) plot(UNIT_QUERY, 1, [neighbours(set.train, UNIT_QUERY, 'e', 'g')[0]!.i, neighbours(set.train, UNIT_QUERY)[0]!.i]);
  else if (s.which === 3) drawTile(v, left, 'karteikasten', s.hidden ? '' : v.tr('capCards'));
  else if (s.which === 4) plot(BALL_QUERY, 3, []);
  else plot(DEFAULT_QUERY, 7, []);
  let ry = right.y;
  if (!s.hidden) ry += paragraph(v, v.tr(`myth${s.which}Detail`, mythValues(v)), right.x, ry, right.w, { size: wide ? 14 : 12.5, color: s.which === 3 ? v.th.text : okColor(v), weight: 600 }) + 8;
  const room = right.y + right.h - ry;
  const tile = (['kartons', 'waage', 'regal', 'obstschale', 'apfel'] as const)[s.which - 1]!;
  if (room > 70) drawTile(v, { x: right.x, y: ry, w: right.w, h: Math.min(170, room) }, tile, s.hidden ? '' : v.tr(`capMyth${s.which}`));
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
