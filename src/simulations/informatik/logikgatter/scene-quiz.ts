/**
 * Ansicht „Üben“: Aufgabe mit Material (Schaltung, Tafel, Stromkreis, Formel
 * oder Alltagsbild), Antworten zum Antippen oder Zahl im Eingabefeld; nach dem
 * Prüfen folgt der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCircuit, evaluate, fitGeom, type Signal, type SymbolStyle } from '../../../sim-core/info';
import { card, paragraph, text, wrap, type View } from './common';
import { drawContacts, drawTable, tableSize } from './scene-parts';
import type { GateTask } from './tasks';
import { drawTile } from './tiles';

export interface QuizState {
  task: GateTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  style: SymbolStyle;
}

const rowStep = (v: View, n: number) => (n > 2 ? (v.compact ? 20 : 23) : 27);

/** Höhe des Materials. */
function materialHeight(v: View, t: GateTask, wide: boolean): number {
  const m = t.material;
  switch (m.type) {
    case 'circuit':
      return wide ? 190 : 170;
    case 'table':
      return ((1 << m.n) + 1) * rowStep(v, m.n) + 16;
    case 'contacts':
      return wide ? 190 : 160;
    case 'formula':
      return m.lines.length * 30 + 20;
    case 'story':
      return wide ? 270 : 180;
  }
}

/** Passendes Bild unter dem Material (nur bei genug Platz). */
function tileFor(t: GateTask): { key: string; caption: string } {
  if (t.kind === 12) return { key: 'chip', caption: 'tileChip' };
  if (t.kind === 6) return { key: 'relais', caption: 'tileRelais' };
  if (t.level === 'basic') return { key: 'brett', caption: 'tileBrett' };
  return { key: 'wafer', caption: 'tileWafer' };
}

