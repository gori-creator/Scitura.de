/**
 * Ansicht „Durchlaufen“: Wort Zeichen für Zeichen, alle aktiven Zustände
 * leuchten, daneben der Baum aller Wege. Beim Raten wählt man selbst einen Weg.
 */
import type { Rect } from '../../../sim-core';
import { banner, buttonRow, paragraph, text, type Button, type Tone, type View } from './common';
import { drawNfa, drawTape, keysWidth, wordKeys } from './graph';
import { acceptingPath, bit, hasEps, members, runNfa, setOf, setText, usedArrows, wordText, type Example, type Guess } from './model';
import { drawTile, exampleImage } from './tiles';
import { drawTree } from './tree';

export const MAX_WORD = 8;

export interface RunState {
  ex: Example;
  word: string;
  /** Zahl der gelesenen Zeichen (ohne Raten). */
  pos: number;
  /** Selbst raten: der geratene Weg, sonst `null`. */
  guess: Guess | null;
  /** Ausgewürfelte Wege. */
  rolls: { all: number; good: number };
  /** Ergebnisse verdecken (Aufgaben-Links). */
  hidden: boolean;
}

/** Der aktuelle Schritt als Satz. */
export function runText(v: Pick<View, 'tr'>, s: Pick<RunState, 'ex' | 'word' | 'pos' | 'hidden'>): { text: string; tone: Tone } {
  const { ex, word, pos } = s;
  const run = runNfa(ex.nfa, word);
  const now = run.sets[pos]!;
  if (s.hidden) return { text: v.tr('rHidden'), tone: 'plain' };
  if (pos < word.length) {
    if (!now) return { text: v.tr('rEmpty'), tone: 'no' };
    if (pos === 0) return { text: v.tr(hasEps(ex.nfa) ? 'rStartEps' : 'rStart', { m: setText(now) }), tone: 'plain' };
    return { text: v.tr('rStep', { k: pos, n: word.length, c: word[pos - 1]!, a: setText(run.sets[pos - 1]!), b: setText(now) }), tone: 'plain' };
  }
  if (!now) return { text: v.tr('rNoneLeft', { w: wordText(word) }), tone: 'no' };
  const good = members(now).filter((q) => ex.nfa.states[q]!.accept);
  return good.length
    ? { text: v.tr('rYes', { m: setText(now), q: `q${good[0]}`, w: wordText(word) }), tone: 'ok' }
    : { text: v.tr('rNo', { m: setText(now), w: wordText(word) }), tone: 'no' };
}

/** Meldung beim Raten: Ein gescheiterter Weg sagt noch nichts über das Wort. */
export function guessText(v: Pick<View, 'tr'>, s: Pick<RunState, 'ex' | 'word' | 'hidden'>, guess: Guess): { text: string; tone: Tone } {
  const { ex, word } = s;
  const at = guess.path.length - 1;
  const q = guess.path[at];
  if (guess.status === 'choose') {
    if (q === undefined) return { text: v.tr('gStartChoose'), tone: 'plain' };
    return { text: v.tr('gChoose', { q: `q${q}`, c: word[at]! }), tone: 'plain' };
  }
  if (guess.status === 'won') return { text: v.tr('gWon', { q: `q${q}`, w: wordText(word) }), tone: 'ok' };
  const first = guess.status === 'stuck' ? v.tr('gStuck', { q: `q${q}`, c: word[at]! }) : v.tr('gLost', { q: `q${q}` });
  const second = s.hidden ? '' : ` ${v.tr(acceptingPath(ex.nfa, word) ? 'gOther' : 'gNone')}`;
  return { text: `${first}${second}`, tone: 'no' };
}

export function rollText(v: Pick<View, 'tr'>, s: Pick<RunState, 'ex' | 'word' | 'rolls' | 'hidden'>): string {
  const answer = v.tr(runNfa(s.ex.nfa, s.word).accepted ? 'yes' : 'no');
  return v.tr(s.hidden ? 'gRollsHidden' : 'gRolls', { n: s.rolls.all, k: s.rolls.good, a: answer });
}

/** Aktive Zustände, Pfeile und Wahlmöglichkeiten fürs Diagramm. */
function graphState(s: RunState) {
  const { ex, word, pos, guess } = s;
  if (guess) {
    const at = guess.path.length - 1;
    const q = guess.path[at];
    return { active: q === undefined ? 0 : bit(q), marked: setOf(guess.options), pick: setOf(guess.options), series: 4 };
  }
  const run = runNfa(ex.nfa, word);
  if (s.hidden) return { active: 0 };
  return { active: run.sets[pos]!, used: pos ? usedArrows(ex.nfa, run.sets[pos - 1]!, word[pos - 1]!) : [], series: 0 };
}

