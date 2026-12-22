/**
 * Ansicht „Üben“: Aufgabe mit Rechengitter oder Bits, Antworten zum Antippen,
 * als Bitfolge oder Zahl, Rückmeldung mit Lösungsweg.
 */
import type { Rect } from '../../../sim-core';
import { bitBox, card, chip, columnLayout, num, paragraph, placeHeader, text, type View } from './common';
import { addColumns, bitAt, bitLength } from './model';
import { drawColumnGrid } from './scene-add';
import type { BinTask } from './tasks';
import { captionHeight, drawTile, type ImageKey } from './tiles';

export interface QuizState {
  task: BinTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Bild und Unterschrift je Aufgabenart. */
export function tileFor(t: BinTask): { key: ImageKey; caption: string } {
  const by: readonly [ImageKey, string][] = [
    ['heft', 'capNotebook'],
    ['abakus', 'capAbacus'],
    ['zaehlwerk', 'capCounter'],
    ['kilometer', 'capOdometer'],
    ['papier', 'capPaper'],
    ['aufzug', 'capLift'],
    ['thermo', 'capThermo'],
    ['speicher', 'capMemory'],
    ['konto', 'capAccount'],
    ['prozessor', 'capProcessor'],
    ['rechner', 'capCalc'],
    ['punkte', 'capScore'],
  ];
  const [key, caption] = by[t.kind]!;
  return { key, caption };
}

/** Material der Aufgabe zeichnen; gibt die belegte Höhe zurück. */
function drawMaterial(v: View, r: Rect, t: BinTask): number {
  const m = t.material;
  if (m.type === 'add') {
    const add = addColumns(m.a, m.b, m.n);
    return drawColumnGrid(v, r, add, 0, { signed: m.signed, current: false });
  }
  if (m.type === 'col') {
    const w = 40;
    const x0 = r.x + 90;
    const rows: [string, number][] = [
      [v.tr('carryRow'), m.c],
      ['A', m.a],
      ['B', m.b],
    ];
    rows.forEach(([label, value], i) => {
      text(v, label, x0 - 10, r.y + i * 40 + 18, { size: 14, weight: 700, align: 'right', base: 'middle' });
      bitBox(v, { x: x0, y: r.y + i * 40 + 2, w, h: 32 }, value, { color: i === 0 ? v.th.series[4] : i === 1 ? v.th.series[0] : v.th.series[2] });
    });
    return 3 * 40;
  }
  if (m.type === 'row') {
    const cols = columnLayout(r.x, Math.min(r.w, 360), m.n, 40);
    placeHeader(v, (i) => cols.cx[i]!, cols.cw, r.y + 12, m.n, m.signed === true);
    for (let i = 0; i < m.n; i++) bitBox(v, { x: cols.cx[i]! - Math.min(cols.cw - 2, 34) / 2, y: r.y + 18, w: Math.min(cols.cw - 2, 34), h: 36 }, bitAt(m.pattern, i), { color: m.signed && i === m.n - 1 ? v.th.series[1] : v.th.series[0] });
    return 60;
  }
  const lenA = bitLength(m.a);
  const n = Math.max(lenA, bitLength(m.b));
  const cols = columnLayout(r.x + 20, Math.min(r.w - 20, 280), n, 36);
  [m.a, m.b].forEach((value, row) => {
    const len = bitLength(value);
    for (let i = 0; i < len; i++) bitBox(v, { x: cols.cx[i]! - 15, y: r.y + row * 40 + 4, w: 30, h: 32 }, bitAt(value, i), { color: row ? v.th.series[2] : v.th.series[0] });
    if (row) text(v, '·', cols.left - 10, r.y + 58, { size: 20, weight: 700, align: 'right', base: 'middle' });
  });
  return 90;
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const wide = !v.compact;
  const pad = wide ? 16 : 6;
  if (wide) card(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 }, v.th.series[2]);
  const inner: Rect = { x: r.x + pad + 6, y: r.y + pad, w: r.w - 2 * pad - 12, h: r.h - 2 * pad };
  const t = s.task;
  const colW = wide ? inner.w * 0.52 : inner.w;
  let y = inner.y;
  text(v, `${v.tr('qHead', { n: t.n })} · ${v.tr(t.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, inner.x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  if (wide) text(v, v.tr('rdTask', { k: s.score.right, n: s.score.total, s: s.score.streak }), inner.x + inner.w, y + 12, { size: 12.5, align: 'right', color: v.th.muted });
  y += 22;
  y += paragraph(v, t.question[v.lang], inner.x, y, colW, { size: wide ? 15.5 : 14, weight: 600, maxLines: 6 }) + 10;
  y += drawMaterial(v, { x: inner.x, y, w: colW, h: 200 }, t) + 8;

  const qx = wide ? inner.x + colW + 24 : inner.x;
  const qw = wide ? inner.x + inner.w - qx : inner.w;
  let qy = wide ? inner.y + 30 : y;
  if (t.options) {
    const bh = 42;
    const two = v.compact;
    const bw = two ? (qw - 8) / 2 : qw;
    t.options.forEach((o, i) => {
      const br: Rect = { x: qx + (two ? (i % 2) * (bw + 8) : 0), y: qy + (two ? Math.floor(i / 2) : i) * (bh + 7), w: bw, h: bh };
      const chosen = s.answer === String(i);
      const mark = s.verdict && s.verdict !== 'invalid' && chosen ? (s.verdict === 'ok' ? 'ok' : 'no') : null;
      chip(v, br, o[v.lang], { active: chosen, size: 14.5, mark });
      v.hit(`opt${i}`, br, o[v.lang]);
    });
    qy += (two ? 2 : t.options.length) * (bh + 7) + 6;
  } else {
    qy += paragraph(v, v.tr(t.type === 'bits' ? 'qBitsAsk' : 'qNumberAsk'), qx, qy, qw, { size: 13, color: v.th.muted, maxLines: 3 }) + 4;
    const shown = s.answer.trim();
    const field: Rect = { x: qx, y: qy, w: qw, h: 34 };
    chip(v, field, '', {});
    const value = shown ? (t.type === 'number' ? shown.replace(/-/g, '−') : shown) : '…';
    text(v, value, field.x + field.w / 2, field.y + 18, { size: 17, weight: 700, mono: true, align: 'center', base: 'middle' });
    qy += 40;
    if (t.type === 'bits') {
      const keys: [string, string][] = [
        ['k0', '0'],
        ['k1', '1'],
        ['kdel', '⌫'],
      ];
      const kw = (qw - 16) / 3;
      keys.forEach(([id, label], i) => {
        const br = { x: qx + i * (kw + 8), y: qy, w: kw, h: 44 };
        chip(v, br, label, { mono: true, size: 18 });
        v.hit(id, br, id === 'kdel' ? v.tr('kDelete') : v.tr('kDigit', { d: label }));
      });
      qy += 52;
    }
  }
  if (s.verdict) {
    const colr = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    qy += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, qy, qw, { size: 14, weight: 700, color: colr, maxLines: 3 }) + 4;
    // Lösungsweg nach richtiger Antwort, sonst ab dem zweiten Versuch (nie in verdeckten Aufgaben)
    if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2 && !v.hidden)) {
      const room = Math.max(36, inner.y + inner.h - qy);
      qy += paragraph(v, t.solution[v.lang], qx, qy, qw, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 19)) });
    } else if (s.verdict === 'wrong') qy += paragraph(v, v.tr('qAgain'), qx, qy, qw, { size: 13, color: v.th.muted, maxLines: 2 });
  }
  const tile = tileFor(t);
  const caption = v.tr(tile.caption);
  const bottom = inner.y + inner.h;
  // Bild: breit unter der linken Spalte, schmal unter allem
  // Breit: in die Spalte mit mehr freiem Platz
  const right = wide && bottom - qy > bottom - y;
  const at = !wide ? qy + 8 : right ? qy + 8 : y + 4;
  const free = bottom - at;
  if (free > 80) {
    const boxW = !wide ? inner.w : right ? qw : colW;
    const w = Math.min(boxW, 300);
    const x = (!wide ? inner.x : right ? qx : inner.x) + (boxW - w) / 2;
    drawTile(v, { x, y: at, w, h: Math.min(free - 2, w * 0.7 + captionHeight(v, caption, w)) }, tile.key, caption);
  }
}

/** Zahl als Text mit echtem Minus (für die Anzeige der Ergebnisse). */
export const shownNumber = num;
