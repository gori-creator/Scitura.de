/** Ansicht „Kardinalitäten“: Datensätze verbinden und die Kardinalität zur Regel wählen. */
import type { Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { drawDiamond, drawEntity, drawRecord, line } from './draw';
import { CARDS, cardText, compare, fits, signs, type Card, type Link } from './erm';
import { pairOf, readLinks, type Pair } from './pairs';
import { badColor, footer, mainColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';
import { say } from './words';

export const PAIR_TILE: Record<string, ImageKey> = { klasse: 'klassenzimmer', kurs: 'klassenzimmer', ausweis: 'ausweis', gehege: 'otter', buch: 'buecherregal', wohnung: 'wohnhaus' };
export interface CardView {
  pair: Pair;
  links: Link[];
  chosen: Card | null;
  /** Angetippter Datensatz (`a0`, `b1`) oder leer. */
  held: string;
  hidden: boolean;
}
export function cardView(key: string, raw: string, chosen: string, held: string): Omit<CardView, 'hidden'> {
  const pair = pairOf(key);
  const m = /^([ab])(\d)$/.exec(held);
  const ok = m && Number(m[2]) < (m[1] === 'a' ? pair.left : pair.right).length;
  return { pair, links: readLinks(pair, raw), chosen: CARDS.find((c) => c === chosen) ?? null, held: ok ? held : '' };
}
const nameOf = (s: Pick<CardView, 'pair'>, id: string, lang: 'de' | 'en') => say((id[0] === 'a' ? s.pair.left : s.pair.right)[Number(id[1])]!, lang);
/** Datensatz mit zu vielen Partnern für diese Kardinalität. */
export function overfull(c: Card, links: readonly Link[]): string | null {
  for (const [side, many] of [
    [0, fits(c, []) && (c === '1n' || c === 'nm')],
    [1, c === 'n1' || c === 'nm'],
  ] as const) {
    if (many) continue;
    const hit = links.find((l) => links.filter((k) => k[side] === l[side]).length > 1);
    if (hit) return (side ? 'b' : 'a') + hit[side];
  }
  return null;
}
export function cardMessage(tv: Tv, s: CardView): Message {
  const { tr, lang } = tv;
  if (s.held) return { text: tr('cHeld', { x: nameOf(s, s.held, lang), k: say(s.held[0] === 'a' ? s.pair.b : s.pair.a, lang) }), tone: 'info' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (!s.chosen) return { text: tr('cAsk'), tone: 'info' };
  const c = cardText(s.chosen);
  const { narrow, wide } = compare(s.chosen, s.pair.card);
  if (narrow || wide) return { text: tr(narrow && wide ? 'cTurned' : narrow ? 'cNarrow' : 'cWide', { c }), tone: 'no' };
  const over = overfull(s.chosen, s.links);
  if (over) return { text: tr('cData', { c, x: nameOf(s, over, lang) }), tone: 'no' };
  return { text: tr('cRight', { c }), tone: 'ok' };
}
export function drawCards(v: View, r: Rect, s: CardView): void {
  const wide = !v.compact;
  const p = s.pair;
  titleRow(v, `${say(p.a, v.lang)} – ${say(p.b, v.lang)}`, r.w, v.tr('cTitle'));
  const bottom = footer(v, r, cardMessage(v, s));
  const w = wide ? 448 : r.w - 16;
  const bw = wide ? 138 : 104;
  const x2 = 8 + w - bw;
  const top = wide ? 40 : 34;
  // Diagramm waagrecht über den Datensätzen
  const h = 40;
  const cy = top + h / 2;
  const dw = wide ? 116 : 84;
  const dx = 8 + w / 2 - dw / 2;
  line(v, [8 + bw, cy], [dx, cy]);
  line(v, [dx + dw, cy], [x2, cy]);
  drawEntity(v, { x: 8, y: top, w: bw, h }, say(p.a, v.lang));
  drawEntity(v, { x: x2, y: top, w: bw, h }, say(p.b, v.lang));
  drawDiamond(v, { x: dx, y: top - 5, w: dw, h: h + 10 }, (p.up ? '◂ ' : '') + say(p.verb, v.lang));
  const [sa, sb] = s.chosen ? signs(s.chosen) : ['?', '?'];
  const opt = { size: 15, weight: 700, color: warmColor(v) };
  text(v, sa!, 8 + bw + 5, cy - 6, opt);
  text(v, sb!, x2 - 5, cy - 6, { ...opt, align: 'right' });

  const rh = 48;
  const oy = top + h + (wide ? 26 : 16);
  const area = wide ? Math.min(bottom - oy, 4 * 76) : 4 * rh + 3 * 6;
  const at = (i: number, n: number) => oy + ((i + 0.5) * area) / n - rh / 2;
  for (const [a, b] of s.links) {
    const hot = s.held === `a${a}` || s.held === `b${b}`;
    line(v, [8 + bw, at(a, p.left.length) + rh / 2], [x2, at(b, p.right.length) + rh / 2], { width: hot ? 3.4 : 2.2, color: hot ? mainColor(v) : undefined });
  }
  const over = !s.hidden && s.chosen ? overfull(s.chosen, s.links) : null;
  const record = (id: string, name: string, q: Rect) => {
    const n = s.links.filter((l) => l[id[0] === 'a' ? 0 : 1] === Number(id[1])).length;
    drawRecord(v, q, say(name, v.lang), v.tr(wide ? 'cHas' : 'cHasS', { n }) + (over === id ? ' ✗' : ''), { active: s.held === id, color: over === id ? badColor(v) : undefined });
    v.hit(id, q, `${say(id[0] === 'a' ? p.a : p.b, v.lang)} ${say(name, v.lang)}`);
  };
  p.left.forEach((n, i) => record(`a${i}`, n, { x: 8, y: at(i, p.left.length), w: bw, h: rh }));
  p.right.forEach((n, i) => record(`b${i}`, n, { x: x2, y: at(i, p.right.length), w: bw, h: rh }));

  // Regel und vier Antworten
  const x = wide ? 480 : 8;
  const rw = wide ? r.w - x - 8 : w;
  let y = wide ? top : oy + area + 12;
  heading(v, v.tr('cRule'), x, y + 10);
  y += 16;
  y += paragraph(v, p.rule[v.lang], x, y, rw, { size: wide ? 14.5 : 13, weight: 600, maxLines: wide ? 6 : 4 }) + 10;
  heading(v, v.tr('cPick'), x, y + 8);
  y += 14;
  const gap = 6;
  const cw = (rw - gap) / 2;
  CARDS.forEach((c, i) => {
    const q: Rect = { x: x + (i % 2) * (cw + gap), y: y + Math.floor(i / 2) * (50 + gap), w: cw, h: 50 };
    const on = s.chosen === c;
    const cmp = compare(c, p.card);
    chip(v, q, cardText(c), { active: on, size: 16, mark: on && !s.hidden ? (cmp.narrow || cmp.wide ? 'no' : 'ok') : null });
    v.hit(`c-${c}`, q, cardText(c));
  });
  y += 2 * 50 + gap + 12;
  if (bottom - y < 40) return;
  const list = s.hidden
    ? '?'
    : CARDS.filter((c) => fits(c, s.links))
        .map(cardText)
        .join(', ');
  y += paragraph(v, v.tr('cFits', { l: list }), x, y, rw, { size: 13, weight: 600, maxLines: 3 }) + 6;
  if (bottom - y > 34) y += paragraph(v, v.tr('cNote'), x, y, rw, { size: 12.5, color: v.th.muted, maxLines: Math.floor((bottom - y) / 18) }) + 8;
  if (bottom - y > 80) drawTile(v, { x, y, w: rw, h: bottom - y }, PAIR_TILE[p.key]!);
}
