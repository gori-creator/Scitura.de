/** Ansicht „Eine Runde“: jeder Schritt einzeln, vorwärts (verschlüsseln) oder rückwärts (entschlüsseln). */
import type { Rect } from '../../../sim-core';
import { banner, chip, paragraph, text, title, type Message, type Tv, type View } from './common';
import { bits16, chars, decryptSteps, encryptSteps, hex4, popcount, type Step } from './model';
import { grid, gridHeight, gridWidth, groupMark, sboxTable, table, tableHeight } from './parts';
import { photos } from './tiles';

export interface RoundState {
  block: number;
  key: number;
  rounds: number;
  decrypt: boolean;
  /** Schritt 0 (Start) bis `steps.length - 1`. */
  at: number;
  hidden: boolean;
  notice: string;
}

export const stepsOf = (s: Pick<RoundState, 'block' | 'key' | 'rounds' | 'decrypt'>): Step[] => (s.decrypt ? decryptSteps(s.block, s.key, s.rounds) : encryptSteps(s.block, s.key, s.rounds));

/** Block als Hex-Zahl, mit den zwei Zeichen, wenn sie druckbar sind. */
export const word = (x: number): string => {
  const c = chars(x);
  return c === null ? hex4(x) : `${hex4(x)} („${c}“)`;
};
export const shown = (lang: 'de' | 'en', x: number): string => {
  const c = chars(x);
  return c === null || lang === 'de' ? word(x) : `${hex4(x)} (“${c}”)`;
};

export function roundMessage(v: Tv, s: RoundState): Message {
  const steps = stepsOf(s);
  const step = steps[Math.min(s.at, steps.length - 1)]!;
  const vars = { r: step.round, k: step.key === null ? hex4(s.key) : hex4(step.key), x: shown(v.lang, s.block), d: v.tr(s.decrypt ? 'dDec' : 'dEnc') };
  const back = s.decrypt;
  const keys: Record<Step['op'], string> = {
    start: 'sStart',
    key: 'sKey',
    sub: back ? 'sSubBack' : 'sSub',
    perm: back ? 'sPermBack' : 'sPerm',
    final: back ? 'sFinalBack' : 'sFinal',
  };
  let out = v.tr(keys[step.op], vars);
  if (s.at === steps.length - 1) out += ` ${s.hidden ? v.tr('guess') : v.tr(back ? 'sEndDec' : 'sEndEnc', { y: shown(v.lang, step.after) })}`;
  return { text: s.notice ? `${s.notice} ${out}` : out, tone: s.notice ? 'no' : 'info' };
}

/** Sprungmarken: Start, je Runde eine und der Schluss-XOR; `at` = erster Schritt des Abschnitts. */
export function stations(s: RoundState): { id: string; round: number; at: number }[] {
  const steps = stepsOf(s);
  const out: { id: string; round: number; at: number }[] = [];
  steps.forEach((st, i) => {
    const round = st.op === 'start' ? 0 : st.op === 'final' ? s.rounds + 1 : st.round;
    if (st.op === 'start' || !out.some((o) => o.round === round && o.at > 0)) out.push({ id: `jump-${i}`, round, at: i });
  });
  return out;
}

/** Zeilen der Zwischenstände in der Reihenfolge des Ablaufs; Zellen sind Schrittnummern. */
export function stateRows(s: RoundState): { round: number; cells: (number | null)[] }[] {
  const steps = stepsOf(s);
  const ops = s.decrypt ? (['perm', 'sub', 'key'] as const) : (['key', 'sub', 'perm'] as const);
  const index = (op: Step['op'], round: number) => {
    const i = steps.findIndex((st) => st.op === op && st.round === round);
    return i < 0 ? null : i;
  };
  const rows = Array.from({ length: s.rounds }, (_, i) => {
    const round = s.decrypt ? s.rounds - i : i + 1;
    return { round, cells: ops.map((op) => index(op, round)) };
  });
  const final = { round: s.rounds + 1, cells: (s.decrypt ? [null, null, index('final', s.rounds + 1)] : [index('final', s.rounds + 1), null, null]) as (number | null)[] };
  return s.decrypt ? [final, ...rows] : [...rows, final];
}