const optionButtons = (v: View, guess: Guess): Button[] => [
  ...(guess.options.length ? guess.options.map((q) => ({ id: `go${q}`, label: `→ q${q}`, aria: v.tr('gPick', { q: `q${q}` }) })) : []),
  { id: 'again', label: v.tr('gAgain'), disabled: !guess.path.length },
  { id: 'roll', label: v.tr('gRoll') },
];

export function drawRun(v: View, r: Rect, s: RunState): void {
  const { ex, word, guess } = s;
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;
  const read = guess ? Math.max(0, guess.path.length - 1) : s.pos;
  // Beim Raten zeigt der Baum immer alles, was schon gelesen ist
  const treePos = s.hidden && !guess ? 0 : read;
  const msg = guess ? guessText(v, s, guess) : runText(v, s);
  const rolls = guess && s.rolls.all ? rollText(v, s) : '';

  if (v.compact) {
    let y = r.y + 6;
    text(v, ex.title[v.lang], x, y + 14, { size: 15, weight: 700, maxWidth: w - 72 });
    drawTile(v, { x: x + w - 66, y, w: 66, h: 50 }, exampleImage(ex.id));
    y += 20;
    y += Math.max(34, paragraph(v, ex.rule[v.lang], x, y, w - 74, { size: 12.5, maxLines: 2 })) + 2;
    y += drawTape(v, x, y, w, word, read) + 6;
    wordKeys(v, x, y, word, MAX_WORD);
    y += 50;
    const gh = Math.min(210, Math.max(175, (bottom - y) * 0.36));
    drawNfa(v, { x, y, w, h: gh }, ex.nfa, graphState(s));
    y += gh + 6;
    if (guess) y += buttonRow(v, x, y, w, optionButtons(v, guess), 110) + 6;
    y += banner(v, x, y, w, msg.text, msg.tone, 42) + 6;
    if (rolls) y += paragraph(v, rolls, x, y, w, { size: 12.5, maxLines: 3 }) + 4;
    text(v, v.tr(guess ? 'treeGuess' : 'treeTitle'), x, y + 11, { size: 12.5, weight: 700, color: v.th.muted });
    y += 16;
    if (bottom - y >= 70) drawTree(v, { x, y, w, h: bottom - y }, ex.nfa, word, { pos: treePos, guess: guess?.path, horizontal: true });
    return;
  }

  const side = 292;
  const gw = w - side - 14;
  let y = r.y + pad;
  text(v, ex.title[v.lang], x, y + 14, { size: 16, weight: 700, maxWidth: gw });
  y += 21;
  y += paragraph(v, ex.rule[v.lang], x, y, gw, { size: 13, maxLines: 2 }) + 6;
  wordKeys(v, x + gw - keysWidth(false), y, word, MAX_WORD);
  drawTape(v, x, y, gw - keysWidth(false) - 8, word, read);
  y += 40;
  const msgH = 52;
  const extra = guess ? 40 + (rolls ? 36 : 0) : 0;
  const gh = bottom - y - msgH - 8 - extra;
  drawNfa(v, { x, y, w: gw, h: gh }, ex.nfa, graphState(s));
  y += gh + 6;
  if (guess) y += buttonRow(v, x, y, gw, optionButtons(v, guess), 100) + 6;
  if (rolls) y += paragraph(v, rolls, x, y, gw, { size: 12.5, maxLines: 2 }) + 2;
  banner(v, x, y, gw, msg.text, msg.tone, bottom - y);

  const sx = x + gw + 14;
  let sy = r.y + pad;
  text(v, v.tr(guess ? 'treeGuess' : 'treeTitle'), sx, sy + 13, { size: 13.5, weight: 700 });
  sy += 20;
  const th = Math.min(bottom - sy - 122, 66 + Math.max(3, word.length) * 44);
  const tree = drawTree(v, { x: sx, y: sy, w: side, h: th }, ex.nfa, word, { pos: treePos, guess: guess?.path });
  sy += th + 6;
  sy += paragraph(v, v.tr(tree.merged ? 'treeMerged' : 'treeNote'), sx, sy, side, { size: 12, color: v.th.muted, maxLines: 3 }) + 6;
  const rest = bottom - sy;
  if (rest >= 70) {
    const tw = Math.min(120, rest * 1.34);
    drawTile(v, { x: sx, y: sy, w: tw, h: Math.min(rest, 110) }, guess ? (s.rolls.all ? 'wuerfel' : 'gabelung') : exampleImage(ex.id));
    paragraph(v, guess ? v.tr('gStory') : ex.story[v.lang], sx + tw + 8, sy, side - tw - 8, { size: 12, maxLines: Math.floor(rest / 17) });
  }
}

