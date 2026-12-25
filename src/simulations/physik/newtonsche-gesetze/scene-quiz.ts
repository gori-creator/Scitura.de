/** Ansicht „Üben“: Aufgabe, Antwort antippen oder eintragen, Skizze und Fotos dazu. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, line, paragraph, text, wrap, type View } from './common';
import { taskLevel, type NewtonTask, type TaskKind } from './model';
import { drawTile, gallery, type ImageKey } from './tiles';

export interface QuizState {
  n: number;
  task: NewtonTask;
  answer: string;
  verdict: boolean | null;
  bad: boolean;
  tries: number;
  score: { right: number; all: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen, nie im Aufgabenmodus. */
export const showSolution = (verdict: boolean | null, tries: number, veiled: boolean): boolean => !veiled && (verdict === true || (verdict === false && tries >= 2));

/** Zu jeder Aufgabenart passende Fotos (keine Lösung darin ablesbar). */
export const QUIZ_PHOTOS: Record<TaskKind, ImageKey[]> = {
  a: ['schubkarre', 'wagen', 'fahrrad', 'auto'],
  F: ['auto', 'zug', 'schubkarre', 'fahrrad'],
  law: ['wagen', 'boot', 'station', 'gedeck'],
  m: ['wagen', 'kraftmesser', 'rollbrett', 'piece'],
  lift: ['cabin', 'scales', 'station'],
  rope: ['cart', 'pulley', 'piece', 'gate'],
  brake: ['auto', 'gurt', 'zug', 'fahrrad'],
  push: ['rollbrett', 'boot', 'rollstuhl', 'fussball'],
  pair: ['rollbrett', 'station', 'boot', 'kraftmesser'],
  rocket: ['rakete', 'start', 'station'],
  fric: ['crate', 'warehouse', 'schubkarre', 'eis'],
};

/** Stichwörter in Begriffsfragen: Das passende Foto kommt zuerst. */
const SUBJECTS: readonly (readonly [RegExp, readonly ImageKey[]])[] = [
  [/Apfel/, ['apfel', 'gedeck']],
  [/Lampe/, ['lampe', 'kraftmesser']],
  [/Gehen/, ['countryside', 'fahrrad']],
  [/Bus/, ['haltegriff', 'zug']],
  [/Tischtuch/, ['gedeck', 'apfel']],
  [/Einkaufswagen/, ['wagen', 'schubkarre']],
  [/gleiche Wagen/, ['cart', 'kraftmesser']],
  [/Rennwagen|100 km/, ['auto', 'countryside']],
  [/Raumschiff|Raumsonde/, ['station', 'start']],
  [/Rakete/, ['start', 'rakete']],
  [/Boot/, ['boot', 'fussball']],
  [/Beckenrand|Gewehr/, ['boot', 'rollbrett']],
  [/Rollbrett/, ['rollbrett', 'rollstuhl']],
  [/Traktor/, ['gespann', 'schubkarre']],
  [/actio/, ['boot', 'rollbrett']],
];

