/**
 * Ansicht „NEA und DEA“: dasselbe Wort läuft in beiden Automaten. Darunter die
 * Zustandszahlen; beim n-ten Zeichen von hinten die Balken für n = 1 bis 4 und
 * ein Wortpaar, das zeigt, warum der DEA 2ⁿ Zustände braucht.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, paragraph, text, type Tone, type View } from './common';
import { nfaHeight, drawDea, drawNfa, drawSetGrid, drawTape, keysWidth, wordKeys } from './graph';
import { DRAW_LIMIT, fromEnd, minimalDfaStates, runNfa, setText, subsets, toDfa, usedArrows, dfaName, wordText, acceptsNfa, type Example } from './model';
import { MAX_WORD } from './scene-run';
import { drawTile, exampleImage } from './tiles';

export interface CompareState {
  ex: Example;
  word: string;
  pos: number;
  /** Stelle von hinten (nur beim Beispiel „hinten“). */
  n: number;
  hidden: boolean;
}

export const stateCount = (v: Pick<View, 'tr'>, n: number): string => v.tr(n === 1 ? 'oneState' : 'states', { n });

export function compareText(v: Pick<View, 'tr'>, s: Pick<CompareState, 'ex' | 'word' | 'pos' | 'hidden'>): { text: string; tone: Tone } {
  const { ex, word, pos } = s;
  if (s.hidden) return { text: v.tr('cHidden'), tone: 'plain' };
  const data = subsets(ex.nfa);
  const run = runNfa(ex.nfa, word);
  const m = run.sets[pos]!;
  const vars = { m: setText(m), d: dfaName(data.sets, data.sets.indexOf(m)), w: wordText(word), k: pos, n: word.length };
  if (pos < word.length) return { text: v.tr(pos ? 'cStep' : 'cStart', vars), tone: 'plain' };
  return { text: v.tr(run.accepted ? 'cYes' : 'cNo', vars), tone: run.accepted ? 'ok' : 'no' };
}

/** Zwei Wörter, die der DEA auseinanderhalten muss, mit dem unterscheidenden Anhang. */
export function witness(n: number): { u: string; w: string; z: string; place: number } {
  const u = 'a'.repeat(n);
  const w = `${'a'.repeat(n - 1)}b`;
  return { u, w, z: 'b'.repeat(n - 1), place: n };
}

export function witnessText(v: Pick<View, 'tr'>, n: number): string {
  const { u, w, z, place } = witness(n);
  const yes = acceptsNfa(fromEnd(n), u + z);
  return v.tr(z ? 'cWitness' : 'cWitness1', { u, v: w, z, x: u + z, y: w + z, i: place, a: v.tr(yes ? 'cHas' : 'cHasNot'), p: 2 ** n });
}

/** Zweierpotenz mit Hochzahl, z. B. 2³. */
export const power = (n: number): string => `2${[...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]!).join('')}`;

