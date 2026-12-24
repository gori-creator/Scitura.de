/** Ansicht „Üben“: Aufgabe mit Skizze, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, box, card, dot, hotColor, line, mainColor, okColor, paragraph, ring, segment, text, wrap, type View } from './common';
import { bandRect, chart, energyArrow, plotLine, scaleY, slots } from './parts';
import { photos, type ImageKey } from './tiles';
import { fermi } from './model';
import type { Task, Verdict } from './tasks';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

function figure(v: View, r: Rect, task: Task): void {
  const f = task.figure!;
  if (f.type === 'atoms') {
    const cols = Math.min(f.N, 10);
    const rows = Math.ceil(f.N / cols);
    const sp = Math.min((r.w - 10) / cols, (r.h - 30) / Math.max(rows, 2), 24);
    for (let i = 0; i < f.N; i++) {
      const x = r.x + r.w / 2 + ((i % cols) - (cols - 1) / 2) * sp;
      const y = r.y + r.h / 2 - 8 + (Math.floor(i / cols) - (rows - 1) / 2) * sp;
      dot(v, x, y, sp * 0.3, withAlpha(mainColor(v), 0.5));
      dot(v, x, y, 2, v.th.text);
    }
    text(v, v.tr('qAtoms', { n: f.N }), r.x + r.w / 2, r.y + r.h - 6, { size: 12.5, align: 'center', color: v.th.muted });
  } else if (f.type === 'bands') {
    const x = r.x + 30;
    const w = r.w - 56;
    const top = r.y + 4;
    const bottom = r.y + r.h - 4;
    const hi = f.kind === 'gap' ? Math.max(f.gap, 1.2) + 2 : 3;
    const Y = scaleY(-3, hi, top, bottom);
    energyArrow(v, r.x + 18, top, bottom, v.tr('energy'));
    const cols = Math.max(6, Math.floor(w / 13));
    if (f.kind === 'half') {
      bandRect(v, x, w, Y(-3), Y(2), mainColor(v));
      slots(v, x, w, Y(-3), Y(2), cols, 8, (_, j) => (j < 4 ? 'full' : 'none'));
    } else if (f.kind === 'overlap') {
      bandRect(v, x, w * 0.65, Y(-3), Y(0.5), mainColor(v));
      bandRect(v, x + w * 0.35, w * 0.65, Y(-0.5), Y(2.5), v.th.series[4]!);
      slots(v, x, w * 0.65, Y(-3), Y(0), Math.floor(cols * 0.65), 6, () => 'full');
      slots(v, x + w * 0.35, w * 0.65, Y(-0.5), Y(0), Math.floor(cols * 0.65), 1, () => 'full');
    } else {
      bandRect(v, x, w, Y(-3), Y(0), mainColor(v));
      slots(v, x, w, Y(-3), Y(0), cols, 5, () => 'full');
      bandRect(v, x, w, Y(f.gap), Y(f.gap + 1.5), v.th.series[4]!);
      const cx = x + w / 2;
      arrow(v, cx, (Y(0) + Y(f.gap)) / 2, cx, Y(f.gap) + 1, hotColor(v), 1.8);
      arrow(v, cx, (Y(0) + Y(f.gap)) / 2, cx, Y(0) - 1, hotColor(v), 1.8);
      text(v, `${v.fmt.fixed(f.gap, 2)} eV`, cx + 8, (Y(0) + Y(f.gap)) / 2 + 4, { size: 12.5, weight: 700, color: hotColor(v) });
    }
  } else if (f.type === 'step') {
    // Nur die Kurve bei 0 K und bei hoher Temperatur, ohne den gesuchten Punkt
    const ax = chart(v, r, { x: [-0.3, 0.3], y: [0, 1.05], xTicks: [-0.2, 0, 0.2], yTicks: [0, 0.5, 1], xLabel: v.tr('dEAxis'), yLabel: v.tr('fAxis'), xFormat: (t) => v.fmt.num(t, 1), yFormat: (t) => v.fmt.num(t, 1) });
    plotLine(v, ax, -0.3, 0.3, (x) => (x < 0 ? 1 : 0), v.th.muted, 1.4, [5, 4], 400);
    plotLine(v, ax, -0.3, 0.3, (x) => fermi(x, 1200), mainColor(v), 2.6);
    text(v, v.tr('qHot'), ax.area.x + ax.area.w, ax.area.y + 14, { size: 12, align: 'right', color: v.th.muted });
  } else if (f.type === 'photon') {
    const x = r.x + 30;
    const w = r.w - 40;
    const top = r.y + 4;
    const bottom = r.y + r.h - 4;
    const Y = scaleY(-1.5, f.gap + 1.5, top, bottom);
    energyArrow(v, r.x + 18, top, bottom, v.tr('energy'));
    bandRect(v, x, w, Y(-1.4), Y(0), mainColor(v));
    bandRect(v, x, w, Y(f.gap), Y(f.gap + 1.2), v.th.series[4]!);
    const cx = x + w * 0.3;
    segment(v, cx, Y(0), cx, Y(f.gap), v.th.text, 1.4, [3, 3]);
    text(v, 'E_g', cx + 6, (Y(0) + Y(f.gap)) / 2 + 4, { size: 13, weight: 700 });
    const g = v.g;
    g.save();
    g.strokeStyle = hotColor(v);
    g.lineWidth = 2.4;
    g.beginPath();
    const mid = (Y(0) + Y(f.gap)) / 2;
    for (let px = x + w * 0.5; px <= x + w - 8; px += 2) {
      const yy = mid + 6 * Math.sin((px - x) / 5);
      if (px === x + w * 0.5) g.moveTo(px, yy);
      else g.lineTo(px, yy);
    }
    g.stroke();
    g.restore();
    text(v, 'h·f', x + w - 4, mid - 12, { size: 12.5, weight: 700, color: hotColor(v), align: 'right' });
  } else if (f.type === 'field') {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const a = Math.min(r.w, r.h) * 0.22;
    for (let i = -2; i <= 2; i++) arrow(v, r.x + 8, cy + i * a * 0.8, r.x + 30, cy + i * a * 0.8, mainColor(v), 1.8);
    ring(v, cx, cy, a, v.th.text, 2);
    text(v, '?', cx, cy + 8, { size: 24, weight: 700, align: 'center', color: v.th.muted });
    text(v, 'B', r.x + 34, cy - 2 * a * 0.8 + 4, { size: 13, weight: 700, color: mainColor(v) });
  } else {
    // Drahtwicklung mit Thermometer
    const cx = r.x + r.w * 0.45;
    const cy = r.y + r.h / 2;
    for (let i = 0; i < 6; i++) {
      ring(v, cx - 45 + i * 16, cy, 18, v.th.series[3]!, 3);
    }
    segment(v, cx - 63, cy, cx - 80, cy, v.th.text, 2);
    segment(v, cx + 53, cy, cx + 70, cy, v.th.text, 2);
    text(v, `${f.T} K`, cx, cy + 40, { size: 13, weight: 700, align: 'center' });
  }
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 10;
  const full = c.w - 20;
  const band = v.compact ? 108 : Math.min(150, Math.max(96, r.h * 0.23));
  const bottom = c.y + c.h - band - 8;
  let y = c.y + 6;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700, color: accent });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  y += 24;
  const sideW = wide && task.figure ? Math.min(260, full * 0.36) : 0;
  const w = sideW ? full - sideW - 14 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 14.5 : 13, weight: 500 }) + 6;
  if (task.figure) {
    if (wide) figure(v, { x: c.x + c.w - 10 - sideW, y: c.y + 36, w: sideW, h: 240 }, task);
    else {
      // Am Handy nur, wenn darunter Platz für Antworten und Rückmeldung bleibt
      const need = task.options ? 250 : 110;
      const fh = Math.min(130, bottom - y - need);
      if (fh >= 56) {
        figure(v, { x, y, w: full, h: fh }, task);
        y += fh + 6;
      }
    }
  }
  const done = showSolution(s);
  if (task.options) {
    // Nach der Auflösung am Handy nur noch die eigene und die richtige Antwort
    task.options.forEach((o, i) => {
      if (done && v.compact && i !== task.answer && s.answer.trim() !== String(i + 1)) return;
      const lines = wrap(v, o[v.lang], w - 56, 12.5);
      const h = Math.max(v.compact ? 36 : 38, lines.length * 16 + 10);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, v.tr(task.unit ? 'qHowUnit' : 'qHowNum', { u: task.unit }), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: `${mine}${task.unit ? ` ${task.unit}` : ''}` }), x, y + 14, { size: 14, weight: 700 });
      y += 22;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, w, { size: 13.5, weight: 700, color: ok ? okColor(v) : bad ? badColor(v) : v.th.muted }) + 2;
    if (done) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 12.5, color: v.th.muted }) + 2;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 12.5, color: v.th.muted }) + 2;
  }
  if (!wide && !s.verdict) line(v, score, x, Math.min(bottom - 2, y + 14), full, { size: 12, color: v.th.muted });
  // Große Fotos zum Thema; bleibt viel Platz, wachsen sie bzw. stehen in zwei Reihen
  const end = c.y + c.h - 4;
  const list = [...new Set<ImageKey>([...task.photos, 'wafer', 'chip', 'kupfer'])];
  const free = end - y - 8;
  if (v.compact) {
    if (free > 250) {
      photos(v, x, end - 232, full, end - 120, list);
      photos(v, x, end - 112, full, end, list.slice(2));
    } else photos(v, x, Math.max(end - band, y + 4), full, end, list);
  } else {
    const h = Math.min(230, Math.max(band, free));
    photos(v, x, Math.max(y + 4, end - h), full, end, list.slice(0, free > 200 ? 3 : 4), 300);
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 15, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 30, mid + (k - (lines.length - 1) / 2) * 16, { size: 12.5, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
