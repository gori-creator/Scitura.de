/**
 * Ansicht „Üben“: Aufgabe mit Schaltbild, Zeitdiagramm oder Bild, Antworten
 * zum Antippen oder als Zahl, Rückmeldung mit Lösungsweg.
 */
import type { Rect } from '../../../sim-core';
import { bitBox, card, chip, paragraph, text, type View } from './common';
import { drawDiagram } from './diagram';
import { clockSamples, parsePattern, risingEdges, SAMPLES, samplesOf, bitsMsb } from './model';
import { drawLatch } from './schematic';
import type { FlipFlopTask } from './tasks';
import { captionHeight, drawTile, tileRow, type ImageKey } from './tiles';

export interface QuizState {
  task: FlipFlopTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Bild und Unterschrift je Aufgabenart. */
export function tileFor(t: Pick<FlipFlopTask, 'kind'>): { key: ImageKey; caption: string } {
  const by: readonly [ImageKey, string][] = [
    ['wippschalter', 'capSwitch'],
    ['ruftaster', 'capCall'],
    ['klingel', 'capBell'],
    ['ampel', 'capSignal'],
    ['riegel', 'capRam'],
    ['dip', 'capDip'],
    ['quarz', 'capQuartz'],
    ['drehkreuz', 'capTurnstile'],
    ['laufschrift', 'capTicker'],
    ['uhr', 'capWatch'],
    ['stift', 'capPen'],
    ['wippe', 'capSeesaw'],
  ];
  const [key, caption] = by[t.kind]!;
  return { key, caption };
}

/** Material der Aufgabe in ein Rechteck zeichnen. */
function drawMaterial(v: View, r: Rect, t: FlipFlopTask): void {
  const m = t.material;
  // Ausgänge und Verläufe gehören zur Lösung: nie zeichnen
  const veiled: View = { ...v, hidden: true, hit: () => {} };
  if (m.type === 'latch') drawLatch(veiled, r, { kind: m.kind, s: m.s, r: m.r, out: null });
  else if (m.type === 'forbidden') drawLatch(veiled, r, { kind: m.kind, s: m.kind === 'nor' ? 1 : 0, r: m.kind === 'nor' ? 1 : 0, out: null });
  else if (m.type === 'wave') {
    const c = clockSamples();
    drawDiagram(veiled, r, {
      rows: [
        { label: 'C', values: c, color: v.th.series[4]!, rule: true },
        { label: 'D', values: samplesOf(parsePattern(m.d)), color: v.th.series[3]!, rule: true },
        { label: 'Q', values: [], color: v.th.series[0]!, veil: true },
      ],
      count: SAMPLES,
      now: SAMPLES - 1,
      edges: risingEdges(c),
      // gefragten Abschnitt immer beschriften, die Nachbarn dann weglassen
      tick: (i) => {
        const slot = (i + 1) / 2;
        const asked = m.t / 2 + 1;
        if (i % 2 === 0) return '';
        return slot === asked || (slot % 2 === 1 && Math.abs(slot - asked) > 1) ? String(slot) : '';
      },
      paired: true,
      noValues: true,
      labelW: 24,
    });
    // Marke an der gefragten Stelle
    const x = r.x + 24 + ((r.w - 44) / SAMPLES) * (m.t + 0.5);
    v.g.fillStyle = v.th.series[1]!;
    v.g.fillRect(x - 1, r.y + 18, 2.5, 3 * Math.min(46, (r.h - 20) / 3));
  } else if (m.type === 'shift') {
    const cell = Math.min(52, (r.w - 40) / 7);
    const x0 = r.x + (r.w - cell * 7.6) / 2;
    const y = r.y + Math.min(40, r.h / 3);
    bitsMsb(m.value, 4).forEach((b, i) => bitBox(v, { x: x0 + i * (cell + 4), y, w: cell, h: cell }, b, { color: v.th.series[0]! }));
    text(v, '←', x0 + 4 * (cell + 4) + cell * 0.3, y + cell / 2 + 1, { size: 20, weight: 700, align: 'center', base: 'middle' });
    m.serial.forEach((b, i) => bitBox(v, { x: x0 + 4 * (cell + 4) + cell * 0.7 + i * (cell * 0.8 + 4), y: y + cell * 0.1, w: cell * 0.8, h: cell * 0.8 }, b, { color: v.th.series[3]! }));
    text(v, v.tr('qRegister'), x0 + 2 * (cell + 4), y + cell + 18, { size: 12, align: 'center', color: v.th.muted });
    text(v, v.tr('qStream'), x0 + 4 * (cell + 4) + cell * 0.7 + 1.5 * cell * 0.8, y + cell + 18, { size: 12, align: 'center', color: v.th.muted });
  } else if (m.type === 'pulses') {
    const w = Math.min(56, (r.w - 40) / m.steps.length);
    const x0 = r.x + (r.w - 30 - w * m.steps.length) / 2 + 30;
    const y = r.y + Math.min(30, r.h / 4);
    ['S', 'R'].forEach((name, row) => {
      text(v, name, x0 - 18, y + row * 46 + 19, { size: 14, weight: 700, align: 'center', base: 'middle' });
      m.steps.forEach((p, i) => bitBox(v, { x: x0 + i * w + 3, y: y + row * 46, w: w - 6, h: 38 }, p[row]!, { color: v.th.series[3]! }));
    });
    m.steps.forEach((_, i) => text(v, `${i + 1}.`, x0 + i * w + w / 2, y + 108, { size: 11.5, align: 'center', color: v.th.muted }));
  } else if (m.type === 'divider') {
    const w = Math.min(64, r.w / (m.stages + 1));
    const x0 = r.x + (r.w - w * (m.stages + 0.5)) / 2;
    const y = r.y + Math.min(40, r.h / 3);
    text(v, 'C →', x0, y + 25, { size: 14, weight: 700, base: 'middle' });
    for (let k = 0; k < m.stages; k++) {
      const x = x0 + w * 0.5 + k * w;
      chip(v, { x: x + 3, y, w: w - 10, h: 50 }, v.lang === 'de' ? ':2' : '÷2', { size: 15, mono: true });
    }
  } else {
    const items = [t.kind, t.kind + 7].map((kind) => tileFor({ kind: kind % 12 })).map((x) => ({ key: x.key, caption: v.tr(x.caption) }));
    tileRow(v, r, items, 220);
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
  y += paragraph(v, t.question[v.lang], col.x, y, col.w, { size: wide ? 15.5 : 13.5, weight: 600, maxLines: 7 }) + 10;
  const heights = { latch: 220, forbidden: 220, wave: 180, shift: 130, pulses: 140, divider: 110, picture: 230 } as const;
  const matH = wide ? Math.min(col.h - (y - col.y), heights[t.material.type]) : 160;
  drawMaterial(v, { x: col.x, y, w: col.w, h: matH }, t);
  if (wide && t.material.type !== 'picture') {
    const tile = tileFor(t);
    const free = col.y + col.h - (y + matH) - 10;
    const w = Math.min(col.w, 200);
    if (free > 76) drawTile(v, { x: col.x + (col.w - w) / 2, y: y + matH + 8, w, h: Math.min(free, w * 0.75 + captionHeight(v, v.tr(tile.caption), w)) }, tile.key, v.tr(tile.caption));
  }

  const qx = wide ? col.x + col.w + 24 : col.x;
  const qw = wide ? inner.x + inner.w - qx : col.w;
  let qy = wide ? inner.y + 40 : y + matH + 10;
  if (t.options) {
    const bh = v.compact ? 44 : 46;
    t.options.forEach((o, i) => {
      const br: Rect = { x: qx, y: qy + i * (bh + 7), w: qw, h: bh };
      const chosen = s.answer === String(i);
      const mark = s.verdict && s.verdict !== 'invalid' && chosen ? (s.verdict === 'ok' ? 'ok' : 'no') : null;
      chip(v, br, o[v.lang], { active: chosen, mono: t.mono, size: 14, mark });
      v.hit(`opt${i}`, br, o[v.lang]);
    });
    qy += t.options.length * (bh + 7) + 6;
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
    if (!v.hidden && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2))) {
      const room = Math.max(36, inner.y + inner.h - qy);
      paragraph(v, t.solution[v.lang], qx, qy, qw, { size: wide ? 13.5 : 12.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 17)) });
    } else if (s.verdict === 'wrong') paragraph(v, v.tr(v.hidden ? 'qRetry' : 'qAgain'), qx, qy, qw, { size: 13, color: v.th.muted, maxLines: 2 });
  }
  // unten Bild, solange dort noch kein Lösungsweg steht
  const free = inner.y + inner.h - verdictAt;
  if (!s.verdict && free >= 110 && t.material.type !== 'picture') {
    const tile = tileFor(t);
    const w = Math.min(qw, 230);
    if (!wide) drawTile(v, { x: qx + (qw - w) / 2, y: verdictAt + 8, w, h: Math.min(free - 14, w * 0.75 + captionHeight(v, v.tr(tile.caption), w)) }, tile.key, v.tr(tile.caption));
  }
  if (!s.verdict && wide && free >= 110) {
    const second = tileFor({ kind: (t.kind + 4) % 12 });
    const w = Math.min(qw, 210);
    drawTile(v, { x: qx + (qw - w) / 2, y: verdictAt + 8, w, h: Math.min(free - 14, w * 0.75 + captionHeight(v, v.tr(second.caption), w)) }, second.key, v.tr(second.caption));
  }
}