/** Waagrechte Balken mit Zahl; `mark` hebt eine Zeile hervor. */
function bars(v: View, r: Rect, rows: { label: string; value: number; series: number; mark?: boolean }[], max: number): void {
  const g = v.g;
  const rowH = Math.min(30, r.h / rows.length);
  const labelW = Math.min(r.w * 0.45, 130);
  rows.forEach((row, i) => {
    const y = r.y + i * rowH;
    const width = Math.max(3, ((r.w - labelW - 30) * row.value) / max);
    text(v, row.label, r.x, y + rowH / 2 + 1, { size: 12, weight: row.mark ? 700 : 400, base: 'middle', maxWidth: labelW - 6 });
    g.save();
    roundRect(g, r.x + labelW, y + 3, width, rowH - 6, 4);
    g.fillStyle = withAlpha(v.th.series[row.series]!, row.mark ? 0.85 : 0.45);
    g.fill();
    if (row.mark) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.stroke();
    }
    g.restore();
    text(v, String(row.value), r.x + labelW + width + 6, y + rowH / 2 + 1, { size: 12.5, weight: 700, base: 'middle' });
  });
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const { ex, word } = s;
  const data = subsets(ex.nfa);
  const run = runNfa(ex.nfa, word);
  const pos = Math.min(s.pos, word.length);
  const now = run.sets[pos]!;
  const q = data.sets.indexOf(now);
  const msg = compareText(v, { ...s, pos });
  const big = data.sets.length > DRAW_LIMIT;
  const hidden = s.hidden;
  const nfaState = {
    active: hidden ? 0 : now,
    used: !hidden && pos ? usedArrows(ex.nfa, run.sets[pos - 1]!, word[pos - 1]!) : [],
  };
  const dea = (box: Rect) => {
    if (hidden) {
      drawTile(v, box, 'karten');
      return;
    }
    // Schmal ist im Vergleich für mehr als drei Zustände kein lesbares Diagramm möglich
    if (big || (v.compact && data.sets.length > 3)) drawSetGrid(v, box, data.sets, data.accept, { current: q });
    else
      drawDea(v, box, toDfa(ex.nfa, ex.dfaAt), {
        sets: data.sets,
        current: q,
        active: pos ? { from: data.sets.indexOf(run.sets[pos - 1]!), sym: ex.nfa.alphabet.indexOf(word[pos - 1]!) } : null,
      });
  };
  const count = ex.nfa.states.length;
  const min = minimalDfaStates(ex.nfa);
  const nfaHead = `${v.tr('nea')}: ${stateCount(v, count)}`;
  const deaHead = hidden ? v.tr('dea') : `${v.tr('dea')}: ${stateCount(v, data.sets.length)}`;
  const hinten = ex.id === 'hinten';
  const rows: { label: string; value: number; series: number; mark?: boolean }[] = hinten
    ? [1, 2, 3, 4].flatMap((n) => [
        { label: v.tr('cBarNfa', { n }), value: n + 1, series: 0, mark: n === s.n },
        { label: v.tr('cBarDfa', { n }), value: 2 ** n, series: 4, mark: n === s.n },
      ])
    : [
        { label: v.tr('nea'), value: count, series: 0 },
        { label: v.tr('cBarBuilt'), value: data.sets.length, series: 4 },
        { label: v.tr('cBarMin'), value: min, series: 2 },
        { label: v.tr('cBarMax', { p: power(count) }), value: 2 ** count, series: 3 },
      ];
  const max = hinten ? 16 : 2 ** count;
  const note = hidden ? v.tr('cHiddenNote') : hinten ? witnessText(v, s.n) : v.tr(min < data.sets.length ? 'cNotMin' : data.sets.length < 2 ** count ? 'cFewer' : 'cAll', { d: data.sets.length, m: min, p: 2 ** count, e: power(count) });

  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;

  if (v.compact) {
    let y = r.y + 6;
    text(v, ex.title[v.lang], x, y + 14, { size: 15, weight: 700, maxWidth: w });
    y += 21;
    text(v, nfaHead, x, y + 12, { size: 12.5, weight: 700 });
    y += 17;
    const nh = nfaHeight(ex.nfa, big ? 170 : 175);
    drawNfa(v, { x, y, w, h: nh }, ex.nfa, nfaState);
    y += nh + 5;
    text(v, deaHead, x, y + 12, { size: 12.5, weight: 700 });
    y += 17;
    const dh = data.sets.length > 8 ? 200 : data.sets.length > 3 ? 126 : 175;
    dea({ x, y, w, h: dh });
    y += dh + 6;
    y += drawTape(v, x, y, w, word, pos) + 5;
    wordKeys(v, x, y, word, MAX_WORD);
    drawTile(v, { x: x + keysWidth(true) + 10, y, w: Math.min(90, w - keysWidth(true) - 10), h: 44 }, hinten ? 'fernglas' : exampleImage(ex.id));
    y += 50;
    y += banner(v, x, y, w, msg.text, msg.tone, 40) + 6;
    if (!hidden && bottom - y > 40) {
      const shown = hinten ? rows.filter((row) => row.mark) : rows;
      const bh = Math.min(shown.length * 20, bottom - y);
      bars(v, { x, y, w, h: bh }, shown, max);
      y += bh + 6;
    }
    if (bottom - y >= 34) paragraph(v, note, x, y, w, { size: 12, color: v.th.muted, maxLines: Math.floor((bottom - y) / 16) });
    return;
  }

  const left = 316;
  const rw = w - left - 14;
  const sx = x + left + 14;
  let y = r.y + pad;
  text(v, ex.title[v.lang], x, y + 14, { size: 16, weight: 700, maxWidth: left });
  text(v, v.tr('cSame'), sx, y + 14, { size: 12.5, color: v.th.muted, maxWidth: rw });
  y += 24;
  text(v, nfaHead, x, y + 12, { size: 13.5, weight: 700 });
  text(v, deaHead, sx, y + 12, { size: 13.5, weight: 700 });
  y += 18;
  const gh = big ? 240 : 236;
  drawNfa(v, { x, y, w: left, h: gh }, ex.nfa, nfaState);
  dea({ x: sx, y, w: rw, h: gh });
  y += gh + 8;
  drawTape(v, x, y, left - keysWidth(false) - 8, word, pos);
  wordKeys(v, x + left - keysWidth(false), y, word, MAX_WORD);
  banner(v, sx, y - 2, rw, msg.text, msg.tone, 44);
  y += 50;
  if (!hidden) bars(v, { x, y, w: left, h: bottom - y }, rows, max);
  else drawTile(v, { x, y, w: left, h: bottom - y }, 'fernglas');
  const tw = 110;
  paragraph(v, note, sx, y + 2, rw - tw - 10, { size: 13, maxLines: Math.floor((bottom - y) / 17) });
  drawTile(v, { x: sx + rw - tw, y, w: tw, h: Math.min(bottom - y, 100) }, hinten ? 'fernglas' : exampleImage(ex.id));
}
