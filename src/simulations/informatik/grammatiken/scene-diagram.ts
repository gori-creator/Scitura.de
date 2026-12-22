/**
 * Ansicht „Syntaxdiagramm“: Diagramm, EBNF daneben, Wort Zeichen für Zeichen.
 */
import { type Rect } from '../../../sim-core';
import { card, chipRow, heading, paragraph, symbolRow, t, text, wrap, type View } from './common';
import { ebnf, type DiagramDef } from './diagrams';
import { drawRailroad } from './railroad';
import { nextLeaves, type Nfa, type RegexRun } from './regex';
import { drawTile, imageKey } from './tiles';

export interface ReadState {
  word: string;
  nfa: Nfa;
  run: RegexRun;
  /** Gelesene Zeichen. */
  k: number;
  /** Felder des Lösungswegs (nur bei akzeptiertem Wort). */
  path: number[] | null;
  hidden: boolean;
}

/** Felder, die gerade gelesen haben bzw. als nächste in Frage kommen. */
export function boxStates(s: ReadState): { read: number[]; next: number[]; error: number[] } {
  const k = Math.min(s.k, s.word.length);
  const read = k === 0 ? [] : s.path ? [s.path[k - 1]!] : (s.run.used[k - 1] ?? []);
  const set = s.run.sets[k]!;
  const next = k < s.word.length || s.word.length === 0 ? nextLeaves(s.nfa, set) : [];
  // Bei einem Fehler: an der Stelle davor die erlaubten Felder
  const error = s.run.stuck >= 0 && k > s.run.stuck ? nextLeaves(s.nfa, s.run.sets[s.run.stuck]!) : [];
  return { read, next, error };
}

export function verdictText(v: View, s: ReadState): { text: string; tone: 'ok' | 'no' | 'plain' } {
  const { word, run, k, hidden } = s;
  if (run.stuck >= 0 && k > run.stuck)
    return { tone: 'no', text: t(v, `Zeichen ${run.stuck + 1} („${word[run.stuck]}“) passt in kein Feld: nicht akzeptiert.`, `Character ${run.stuck + 1} (“${word[run.stuck]}”) fits no box: not accepted.`) };
  if (k < word.length) return { tone: 'plain', text: t(v, `${k} von ${word.length} Zeichen gelesen.`, `${k} of ${word.length} characters read.`) };
  if (hidden) return { tone: 'plain', text: t(v, 'Alle Zeichen gelesen. Kommt man hier hinaus?', 'All characters read. Can you leave here?') };
  return run.accepted
    ? { tone: 'ok', text: t(v, `✓ ${word || 'ε'} führt bis zum Ausgang: akzeptiert.`, `✓ ${word || 'ε'} reaches the exit: accepted.`) }
    : { tone: 'no', text: t(v, `✗ ${word || 'ε'} ist noch nicht fertig: Am Ende fehlt etwas.`, `✗ ${word || 'ε'} is not complete: something is missing at the end.`) };
}

/** Wort als Kästchenreihe mit gelesenem Teil. */
export function wordTape(v: View, r: { x: number; y: number; w: number }, s: ReadState, size = 36): number {
  if (!s.word.length) {
    text(v, t(v, 'ε (leeres Wort)', 'ε (empty word)'), r.x, r.y + size * 0.65, { size: 15, color: v.th.muted });
    return size;
  }
  return symbolRow(v, r, [...s.word], {
    size,
    maxRows: 1,
    state: (i) => (s.run.stuck === i && s.k > i ? 'no' : i < s.k ? (i === s.k - 1 ? 'active' : 'ok') : i === s.k ? 'next' : 'plain'),
    hit: (i) => ({ id: `pos${i + 1}`, label: t(v, `bis Zeichen ${i + 1} lesen`, `read up to character ${i + 1}`) }),
  });
}

export function drawDiagramView(v: View, r: Rect, d: DiagramDef, s: ReadState): void {
  const pad = 8;
  const wide = r.w >= 600 && !v.compact;
  const sideW = wide ? Math.round(r.w * 0.3) : 0;
  const main: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad - (wide ? sideW + pad : 0), h: wide ? r.h - 2 * pad : Math.round(r.h * 0.62) };
  card(v, main, v.th.series[0]);
  const x = main.x + 14;
  const w = main.w - 28;
  let y = main.y + 10;
  text(v, t(v, `Syntaxdiagramm: ${d.title.de}`, `Syntax diagram: ${d.title.en}`), x, y + 14, { size: wide ? 15 : 13.5, weight: 700, color: v.th.series[0] });
  y += 22;
  y += paragraph(v, d.about[v.lang], x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 4;
  const st = boxStates(s);
  const bottom = main.y + main.h - (wide ? 158 : 152);
  drawRailroad(v, { x, y, w, h: Math.max(60, bottom - y) }, d.ast, {
    state: (id) => (st.error.includes(id) ? 'error' : st.read.includes(id) ? 'read' : !s.hidden && st.next.includes(id) ? 'next' : 'plain'),
  });
  y = bottom + 4;
  heading(v, t(v, 'Wort (Zeichen antippen)', 'Word (tap a character)'), x, y + 12);
  y += 18;
  y += wordTape(v, { x, y, w }, s, 34) + 8;
  const m = verdictText(v, s);
  y += paragraph(v, m.text, x, y, w, { size: 13, weight: 600, color: m.tone === 'ok' ? v.th.series[2] : m.tone === 'no' ? v.th.series[1] : v.th.muted, maxLines: 2 }) + 6;
  chipRow(
    v,
    { x, y, w },
    [...d.good.slice(0, 2), ...d.bad.slice(0, 2)].map((word) => ({ id: `ex${word}`, label: word, aria: t(v, `Wort ${word} prüfen`, `check word ${word}`), active: word === s.word, mono: true })),
    30,
    12.5,
  );

  const side: Rect = wide
    ? { x: main.x + main.w + pad, y: main.y, w: sideW, h: main.h }
    : { x: main.x, y: main.y + main.h + pad, w: main.w, h: r.y + r.h - pad - (main.y + main.h + pad) };
  card(v, side);
  const sx = side.x + 12;
  const sw = side.w - 24;
  let sy = side.y + 10;
  heading(v, t(v, 'EBNF', 'EBNF'), sx, sy + 12);
  sy += 18;
  const lines = ebnf(d, v.lang);
  for (const line of lines) {
    const rows = wrap(v, line, sw, 13, 400, true);
    for (const row of rows) {
      if (sy > side.y + side.h - 22) break;
      text(v, row, sx, sy + 13, { size: 13, mono: true });
      sy += 18;
    }
    sy += 4;
  }
  sy += 4;
  if (wide) {
    heading(v, t(v, '[ ] wahlweise, { } beliebig oft', '[ ] optional, { } any number of times'), sx, sy + 12);
    sy += 22;
  }
  const rest = side.y + side.h - sy - 10;
  if (rest > 60) drawTile(v, { x: sx, y: sy, w: sw, h: Math.min(wide ? 170 : rest, rest) }, imageKey(d.picture));
}
