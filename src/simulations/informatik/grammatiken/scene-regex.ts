/**
 * Ansicht „Reguläre Ausdrücke“: eigener Ausdruck, sein Syntaxdiagramm, Wort
 * Zeichen für Zeichen, passende Beispielwörter und der Vergleich mit einer
 * Zielsprache (mit Gegenbeispiel).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chipRow, heading, measure, paragraph, t, text, type View } from './common';
import { drawRailroad } from './railroad';
import { boxStates, verdictText, wordTape, type ReadState } from './scene-diagram';
import type { Ast, Counter, RegexError } from './regex';
import type { Txt } from './model';
import { drawTile } from './tiles';

export interface Goal {
  id: string;
  title: Txt;
  has: (w: string) => boolean;
  alphabet: string[];
  extra: string[];
}

const times = (n: number, c: string) => c.repeat(n);
const anbn = (w: string) => w.length % 2 === 0 && w === times(w.length / 2, 'a') + times(w.length / 2, 'b');

/** Sprachen, mit denen man den Ausdruck vergleichen kann. */
export const GOALS: readonly Goal[] = [
  { id: 'none', title: { de: 'nicht vergleichen', en: 'do not compare' }, has: () => true, alphabet: [], extra: [] },
  {
    id: 'anbn',
    title: { de: 'aⁿbⁿ (gleich viele)', en: 'aⁿbⁿ (equally many)' },
    has: anbn,
    alphabet: ['a', 'b'],
    extra: Array.from({ length: 30 }, (_, n) => times(n, 'a') + times(n, 'b')).concat(Array.from({ length: 30 }, (_, n) => times(n + 1, 'a') + times(n, 'b'))),
  },
  { id: 'abb', title: { de: 'endet auf abb', en: 'ends in abb' }, has: (w) => w.endsWith('abb'), alphabet: ['a', 'b'], extra: [] },
  { id: 'even', title: { de: 'gerade viele a', en: 'even number of a' }, has: (w) => [...w].filter((c) => c === 'a').length % 2 === 0, alphabet: ['a', 'b'], extra: [] },
  { id: 'nonempty', title: { de: 'mindestens ein a', en: 'at least one a' }, has: (w) => w.includes('a'), alphabet: ['a', 'b'], extra: [] },
  { id: 'starts', title: { de: 'beginnt mit ab', en: 'begins with ab' }, has: (w) => w.startsWith('ab'), alphabet: ['a', 'b'], extra: [] },
];
export const goalById = (id: string): Goal => GOALS.find((x) => x.id === id) ?? GOALS[0]!;

export interface RegexState {
  pattern: string;
  ast: Ast | null;
  error: RegexError | null;
  read: ReadState | null;
  samples: string[];
  goal: Goal;
  counter: Counter | null;
  hidden: boolean;
}

export function compareText(v: View, s: RegexState): { text: string; tone: 'ok' | 'no' | 'plain' } {
  const goal = s.goal.title[v.lang];
  if (s.hidden) return { tone: 'plain', text: t(v, `Vergleich mit „${goal}“ ist verdeckt. Suche selbst ein Gegenbeispiel.`, `The comparison with “${goal}” is hidden. Find a counterexample yourself.`) };
  const c = s.counter;
  if (!c) return { tone: 'ok', text: t(v, `✓ Alle geprüften Wörter stimmen mit „${goal}“ überein.`, `✓ All checked words agree with “${goal}”.`) };
  const w = c.word || 'ε';
  const proof = s.goal.id === 'anbn' ? t(v, ' Kein regulärer Ausdruck schafft aⁿbⁿ.', ' No regular expression can do aⁿbⁿ.') : '';
  return {
    tone: 'no',
    text: c.tooMuch
      ? t(v, `✗ Gegenbeispiel „${w}“: Der Ausdruck passt, das Wort gehört aber nicht zu „${goal}“.${proof}`, `✗ Counterexample “${w}”: the expression matches but the word is not in “${goal}”.${proof}`)
      : t(v, `✗ Gegenbeispiel „${w}“: Das Wort gehört zu „${goal}“, der Ausdruck passt aber nicht.${proof}`, `✗ Counterexample “${w}”: the word is in “${goal}” but the expression does not match.${proof}`),
  };
}