export function drawRound(v: View, r: Rect, s: RoundState): void {
  const steps = stepsOf(s);
  const at = Math.min(s.at, steps.length - 1);
  const step = steps[at]!;
  const w = r.w - 16;
  let y = title(v, `${v.tr('rTitle')}: ${v.tr(s.decrypt ? 'dDec' : 'dEnc')}`, r.w) + 2;
  y += banner(v, 8, y, w, roundMessage(v, s)) + 6;

  const marks = stations(s);
  const current = [...marks].reverse().find((m) => m.at <= at)!;
  // Passen nicht alle nebeneinander, stehen die Marken in zwei Zeilen
  const perRow = (w - (marks.length - 1) * 4) / marks.length < 48 ? Math.ceil(marks.length / 2) : marks.length;
  const cw = (w - (perRow - 1) * 4) / perRow;
  marks.forEach((m, i) => {
    const label = m.at === 0 ? v.tr('jStart') : m.round > s.rounds ? v.tr('jEnd') : v.tr(cw < 62 ? 'jRoundShort' : 'jRound', { r: m.round });
    chip(v, { x: 8 + (i % perRow) * (cw + 4), y: y + Math.floor(i / perRow) * 32, w: cw, h: 28 }, label, m === current, m.id, m.round > s.rounds || m.at === 0 ? label : v.tr('jRound', { r: m.round }));
  });
  y += Math.ceil(marks.length / perRow) * 32 + 2;

  // Felder: vorher, (Schlüssel,) nachher
  const narrow = r.w < 560;
  const cell = narrow ? Math.min(32, Math.floor((w - 24 - 64) / 8)) : Math.min(38, Math.floor((w - 100 - 96) / 12));
  const gw = gridWidth(cell);
  const gh = gridHeight(cell, true);
  const withKey = step.key !== null;
  const xor = step.op === 'key' || step.op === 'final';
  const veil = s.hidden && at === steps.length - 1;
  const changed = veil ? 0 : step.before ^ step.after;
  const origin = step.op === 'perm';
  const sign = (label: string, x: number, sy: number) => text(v, label, x, sy + 19 + 2 * cell, { size: 20, weight: 700, align: 'center', base: 'middle' });
  const before = (x: number, gy: number) => grid(v, x, gy, cell, step.before, { head: v.tr('before'), marks: origin ? 'row' : null });
  const after = (x: number, gy: number) => grid(v, x, gy, cell, step.after, { head: v.tr('after'), changed, marks: origin ? 'col' : null, hidden: veil });
  const keyGrid = (x: number, gy: number) => grid(v, x, gy, cell, step.key!, { head: v.tr('keyHead') });

  if (step.op === 'start') {
    grid(v, (r.w - gw) / 2, y, cell, step.after, { head: shown(v.lang, step.after), marks: 'row' });
    y += gh + 8;
  } else if (withKey && narrow) {
    const x0 = (r.w - 2 * gw - 22) / 2;
    before(x0, y);
    sign('⊕', x0 + gw + 11, y);
    keyGrid(x0 + gw + 22, y);
    y += gh + 8;
    sign('=', (r.w - gw) / 2 - 14, y);
    after((r.w - gw) / 2, y);
    y += gh + 8;
  } else {
    const n = withKey ? 3 : 2;
    const gap = Math.min(56, (w - n * gw) / (n - 1));
    const x0 = (r.w - n * gw - (n - 1) * gap) / 2;
    before(x0, y);
    if (withKey) {
      sign('⊕', x0 + gw + gap / 2, y);
      keyGrid(x0 + gw + gap, y);
      sign('=', x0 + 2 * gw + 1.5 * gap, y);
    } else sign('→', x0 + gw + gap / 2, y);
    after(x0 + (n - 1) * (gw + gap), y);
    y += gh + 8;
  }

  const bottom = r.h - 8;
  if (step.op === 'sub') {
    const used = new Set([0, 1, 2, 3].map((g) => ((s.decrypt ? step.after : step.before) >>> (12 - 4 * g)) & 15));
    text(v, v.tr('sbox'), 8, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 18;
    y += sboxTable(v, 8, y, w, veil ? new Set() : used) + 8;
  } else if (step.op === 'perm') {
    for (let g = 0; g < 4; g++) {
      const x = 8 + g * (w / 4);
      groupMark(v, g, x + 7, y + 9, 5);
      text(v, v.tr('gGroup', { g: g + 1 }), x + 17, y + 13, { size: 12.5 });
    }
    y += 20;
    y += paragraph(v, `${v.tr('permRule')} ${v.tr('permNote')}`, 8, y, w, { size: 12.5, color: v.th.muted }) + 6;
  } else if (xor && !veil) {
    y += paragraph(v, `${v.tr('changed')}: ${popcount(changed)} / 16`, 8, y, w, { size: 12.5, color: v.th.muted }) + 6;
  } else if (step.op === 'start') {
    y += paragraph(v, bits16(step.after), 8, y, w, { size: 14, weight: 700, mono: true }) + 6;
  }

  const rows = stateRows(s);
  const rowH = narrow ? 20 : 22;
  if (y + tableHeight(rows.length, rowH) <= bottom + 4) {
    const ops = s.decrypt ? ['colPerm', 'colSub', 'colKeyBack'] : ['colKey', 'colSub', 'colPerm'];
    const tw = Math.min(w, 520);
    table(
      v,
      (r.w - tw) / 2,
      y,
      tw,
      [v.tr('colRound'), ...ops.map((k) => v.tr(k))],
      rows.map((row) => [row.round > s.rounds ? v.tr('jEnd') : String(row.round), ...row.cells.map((i) => (i === null ? '' : i > at || (s.hidden && i === steps.length - 1) ? '·' : hex4(steps[i]!.after)))]),
      {
        rowH,
        mono: true,
        highlight: (k, c) => c > 0 && rows[k]!.cells[c - 1] === at,
        widths: [0.8, 1, 1, 1],
      },
    );
    y += tableHeight(rows.length, rowH) + 10;
  }
  photos(
    v,
    8,
    y,
    w,
    bottom,
    [
      { key: 'karten', caption: 'pCards' },
      { key: 'stempel', caption: 'pStamp' },
      { key: 'mixer', caption: 'pMixer' },
      { key: 'schluessel', caption: 'pKeys' },
    ],
    160,
  );
}
