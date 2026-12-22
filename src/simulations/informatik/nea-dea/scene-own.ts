/**
 * Ansicht „Eigener NEA“: Übergänge in der Tabelle antippen, Endzustände
 * wählen, Zustände ergänzen. Daneben der NEA und der daraus gebaute DEA.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, buttonRow, chip, paragraph, text, type Tone, type View } from './common';
import { drawDea, drawNfa, drawSetGrid, drawTape, keysWidth, wordKeys } from './graph';
import { dfaName, DRAW_LIMIT, EPS, has, MAX_NFA, minimalDfaStates, runNfa, setShort, setText, subsets, toDfa, usedArrows, wordText, type Nfa } from './model';
import { stateCount } from './scene-compare';
import { MAX_WORD } from './scene-run';
import { drawTile } from './tiles';

export interface OwnState {
  n: Nfa;
  /** Gewählte Zelle; `sym` 2 = ε. */
  cell: { q: number; sym: number } | null;
  word: string;
  pos: number;
  note: string;
  hidden: boolean;
}

export const symName = (sym: number): string => ['a', 'b', EPS][sym]!;
export const cellSet = (n: Nfa, q: number, sym: number) => (sym === 2 ? n.eps[q]! : n.delta[q]![sym]!);

export function ownText(v: Pick<View, 'tr'>, s: Pick<OwnState, 'n' | 'word' | 'pos' | 'note' | 'hidden'>): { text: string; tone: Tone } {
  if (s.note) return { text: s.note, tone: 'plain' };
  if (s.hidden) return { text: v.tr('cHidden'), tone: 'plain' };
  const data = subsets(s.n);
  const run = runNfa(s.n, s.word);
  const m = run.sets[s.pos]!;
  const vars = { m: setText(m), d: dfaName(data.sets, data.sets.indexOf(m)), w: wordText(s.word), k: s.pos, n: s.word.length };
  if (s.pos < s.word.length) return { text: v.tr(s.pos ? 'cStep' : 'cStart', vars), tone: 'plain' };
  return { text: v.tr(run.accepted ? 'cYes' : 'cNo', vars), tone: run.accepted ? 'ok' : 'no' };
}

/** Übergangstabelle des NEA; gibt die Höhe zurück. */
function editor(v: View, x: number, y: number, w: number, s: OwnState, rowH: number): number {
  const g = v.g;
  const head = 22;
  const nameW = 50;
  const endW = v.compact ? 62 : 58;
  const colW = (w - nameW - endW) / 3;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.09 : 0.05);
  g.fillRect(x, y, w, head);
  g.restore();
  text(v, 'δ', x + 6, y + head / 2 + 1, { size: 13, weight: 700, base: 'middle', color: v.th.muted });
  text(v, v.tr('oEnd'), x + nameW + endW / 2, y + head / 2 + 1, { size: 12, weight: 700, base: 'middle', align: 'center', color: v.th.muted, maxWidth: endW - 4 });
  for (let k = 0; k < 3; k++) text(v, symName(k), x + nameW + endW + (k + 0.5) * colW, y + head / 2 + 1, { size: 13, weight: 700, mono: true, base: 'middle', align: 'center' });
  s.n.states.forEach((state, q) => {
    const top = y + head + q * rowH;
    text(v, `${q === s.n.start ? '→ ' : '   '}q${q}`, x + 4, top + rowH / 2 + 1, { size: 13.5, weight: 700, mono: true, base: 'middle' });
    const end: Rect = { x: x + nameW + 3, y: top + 3, w: endW - 6, h: rowH - 6 };
    chip(v, end, state.accept ? '◎' : '○', { active: state.accept, accent: v.th.series[2], size: 16 });
    v.hit(`end${q}`, end, v.tr(state.accept ? 'oEndOff' : 'oEndOn', { q: `q${q}` }));
    for (let k = 0; k < 3; k++) {
      const c: Rect = { x: x + nameW + endW + k * colW + 2, y: top + 3, w: colW - 4, h: rowH - 6 };
      const set = cellSet(s.n, q, k);
      const sel = s.cell?.q === q && s.cell.sym === k;
      chip(v, c, set ? setShort(set) : '–', { active: sel, accent: v.th.series[4], size: 12 });
      v.hit(`cell${q}-${k}`, c, v.tr('oCell', { q: `q${q}`, c: symName(k), m: setText(set) }));
    }
  });
  return head + s.n.states.length * rowH;
}