export function drawRegexView(v: View, r: Rect, s: RegexState): void {
  const pad = 8;
  const wide = r.w >= 600 && !v.compact;
  const sideW = wide ? Math.round(r.w * 0.31) : 0;
  const main: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad - (wide ? sideW + pad : 0), h: wide ? r.h - 2 * pad : Math.round(r.h * 0.6) };
  card(v, main, v.th.series[0]);
  const x = main.x + 14;
  const w = main.w - 28;
  let y = main.y + 10;
  text(v, t(v, 'Regulärer Ausdruck', 'Regular expression'), x, y + 14, { size: wide ? 14.5 : 13, weight: 700, color: v.th.series[0] });
  y += 20;
  // Der Ausdruck groß, bei Fehlern die Stelle rot unterstrichen
  const fs = Math.max(15, Math.min(24, (w - 20) / Math.max(1, s.pattern.length * 0.62)));
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, fs + 18, 8);
  g.fillStyle = withAlpha(v.th.text, 0.05);
  g.fill();
  g.restore();
  text(v, s.pattern || 'ε', x + 10, y + fs + 4, { size: fs, weight: 700, mono: true });
  if (s.error) {
    const cw = measure(v, 'a', fs, 700, true);
    const at = x + 10 + (s.error.at - 1) * cw;
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(at, y + fs + 11);
    g.lineTo(at + cw, y + fs + 11);
    g.stroke();
    g.restore();
  }
  y += fs + 26;
  if (s.error || !s.ast || !s.read) {
    paragraph(v, `✗ ${s.error?.msg[v.lang] ?? ''}`, x, y, w, { size: 14, weight: 700, color: v.th.series[1], maxLines: 4 });
  } else {
    const read = s.read;
    const bottom = main.y + main.h - (wide ? 148 : 140);
    const st = boxStates(read);
    drawRailroad(v, { x, y, w, h: Math.max(50, bottom - y) }, s.ast, {
      state: (id) => (st.error.includes(id) ? 'error' : st.read.includes(id) ? 'read' : !s.hidden && st.next.includes(id) ? 'next' : 'plain'),
    });
    y = bottom + 4;
    heading(v, t(v, `Wort · mögliche Zustände: ${read.run.sets[Math.min(read.k, read.word.length)]!.size}`, `Word · possible states: ${read.run.sets[Math.min(read.k, read.word.length)]!.size}`), x, y + 12);
    y += 18;
    y += wordTape(v, { x, y, w }, read, 32) + 8;
    const m = verdictText(v, read);
    y += paragraph(v, m.text, x, y, w, { size: 13, weight: 600, color: m.tone === 'ok' ? v.th.series[2] : m.tone === 'no' ? v.th.series[1] : v.th.muted, maxLines: 2 }) + 4;
    if (s.goal.id !== 'none') {
      const c = compareText(v, s);
      paragraph(v, c.text, x, y, w, { size: 12.5, color: c.tone === 'ok' ? v.th.series[2] : c.tone === 'no' ? v.th.series[1] : v.th.muted, maxLines: Math.max(1, Math.floor((main.y + main.h - y - 4) / 17)) });
    }
  }
  const side: Rect = wide
    ? { x: main.x + main.w + pad, y: main.y, w: sideW, h: main.h }
    : { x: main.x, y: main.y + main.h + pad, w: main.w, h: r.y + r.h - pad - (main.y + main.h + pad) };
  card(v, side);
  const sx = side.x + 12;
  const sw = side.w - 24;
  let sy = side.y + 10;
  heading(v, t(v, 'Passende Wörter (kürzeste)', 'Matching words (shortest)'), sx, sy + 12);
  sy += 18;
  if (s.hidden) sy += paragraph(v, t(v, 'verdeckt', 'hidden'), sx, sy, sw, { size: 12.5, color: v.th.muted }) + 6;
  else
    sy +=
      chipRow(
        v,
        { x: sx, y: sy, w: sw },
        s.samples.slice(0, wide ? 8 : 6).map((word) => ({ id: `ex${word}`, label: word || 'ε', mono: true, active: s.read?.word === word, aria: t(v, `Wort ${word || 'ε'} prüfen`, `check word ${word || 'ε'}`) })),
        30,
        12.5,
      ) + 10;
  const legend = t(v, '| oder · * beliebig oft · + mindestens einmal · ? höchstens einmal · [a-z] ein Zeichen aus dem Bereich · . jedes Zeichen', '| or · * any number · + at least once · ? at most once · [a-z] one character of the range · . any character');
  if (wide) sy += paragraph(v, legend, sx, sy, sw, { size: 12.5, color: v.th.muted, maxLines: 6 }) + 8;
  const rest = side.y + side.h - sy - 8;
  if (rest > 56) drawTile(v, { x: sx, y: sy, w: sw, h: rest }, s.goal.id === 'anbn' ? 'bloecke' : s.pattern.includes('[') ? 'formular' : 'sieb');
}
