/** Ansicht „Üben“: Aufgabe, Antworten, Skizze (ohne Lösung) und passende Fotos. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, ball, box, line, mark, paragraph, segment, text, wrap, type View } from './common';
import { cloth, rod, sketchIn } from './rod';
import type { ChargeTask, TaskKind } from './tasks';
import { drawTile, photos, type ImageKey } from './tiles';

export type Verdict = 'ok' | 'wrong' | 'invalid';

export interface QuizState {
  n: number;
  task: ChargeTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  veiled: boolean;
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen, nie im Aufgabenmodus. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries' | 'veiled'>): boolean =>
  !s.veiled && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));

/** Zur Aufgabenart passende Fotos; sie dürfen die Antwort nicht verraten. */
export const QUIZ_PHOTOS: Record<TaskKind, readonly ImageKey[]> = {
  sign: ['sphere', 'bandgenerator'],
  F: ['drehwaage'],
  rub: ['kamm', 'pullover'],
  r2: ['drehwaage', 'sphere'],
  skop: ['electroscope', 'goldfolie'],
  Fr: ['drehwaage'],
  balloon: ['balloon', 'schnipsel'],
  count: ['bandgenerator'],
  storm: ['storm', 'blitz'],
  q3: ['bandgenerator', 'drehwaage'],
  thunder: ['blitz', 'storm'],
  induct: ['sphere', 'erdung'],
};

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  box(v, c, { stroke: accent, width: 1.5 });
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const score = v.tr('quizScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  text(v, `${v.tr('quizTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'quizBasic' : 'quizAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700, color: accent });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 30;
  y += paragraph(v, task.text[v.lang], x, y, full, { size: wide ? 16 : 14, weight: 500 }) + 8;
  if (task.choices) {
    y += paragraph(v, v.tr('quizHow'), x, y, full, { size: 12, color: v.th.muted }) + 4;
    task.choices.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], full - 58, 13);
      const h = Math.max(38, lines.length * 17 + 10);
      option(v, { x, y, w: full, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, v.tr('quizHowNum', { u: task.unit }), x, y, full, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('quizYour', { a: `${mine}${mine.includes(task.unit) ? '' : ` ${task.unit}`}` }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const symbol = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, symbol + v.tr(ok ? 'quizOk' : bad ? 'quizNo' : 'quizBad'), x, y, full, { size: 14, weight: 700, color: ok ? v.th.series[2]! : bad ? v.th.series[1]! : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, full, { size: 13.5, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, v.tr('quizAgain'), x, y, full, { size: 13, color: v.th.muted }) + 4;
  }
  // Skizze und Fotos füllen den Rest der Karte
  const free = c.y + c.h - 10 - y;
  if (free < 60) return;
  const list = QUIZ_PHOTOS[task.kind].map((key) => ({ key, caption: v.tr(`ph_${key}`) }));
  if (wide) {
    const sw = Math.round(full * 0.52);
    drawSketch(v, { x, y: y + 6, w: sw, h: free - 6 }, task);
    photos(v, { x: x + sw + 8, y: y + 6, w: full - sw - 8, h: free - 6 }, list, 290);
  } else if (free >= 250) {
    const sh = Math.round(free * 0.52);
    drawSketch(v, { x, y: y + 4, w: full, h: sh - 4 }, task);
    photos(v, { x, y: y + sh + 8, w: full, h: free - sh - 8 }, list, 240);
  } else if (free >= 120) drawSketch(v, { x, y: y + 4, w: full, h: free - 4 }, task);
  else drawTile(v, { x, y: y + 4, w: full, h: free - 4 }, list[0]!.key);
}

/** Skizze zur Aufgabe: zeigt nur, was im Text steht, nie die Lösung. */
function drawSketch(v: View, r: Rect, t: ChargeTask): void {
  const s = t.sketch;
  box(v, r);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.max(10, Math.min(24, r.h * 0.12, r.w * 0.06));
  const label = (str: string, x: number, y: number) => text(v, str, x, y, { size: 13.5, weight: 700, align: 'center' });
  /** Zwei Kugeln mit Abstandsmaß. */
  const pair = (y: number, gap: number, a: string, b: string, dist: string, q1 = 0, q2 = 0, unknown = false) => {
    const x1 = cx - gap / 2;
    const x2 = cx + gap / 2;
    ball(v, x1, y, R, q1, unknown);
    ball(v, x2, y, R, q2, unknown);
    if (a) label(a, x1, y + R + 16);
    if (b) label(b, x2, y + R + 16);
    if (dist) {
      segment(v, x1, y - R - 8, x2, y - R - 8, v.th.muted, 1, [4, 3]);
      label(dist, cx, y - R - 13);
    }
  };
  const gap = Math.min(r.w * 0.55, 240);
  const fmt = (x: number) => v.fmt.num(x, 1);
  switch (t.kind) {
    case 'sign':
      pair(cy, gap, '', '', '', s.q1, s.q2);
      break;
    case 'F':
      pair(cy, gap, `${fmt(s.q1!)} µC`, `${fmt(s.q2!)} µC`, `r = ${fmt(s.r!)} cm`, 1, 1, true);
      label('F = ?', cx, cy + 5);
      break;
    case 'Fr':
      pair(cy, gap, `${fmt(s.q1!)} µC`, `${fmt(s.q2!)} µC`, 'r = ?', 1, 1);
      label(`F = ${fmt(s.F!)} N`, cx, cy + 5);
      break;
    case 'r2': {
      const d = Math.min(gap / s.factor!, r.w * 0.2);
      pair(r.y + r.h * 0.28, Math.max(2 * R + 12, d), '', '', 'r', 1, 1);
      label(`${fmt(s.F!)} N`, cx + Math.max(2 * R + 12, d) / 2 + R + 34, r.y + r.h * 0.28 + 4);
      pair(r.y + r.h * 0.72, Math.max(2 * R + 12, d) * s.factor!, '', '', `${s.factor}·r`, 1, 1);
      label('? N', cx, r.y + r.h * 0.72 + 4);
      break;
    }
    case 'q3':
      pair(cy, gap, 'Q₁', 'Q₂', '', 1, -1);
      label(`F₀ = ${fmt(s.F!)} N`, cx, cy + 5);
      label(v.lang === 'de' ? 'vorher' : 'before', cx, cy - R - 20);
      break;
    case 'rub': {
      const w = Math.min(r.w * 0.42, 190);
      rod(v, { x: cx - w - 10, y: cy - 12, w, h: 24 }, s.rod!);
      cloth(v, { x: cx + 20, y: cy - Math.min(60, r.h * 0.3), w: Math.min(r.w * 0.34, 130), h: Math.min(120, r.h * 0.6) }, s.cloth!);
      label(v.tr(`mat_${s.rod}`), cx - 10 - w / 2, cy + 34);
      label(v.tr(`mat_${s.cloth}`), cx + 20 + Math.min(r.w * 0.34, 130) / 2, Math.min(r.y + r.h - 8, cy + r.h * 0.3 + 20));
      break;
    }
    case 'skop': {
      sketchIn(v, { x: cx - r.w * 0.22, y: r.y + 8, w: r.w * 0.44, h: r.h - 16 }, 'electroscope');
      const w = Math.min(r.w * 0.24, 110);
      rod(v, { x: r.x + 10, y: r.y + r.h * 0.14, w, h: 18 }, 'pvc');
      label('?', r.x + 10 + w / 2, r.y + r.h * 0.14 + 36);
      break;
    }
    case 'balloon': {
      segment(v, cx + r.w * 0.18, r.y + 14, cx + r.w * 0.18, r.y + r.h - 14, v.th.muted, 8);
      sketchIn(v, { x: cx - r.w * 0.3, y: cy - r.h * 0.34, w: r.w * 0.45, h: r.h * 0.68 }, 'balloon');
      label('?', cx + r.w * 0.3, cy);
      break;
    }
    case 'storm':
    case 'thunder': {
      sketchIn(v, { x: r.x + r.w * 0.04, y: r.y + 6, w: r.w * 0.55, h: r.h - 14 }, 'blitz');
      sketchIn(v, { x: r.x + r.w * 0.64, y: cy - r.h * 0.2, w: r.w * 0.32, h: r.h * 0.5 }, 'house');
      if (t.kind === 'thunder') {
        arrow(v, r.x + r.w * 0.42, cy - 4, r.x + r.w * 0.64, cy - 4, v.th.muted, 2);
        label(`Δt = ${s.seconds} s`, r.x + r.w * 0.53, cy - 14);
        label(v.lang === 'de' ? '? km' : '? km', r.x + r.w * 0.53, cy + 20);
      }
      break;
    }
    case 'count': {
      const w = Math.min(r.w * 0.7, 300);
      rod(v, { x: cx - w / 2, y: cy - 16, w, h: 32 }, 'pvc');
      for (let k = 0; k < 8; k++) mark(v, cx - w / 2 + 24 + (k * (w - 48)) / 7, cy, -1, 7);
      label('Q = ?', cx, cy + 40);
      break;
    }
    case 'induct': {
      const w = Math.min(r.w * 0.34, 150);
      rod(v, { x: cx - w - 24, y: cy - 12, w, h: 24 }, s.sign! > 0 ? 'glass' : 'pvc');
      for (let k = 0; k < 4; k++) mark(v, cx - w - 10 + (k * (w - 28)) / 3, cy, s.sign!, 7);
      ball(v, cx + 40, cy, Math.min(r.h * 0.3, 50), 0, true);
      label(v.tr('sphere'), cx + 40, cy + Math.min(r.h * 0.3, 50) + 18);
      break;
    }
  }
}

function option(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i + 1 === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
