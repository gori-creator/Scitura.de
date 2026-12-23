/**
 * Zeichnet den Elementbaum als Webseite auf die Zeichenfläche: Blöcke
 * untereinander, Text mit Umbruch, Listen, Bilder, Links.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { font, text, type Theme, type View } from './common';
import { compute, INKS, PAPERS, type Rule } from './css';
import { isInline, type ElementNode, type TextNode } from './dom';
import { drawPicture, type ImageKey } from './tiles';

/** CSS-Farbname → Farbe des Farbschemas. */
export function inkOf(th: Theme, name: string): string {
  const ink = (INKS as readonly string[]).indexOf(name);
  if (ink === 0) return th.text;
  if (ink === 1) return th.muted;
  if (ink > 1) return th.series[ink - 2]!;
  const paper = (PAPERS as readonly string[]).indexOf(name);
  if (paper === 0) return th.bg;
  return paper > 0 ? withAlpha(th.series[paper - 1]!, th.dark ? 0.34 : 0.2) : th.text;
}
/** Bilder, die es in den Beispielseiten gibt. */
const PICTURES: Record<string, ImageKey> = { 'hund.jpg': 'hund', 'katze.jpg': 'katze', 'teller.jpg': 'pfannkuchen' };
export const pictureOf = (src: string): ImageKey | null => PICTURES[src.split('/').at(-1) ?? ''] ?? null;

interface Word {
  s: string;
  w: number;
  size: number;
  weight: number;
  italic: boolean;
  color: string;
  link: boolean;
  chain: ElementNode[];
  space: boolean;
  image?: ElementNode;
}
type Op =
  { kind: 'fill'; r: Rect; color: string } | { kind: 'text'; x: number; y: number; word: Word; under: number } | { kind: 'mark'; x: number; y: number; s: string; size: number; color: string } | { kind: 'image'; r: Rect; el: ElementNode };
export interface PageLayout {
  height: number;
  ops: Op[];
  /** Flächen je Element; ein Element im Fließtext kann mehrere haben. */
  rects: Map<ElementNode, Rect[]>;
}
const GAP: Record<string, number> = { h1: 0.35, h2: 0.4, p: 0.55, ul: 0.55, ol: 0.55, li: 0.12 };
const hasBlock = (e: ElementNode): boolean => e.children.some((c) => c.kind === 'element' && (!isInline(c.tag) || hasBlock(c)));
const isBlock = (e: ElementNode): boolean => !isInline(e.tag) || hasBlock(e);
const within = (e: ElementNode | null, tags: readonly string[]): boolean => !!e && (tags.includes(e.tag) || within(e.parent, tags));

