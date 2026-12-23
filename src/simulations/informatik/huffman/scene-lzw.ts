/** Ansicht „LZW“: Das Wörterbuch wächst beim Packen mit. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { fixedLength, showSymbol } from './huffman';
import { lzwPack, numberBits, startWords, type LzwStep } from './lzw';
import { bars, deepColor, footer, letters, mainColor, okColor, badColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { errorMessage, textState, type TextState } from './scene-build';
import { drawTile } from './tiles';

export interface LzwView extends TextState {
  steps: LzwStep[];
  start: string[];
  /** Ausgeführte Schritte. */
  done: number;
  /** Bits je Zeichen ohne Packen und je Nummer. */
  plain: number;
  each: number;
  hidden: boolean;
}
export function lzwView(raw: string, done: number): Omit<LzwView, 'hidden'> {
  const base = textState(raw);
  if (base.error) return { ...base, steps: [], start: [], done: 0, plain: 0, each: 0 };
  const steps = lzwPack(base.word);
  return { ...base, steps, start: startWords(base.word), done: Math.min(done, steps.length), plain: base.word.length * fixedLength(base.counts.length), each: numberBits(steps) };
}
const nice = (word: string): string => [...word].map(showSymbol).join('');
export function lzwMessage(tv: Tv, s: LzwView): Message {
  const { tr } = tv;
  if (s.error) return errorMessage(tv, s.error);
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.done === 0) return { text: tr('lStart', { k: s.start.length }), tone: 'info' };
  if (s.done < s.steps.length) {
    const step = s.steps[s.done - 1]!;
    return { text: tr('lStep', { w: nice(step.word), o: step.out, a: nice(step.add!), n: s.start.length + s.done }), tone: 'info' };
  }
  const b = s.steps.length * s.each;
  const vars = { k: s.steps.length, e: s.each, b, p: s.plain };
  return b < s.plain ? { text: tr('lDone', vars), tone: 'ok' } : { text: tr(b > s.plain ? 'lWorse' : 'lSame', vars), tone: b > s.plain ? 'no' : 'info' };
}

export function drawLzw(v: View, r: Rect, s: LzwView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('lTitle'), r.w, s.error ? '' : tr('chars', { n: s.word.length }));
  const bottom = footer(v, r, lzwMessage(v, s));
  const w = r.w - 16;
  if (s.error) return;
  const done = s.hidden ? 0 : s.done;
  let y = 34;
  heading(v, tr('lText'), 8, y + 11);
  y += 18;
  // Welcher Schritt hat dieses Zeichen gelesen?
  const owner = (i: number) => s.steps.findIndex((t) => i >= t.at && i < t.at + t.word.length);
  y += letters(v, 8, y, w, s.word, (i) => (owner(i) >= done ? null : owner(i) === done - 1 ? warmColor(v) : owner(i) % 2 ? deepColor(v) : mainColor(v))) + 6;
  heading(v, tr('lOut'), 8, y + 11);
  y += 18;
  y += chips(
    v,
    { x: 8, y, w, h: 27 },
    s.hidden ? ['?'] : s.steps.slice(0, done).map((t) => String(t.out)),
    wide ? 24 : 10,
    (k) => (k === done - 1 ? warmColor(v) : k % 2 ? deepColor(v) : mainColor(v)),
  );
  y += 6;
  heading(v, tr('lWords'), 8, y + 11);
  y += 18;
  const barY = bottom - 50;
  const added = s.steps.slice(0, done).flatMap((t) => (t.add ? [t.add] : []));
  const words = [...s.start, ...added].map((x, i) => `${i + 1} ${nice(x)}`);
  const used = s.hidden || !done ? 0 : s.steps[done - 1]!.out;
  const cols = wide ? 8 : 4;
  const n = Math.ceil((s.start.length + s.steps.length) / cols);
  const rowH = Math.max(15, Math.min(27, (barY - 8 - y) / n));
  y += chips(v, { x: 8, y, w, h: rowH }, words, cols, (k) => (k + 1 === used ? warmColor(v) : k < s.start.length ? v.th.muted : k === words.length - 1 && done && s.steps[done - 1]!.add ? okColor(v) : mainColor(v)));
  const free = barY - y - 14;
  if (free > 90) {
    if (wide) {
      const tw = (w - 24) / 3;
      (['buch', 'zipper', 'koffer'] as const).forEach((key, k) => drawTile(v, { x: 8 + k * (tw + 12), y: y + 6, w: tw, h: free }, key, tr(['picBook', 'picZip', 'picCase'][k]!)));
    } else drawTile(v, { x: 8, y: y + 6, w, h: free }, 'buch', tr('picBook'));
  }
  const b = s.steps.length * s.each;
  bars(v, { x: 8, y: barY, w, h: 46 }, [
    { name: tr('fixedName'), value: s.plain, label: tr('bits', { n: s.plain }), color: v.th.muted },
    { name: 'LZW', value: s.hidden || done < s.steps.length ? null : b, label: tr('bits', { n: b }), color: b < s.plain ? okColor(v) : b > s.plain ? badColor(v) : mainColor(v) },
  ]);
}
/** Kärtchen in Spalten; `r.h` ist die Zeilenhöhe. Gibt die Höhe zurück. */
function chips(v: View, r: Rect, labels: readonly string[], cols: number, color: (k: number) => string): number {
  const g = v.g;
  const cw = r.w / cols;
  labels.forEach((label, k) => {
    const x = r.x + (k % cols) * cw;
    const y = r.y + Math.floor(k / cols) * r.h;
    const col = color(k);
    g.save();
    roundRect(g, x + 1, y, cw - 4, r.h - 3, 5);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.15);
    g.fill();
    g.strokeStyle = withAlpha(col, 0.8);
    g.lineWidth = 1.3;
    g.stroke();
    g.restore();
    text(v, label, x + cw / 2 - 1, y + (r.h - 3) / 2 + 0.5, { size: r.h < 20 ? 11.5 : label.length > 9 ? 12 : 13.5, weight: 700, align: 'center', base: 'middle' });
  });
  return Math.max(1, Math.ceil(labels.length / cols)) * r.h;
}
