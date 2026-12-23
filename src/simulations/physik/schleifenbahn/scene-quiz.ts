/** Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, dot, line, mainColor, okColor, paragraph, segment, text, wrap, type View } from './common';
import { configurations, PLANETS, relativeMotion } from './model';
import { legend, orbitMap, ring, sunDisc } from './parts';
import { earthColor, planetColor } from './scene-sonne';
import type { Figure, Task, Verdict } from './tasks';
import { photos, type ImageKey } from './tiles';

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

/** Draufsicht ohne Namen an den Punkten: Sonne, Erde unten, Planet in der gefragten Stellung. */
function figure(v: View, r: Rect, f: Figure): void {
  const p = f.inner ? PLANETS.venus : PLANETS.mars;
  const legendH = 19;
  const inner: Rect = { x: r.x, y: r.y, w: r.w, h: r.h - legendH };
  const map = orbitMap(inner, Math.max(1, p.a) * 1.1, 6);
  const c = configurations(p).find((x) => x.id === f.config)!;
  const sense = f.inner ? 1 : -1;
  const ang = -Math.PI / 2 + (sense * relativeMotion(p) * c.tau * Math.PI) / 180;
  const E: [number, number] = [map.cx, map.cy + map.s];
  const P: [number, number] = [map.cx + p.a * map.s * Math.cos(ang), map.cy - p.a * map.s * Math.sin(ang)];
  ring(v, map.cx, map.cy, map.s, withAlpha(earthColor(v), 0.5), 1.2);
  ring(v, map.cx, map.cy, p.a * map.s, withAlpha(planetColor(v), 0.55), 1.2);
  segment(v, E[0], E[1], P[0], P[1], planetColor(v), 1.4, [5, 4]);
  segment(v, E[0], E[1], map.cx, map.cy, withAlpha(v.th.series[3]!, 0.8), 1.2);
  sunDisc(v, map.cx, map.cy, 6);
  dot(v, E[0], E[1], 6, earthColor(v));
  dot(v, P[0], P[1], 5.5, planetColor(v));
  legend(v, r.x + 4, r.y + r.h - legendH + 2, r.w - 8, [
    { label: v.tr('lSun'), color: v.th.series[3]! },
    { label: v.tr('lEarth'), color: earthColor(v) },
    { label: v.tr('lPlanet'), color: planetColor(v) },
  ]);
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
  const sideW = wide && task.figure ? Math.min(310, full * 0.4) : 0;
  const w = sideW ? full - sideW - 14 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 14.5 : 13, weight: 500 }) + 6;
  if (task.figure) {
    if (wide) figure(v, { x: c.x + c.w - 10 - sideW, y: c.y + 34, w: sideW, h: Math.max(160, Math.min(280, bottom - c.y - 40)) }, task.figure);
    else {
      const fh = Math.min(170, bottom - y - 220);
      figure(v, { x, y, w: full, h: Math.max(110, fh) }, task.figure);
      y += Math.max(110, fh) + 4;
    }
  }
  const done = showSolution(s);
  if (task.options) {
    // Nach der Auflösung am Handy nur noch die eigene und die richtige Antwort, damit alles Platz hat
    task.options.forEach((o, i) => {
      if (done && v.compact && i !== task.answer && s.answer.trim() !== String(i + 1)) return;
      const lines = wrap(v, o[v.lang], w - 56, 12.5);
      const h = Math.max(v.compact ? 36 : 34, lines.length * 16 + 10);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, v.tr(task.unit ? 'qHowUnit' : 'qHowNum', { u: unitText(v, task.unit) }), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
    const raw = s.answer.trim();
    const mine = v.lang === 'de' ? raw.replace('.', ',') : raw.replace(',', '.');
    if (mine) {
      text(v, v.tr('qYour', { a: `${mine.replace(/^-/, '−')}${['°', '″'].includes(task.unit) ? task.unit : ` ${unitText(v, task.unit)}`}` }), x, y + 14, { size: 14, weight: 700 });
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
  // Fotos zum Thema; bleibt viel Platz, wachsen sie bzw. stehen in zwei Reihen
  const end = c.y + c.h - 4;
  const list = [...new Set<ImageKey>([...task.photos, 'teleskop', 'sonne', 'erde'])];
  const free = end - y - 8;
  if (v.compact) {
    if (free > 250) {
      photos(v, x, end - 232, full, end - 120, list);
      photos(v, x, end - 112, full, end, list.slice(2));
    } else photos(v, x, Math.max(end - band, y + 4), full, end, list);
  } else {
    const h = Math.min(280, Math.max(band, free));
    photos(v, x, Math.max(y + 4, end - h), full, end, list.slice(0, 4), 260);
  }
}

/** Einheit in der Sprache der Oberfläche. */
export const unitText = (v: View, unit: string): string => (unit === 'Mio. km' ? v.tr('unitMkm') : unit);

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