export function layoutPage(v: View, root: ElementNode, rules: readonly Rule[], width: number, scale: number): PageLayout {
  const ops: Op[] = [];
  const rects = new Map<ElementNode, Rect[]>();
  const note = (e: ElementNode, r: Rect) => {
    const list = rects.get(e) ?? [];
    list.push(r);
    rects.set(e, list);
  };
  const g = v.g;
  const px = (e: ElementNode) => Number(compute(rules, e, 'font-size').value.replace('px', '')) * scale;
  const wordFont = (w: Pick<Word, 'size' | 'weight' | 'italic'>) => `${w.italic ? 'italic ' : ''}${font(v, w.size, w.weight)}`;
  const wordsOf = (nodes: readonly (ElementNode | TextNode)[], chain: ElementNode[], out: Word[]): Word[] => {
    for (const n of nodes) {
      if (n.kind === 'element') {
        if (n.tag === 'img') out.push({ s: '', w: (v.compact ? 84 : 116) * scale, size: (v.compact ? 60 : 84) * scale, weight: 400, italic: false, color: '', link: false, chain: [...chain, n], space: false, image: n });
        else wordsOf(n.children, [...chain, n], out);
        continue;
      }
      const e = n.parent;
      const style = { size: px(e), weight: within(e, ['h1', 'h2', 'strong']) ? 700 : 400, italic: within(e, ['em']), color: inkOf(v.th, compute(rules, e, 'color').value), link: within(e, ['a']) };
      g.save();
      g.font = wordFont(style);
      const parts = n.text.split(' ');
      parts.forEach((s, i) => {
        if (s) out.push({ s, w: g.measureText(s).width, ...style, chain, space: i > 0 || /^ /.test(n.text) });
        else if (i === parts.length - 1 && out.length) out.push({ s: '', w: 0, ...style, chain, space: true });
      });
      g.restore();
    }
    return out;
  };
  /** Setzt Wörter in Zeilen; gibt die Unterkante zurück. */
  const flow = (words: Word[], x: number, y0: number, w: number, align: string): number => {
    let y = y0;
    let line: { word: Word; x: number }[] = [];
    let at = 0;
    const finish = () => {
      if (!line.length) return;
      const h = Math.max(...line.map(({ word }) => (word.image ? word.size + 6 : word.size * 1.35)));
      const shift = align === 'center' ? (w - at) / 2 : align === 'right' ? w - at : 0;
      line.forEach(({ word, x: wx }, i) => {
        // Ein Link aus mehreren Wörtern ist durchgehend unterstrichen
        const prev = line[i - 1];
        const under = prev?.word.link ? wx - prev.x - prev.word.w : 0;
        const r: Rect = { x: x + shift + wx, y, w: word.w, h };
        for (const e of word.chain) {
          const last = rects.get(e)?.at(-1);
          // Wörter desselben Elements in einer Zeile gehören zusammen
          if (last && last.y === y) last.w = r.x + r.w - last.x;
          else note(e, { ...r });
        }
        if (word.image) ops.push({ kind: 'image', r: { x: r.x, y: y + 3, w: word.w, h: word.size }, el: word.image });
        else if (word.s) ops.push({ kind: 'text', x: r.x, y: y + h - Math.max(...line.map(({ word: q }) => (q.image ? 0 : q.size))) * 0.36, word, under });
      });
      y += h;
      line = [];
      at = 0;
    };
    let gap = false;
    for (const word of words) {
      if (!word.s && !word.image) {
        gap = true;
        continue;
      }
      const space = line.length && (word.space || gap) ? word.size * 0.27 : 0;
      gap = false;
      if (line.length && at + space + word.w > w) finish();
      const start = line.length ? at + space : 0;
      line.push({ word, x: start });
      at = start + word.w;
    }
    finish();
    return y;
  };
  const block = (e: ElementNode, x: number, y0: number, w: number, number: number): number => {
    if (e.tag === 'head' || e.tag === 'title') return y0;
    const size = px(e);
    const gap = (GAP[e.tag] ?? 0) * size;
    let y = y0 + gap;
    const back = compute(rules, e, 'background').value;
    const slot = ops.length;
    const inner = e.tag === 'ul' || e.tag === 'ol' ? 26 * scale : 0;
    const align = compute(rules, e, 'text-align').value;
    const top = y;
    let run: (ElementNode | TextNode)[] = [];
    let count = 0;
    const flush = () => {
      const words = wordsOf(run, [], []);
      if (words.some((q) => q.s || q.image)) y = flow(words, x + inner, y, w - inner, align);
      run = [];
    };
    for (const c of e.children) {
      if (c.kind === 'text' || !isBlock(c)) run.push(c);
      else {
        flush();
        if (c.tag === 'li') count++;
        y = block(c, x + inner, y, w - inner, count);
      }
    }
    flush();
    if (e.tag === 'li') {
      const s = within(e, ['ol']) ? `${number}.` : '•';
      ops.push({ kind: 'mark', x: x - 8 * scale, y: top + size * 0.99, s, size, color: inkOf(v.th, compute(rules, e, 'color').value) });
    }
    if (!e.children.length) y += size * 1.35;
    note(e, { x, y: top, w, h: Math.max(2, y - top) });
    if (back !== 'none' && e.parent && e.tag !== 'body') ops.splice(slot, 0, { kind: 'fill', r: { x: x - 3, y: top, w: w + 6, h: y - top }, color: inkOf(v.th, back) });
    return y + gap;
  };
  const height = block(root, 0, 0, width, 1);
  return { height, ops, rects };
}
/** Hintergrundfarbe der ganzen Seite: die von body füllt das Fenster. */
export function pageBack(v: View, root: ElementNode, rules: readonly Rule[]): string | null {
  const body = root.tag === 'body' ? root : root.children.find((c): c is ElementNode => c.kind === 'element' && c.tag === 'body');
  const value = body ? compute(rules, body, 'background').value : 'none';
  return value === 'none' ? null : inkOf(v.th, value);
}
function drawOps(v: View, ops: readonly Op[], ox: number, oy: number): void {
  const g = v.g;
  for (const o of ops) {
    g.save();
    if (o.kind === 'fill') {
      g.fillStyle = o.color;
      g.fillRect(ox + o.r.x, oy + o.r.y, o.r.w, o.r.h);
    } else if (o.kind === 'mark') {
      g.font = font(v, o.size);
      g.fillStyle = o.color;
      g.textAlign = 'right';
      g.fillText(o.s, ox + o.x, oy + o.y);
    } else if (o.kind === 'image') {
      const r = { x: ox + o.r.x, y: oy + o.r.y, w: o.r.w, h: o.r.h };
      const key = pictureOf(o.el.attrs.src ?? '');
      if (key) drawPicture(v, r, key);
      else {
        g.strokeStyle = withAlpha(v.th.text, 0.4);
        g.setLineDash([4, 3]);
        g.strokeRect(r.x, r.y, r.w, r.h);
        // Fehlt das Bild, erscheint der Ersatztext
        text(v, (o.el.attrs.alt || '?').slice(0, 18), r.x + r.w / 2, r.y + r.h / 2, { size: 12, align: 'center', base: 'middle' });
      }
    } else {
      const w = o.word;
      g.font = `${w.italic ? 'italic ' : ''}${font(v, w.size, w.weight)}`;
      g.fillStyle = w.color;
      g.fillText(w.s, ox + o.x, oy + o.y);
      if (w.link) g.fillRect(ox + o.x - o.under, oy + o.y + 2, w.w + o.under, 1.2);
    }
    g.restore();
  }
}

