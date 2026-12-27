/**
 * Ansicht „Aufwand und Alltag“: Wie viele Abstände werden berechnet, und wie
 * entsteht eine Empfehlung aus ähnlichen Profilen (erfundene Titel).
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, card, mainColor, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { FILMS, PROFILES } from './data';
import { distanceCount, nearestProfiles, recommend } from './model';
import { drawTile } from './tiles';

export interface EffortState {
  examples: number;
  queries: number;
  hidden: boolean;
}
export function effortMessage(v: Tv, s: EffortState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  return { text: v.tr('aMsg', { n: v.fmt.num(s.examples), q: v.fmt.num(s.queries), m: v.fmt.num(distanceCount(s.examples, s.queries)) }), tone: 'info' };
}

/** Karteikarten der gemerkten Beispiele (höchstens 60 gezeichnet) und ein neues Objekt. */
function drawMemory(v: View, r: Rect, examples: number): void {
  const g = v.g;
  const cols = Math.max(5, Math.floor(r.w / 30));
  const shown = Math.min(examples, cols * Math.max(1, Math.floor((r.h - 34) / 22)), 60);
  for (let i = 0; i < shown; i++) {
    const x = r.x + (i % cols) * (r.w / cols);
    const y = r.y + Math.floor(i / cols) * 22;
    g.save();
    g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.3 : 0.18);
    g.strokeStyle = mainColor(v);
    g.lineWidth = 1;
    g.fillRect(x + 2, y, r.w / cols - 6, 17);
    g.strokeRect(x + 2, y, r.w / cols - 6, 17);
    g.restore();
  }
  text(v, v.tr(examples > shown ? 'aMore' : 'aAll', { n: v.fmt.num(examples), m: v.fmt.num(examples - shown) }), r.x, r.y + Math.ceil(shown / cols) * 22 + 16, { size: 12.5, color: v.th.muted });
}

export function drawEffort(v: View, r: Rect, s: EffortState): void {
  titleRow(v, v.tr('aTitle'), r.w);
  const m = effortMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const bottom = r.h - bh - 14;
  const wide = !v.compact;
  const lw = wide ? r.w * 0.58 : r.w - 16;
  let y = 34;
  text(v, v.tr('aMemory'), 8, y + 12, { size: 13.5, weight: 700 });
  const memH = wide ? 156 : 108;
  drawMemory(v, { x: 8, y: y + 22, w: lw, h: memH }, s.examples);
  y += memH + 34;
  y += paragraph(v, v.tr('aFormula'), 8, y, lw, { size: 13.5 }) + 4;
  const total = s.hidden ? '?' : v.fmt.num(distanceCount(s.examples, s.queries));
  y += paragraph(v, `${v.fmt.num(s.examples)} · ${v.fmt.num(s.queries)} = ${total}`, 8, y, lw, { size: wide ? 22 : 19, weight: 700 }) + 12;
  // Vergleich: gemerkte Beispiele gegen trainiertes Netz
  const tw = wide ? lw : r.w - 16;
  const cw = [tw * 0.26, tw * 0.37, tw * 0.37];
  const rows = ['aHead', 'aKnn', 'aNet'].map((key) => v.tr(key).split('|'));
  rows.forEach((row, ri) => {
    let x = 8;
    let h = 0;
    row.forEach((cell, ci) => {
      h = Math.max(h, paragraph(v, cell, x + 4, y + 4, cw[ci]! - 8, { size: 12.5, weight: ri === 0 || ci === 0 ? 700 : 400 }));
      x += cw[ci]!;
    });
    y += h + 9;
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.text, 0.2);
    v.g.fillRect(8, y, tw, 1);
    v.g.restore();
  });
  if (wide) {
    const x = lw + 24;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 34, w, h: Math.min(210, bottom - 130) }, 'karteikasten', v.tr('capCards'));
    drawTile(v, { x, y: 34 + Math.min(210, bottom - 130) + 10, w, h: Math.min(150, bottom - 44 - Math.min(210, bottom - 130)) }, 'laptop', v.tr('capLaptop'));
  } else if (bottom - y > 100) drawTile(v, { x: 8, y: y + 8, w: r.w - 16, h: Math.min(150, bottom - y - 10) }, 'karteikasten', v.tr('capCards'));
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}

