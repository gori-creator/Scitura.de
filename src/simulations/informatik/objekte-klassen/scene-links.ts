/** Ansicht „Beziehungen“: Klassendiagramm oben, Objekte zum Verbinden darunter. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, wrap, type View } from './common';
import { faultsOf, objName, rangeText, readLinks, relationOf, writeLinks, type Fault, type Link, type Range, type Relation } from './links';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';
import { drawLine, drawNameBox, drawObject } from './uml';
import { say } from './words';

export interface LinksView {
  rel: Relation;
  links: Link[];
  faults: Fault[];
  /** Angetipptes Objekt („a0“, „b2“) oder leer. */
  held: string;
  hidden: boolean;
}
export function linksView(key: string, raw: string, held: string): Omit<LinksView, 'hidden'> {
  const rel = relationOf(key);
  const links = readLinks(rel, raw || rel.start);
  return { rel, links, faults: faultsOf(rel, links), held: /^a[0-2]$|^b[0-4]$/.test(held) && Number(held[1]) < (held[0] === 'a' ? rel.countA : rel.countB) ? held : '' };
}
export const LINK_TILE: Record<string, ImageKey> = { buecher: 'buecherregal', haus: 'puppenhaus', mannschaft: 'trikots', kurs: 'schulhefte', rad: 'fahrrad' };
/** „0..1“ in Worten. */
export function rangeWords(v: Tv, [lo, hi]: Range): string {
  if (lo === hi) return v.tr('lExact', { n: lo });
  if (hi === Infinity) return lo ? v.tr('lAtLeast', { n: lo }) : v.tr('lAny');
  return lo ? v.tr('lBetween', { a: lo, b: hi }) : v.tr('lAtMost', { n: hi });
}
export function linksMessage(v: Tv, s: LinksView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { rel } = s;
  if (s.held) return { text: v.tr('lHeld', { o: say(objName(s.held[0] === 'a' ? rel.a : rel.b, Number(s.held[1])), v.lang), k: say(s.held[0] === 'a' ? rel.b : rel.a, v.lang) }), tone: 'info' };
  const f = s.faults[0];
  if (!f) return { text: v.tr('lOk'), tone: 'ok' };
  const own = say(objName(f.side === 'a' ? rel.a : rel.b, f.index), v.lang);
  const other = say(f.side === 'a' ? rel.b : rel.a, v.lang);
  return { text: v.tr('lFault', { o: own, n: f.have, k: other, r: rangeText(f.want), w: rangeWords(v, f.want) }), tone: 'no' };
}
/** Verbindungen als Programm, eine Zeile je Paar. */
export const linkCode = (s: Pick<LinksView, 'rel' | 'links'>, lang: Tv['lang']): string[] => readLinks(s.rel, writeLinks(s.links)).map(([i, k]) => say(`${objName(s.rel.a, i)}.${s.rel.list}.append(${objName(s.rel.b, k)})`, lang));