export interface PageDrawing {
  layout: PageLayout;
  /** Versatz des Seiteninhalts auf der Bühne. */
  x: number;
  y: number;
  inner: Rect;
}
const BAR = 26;
/** Browserfenster mit Reiter und Adresse; gibt die Fläche für den Inhalt zurück. */
export function drawWindow(v: View, r: Rect, title: string, address: string, back: string | null = null): Rect {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = v.th.bg;
  g.fill();
  g.clip();
  if (back) {
    g.fillStyle = back;
    g.fillRect(r.x, r.y + BAR, r.w, Math.max(0, r.h - BAR));
  }
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.16 : 0.08);
  g.fillRect(r.x, r.y, r.w, BAR);
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  if (title) text(v, title, r.x + 12, r.y + BAR / 2 + 1, { size: 12.5, weight: 700, base: 'middle' });
  text(v, address, r.x + r.w - 12, r.y + BAR / 2 + 1, { size: 12, align: 'right', base: 'middle', color: v.th.muted });
  return { x: r.x + 14, y: r.y + BAR + 6, w: Math.max(20, r.w - 28), h: Math.max(10, r.h - BAR - 12) };
}
/** Seite in ein Browserfenster zeichnen; zu lange Seiten werden kleiner gesetzt. */
export function drawPage(v: View, r: Rect, root: ElementNode, rules: readonly Rule[], o: { title: string; address: string; max?: number }): PageDrawing {
  const inner = drawWindow(v, r, o.title, o.address, pageBack(v, root, rules));
  let scale = o.max ?? (v.compact ? 0.85 : 1);
  let layout = layoutPage(v, root, rules, inner.w, scale);
  while (layout.height > inner.h && scale > 0.66) {
    scale -= 0.04;
    layout = layoutPage(v, root, rules, inner.w, scale);
  }
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x + 1, inner.y - 6, r.w - 2, inner.h + 12);
  g.clip();
  drawOps(v, layout.ops, inner.x, inner.y);
  g.restore();
  return { layout, x: inner.x, y: inner.y, inner };
}
/** Rahmen um ein Element der gezeichneten Seite. */
export function frameElement(v: View, d: PageDrawing, e: ElementNode, color: string, o: { dash?: boolean; label?: string } = {}): void {
  const g = v.g;
  const list = d.layout.rects.get(e) ?? [];
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2;
  if (o.dash) g.setLineDash([5, 4]);
  for (const q of list) {
    const y = d.y + q.y - 1;
    g.strokeRect(d.x + q.x - 4, y, q.w + 8, Math.max(4, Math.min(q.h + 2, d.inner.y + d.inner.h + 5 - y)));
  }
  g.restore();
}
/** Elemente der Seite antippbar machen; innere Elemente gehen vor. */
export function tapPage(v: View, d: PageDrawing, els: readonly ElementNode[], label: (e: ElementNode, i: number) => string): void {
  for (let i = els.length - 1; i >= 0; i--) {
    const first = d.layout.rects.get(els[i]!)?.[0];
    if (first) v.hit(`e${i + 1}`, { x: d.x + first.x - 4, y: d.y + first.y - 2, w: first.w + 8, h: first.h + 4 }, label(els[i]!, i));
  }
}