/** Unter der Tabelle: Ziele der gewählten Zelle oder Zustände ergänzen. */
function tools(v: View, x: number, y: number, w: number, s: OwnState): number {
  const h = v.compact ? 44 : 32;
  const cell = s.cell && s.cell.q < s.n.states.length ? s.cell : null;
  if (!cell) {
    buttonRow(v, x, y, w, [
      { id: 'plus', label: v.tr('oPlus'), disabled: s.n.states.length >= MAX_NFA },
      { id: 'minus', label: v.tr('oMinus'), disabled: s.n.states.length <= 1 },
    ], 160);
    return h;
  }
  const label = `q${cell.q}, ${symName(cell.sym)}:`;
  const lw = 56;
  text(v, label, x, y + h / 2 + 1, { size: 13, weight: 700, mono: true, base: 'middle', maxWidth: lw - 4 });
  const count = s.n.states.length;
  const gap = 5;
  const done = 66;
  const bw = Math.min(52, (w - lw - done - gap * count) / count);
  for (let t = 0; t < count; t++) {
    const r: Rect = { x: x + lw + t * (bw + gap), y, w: bw, h };
    const off = cell.sym === 2 && t === cell.q;
    chip(v, r, `q${t}`, { active: has(cellSet(s.n, cell.q, cell.sym), t), disabled: off, accent: v.th.series[4] });
    if (!off) v.hit(`to${t}`, r, v.tr('oTarget', { t: `q${t}`, q: `q${cell.q}`, c: symName(cell.sym) }));
  }
  const d: Rect = { x: x + lw + count * (bw + gap), y, w: done, h };
  chip(v, d, v.tr('oDone'));
  v.hit('close', d, v.tr('oDone'));
  return h;
}

export function drawOwn(v: View, r: Rect, s: OwnState): void {
  const { n, word } = s;
  const data = subsets(n);
  const run = runNfa(n, word);
  const pos = Math.min(s.pos, word.length);
  const now = run.sets[pos]!;
  const msg = ownText(v, { ...s, pos });
  const big = data.sets.length > DRAW_LIMIT;
  const q = data.sets.indexOf(now);
  const nfaState = { active: s.hidden ? 0 : now, used: !s.hidden && pos ? usedArrows(n, run.sets[pos - 1]!, word[pos - 1]!) : [] };
  const dea = (box: Rect) => {
    if (s.hidden) drawTile(v, box, 'karten');
    else if (big) drawSetGrid(v, box, data.sets, data.accept, { current: q });
    else drawDea(v, box, toDfa(n), { sets: data.sets, current: q, active: pos ? { from: data.sets.indexOf(run.sets[pos - 1]!), sym: n.alphabet.indexOf(word[pos - 1]!) } : null });
  };
  const head = s.hidden ? v.tr('dea') : `${v.tr('dea')}: ${stateCount(v, data.sets.length)}`;
  const row = () => n.alphabet.map((c, k) => `${c} → ${dfaName(data.sets, data.table[q]![k]!)}`).join(', ');
  const info = s.hidden ? v.tr('cHiddenNote') : `${v.tr('oInfo', { n: stateCount(v, n.states.length), d: stateCount(v, data.sets.length), m: minimalDfaStates(n) })} ${v.tr('oRow', { s: dfaName(data.sets, q), r: row() })}`;

  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;

  if (v.compact) {
    let y = r.y + 6;
    text(v, v.tr('oTitle'), x, y + 14, { size: 15, weight: 700 });
    y += 21;
    drawNfa(v, { x, y, w, h: 175 }, n, nfaState);
    y += 180;
    y += editor(v, x, y, w, s, 44) + 5;
    y += tools(v, x, y, w, s) + 6;
    y += drawTape(v, x, y, w, word, pos) + 5;
    wordKeys(v, x, y, word, MAX_WORD);
    drawTile(v, { x: x + keysWidth(true) + 10, y, w: Math.min(90, w - keysWidth(true) - 10), h: 44 }, 'baukasten');
    y += 50;
    y += banner(v, x, y, w, msg.text, msg.tone, 40) + 6;
    text(v, head, x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 17;
    if (bottom - y > 60) dea({ x, y, w, h: bottom - y });
    return;
  }

  const left = 336;
  const rw = w - left - 14;
  const sx = x + left + 14;
  let y = r.y + pad;
  text(v, v.tr('oTitle'), x, y + 14, { size: 16, weight: 700 });
  y += 22;
  y += editor(v, x, y, left, s, 31) + 6;
  y += tools(v, x, y, left, s) + 6;
  y += paragraph(v, v.tr('oHelp'), x, y, left, { size: 12, color: v.th.muted, maxLines: 2 }) + 4;
  drawNfa(v, { x, y, w: left, h: bottom - y }, n, nfaState);

  let sy = r.y + pad;
  text(v, head, sx, sy + 14, { size: 14, weight: 700 });
  sy += 22;
  const dh = 248;
  dea({ x: sx, y: sy, w: rw, h: dh });
  sy += dh + 8;
  drawTape(v, sx, sy, rw - keysWidth(false) - 8, word, pos);
  wordKeys(v, sx + rw - keysWidth(false), sy, word, MAX_WORD);
  sy += 40;
  sy += banner(v, sx, sy, rw, msg.text, msg.tone, 44) + 8;
  const rest = bottom - sy;
  const tw = Math.min(120, rest * 1.34);
  paragraph(v, info, sx, sy, rw - tw - 10, { size: 12.5, maxLines: Math.max(2, Math.floor(rest / 17)) });
  if (rest >= 44) drawTile(v, { x: sx + rw - tw, y: sy, w: tw, h: Math.min(rest, 100) }, 'baukasten');
}

/** Bildschirmleser: die ganze Tabelle als Satz. */
export const describeNfa = (n: Nfa): string =>
  n.states.map((s, q) => `q${q}${s.accept ? ' ◎' : ''}: a → ${setText(n.delta[q]![0]!)}, b → ${setText(n.delta[q]![1]!)}${n.eps[q] ? `, ε → ${setText(n.eps[q]!)}` : ''}`).join('; ');

