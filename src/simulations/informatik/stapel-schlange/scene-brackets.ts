/** Ansicht „Klammern prüfen“: Zeichen für Zeichen selbst entscheiden, der Stapel merkt sich die offenen Klammern. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { badColor, codeBox, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawStack } from './shapes';
import { bracketLine, bracketSource, CLOSING, OPENING, partner, type BracketAct, type BracketRun } from './stack';
import { drawTile } from './tiles';

export interface BracketView {
  text: string;
  run: BracketRun;
  /** Erledigte Schritte. */
  step: number;
  /** Letzte falsche Entscheidung. */
  wrong: BracketAct | null;
  hidden: boolean;
}
export const BRACKET_ACTS: readonly BracketAct[] = ['push', 'pop', 'skip', 'error'];

/** Warum die Entscheidung `act` hier nicht passt. */
function whyNot(v: Tv, s: BracketView, act: BracketAct): string {
  const st = s.run.steps[s.step]!;
  const z = st.char;
  const top = st.before.at(-1) ?? '';
  if (!z) return v.tr(act === 'skip' ? 'bNoEndOpen' : act === 'error' ? 'bNoEndOk' : 'bNoEndMore', { k: st.before.length });
  if (act === 'error') return v.tr(OPENING.includes(z) ? 'bNoErrOpen' : CLOSING.includes(z) ? 'bNoErrPair' : 'bNoErrOther', { z, top });
  if (OPENING.includes(z)) return v.tr('bNoOpen', { z });
  if (CLOSING.includes(z)) return v.tr(act !== 'pop' ? 'bNoClose' : top ? 'bNoPair' : 'bNoEmpty', { z, top, p: partner(top) });
  return v.tr('bNoOther', { z: z === ' ' ? '␣' : z });
}

export function bracketMessage(v: Tv, s: BracketView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { run, step } = s;
  if (step >= run.steps.length) {
    const last = run.steps[run.steps.length - 1]!;
    if (run.ok) return { text: v.tr('bOk'), tone: 'ok' };
    const top = last.before.at(-1) ?? '';
    return { text: v.tr(`bErr_${run.error}`, { z: last.char, i: run.at + 1, top, p: partner(top), k: last.before.length, list: last.before.join(' ') }), tone: 'ok' };
  }
  if (s.wrong) return { text: whyNot(v, s, s.wrong), tone: 'no' };
  const st = run.steps[step]!;
  if (!st.char) return { text: v.tr('bEnd'), tone: 'info' };
  if (st.char === ' ') return { text: v.tr('bSpace', { i: step + 1 }), tone: 'info' };
  return { text: v.tr(step ? 'bNext' : 'bStart', { z: st.char, i: step + 1 }), tone: 'info' };
}

function drawText(v: View, r: Rect, s: BracketView): number {
  const chars = [...s.text];
  const per = v.compact ? 10 : 20;
  const w = Math.min(38, r.w / Math.min(per, Math.max(8, chars.length)));
  const rows = Math.max(1, Math.ceil(chars.length / per));
  const over = s.step >= s.run.steps.length;
  chars.forEach((z, i) => {
    const b: Rect = { x: r.x + (i % per) * w, y: r.y + Math.floor(i / per) * 44, w: w - 3, h: 40 };
    const now = i === s.step && !over;
    const fail = over && !s.run.ok && i === s.run.at;
    const seen = i < s.step;
    const col = fail ? badColor(v) : now ? mainColor(v) : v.th.muted;
    const g = v.g;
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 5);
    g.fillStyle = withAlpha(col, now || fail ? 0.22 : seen ? 0.12 : 0.04);
    g.fill();
    g.strokeStyle = withAlpha(col, now || fail ? 1 : 0.35);
    g.lineWidth = now || fail ? 2.4 : 1;
    g.stroke();
    g.restore();
    const isBracket = OPENING.includes(z) || CLOSING.includes(z);
    text(v, z === ' ' ? '␣' : z, b.x + b.w / 2, b.y + 21, { size: isBracket ? 20 : 15, weight: isBracket ? 700 : 400, mono: true, align: 'center', base: 'middle', color: fail ? badColor(v) : isBracket ? undefined : v.th.muted });
  });
  return rows * 44;
}

export function drawBrackets(v: View, r: Rect, s: BracketView): void {
  const wide = !v.compact;
  const { run } = s;
  const over = s.step >= run.steps.length;
  // Das Bild darf das Ergebnis nicht vorher verraten
  const tile = over && !run.ok ? 'holzklammern' : 'matroschka';
  titleRow(v, v.tr('bTitle'), r.w, v.tr('bPos', { k: Math.min(s.step + 1, [...s.text].length), n: [...s.text].length }));
  const bottom = footer(v, r, bracketMessage(v, s));
  let y = 34 + drawText(v, { x: 8, y: 34, w: r.w - 16, h: 0 }, s) + 6;
  const st = over ? run.steps[run.steps.length - 1]! : run.steps[s.step]!;
  const stack = over ? st.after : st.before;
  const atEnd = !over && !st.char;
  const lw = wide ? 350 : r.w - 16;
  const cw = (lw - 18) / 4;
  heading(v, v.tr('bAsk'), 8, y + 12);
  BRACKET_ACTS.forEach((a, i) => {
    const b: Rect = { x: 8 + i * (cw + 6), y: y + 19, w: cw, h: 50 };
    const label = v.tr(a === 'skip' && atEnd ? 'bAct_ok' : `bAct_${a}`);
    const off = over || s.hidden;
    chip(v, b, label, { disabled: off, mark: s.wrong === a && !over ? 'no' : null, active: s.wrong === a && !over, accent: badColor(v) });
    if (!off) v.hit(`b-${a}`, b, label);
  });
  y += 80;
  const items = stack.map((z, i) => ({ label: z, color: over && !run.ok && i === stack.length - 1 ? badColor(v) : warmColor(v) }));
  heading(v, v.tr('bStack'), 8, y + 12, warmColor(v));
  const sh = bottom - y - 20;
  drawStack(v, { x: 8, y: y + 20, w: 96, h: sh }, items, wide ? 6 : 5);
  if (wide) {
    drawTile(v, { x: 118, y: y + 20, w: 240, h: Math.min(130, sh) }, tile);
    paragraph(v, v.tr('bStory'), 118, y + 24 + Math.min(130, sh), 240, { size: 13, maxLines: Math.max(1, Math.floor((sh - 134) / 18)) });
    const x = 374;
    codeBox(v, { x, y: 34 + 50, w: r.w - x - 8, maxH: bottom - 84 }, bracketSource(s.text), s.hidden ? 0 : bracketLine(over || s.step === 0 ? st : run.steps[s.step - 1]!, over ? run.error : null));
    return;
  }
  const x = 116;
  if (over) {
    text(v, run.ok ? '✓' : '✗', x + 20, y + 46, { size: 30, weight: 700, align: 'center', color: run.ok ? okColor(v) : badColor(v) });
    text(v, v.tr(run.ok ? 'bVerdictOk' : 'bVerdictNo'), x + 44, y + 42, { size: 15, weight: 700 });
    y += 40;
  }
  drawTile(v, { x, y: y + 20, w: r.w - x - 8, h: bottom - y - 20 }, tile);
}
