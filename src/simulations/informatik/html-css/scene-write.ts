/** Ansicht „Selbst schreiben“: eigener Quelltext, sofort als Seite gezeichnet und geprüft. */
import type { Rect } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type Lang, type View } from './common';
import { childElements, elementsOf, parse, textOf, titleOf, type Dom, type ElementNode } from './dom';
import { drawPage } from './page';
import { badColor, footer, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface Check {
  key: string;
  ok: boolean;
}
export interface Goal {
  id: string;
  /** Anfang zum Einfügen. */
  start: Txt;
  /** Eine richtige Lösung (für Tests und Lernmaterial). */
  solution: Txt;
  checks: (els: readonly ElementNode[], lang: Lang) => Check[];
}
const has = (e: ElementNode | undefined, word: string): boolean => !!e && textOf(e).toLowerCase().includes(word);
const all = (els: readonly ElementNode[], tag: string): ElementNode[] => els.filter((e) => e.tag === tag);
export const GOALS: readonly Goal[] = [
  {
    id: 'titel',
    start: txt('<h1>Meine Katze', '<h1>My cat'),
    solution: txt('<h1>Meine Katze</h1>', '<h1>My cat</h1>'),
    checks: (els, lang) => [
      { key: 'c_h1', ok: all(els, 'h1').length === 1 },
      { key: 'c_h1text', ok: has(all(els, 'h1')[0], lang === 'de' ? 'meine katze' : 'my cat') },
    ],
  },
  {
    id: 'absatz',
    start: txt('<p>Sie ist schwarz.</p>', '<p>She is black.</p>'),
    solution: txt('<p>Sie ist <strong>schwarz</strong>.</p>', '<p>She is <strong>black</strong>.</p>'),
    checks: (els, lang) => {
      const strong = all(els, 'strong').filter((e) => !e.added);
      const word = lang === 'de' ? 'schwarz' : 'black';
      return [
        { key: 'c_p', ok: all(els, 'p').some((e) => has(e, word)) },
        { key: 'c_strong', ok: strong.length === 1 && textOf(strong[0]!).trim().toLowerCase().replace('.', '') === word },
      ];
    },
  },
  {
    id: 'liste',
    start: txt('<ul><li>Milch</li></ul>', '<ul><li>milk</li></ul>'),
    solution: txt('<ul><li>Milch</li><li>Fisch</li></ul>', '<ul><li>milk</li><li>fish</li></ul>'),
    checks: (els) => {
      const list = [...all(els, 'ul'), ...all(els, 'ol')];
      const items = list.flatMap((e) => childElements(e).filter((c) => c.tag === 'li' && textOf(c).trim()));
      return [
        { key: 'c_ul', ok: list.length > 0 },
        { key: 'c_li', ok: items.length >= 2 },
      ];
    },
  },
  {
    id: 'link',
    start: txt('<a>Start</a>', '<a>Home</a>'),
    solution: txt('<a href="index.html">Start</a>', '<a href="index.html">Home</a>'),
    checks: (els) => [
      { key: 'c_a', ok: all(els, 'a').some((e) => textOf(e).trim() !== '') },
      { key: 'c_href', ok: all(els, 'a').some((e) => e.attrs.href === 'index.html') },
    ],
  },
  {
    id: 'bild',
    start: txt('<img src="katze.jpg">', '<img src="katze.jpg">'),
    solution: txt('<img src="katze.jpg" alt="schwarze Katze">', '<img src="katze.jpg" alt="black cat">'),
    checks: (els) => [
      { key: 'c_img', ok: all(els, 'img').some((e) => e.attrs.src === 'katze.jpg') },
      { key: 'c_alt', ok: all(els, 'img').some((e) => (e.attrs.alt ?? '').trim().length > 2) },
    ],
  },
  {
    id: 'seite',
    start: txt('<h1>Hallo</h1>', '<h1>Hello</h1>'),
    solution: txt('<h1>Hallo</h1><p>Mehr zu <em>mir</em>.</p>', '<h1>Hello</h1><p>More about <em>me</em>.</p>'),
    checks: (els) => {
      const root = els[0]!;
      const kids = childElements(root);
      const at = kids.findIndex((e) => e.tag === 'h1' && textOf(e).trim());
      return [
        { key: 'c_h1', ok: at >= 0 },
        { key: 'c_after', ok: at >= 0 && kids.slice(at + 1).some((e) => e.tag === 'p' && textOf(e).trim() !== '') },
        { key: 'c_em', ok: all(els, 'p').some((e) => childElements(e).some((c) => c.tag === 'em' && textOf(c).trim())) },
      ];
    },
  },
];
export interface WriteView {
  goal: Goal;
  no: number;
  source: string;
  dom: Dom;
  checks: Check[];
  done: boolean;
}
export interface WriteState extends WriteView {
  hidden: boolean;
}
export function writeView(no: number, source: string, lang: Lang): WriteView {
  const n = Math.min(GOALS.length, Math.max(1, Math.round(no) || 1));
  const goal = GOALS[n - 1]!;
  const dom = parse(source);
  const checks = [...goal.checks(elementsOf(dom.root), lang), { key: 'c_clean', ok: source.trim() !== '' && !dom.problems.length }];
  return { goal, no: n, source: source.trim(), dom, checks, done: checks.every((c) => c.ok) };
}
export function writeMessage(v: Tv, s: WriteState): Message {
  if (!s.source) return { text: v.tr('wEmpty'), tone: 'info' };
  if (s.hidden) return { text: v.tr('wAsk'), tone: 'info' };
  const p = s.dom.problems[0];
  if (p) return { text: v.tr(`e_${p.kind}`, { t: p.tag }), tone: 'no' };
  if (s.done) return { text: v.tr('wDone'), tone: 'ok' };
  return { text: v.tr('wOpen', { x: v.tr(s.checks.find((c) => !c.ok)!.key) }), tone: 'info' };
}
export function drawWrite(v: View, r: Rect, s: WriteState): void {
  titleRow(v, v.tr('wTitle', { n: s.no }), r.w);
  const end = footer(v, r, writeMessage(v, s));
  const wide = !v.compact;
  const w = wide ? 350 : r.w - 16;
  let y = 34;
  y += paragraph(v, v.tr(`w_${s.goal.id}`), 8, y, w, { size: wide ? 15 : 13.5, weight: 600, maxLines: 4 }) + 8;
  // Eigener Quelltext, an beliebiger Stelle umbrochen
  const shown = s.source || v.tr('wHint');
  const lines = wrap(v, shown, w - 24, 14, 400, true).slice(0, 8);
  const h = lines.length * 22 + 18;
  panel(v, { x: 8, y, w, h });
  lines.forEach((ln, i) => text(v, ln, 20, y + 24 + i * 22, { size: 14, mono: true, color: s.source ? v.th.text : v.th.muted }));
  y += h + 12;
  for (const c of s.checks) {
    const known = !s.hidden && s.source !== '';
    const mark = !known ? '?' : c.ok ? '✓' : '✗';
    text(v, mark, 18, y + 10, { size: 15, weight: 700, align: 'center', base: 'middle', color: !known ? v.th.muted : c.ok ? okColor(v) : badColor(v) });
    let size = 13;
    while (size > 11 && measure(v, v.tr(c.key), size) > w - 34) size -= 0.5;
    text(v, v.tr(c.key), 32, y + 10, { size, base: 'middle' });
    y += 24;
  }
  if (wide && end - y > 100) drawTile(v, { x: 8, y: y + 10, w, h: Math.min(190, end - y - 10) }, 'buchstabensteine', v.tr('cap_buchstabensteine'));
  const box: Rect = wide ? { x: 376, y: 38, w: r.w - 384, h: end - 38 } : { x: 8, y: y + 6, w: r.w - 16, h: Math.max(60, end - y - 6) };
  drawPage(v, box, s.dom.root, [], { title: titleOf(s.dom.root), address: v.tr('wAddress') });
  if (!s.source) wrap(v, v.tr('wPage'), box.w - 48, 13.5, 400).forEach((ln, i) => text(v, ln, box.x + box.w / 2, box.y + box.h / 2 + i * 19, { size: 13.5, color: v.th.muted, align: 'center' }));
}
