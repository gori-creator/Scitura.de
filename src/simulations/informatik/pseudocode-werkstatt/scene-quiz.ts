/**
 * Ansicht „Üben“: Aufgabe mit Programm, Antworten zum Antippen
 * (oder Nummer eingeben) bzw. Zahl im Eingabefeld; nach dem Prüfen folgt
 * der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { drawCode, LINE_FACTOR } from './scene-code';
import type { CodeTask } from './tasks';

export interface QuizState {
  task: CodeTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

function drawMaterial(v: View, r: Rect, t: CodeTask): void {
  const lines = t.code.split('\n');
  drawCode(v, r, { lines, active: 0, error: 0, callLine: 0, size: 15 });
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
  const codeH = t.code.split('\n').length * 15 * LINE_FACTOR + 22;
  if (wide) {
    const mw = Math.min(440, inner.w * 0.46);
    drawMaterial(v, { x: inner.x, y, w: mw, h: Math.min(inner.y + inner.h - y, codeH) }, t);
    qx = inner.x + mw + 18;
    qw = inner.w - mw - 18;
  } else {
    const mh = Math.min(260, t.code.split('\n').length * 14 * LINE_FACTOR + 20);
    drawMaterial(v, { x: inner.x, y, w: inner.w, h: mh }, t);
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
    const rowH = v.compact ? 48 : 44;
    t.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = s.verdict === 'ok' && i === t.answer;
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
    const unit = t.unit ? ` (${t.unit[v.lang]})` : '';
    text(v, v.tr('qHowNum', { unit }), qx, qy + 11, {
      size: 12.5,
      color: v.th.muted,
    });
    qy += 24;
    if (s.answer.trim()) {
      text(
        v,
        v.tr('qYour', {
          a: s.answer.trim() + (t.unit ? ` ${t.unit[v.lang]}` : ''),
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
}
