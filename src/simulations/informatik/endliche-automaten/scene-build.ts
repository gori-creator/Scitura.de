/**
 * Ansicht „Entwerfen und prüfen“: Editor, Vergleich mit der Sprache für alle
 * Wörter, kürzestes Gegenbeispiel, Übergangstabelle und Testlauf.
 */
import type { Rect } from '../../../sim-core';
import { run, stateName, type Dfa, type DfaEditor } from '../../../sim-core/info';
import { heading, paragraph, text, wrap, type View } from './common';
import { wordText, type Language, type Verdict } from './model';
import { banner, buttonRow, drawTable, drawTape, type Tone } from './scene-parts';
import { wordMessage } from './scene-word';
import { drawTile } from './tiles';

export interface BuildState {
  editor: DfaEditor;
  d: Dfa;
  goal: Language | null;
  verdict: Verdict;
  /** Laufender Test eines Wortes. */
  test: { word: string; pos: number } | null;
  note: string;
}

export function verdictText(v: Pick<View, 'tr'>, x: Verdict): { text: string; tone: Tone } {
  switch (x.kind) {
    case 'empty':
      return { text: v.tr('bEmpty'), tone: 'plain' };
    case 'nostart':
      return { text: v.tr('bNoStart'), tone: 'plain' };
    case 'noaccept':
      return { text: v.tr('bNoAccept'), tone: 'plain' };
    case 'free':
      return { text: v.tr(x.missing ? 'bFreeGap' : 'bFree', { n: x.states, k: x.missing }), tone: 'plain' };
    case 'wrong':
      return { text: v.tr(x.should ? 'bMissing' : 'bExtra', { w: x.word === '' ? v.tr('emptyWord') : x.word }), tone: 'no' };
    case 'ok':
      return { text: v.tr(x.states > x.min ? 'bOkMore' : 'bOk', { n: x.states, m: x.min }), tone: 'ok' };
  }
}

export function drawBuild(v: View, r: Rect, s: BuildState): void {
  const { d, goal, test } = s;
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const msg = test ? wordMessage(v, { d, word: test.word, pos: test.pos }) : s.note ? { text: s.note, tone: 'plain' as const } : verdictText(v, s.verdict);
  const title = goal ? goal.title[v.lang] : v.tr('bFreeTitle');
  const rule = goal ? goal.rule[v.lang] : v.tr('bFreeRule');
  const path = test ? run(d, test.word).path : [];
  const now = test ? (path[test.pos] ?? null) : null;
  const before = test && test.pos > 0 ? path[test.pos - 1]! : null;
  const active = test && before !== null && now !== null ? { from: before, sym: d.alphabet.indexOf(test.word[test.pos - 1]!) } : null;
  const done = !!test && test.pos >= test.word.length;
  s.editor.locked = !!test;
  s.editor.mark = test ? { current: now, active, currentSeries: done ? (msg.tone === 'ok' ? 2 : 1) : 0 } : {};
  const sel = s.editor.selected !== null && s.editor.armed !== null ? { state: s.editor.selected, sym: s.editor.armed } : null;
  const table = {
    cell: (i: number, a: number) => {
      const t = d.delta[i]![a] ?? null;
      return t === null ? '–' : stateName(t);
    },
    selected: sel,
    current: now,
    active,
    hit: !test,
  };
  const more = !test && s.verdict.kind === 'wrong' ? [{ id: 'counter', label: v.tr('bCounter', { w: wordText(s.verdict.word) }) }] : test ? [{ id: 'endtest', label: v.tr('bEndTest') }] : [];

  if (v.compact) {
    let y = r.y + 6;
    text(v, title, x, y + 14, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, rule, x, y, w, { size: 13, maxLines: 4 }) + 4;
    const eh = 356;
    s.editor.draw(v.g, { x, y, w, h: eh }, v.th, true);
    y += eh + 4;
    y += banner(v, x, y, w, msg.text, msg.tone, 40) + 5;
    if (more.length) y += buttonRow(v, x, y, w, more, 260) + 5;
    const bottom = r.y + r.h - 6;
    if (test) drawTape(v, x, y, w, test.word, test.pos, { path });
    else if (d.states.length) {
      const rowH = (bottom - y - 26) / d.states.length;
      if (rowH >= 22) drawTable(v, x, y, w, d, { ...table, rowH: Math.min(44, rowH) });
    }
    return;
  }

  const side = 262;
  const gw = w - side - 14;
  s.editor.draw(v.g, { x, y: r.y + pad, w: gw, h: r.h - 2 * pad }, v.th, false);
  const sx = x + gw + 14;
  let y = r.y + pad;
  paragraph(v, title, sx, y, side, { size: 16, weight: 700, maxLines: 2 });
  y += Math.min(2, wrap(v, title, side, 16, 700).length) * 22 + 2;
  y += paragraph(v, rule, sx, y, side, { size: 13, maxLines: 6 }) + 8;
  y += banner(v, sx, y, side, msg.text, msg.tone, 44) + 7;
  if (more.length) y += buttonRow(v, sx, y, side, more, side) + 7;
  const bottom = r.y + r.h - pad;
  if (test) {
    y += drawTape(v, sx, y, side, test.word, test.pos, { path }) + 4;
  }
  if (d.states.length) {
    const rowH = Math.min(30, (bottom - y - 26) / d.states.length);
    if (rowH >= 17) y += drawTable(v, sx, y, side, d, { ...table, rowH }) + 10;
  }
  if (goal && bottom - y >= 60) {
    heading(v, v.tr('bHint'), sx, y + 11);
    y += 16;
    y += paragraph(v, goal.hint[v.lang], sx, y, side, { size: 12.5, maxLines: 4 }) + 8;
  }
  if (bottom - y >= 84) drawTile(v, { x: sx, y, w: Math.min(side, (bottom - y) * 1.45), h: Math.min(bottom - y, 150) }, s.verdict.kind === 'ok' ? 'stempel' : 'baukasten');
}
