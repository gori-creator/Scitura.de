/**
 * Ansicht „Entwerfen“: Editor, Vergleich mit der Aufgabe für alle Wörter,
 * kürzestes Gegenbeispiel, Testlauf mit Ein- und Ausgabeband.
 */
import type { Rect } from '../../../sim-core';
import { type DfaEditor } from '../../../sim-core/info';
import { banner, buttonRow, paragraph, text, wrap, type Tone, type View } from './common';
import { EPS, inputWord, runMealy, zName, type Labels, type Machine, type Mealy, type Verdict } from './model';
import { drawTable, drawTapes, type TapeRow } from './parts';
import { drawTile } from './tiles';

export interface BuildState {
  editor: DfaEditor;
  m: Mealy;
  labels: Labels;
  goal: Machine | null;
  verdict: Verdict;
  /** Laufender Test eines Wortes. */
  test: { word: string; pos: number } | null;
  note: string;
}

export function verdictText(v: Pick<View, 'tr'>, x: Verdict, labels: Labels, alphabet: readonly string[]): { text: string; tone: Tone } {
  const out = (o: number | null) => (o === null ? EPS : labels.outputs[o]!);
  switch (x.kind) {
    case 'empty':
      return { text: v.tr('bEmpty'), tone: 'plain' };
    case 'incomplete':
      return { text: v.tr(x.missing === 1 ? 'bGap1' : 'bGap', { k: x.missing }), tone: 'plain' };
    case 'free':
      return { text: v.tr(x.states > x.min ? 'bFree' : 'bFreeMin', { n: x.states, m: x.min }), tone: 'ok' };
    case 'wrong':
      return { text: v.tr('bWrong', { w: inputWord(x.diff.word, alphabet, labels.inputs), k: x.diff.word.length, g: out(x.diff.got), s: out(x.diff.want) }), tone: 'no' };
    case 'ok':
      return { text: v.tr(x.states > x.min ? 'bOkMore' : 'bOk', { n: x.states, m: x.min }), tone: 'ok' };
  }
}

/** Ein- und Ausgabeband eines Tests, bei einer Aufgabe mit der Soll-Zeile. */
export function testRows(v: Pick<View, 'tr'>, s: Pick<BuildState, 'm' | 'labels' | 'goal'>, word: string, pos: number): TapeRow[] {
  const got = runMealy(s.m, word);
  const want = s.goal ? runMealy(s.goal.m, word) : null;
  const name = (o: number | null | undefined) => (o === null || o === undefined ? EPS : s.labels.outputs[o]!);
  const bad = want ? got.outs.findIndex((o, i) => i < pos && o !== want.outs[i]) : -1;
  const rows: TapeRow[] = [
    { title: v.tr('in'), cells: [...word].map((c) => s.labels.inputs[s.m.d.alphabet.indexOf(c)]!) },
    { title: v.tr('out'), cells: [...word].map((_, i) => (i < pos && i < got.outs.length ? name(got.outs[i]) : null)), wrong: bad },
  ];
  if (want) rows.push({ title: v.tr('should'), cells: want.outs.map((o, i) => (i < pos ? name(o) : null)) });
  return rows;
}

export function drawBuild(v: View, r: Rect, s: BuildState): void {
  const { m, goal, test, labels } = s;
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const run = test ? runMealy(m, test.word) : null;
  const now = run ? (run.path[Math.min(test!.pos, run.path.length - 1)] ?? null) : null;
  const msg: { text: string; tone: Tone } = test
    ? run!.stuck >= 0 && test.pos > run!.stuck
      ? { text: v.tr('bStuck', { z: zName(now), c: inputWord(test.word[run!.stuck]!, m.d.alphabet, labels.inputs) }), tone: 'no' }
      : { text: v.tr('bRunning', { k: test.pos, n: test.word.length, z: zName(now) }), tone: 'plain' }
    : s.note
      ? { text: s.note, tone: 'plain' }
      : verdictText(v, s.verdict, labels, m.d.alphabet);
  const title = goal ? goal.title[v.lang] : v.tr('bFreeTitle');
  const rule = goal ? goal.rule[v.lang] : v.tr('bFreeRule');
  const before = test && test.pos > 0 ? run!.path[test.pos - 1] : undefined;
  const active = before !== undefined && test!.pos <= run!.outs.length ? { from: before, sym: m.d.alphabet.indexOf(test!.word[test!.pos - 1]!) } : null;
  s.editor.locked = !!test;
  s.editor.mark = test ? { current: now, active, currentSeries: 0 } : {};
  const sel = s.editor.selected !== null && s.editor.armed !== null ? { state: s.editor.selected, sym: s.editor.armed } : null;
  const table = { current: now, selected: sel ?? (active ? { state: active.from, sym: active.sym } : null) };
  const more = test ? [{ id: 'endtest', label: v.tr('bEndTest') }] : s.verdict.kind === 'wrong' ? [{ id: 'counter', label: v.tr('bCounter') }] : [];
  const pic = s.verdict.kind === 'ok' ? 'stempel' : s.verdict.kind === 'wrong' ? 'lupe' : 'baukasten';

  if (v.compact) {
    let y = r.y + 6;
    text(v, title, x, y + 14, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, rule, x, y, w, { size: 12.5, maxLines: 3 }) + 4;
    const eh = 400;
    s.editor.draw(v.g, { x, y, w, h: eh }, v.th, true);
    y += eh + 4;
    y += banner(v, x, y, w, msg.text, msg.tone, 40) + 5;
    if (more.length) y += buttonRow(v, x, y, w, more, 260) + 5;
    const bottom = r.y + r.h - 6;
    if (test) drawTapes(v, x, y, w, testRows(v, s, test.word, test.pos), test.pos);
    else if (m.d.states.length) {
      const rowH = (bottom - y - 24) / m.d.states.length;
      if (rowH >= 17) drawTable(v, x, y, w, m, labels, { ...table, rowH: Math.min(30, rowH) });
    } else drawTile(v, { x: x + w / 2 - 70, y, w: 140, h: Math.min(105, bottom - y) }, pic);
    return;
  }

  const side = 272;
  const gw = w - side - 14;
  s.editor.draw(v.g, { x, y: r.y + pad, w: gw, h: r.h - 2 * pad }, v.th, false);
  const sx = x + gw + 14;
  const bottom = r.y + r.h - pad;
  let y = r.y + pad;
  y += paragraph(v, title, sx, y, side, { size: 16, weight: 700, maxLines: Math.min(2, wrap(v, title, side, 16, 700).length) }) + 2;
  y += paragraph(v, rule, sx, y, side, { size: 12.5, maxLines: 4 }) + 8;
  y += banner(v, sx, y, side, msg.text, msg.tone, 40) + 7;
  if (more.length) y += buttonRow(v, sx, y, side, more, side) + 7;
  if (test) y += drawTapes(v, sx, y, side, testRows(v, s, test.word, test.pos), test.pos) + 6;
  if (m.d.states.length) {
    const rowH = Math.min(27, (bottom - y - 24) / m.d.states.length);
    if (rowH >= 16) y += drawTable(v, sx, y, side, m, labels, { ...table, rowH }) + 8;
  }
  if (goal && !test && bottom - y >= 56) {
    text(v, v.tr('bHint'), sx, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 16;
    y += paragraph(v, goal.hint[v.lang], sx, y, side, { size: 12.5, maxLines: 4 }) + 8;
  }
  if (bottom - y >= 60) drawTile(v, { x: sx, y, w: Math.min(side, (bottom - y) * 1.5), h: Math.min(bottom - y, 130) }, pic);
}