function drawMaterial(v: View, r: Rect, s: QuizState): void {
  const g = v.g;
  const th = v.th;
  const t = s.task;
  const m = t.material;
  if (m.type === 'story') {
    drawTile(v, r, m.image, m.text[v.lang]);
    return;
  }
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.04);
  g.fill();
  g.restore();
  const inner: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
  if (m.type === 'formula') {
    m.lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + 10 + i * 30 + 15, { size: 17, mono: true, align: 'center', base: 'middle', weight: 700 }));
  } else if (m.type === 'circuit') {
    // Vor der Lösung stehen nur die Schalterwerte im Bild, alles andere ist „?“
    const all = m.inputs ? evaluate(m.circuit, m.inputs) : null;
    const values: Signal[] | null = all && (s.verdict === 'ok' ? all : all.map((x, i) => (m.circuit.nodes[i]!.type === 'in' ? x : null)));
    drawCircuit(g, th, fitGeom(inner, m.circuit), m.circuit, { style: s.style, values });
  } else if (m.type === 'table') {
    const w = Math.min(inner.w, tableSize({ n: m.n, columns: [{ label: 'X', values: [] }] }, 24).w * 1.5);
    drawTable(v, { x: inner.x + (inner.w - w) / 2, y: inner.y, w, h: inner.h }, { n: m.n, columns: [{ label: 'X', values: m.table }], current: m.mark });
  } else drawContacts(v, inner, m.net, null, { title: false });
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 10;
  const c: Rect = {
    x: r.x + pad,
    y: r.y + pad,
    w: r.w - 2 * pad,
    h: r.h - 2 * pad,
  };
  const t = s.task;
  const accent = t.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const inner: Rect = { x: c.x + 14, y: c.y + 12, w: c.w - 28, h: c.h - 24 };
  const wide = !v.compact && inner.w >= 640;
  let y = inner.y;
  text(v, `${v.tr('qTitle', { n: t.n })} · ${v.tr(t.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, inner.x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', {
    k: s.score.right,
    n: s.score.total,
    s: s.score.streak,
  });
  if (wide)
    text(v, score, inner.x + inner.w, y + 14, {
      size: 12.5,
      color: v.th.muted,
      align: 'right',
    });
  else {
    y += 20;
    text(v, score, inner.x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 28;

  let qx = inner.x;
  let qw = inner.w;
  const matH = materialHeight(v, t, wide);
  if (wide) {
    const mw = Math.min(380, inner.w * 0.4);
    drawMaterial(v, { x: inner.x, y, w: mw, h: Math.min(inner.y + inner.h - y, matH) }, s);
    const ty = y + matH + 14;
    const th = Math.min(230, inner.y + inner.h - ty);
    if (th >= 120 && t.material.type !== 'story') {
      const tile = tileFor(t);
      drawTile(v, { x: inner.x, y: ty, w: Math.min(mw, 300), h: th }, tile.key, v.tr(tile.caption));
    }
    qx = inner.x + mw + 18;
    qw = inner.w - mw - 18;
  } else {
    const mh = matH;
    drawMaterial(v, { x: inner.x, y, w: inner.w, h: mh }, s);
    y += mh + 10;
  }
  let qy = y;
  qy +=
    paragraph(v, t.question[v.lang], qx, qy, qw, {
      size: wide ? 15 : 13.5,
      weight: 500,
      maxLines: 5,
    }) + 8;

  if (t.options) {
    text(v, v.tr('qHow'), qx, qy + 11, { size: 12.5, color: v.th.muted });
    qy += 20;
    const short = !wide && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));
    const rowH = v.compact ? 48 : 44;
    t.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort zeigen, sonst fehlt der Platz
      if (short && !selected && i !== t.answer) return;
      const correct = (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) && i === t.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x: qx, y: qy, w: qw, h: rowH };
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, {
        size: 14,
        weight: 700,
        align: 'center',
        base: 'middle',
        color: accent,
      });
      const size = t.monoOptions ? 12.5 : 13.5;
      const lines = wrap(v, o[v.lang], rr.w - 60, size, 400, !!t.monoOptions).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size, base: 'middle', mono: !!t.monoOptions }));
      if (correct)
        text(v, '✓', rr.x + rr.w - 16, rr.y + rr.h / 2, {
          size: 16,
          weight: 700,
          color: v.th.series[2]!,
          align: 'center',
          base: 'middle',
        });
      if (wrong)
        text(v, '✗', rr.x + rr.w - 16, rr.y + rr.h / 2, {
          size: 16,
          weight: 700,
          color: v.th.series[1]!,
          align: 'center',
          base: 'middle',
        });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      qy += rowH + 6;
    });
  } else {
    text(v, v.tr('qHowNum'), qx, qy + 11, {
      size: 12.5,
      color: v.th.muted,
    });
    qy += 24;
    if (s.answer.trim()) {
      text(
        v,
        v.tr('qYour', {
          a: s.answer.trim(),
        }),
        qx,
        qy + 12,
        { size: 15, weight: 700, mono: true },
      );
      qy += 26;
    }
  }

  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    qy += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, qy, qw, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
    if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
      const room = Math.max(40, inner.y + inner.h - qy);
      paragraph(v, t.solution[v.lang], qx, qy, qw, {
        size: wide ? 13.5 : 12.5,
        color: v.th.muted,
        maxLines: Math.max(2, Math.floor(room / 17)),
      });
    } else if (s.verdict === 'wrong') {
      paragraph(v, v.tr('qAgain'), qx, qy, qw, {
        size: 13,
        color: v.th.muted,
        maxLines: 2,
      });
    }
  }
  // Schmal: Bild unten, solange noch kein Lösungsweg dort steht
  const free = inner.y + inner.h - qy;
  if (!wide && !s.verdict && free >= 170 && t.material.type !== 'story') {
    const th = Math.min(190, free - 16);
    const tile = tileFor(t);
    drawTile(v, { x: inner.x, y: qy + 14, w: Math.min(inner.w, 250), h: th }, tile.key, v.tr(tile.caption));
  }
}
