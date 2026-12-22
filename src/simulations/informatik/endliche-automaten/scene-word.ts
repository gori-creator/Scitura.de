/**
 * Ansicht „Wort prüfen“: Eingabeband, Diagramm mit aktuellem Zustand und
 * Ergebnis; daneben kurze Beispielwörter mit ihrem Ergebnis.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { accepts, run, stateName, symbolName, words, type Dfa } from '../../../sim-core/info';
import { chip, heading, paragraph, text, wrap, type View } from './common';
import { wordText, type Language } from './model';
import { banner, buttonRow, drawGraph, drawTape, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface WordState {
  d: Dfa;
  /** Sprache oder `null` beim eigenen Automaten. */
  lang: Language | null;
  word: string;
  /** Zahl der gelesenen Zeichen. */
  pos: number;
  /** Regel der Sprache verdeckt („Welche Sprache ist das?“). */
  hidden: boolean;
  /** Ergebnisse der Beispielwörter verdeckt (Aufgaben-Links). */
  noMarks: boolean;
}

export function wordMessage(v: Pick<View, 'tr' | 'lang'>, s: Pick<WordState, 'd' | 'word' | 'pos'>): { text: string; tone: Tone } {
  const { d, word, pos } = s;
  const sym = (c: string) => symbolName(c, v.lang);
  if (d.start === null) return { text: v.tr('wNoAutomaton'), tone: 'plain' };
  const q = run(d, word);
  const now = q.path[pos]!;
  if (pos >= word.length) {
    if (now === null) return { text: v.tr('wTrapEnd', { k: q.stuck + 1, c: sym(word[q.stuck]!) }), tone: 'no' };
    return q.accepted ? { text: v.tr('wYes', { q: stateName(now) }), tone: 'ok' } : { text: v.tr('wNo', { q: stateName(now) }), tone: 'no' };
  }
  if (pos === 0) return { text: v.tr('wStart', { q: stateName(d.start) }), tone: 'plain' };
  const before = q.path[pos - 1]!;
  if (now === null) return { text: v.tr(before === null ? 'wTrapStay' : 'wTrap', { q: stateName(before), c: sym(word[pos - 1]!) }), tone: 'no' };
  return { text: v.tr('wStep', { k: pos, n: word.length, c: sym(word[pos - 1]!), a: stateName(before), b: stateName(now) }), tone: 'plain' };
}

/** Kurze Beispielwörter zum Antippen. */
function samples(v: View, x: number, y: number, w: number, h: number, s: WordState): void {
  const all = words(s.d.alphabet, 3);
  const gap = 5;
  const bh = v.compact ? 44 : 30;
  const cols = Math.max(1, Math.floor((w + gap) / (v.compact ? 66 : 68)));
  const bw = (w - gap * (cols - 1)) / cols;
  const rows = Math.max(1, Math.floor((h + gap) / (bh + gap)));
  all.slice(0, cols * rows).forEach((word, i) => {
    const r: Rect = { x: x + (i % cols) * (bw + gap), y: y + Math.floor(i / cols) * (bh + gap), w: bw, h: bh };
    chip(v, r, wordText(word), { active: word === s.word, size: 13.5, mark: s.noMarks ? null : accepts(s.d, word) ? 'ok' : 'no' });
    v.hit(`smp${word}`, r, v.tr('wSample', { w: word || v.tr('emptyWord') }));
  });
}

export function drawWord(v: View, r: Rect, s: WordState): void {
  const pad = 8;
  const { d, word, pos } = s;
  const path = run(d, word).path;
  const now = path[pos] ?? null;
  const before = pos > 0 ? path[pos - 1]! : null;
  const active = before === null || now === null ? null : { from: before, sym: d.alphabet.indexOf(word[pos - 1]!) };
  const msg = wordMessage(v, s);
  const done = pos >= word.length;
  const title = s.lang ? s.lang.title[v.lang] : v.tr('wOwn');
  const rule = s.hidden ? v.tr('wHidden') : s.lang ? s.lang.rule[v.lang] : v.tr('wOwnRule');
  const graph = { current: now, currentSeries: done ? (msg.tone === 'ok' ? 2 : 1) : 0, active };
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const keys = [...d.alphabet.map((c, i) => ({ id: `add${i}`, label: `+ ${c}`, aria: v.tr('wAdd', { c }) })), { id: 'del', label: '⌫', aria: v.tr('wDel'), disabled: !word }];

  if (v.compact) {
    let y = r.y + 6;
    text(v, s.hidden ? v.tr('wHiddenTitle') : title, x, y + 14, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, rule, x, y, w, { size: 13, maxLines: 3 }) + 2;
    y += drawTape(v, x, y, w, word, pos, { path, hit: true }) + 4;
    y += buttonRow(v, x, y, w, keys, 90) + 6;
    const mh = banner(v, x, y, w, msg.text, msg.tone, 48);
    y += mh + 6;
    const room = r.y + r.h - 6 - y;
    const gh = Math.min(250, room - 68);
    drawGraph(v, { x, y, w, h: gh }, d, graph);
    y += gh + 6;
    heading(v, v.tr('wSamples'), x, y + 11);
    samples(v, x, y + 17, w, r.y + r.h - 6 - y - 17, s);
    return;
  }

  const side = 218;
  const gw = w - side - 14;
  let y = r.y + pad;
  text(v, v.tr('wWord'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 16;
  y += drawTape(v, x, y, gw, word, pos, { path, hit: true }) + 2;
  const mh = 48;
  const gh = r.y + r.h - pad - y - mh - 8;
  drawGraph(v, { x, y, w: gw, h: gh }, d, graph);
  banner(v, x, y + gh + 8, gw, msg.text, msg.tone, mh);

  const sx = x + gw + 14;
  let sy = r.y + pad;
  const lines = Math.min(2, wrap(v, s.hidden ? v.tr('wHiddenTitle') : title, side, 15.5, 700).length);
  paragraph(v, s.hidden ? v.tr('wHiddenTitle') : title, sx, sy, side, { size: 15.5, weight: 700, maxLines: 2 });
  sy += lines * 22 + 2;
  sy += paragraph(v, rule, sx, sy, side, { size: 13, maxLines: 6 }) + 8;
  sy += buttonRow(v, sx, sy, side, keys, 70) + 12;
  heading(v, v.tr('wSamples'), sx, sy + 11);
  sy += 18;
  const rows = Math.ceil(Math.min(15, words(d.alphabet, 3).length) / 3);
  const sh = Math.min(rows * 35, r.y + r.h - pad - sy);
  samples(v, sx, sy, side, sh, s);
  sy += sh + 8;
  const rest = r.y + r.h - pad - sy;
  if (rest >= 84) drawTile(v, { x: sx, y: sy, w: Math.min(side, rest * 1.4), h: rest }, done && msg.tone === 'ok' ? 'stempel' : 'streifen');
  // Trennlinie
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.1);
  roundRect(g, sx - 8, r.y + pad, 1, r.h - 2 * pad, 0);
  g.fill();
  g.restore();
}