export interface TipState {
  mine: readonly number[];
  k: number;
  hidden: boolean;
}
export function tipResult(s: TipState) {
  const k = Math.max(1, Math.min(PROFILES.length, s.k));
  return { near: nearestProfiles(s.mine, PROFILES), tips: s.mine.some((x) => x) ? recommend(s.mine, PROFILES, k) : [], k };
}
export function tipMessage(v: Tv, s: TipState): Message {
  const { near, tips, k } = tipResult(s);
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.mine.every((x) => !x)) return { text: v.tr('tipEmpty'), tone: 'info' };
  if (!tips.length) return { text: v.tr(s.mine.every((x) => x) ? 'tipSeen' : 'tipNone'), tone: 'info' };
  const names = near.slice(0, k).map((n) => n.p.name).join(', ');
  return { text: v.tr('tipMsg', { names, f: FILMS[tips[0]!.item]![v.lang], m: v.fmt.num(tips[0]!.mean, 1), k }), tone: 'ok' };
}

export function drawTips(v: View, r: Rect, s: TipState): void {
  titleRow(v, v.tr(v.compact ? 'tipTitleShort' : 'tipTitle'), r.w, `k = ${tipResult(s).k}`);
  const m = tipMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const bottom = r.h - bh - 14;
  const wide = !v.compact;
  const lw = wide ? r.w * 0.54 : r.w - 16;
  const { near: sorted, tips, k } = tipResult(s);
  // Verdeckt in fester Reihenfolge, sonst verrät die Liste die ähnlichsten Profile
  const near = s.hidden ? [...sorted].sort((a, b) => a.i - b.i) : sorted;
  let y = 32;
  text(v, v.tr('tipMine'), 8, y + 12, { size: 13.5, weight: 700 });
  y += 18;
  const rowH = wide ? 52 : 36;
  const sw = wide ? 26 : 24;
  FILMS.forEach((film, i) => {
    const mid = y + rowH / 2;
    paragraph(v, film[v.lang], 8, mid - (wide ? 9 : 16), lw - 5 * sw - 10, { size: wide ? 13 : 12, maxLines: 2 });
    for (let n = 1; n <= 5; n++) {
      const box: Rect = { x: 8 + lw - (6 - n) * sw, y: y + 1, w: sw, h: rowH - 2 };
      text(v, n <= s.mine[i]! ? '★' : '☆', box.x + sw / 2, mid + 1, { size: 19, align: 'center', base: 'middle', color: n <= s.mine[i]! ? v.th.series[3]! : v.th.muted });
      v.hit(`star-${i}-${n}`, box, v.tr('tipStar', { f: film[v.lang], n }));
    }
    y += rowH;
  });
  const list: Rect = wide ? { x: lw + 26, y: 32, w: r.w - lw - 34, h: bottom - 32 } : { x: 8, y: y + 6, w: r.w - 16, h: bottom - y - 6 };
  let ly = list.y;
  text(v, v.tr('tipNear'), list.x, ly + 12, { size: 13.5, weight: 700 });
  ly += 20;
  const cols = wide ? 1 : 2;
  const per = Math.ceil(near.length / cols);
  const lh = wide ? 26 : 22;
  near.forEach((n, i) => {
    const x = list.x + Math.floor(i / per) * (list.w / cols);
    const yy = ly + (i % per) * lh;
    const chosen = i < k && !s.hidden && s.mine.some((x) => x);
    if (chosen) {
      v.g.save();
      v.g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.12);
      v.g.fillRect(x, yy, list.w / cols - 6, lh - 2);
      v.g.restore();
    }
    text(v, `${chosen ? '✓ ' : ''}${n.p.name}`, x + 6, yy + lh / 2, { size: 13, weight: chosen ? 700 : 400, base: 'middle' });
    text(v, s.hidden ? '?' : v.tr('tipDist', { d: n.d }), x + list.w / cols - 12, yy + lh / 2, { size: 12.5, align: 'right', base: 'middle' });
  });
  ly += per * lh + 10;
  if (!s.hidden && tips.length) {
    const h = wide ? 76 : 52;
    card(v, { x: list.x, y: ly, w: list.w, h }, okColor(v));
    text(v, v.tr('tipTip'), list.x + 12, ly + 18, { size: 12.5, color: v.th.muted });
    paragraph(v, `${FILMS[tips[0]!.item]![v.lang]} (${v.fmt.num(tips[0]!.mean, 1)} ★)`, list.x + 12, ly + 24, list.w - 20, { size: wide ? 15 : 13.5, weight: 700, maxLines: 2 });
    ly += h + 10;
  }
  const room = list.y + list.h - ly;
  if (room > 70) {
    const w = (list.w - 10) / 2;
    const h = Math.min(130, room);
    drawTile(v, { x: list.x, y: ly, w, h }, 'kinokarte');
    drawTile(v, { x: list.x + w + 10, y: ly, w, h }, 'popcorn');
  }
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