/** Fotos zur Aufgabe: zuerst zum Thema der Frage, sonst zur Aufgabenart. */
export function quizPhotos(task: NewtonTask): ImageKey[] {
  if (task.options) {
    const hit = SUBJECTS.find(([re]) => re.test(task.text.de));
    // mit Fotos zur Aufgabenart auffüllen, ohne Doppelte
    if (hit) return [...new Set([...hit[1], ...QUIZ_PHOTOS[task.kind]])].slice(0, 4);
  }
  return QUIZ_PHOTOS[task.kind];
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const basic = taskLevel(s.n) === 'basic';
  const accent = basic ? v.th.series[0]! : v.th.series[4]!;
  box(v, c, { stroke: accent, width: 1.5 });
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.all, s: s.score.streak });
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(basic ? 'qBasic' : 'qAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700, color: accent });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 28;
  const bottom = c.y + c.h - 8;
  const sideW = wide ? Math.min(340, full * 0.4) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, nb(task.text[v.lang]), x, y, w, { size: wide ? 16 : 14, weight: 500 }) + 8;
  if (task.options) {
    y += paragraph(v, v.tr('qHowTap'), x, y, w, { size: 12, color: v.th.muted }) + 4;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(38, lines.length * 17 + 10);
      option(v, { x, y, w, h }, lines, o[v.lang], i + 1, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, task.unit ? v.tr('qHowNum', { u: task.unit }) : v.tr('qHow'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: `${mine}${task.unit && !mine.includes(task.unit) ? `\u00A0${task.unit}` : ''}` }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.bad) y += paragraph(v, v.tr('qBad'), x, y, w, { size: 13, weight: 700, color: v.th.muted }) + 4;
  if (s.verdict !== null) {
    const ok = s.verdict;
    y += paragraph(v, `${ok ? '✓' : '✗'} ${v.tr(ok ? 'qOk' : 'qNo')}`, x, y, w, { size: 15, weight: 700, color: ok ? v.th.series[2]! : v.th.series[1]! }) + 4;
    if (showSolution(s.verdict, s.tries, v.veiled)) y += paragraph(v, `${v.tr('qSol')}: ${nb(task.solution[v.lang])}`, x, y, w, { size: 13, color: v.th.muted }) + 4;
    else if (!ok) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  const keys = quizPhotos(task);
  const list = keys.map((key) => ({ key, caption: v.tr(`ph_${key}`) }));
  if (wide) {
    // Rechts: Skizze oder großes Foto, darunter über die ganze Breite die übrigen
    const sh = Math.min(230, (bottom - c.y - 40) * 0.52);
    const side: Rect = { x: c.x + c.w - 12 - sideW, y: c.y + 38, w: sideW, h: sh };
    if (!sketch(v, side, task)) drawTile(v, side, keys[0]!, v.tr(`ph_${keys[0]}`));
    const top = Math.max(y + 8, side.y + side.h + 8);
    gallery(v, { x, y: top, w: full, h: bottom - top }, list.slice(1), 320);
  } else if (bottom - y > 60) {
    const h = bottom - y - 4;
    const withSketch = h >= 250;
    if (withSketch) {
      const side: Rect = { x, y: y + 4, w: full, h: Math.min(170, h * 0.45) };
      if (!sketch(v, side, task)) drawTile(v, side, keys[0]!, v.tr(`ph_${keys[0]}`));
      const top = side.y + side.h + 8;
      gallery(v, { x, y: top, w: full, h: bottom - top }, list.slice(1), 260);
    } else gallery(v, { x, y: y + 4, w: full, h }, list, 260);
  }
}

/** Geschützte Leerzeichen zwischen Zahl und Einheit. */
export const nb = (s: string): string => s.replace(/(\d) (kg|g|N|kN|m\/s²|m\/s|km\/h|m|s)(?![\p{L}])/gu, '$1\u00A0$2').replace(/(g|μ) = /g, '$1\u00A0=\u00A0');

/** Skizze zur Rechenaufgabe: Körper mit Kraftpfeilen ohne Zahlen. Gibt `false`, wenn es keine passende gibt. */
function sketch(v: View, r: Rect, task: NewtonTask): boolean {
  const k = task.kind;
  if (task.options || k === 'rope') return false;
  const g = v.g;
  const th = v.th;
  box(v, r);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const u = Math.min(r.w / 260, r.h / 160);
  const block = (x: number, y: number, w: number, h: number, label: string) => {
    box(v, { x, y, w, h }, { fill: withAlpha(th.series[0]!, 0.25), stroke: th.text });
    text(v, label, x + w / 2, y + h / 2 + 1, { size: 13, weight: 700, align: 'center', base: 'middle' });
  };
  const floor = (y: number) => {
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(r.x + 16, y);
    g.lineTo(r.x + r.w - 16, y);
    g.stroke();
  };
  const F = th.series[1]!;
  if (k === 'rocket' || k === 'lift') {
    const h = 56 * u;
    block(cx - 28 * u, cy - h / 2, 56 * u, h, 'm');
    arrow(v, cx - 10 * u, cy - h / 2 - 2, 0, -38 * u, F);
    arrow(v, cx + 10 * u, cy + h / 2 + 2, 0, 38 * u, th.muted);
    text(v, k === 'rocket' ? 'F' : 'F_N', cx - 16 * u, cy - h / 2 - 22 * u, { size: 14, weight: 700, color: F, align: 'right' });
    text(v, 'F_G', cx + 18 * u, cy + h / 2 + 30 * u, { size: 14, weight: 700, color: th.muted });
    return true;
  }
  const gy = cy + 34 * u;
  floor(gy);
  if (k === 'push') {
    block(cx - 74 * u, gy - 44 * u, 56 * u, 44 * u, 'm₁');
    block(cx + 18 * u, gy - 44 * u, 56 * u, 44 * u, 'm₂');
    arrow(v, cx - 46 * u, gy - 62 * u, -46 * u, 0, F);
    arrow(v, cx + 46 * u, gy - 62 * u, 46 * u, 0, F);
    text(v, 'F', cx - 68 * u, gy - 72 * u, { size: 14, weight: 700, color: F, align: 'center' });
    text(v, 'F', cx + 68 * u, gy - 72 * u, { size: 14, weight: 700, color: F, align: 'center' });
    return true;
  }
  block(cx - 34 * u, gy - 50 * u, 68 * u, 50 * u, 'm');
  if (k === 'brake') {
    arrow(v, cx - 6 * u, gy - 68 * u, 62 * u, 0, th.series[2]!);
    text(v, 'v', cx + 24 * u, gy - 76 * u, { size: 14, weight: 700, color: th.series[2]!, align: 'center' });
    arrow(v, cx - 36 * u, gy - 26 * u, -56 * u, 0, F);
    text(v, 'F', cx - 64 * u, gy - 36 * u, { size: 14, weight: 700, color: F, align: 'center' });
  } else {
    arrow(v, cx - 98 * u, gy - 26 * u, 62 * u, 0, F);
    text(v, 'F', cx - 68 * u, gy - 36 * u, { size: 14, weight: 700, color: F, align: 'center' });
    if (k === 'fric') {
      // Reibung am Boden, gegen die Bewegungsrichtung
      arrow(v, cx + 16 * u, gy + 12 * u, -58 * u, 0, th.muted);
      text(v, 'F_R', cx + 34 * u, gy + 17 * u, { size: 14, weight: 700, color: th.muted, align: 'center' });
    }
    text(v, 'a', cx + 6 * u, gy - 68 * u, { size: 14, weight: 700, color: th.series[2]!, align: 'center' });
    arrow(v, cx - 26 * u, gy - 60 * u, 52 * u, 0, th.series[2]!);
  }
  return true;
}

function option(v: View, rr: Rect, lines: string[], label: string, num: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(num);
  const correct = showSolution(s.verdict, s.tries, v.veiled) && num === s.task.answer;
  const wrong = s.verdict === false && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(num), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${num}`, rr, `${num}: ${label}`);
}
