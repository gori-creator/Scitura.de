/**
 * Ansicht „Üben“: Aufgabe mit Schaltbild, Zahlen oder Bild, Antworten zum
 * Antippen oder als Zahl, Rückmeldung mit Lösungsweg.
 */
import type { Rect } from '../../../sim-core';
import { card, carrySym, carryWord, chip, paragraph, sumSym, text, type View } from './common';
import { halfCircuit, fullCircuit, ripple, writtenColumns } from './model';
import { drawMiniChain, drawNet, drawWritten } from './scene-parts';
import type { AdderTask } from './tasks';
import { captionHeight, drawTile, type ImageKey } from './tiles';

export interface QuizState {
  task: AdderTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Bild und Unterschrift je Aufgabenart. */
export function tileFor(t: AdderTask): { key: ImageKey; caption: string } {
  const by: readonly [ImageKey, string][] = [
    ['brett', 'capBoard'],
    ['brett', 'capBoard'],
    ['abakus', 'capAbacus'],
    ['baustein', 'capChip'],
    ['heft', 'capPaper'],
    ['rechner', 'capCalc'],
    ['baustein', 'capChip'],
    ['uhr', 'capWatch'],
    ['maschine', 'capMachine'],
    ['domino', 'capDomino'],
    ['maschine', 'capMachine'],
    ['domino', 'capDomino'],
  ];
  const [key, caption] = by[t.kind]!;
  return { key, caption };
}

/** Material der Aufgabe in ein Rechteck zeichnen. */
function drawMaterial(v: View, r: Rect, t: AdderTask): void {
  const m = t.material;
  if (m.type === 'half') drawNet(v, r, halfCircuit(), { inNames: ['A', 'B'], outNames: [sumSym(v.lang), carryWord(v.lang)], inputs: [m.a, m.b], veil: true, maxU: 24 });
  else if (m.type === 'full') drawNet(v, r, fullCircuit(), { inNames: ['A', 'B', carrySym(v.lang, 'in')], outNames: [sumSym(v.lang), carrySym(v.lang, 'out')], inputs: [m.a, m.b, m.c], veil: true, maxU: 22 });
  else if (m.type === 'sum') {
    const spec = { n: m.n, first: 'voll' as const };
    const op = { x: m.x, y: m.y, cin: 0 as const };
    const res = ripple(spec, op);
    drawWritten(v, r, writtenColumns(spec, res.carries, op, res.sum), { blank: true, keepLead: true });
  } else if (m.type === 'chain') drawMiniChain(v, { x: r.x + 10, y: r.y + Math.max(8, (r.h - 70) / 2), w: r.w - 20, h: Math.min(70, r.h) }, m.n, m.first);
  else {
    const tile = tileFor(t);
    const h = Math.min(r.h, 200);
    drawTile(v, { x: r.x + r.w / 2 - Math.min(r.w, 260) / 2, y: r.y, w: Math.min(r.w, 260), h }, tile.key, v.tr(tile.caption));
  }
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 8;
  const t = s.task;
  const inner: Rect = { x: r.x + pad + 10, y: r.y + pad + 10, w: r.w - 2 * pad - 20, h: r.h - 2 * pad - 20 };
  if (!v.compact) card(v, { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad }, v.th.series[2]);
  const wide = !v.compact;
  const col: Rect = wide ? { x: inner.x, y: inner.y, w: inner.w * 0.5, h: inner.h } : inner;
  let y = col.y;
  const head = `${v.tr('qHead', { n: t.n })} · ${v.tr(t.level === 'basic' ? 'qBasic' : 'qAdvanced')}`;
  text(v, head, col.x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  if (wide) text(v, v.tr('rdTask', { k: s.score.right, n: s.score.total, s: s.score.streak }), inner.x + inner.w, y + 12, { size: 12.5, align: 'right', color: v.th.muted });
  y += 22;
  y += paragraph(v, t.question[v.lang], col.x, y, col.w, { size: wide ? 15.5 : 14, weight: 600, maxLines: 6 }) + 10;
  const matH = wide ? Math.min(col.h - (y - col.y), 250) : 148;
  drawMaterial(v, { x: col.x, y, w: col.w, h: matH }, t);
  if (wide && t.material.type !== 'gates') {
    const tile = tileFor(t);
    const free = col.y + col.h - (y + matH) - 10;
    const w = Math.min(col.w, 190);
    if (free > 76) drawTile(v, { x: col.x + (col.w - w) / 2, y: y + matH + 8, w, h: Math.min(free, w * 0.7 + captionHeight(v, v.tr(tile.caption), w)) }, tile.key, v.tr(tile.caption));
  }

  const qx = wide ? col.x + col.w + 24 : col.x;
  const qw = wide ? inner.x + inner.w - qx : col.w;
  let qy = wide ? inner.y + 40 : y + matH + 10;
  if (t.options) {
    const bh = v.compact ? 44 : 46;
    const two = v.compact && t.options.length === 4 && t.options.every((o) => o[v.lang].length <= 16);
    const bw = two ? (qw - 8) / 2 : qw;
    t.options.forEach((o, i) => {
      const br: Rect = { x: qx + (two ? (i % 2) * (bw + 8) : 0), y: qy + (two ? Math.floor(i / 2) : i) * (bh + 7), w: bw, h: bh };
      const chosen = s.answer === String(i);
      const mark = s.verdict && s.verdict !== 'invalid' && chosen ? (s.verdict === 'ok' ? 'ok' : 'no') : null;
      chip(v, br, o[v.lang], { active: chosen, mono: t.mono, size: t.mono && o[v.lang].length > 12 ? 13 : 14.5, mark });
      v.hit(`opt${i}`, br, o[v.lang]);
    });
    qy += (two ? 2 : t.options.length) * (bh + 7) + 6;
  } else {
    qy += paragraph(v, v.tr('qNumber'), qx, qy, qw, { size: 13.5, color: v.th.muted, maxLines: 3 }) + 6;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), qx, qy + 14, { size: 17, weight: 700, mono: true });
      qy += 30;
    }
  }
  const verdictAt = qy;
  if (s.verdict) {
    const colr = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    qy += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, qy, qw, { size: 14, weight: 700, color: colr, maxLines: 2 }) + 4;
    if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
      const room = Math.max(36, inner.y + inner.h - qy);
      paragraph(v, t.solution[v.lang], qx, qy, qw, { size: wide ? 13.5 : 12.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 17)) });
    } else if (s.verdict === 'wrong') paragraph(v, v.tr('qAgain'), qx, qy, qw, { size: 13, color: v.th.muted, maxLines: 2 });
  }
  // Schmal: Bild unten, solange dort noch kein Lösungsweg steht
  const free = inner.y + inner.h - verdictAt;
  if (!wide && !s.verdict && free >= 150 && t.material.type !== 'gates') {
    const tile = tileFor(t);
    const w = Math.min(inner.w, 230);
    drawTile(v, { x: inner.x + (inner.w - w) / 2, y: verdictAt + 8, w, h: Math.min(free - 14, w * 0.75 + captionHeight(v, v.tr(tile.caption), w)) }, tile.key, v.tr(tile.caption));
  }
}