export function drawLinks(v: View, r: Rect, s: LinksView): void {
  const wide = !v.compact;
  const { rel } = s;
  titleRow(v, `${say(rel.a, v.lang)} – ${say(rel.b, v.lang)}`, r.w, wide ? v.tr(`l_${rel.kind}`) : '');
  const bottom = footer(v, r, linksMessage(v, s));
  const top = wide ? 40 : 32;
  const bw = wide ? 176 : 116;
  const bx = wide ? 336 : r.w - 8 - bw;
  const boxH = 44;
  // Klassendiagramm: nur Namen, damit die Zahlen an der Linie auffallen
  const g = v.g;
  const box = (x: number, name: string) => drawNameBox(v, { x, y: top, w: bw, h: boxH }, say(name, v.lang), wide ? 16 : 13.5);
  box(8, rel.a);
  box(bx, rel.b);
  const [x1, x2] = [8 + bw, bx];
  const ly = top + boxH / 2 + 6;
  drawLine(
    v,
    [
      [x1, ly],
      [x2, ly],
    ],
    { start: rel.kind === 'comp' ? 'filled' : rel.kind === 'aggr' ? 'open' : 'none' },
  );
  const num = wide ? 15 : 13;
  text(v, rangeText(rel.perB), x1 + (rel.kind === 'assoc' ? 4 : 22), ly + 17, { size: num, weight: 700, color: warmColor(v) });
  text(v, rangeText(rel.perA), x2 - 4, ly + 17, { size: num, weight: 700, align: 'right', color: warmColor(v) });
  const verb = `${rel.verb[v.lang]}\u00a0▸`;
  const vl = wrap(v, verb, x2 - x1 - 6, 12.5, 600);
  vl.forEach((ln, i) => text(v, ln, (x1 + x2) / 2, ly - 9 - (vl.length - 1 - i) * 14, { size: 12.5, weight: 600, align: 'center' }));

  // Objekte: links die a, rechts die b
  const oy = top + boxH + (wide ? 34 : 32);
  const h = wide ? 46 : 48;
  const gap = wide ? 8 : 6;
  const total = 5 * h + 4 * gap;
  const placeA = (i: number): Rect => ({ x: 8, y: oy + ((i + 0.5) * total) / rel.countA - h / 2, w: bw, h });
  const placeB = (k: number): Rect => ({ x: bx, y: oy + ((k + 0.5) * total) / rel.countB - h / 2, w: bw, h });
  for (const [i, k] of s.links) {
    const [p, q] = [placeA(i), placeB(k)];
    const hot = s.held === `a${i}` || s.held === `b${k}`;
    drawLine(
      v,
      [
        [p.x + bw, p.y + h / 2],
        [q.x, q.y + h / 2],
      ],
      { width: hot ? 3 : 2, color: hot ? mainColor(v) : undefined },
    );
  }
  const object = (side: 'a' | 'b', i: number, q: Rect) => {
    const cls = side === 'a' ? rel.a : rel.b;
    const have = s.links.filter((l) => l[side === 'a' ? 0 : 1] === i).length;
    const bad = s.faults.some((f) => f.side === side && f.index === i);
    const name = objName(cls, i);
    const id = `${side}${i}`;
    // Unter der Karte darf keine Linie durchscheinen
    g.save();
    g.fillStyle = v.th.bg;
    g.fillRect(q.x + 3, q.y + 3, q.w - 6, q.h - 6);
    g.restore();
    const mark = s.hidden ? '' : bad ? ' ✗' : ' ✓';
    const sub = s.hidden ? '?' : v.tr(wide ? 'lHas' : 'lHasS', { n: have }) + mark;
    drawObject(v, q, { title: say(wide ? `${name}: ${cls}` : name, v.lang), rows: [], active: s.held === id, sub: { text: sub, color: s.hidden ? undefined : bad ? badColor(v) : okColor(v) } });
    v.hit(id, q, say(`${name}: ${cls}`, v.lang));
  };
  for (let i = 0; i < rel.countA; i++) object('a', i, placeA(i));
  for (let k = 0; k < rel.countB; k++) object('b', k, placeB(k));

  if (wide) {
    const x = 530;
    const w = r.w - x - 8;
    // Verdeckt fehlen Regeln und Erklärung: Sie beantworten die Frage schon
    let y = s.hidden ? top : top + 18;
    if (!s.hidden) heading(v, v.tr('lRules'), x, top + 10);
    const rule = (from: string, range: Range, to: string) => {
      y += paragraph(v, v.tr('lRule', { a: say(from, v.lang), w: rangeWords(v, range), b: say(to, v.lang) }), x, y, w, { size: 13, weight: 600 }) + 4;
    };
    if (!s.hidden) {
      rule(rel.a, rel.perA, rel.b);
      rule(rel.b, rel.perB, rel.a);
      y += paragraph(v, rel.about[v.lang], x, y + 2, w, { size: 13, color: v.th.muted }) + 12;
    }
    if (bottom - y > 90) drawTile(v, { x, y, w, h: bottom - y }, LINK_TILE[rel.key]!);
    return;
  }
  let y = oy + total + 12;
  if (!s.hidden) y += paragraph(v, rel.about[v.lang], 8, y, r.w - 16, { size: 12.5, color: v.th.muted, maxLines: 5 }) + 8;
  if (bottom - y > 60) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, LINK_TILE[rel.key]!);
}
