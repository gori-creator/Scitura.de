/** Ansicht „Üben“: Aufgabe mit Fotos, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, box, card, dot, line, mainColor, okColor, paragraph, polyline, say, text, warnColor, wrap, type View } from './common';
import { diode, moduleArt, wire } from './draw';
import type { Sketch } from './tasks';
import type { Task, Verdict } from './tasks';
import { photoGrid, type ImageKey } from './tiles';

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

export const scoreText = (v: Pick<View, 'lang'>, s: QuizState['score']): string =>
  say(v, `Richtig: ${s.right} von ${s.total}, in Folge: ${s.streak}`, `Correct: ${s.right} of ${s.total}, streak: ${s.streak}`);

/** Fotos der Aufgabe, danach Ergänzungen (ohne Doppelte). */
export function quizShots(v: Pick<View, 'lang'>, task: Task): { key: ImageKey; caption: string }[] {
  const extras: { key: ImageKey; caption: string }[] = [
    { key: 'gartenleuchte', caption: say(v, 'Gartenleuchte mit Zelle', 'garden light with cell') },
    { key: 'rechner', caption: say(v, 'Solar-Taschenrechner', 'solar calculator') },
    { key: 'automat', caption: say(v, 'Parkscheinautomat', 'parking meter') },
    { key: 'satellit', caption: say(v, 'Satellit', 'satellite') },
    { key: 'eauto', caption: say(v, 'E-Auto', 'electric car') },
  ];
  const seen = new Set<ImageKey>();
  return [...task.photos.map((p) => ({ key: p.key, caption: p.caption[v.lang] })), ...extras].filter((p) => !seen.has(p.key) && !!seen.add(p.key));
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const level = task.level === 'basic' ? say(v, 'Grundniveau', 'basic level') : say(v, 'erhöhtes Niveau', 'advanced level');
  line(v, `${say(v, 'Aufgabe', 'Task')} ${s.n} · ${level}`, x, y + 16, full, { size: wide ? 16 : 14, weight: 700, color: accent });
  y += 20;
  line(v, scoreText(v, s.score), x, y + 16, full, { size: 12, color: v.th.muted });
  y += 26;
  const bottom = c.y + c.h - 8;
  const side = Math.min(300, full * 0.38);
  const w = wide ? full - side - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13, weight: 500 }) + 8;
  if (task.options) {
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 12.5);
      const h = Math.max(36, lines.length * 16 + 10);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, `${say(v, 'Zahl eintragen', 'Enter a number')}${task.unit ? ` (${task.unit})` : ''}, ${say(v, 'dann „Prüfen“.', 'then “Check”.')}`, x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, say(v, `Deine Antwort: ${mine}`, `Your answer: ${mine}`), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const msg = ok ? say(v, '✓ Richtig!', '✓ Correct!') : bad ? say(v, '✗ Noch nicht richtig.', '✗ Not yet right.') : say(v, 'Bitte eine Antwort antippen oder eine Zahl eintragen.', 'Please tap an answer or enter a number.');
    y += paragraph(v, msg, x, y, w, { size: 14, weight: 700, color: ok ? okColor(v) : bad ? badColor(v) : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 12.5, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, say(v, 'Versuch es noch einmal.', 'Try once more.'), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  }
  const list = quizShots(v, task);
  const own = task.photos.length;
  if (wide) {
    const top = y + 6;
    if (bottom - top >= 120) {
      // Die Skizze nimmt den ganzen freien Platz; Ergänzungsfotos braucht es dann nicht.
      photoGrid(v, c.x + c.w - 12 - side, c.y + 56, side, bottom, list.slice(0, own), 230);
      bigSketch(v, { x, y: top, w, h: Math.min(330, bottom - top) }, task.sketch);
      return;
    }
    photoGrid(v, c.x + c.w - 12 - side, c.y + 56, side, bottom, list.slice(0, 4), 170);
    photoGrid(v, x, top, w, bottom, list.slice(4, 8), 240);
  } else {
    let top = y + 4;
    if (bottom - top >= 214) {
      const h = Math.min(230, bottom - top - 140);
      bigSketch(v, { x, y: top, w: full, h }, task.sketch);
      top += h + 8;
      photoGrid(v, x, top, full, bottom, list.slice(0, bottom - top >= 270 ? own : 2), 200);
      return;
    }
    photoGrid(v, x, top, full, bottom, list.slice(0, 4), 150);
  }
}

/** Skizze auf die freie Fläche vergrößern (höchstens 1,8-fach). */
function bigSketch(v: View, r: Rect, kind: Sketch): void {
  const f = Math.max(1, Math.min(1.8, r.h / 140, r.w / 260));
  v.g.save();
  v.g.translate(r.x, r.y);
  v.g.scale(f, f);
  sketch(v, { x: 0, y: 0, w: r.w / f, h: r.h / f }, kind);
  v.g.restore();
}

/** Skizze zum Thema der Aufgabe, ohne Zahlen und ohne die gefragte Größe zu zeigen. */
function sketch(v: View, r: Rect, kind: Sketch): void {
  box(v, r);
  const cy = r.y + r.h / 2;
  const x0 = r.x + 18;
  const x1 = r.x + r.w - 18;
  const soft = withAlpha(v.th.text, 0.45);
  const mid = (x0 + x1) / 2;
  const blue = mainColor(v);
  const sun = warnColor(v);
  const mod = (x: number, y: number, w: number, h: number, light = 0.7): void => moduleArt(v, { x, y, w, h }, { cols: 3, rows: 2, light });
  const rays = (x: number, y: number, n = 3): void => {
    for (let k = 0; k < n; k++) arrow(v, x + k * 14, y - 16, x + 14 + k * 14, y - 2, sun, 1.8);
  };
  if (kind === 'iu' || kind === 'resistor') {
    const left = x0 + 26;
    const top = r.y + 14;
    const bot = r.y + r.h - 18;
    polyline(v, [[left, top], [left, bot], [x1, bot]], v.th.text, 2);
    const pts = Array.from({ length: 41 }, (_, k) => {
      const t = k / 40;
      return [left + t * (x1 - left - 20), bot - (1 - t ** 10) * (bot - top - 14)] as [number, number];
    });
    polyline(v, pts, blue, 2.5);
    if (kind === 'resistor') polyline(v, [[left, bot], [left + (x1 - left) * 0.8, top + 10]], badColor(v), 1.8, [5, 4]);
    text(v, 'I', left - 10, top + 8, { size: 13, align: 'center' });
    text(v, 'U', x1, bot + 13, { size: 13, align: 'right' });
  } else if (kind === 'series' || kind === 'parallel') {
    const w = Math.min(58, (x1 - x0 - 60) / 3);
    const h = w * 0.6;
    if (kind === 'series') {
      for (let k = 0; k < 3; k++) {
        const x = mid - 1.5 * w - 18 + k * (w + 18);
        mod(x, cy - h / 2, w, h);
        if (k) wire(v, [[x - 18, cy], [x, cy]]);
      }
      wire(v, [[mid - 1.5 * w - 36, cy], [mid - 1.5 * w - 18, cy]]);
      wire(v, [[mid + 1.5 * w + 18, cy], [mid + 1.5 * w + 36, cy]]);
    } else {
      const hh = Math.min(h, (r.h - 30) / 2);
      for (let k = 0; k < 2; k++) {
        const y = r.y + 10 + k * (hh + 10);
        mod(mid - w / 2, y, w, hh);
        wire(v, [[mid - w, y + hh / 2], [mid - w / 2, y + hh / 2]]);
        wire(v, [[mid + w / 2, y + hh / 2], [mid + w, y + hh / 2]]);
      }
      wire(v, [[mid - w, r.y + 10 + hh / 2], [mid - w, r.y + 20 + hh * 1.5]]);
      wire(v, [[mid + w, r.y + 10 + hh / 2], [mid + w, r.y + 20 + hh * 1.5]]);
    }
  } else if (kind === 'light') {
    mod(mid - 50, cy - 8, 100, Math.min(54, r.h / 2 - 2));
    rays(mid - 40, cy - 12, 5);
  } else if (kind === 'energy') {
    mod(x0 + 6, cy - 22, 60, 44);
    arrow(v, x0 + 76, cy, mid + 20, cy, sun, 2.5);
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x1 - 34, cy, 22, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    polyline(v, [[x1 - 34, cy], [x1 - 34, cy - 14]], v.th.text, 2);
    polyline(v, [[x1 - 34, cy], [x1 - 22, cy + 6]], v.th.text, 2);
  } else if (kind === 'plug') {
    mod(x0 + 6, cy - 22, 60, 44);
    wire(v, [[x0 + 66, cy], [x1 - 46, cy]]);
    box(v, { x: x1 - 46, y: cy - 18, w: 34, h: 36 }, { stroke: v.th.text, width: 2 });
    dot(v, x1 - 35, cy, 2.5, v.th.text);
    dot(v, x1 - 23, cy, 2.5, v.th.text);
  } else if (kind === 'area') {
    mod(mid - 55, cy - 14, 110, Math.min(56, r.h / 2));
    rays(mid - 40, cy - 16, 4);
    text(v, 'A', mid + 66, cy + 12, { size: 14 });
  } else if (kind === 'angle') {
    const len = Math.min(120, x1 - x0 - 40);
    const bx = mid - len / 2;
    const by = r.y + r.h - 20;
    const tilt = 0.45;
    const ex = bx + len * Math.cos(tilt);
    const ey = by - len * Math.sin(tilt);
    polyline(v, [[bx, by], [ex, ey]], blue, 6);
    const mx = (bx + ex) / 2;
    const my = (by + ey) / 2;
    const L = Math.min(56, my - r.y - 14);
    polyline(v, [[mx, my], [mx - L * Math.sin(tilt), my - L * Math.cos(tilt)]], soft, 1.6, [5, 4]);
    arrow(v, mx + L * 0.55, my - L * 0.9, mx + 4, my - 6, sun, 2.2);
    text(v, 'θ', mx + 2, my - L * 0.66, { size: 14, align: 'center' });
  } else if (kind === 'shade') {
    const w = Math.min(56, (x1 - x0 - 30) / 3);
    for (let k = 0; k < 3; k++) {
      const x = mid - 1.5 * w - 12 + k * (w + 12);
      moduleArt(v, { x, y: cy - 28, w, h: 46 }, { cols: 3, rows: 3, light: 0.75, shade: () => (k === 2 ? 0.8 : 0) });
      diode(v, x + w / 2, cy + 36, false);
      wire(v, [[x, cy + 18], [x, cy + 36], [x + w / 2 - 6, cy + 36]]);
      wire(v, [[x + w / 2 + 6, cy + 36], [x + w, cy + 36], [x + w, cy + 18]]);
    }
  } else {
    // Haus mit Modul auf dem Dach, Strommast, Pfeile für Einspeisung und Bezug
    const hx = x0 + 12;
    polyline(v, [[hx - 6, cy - 4], [hx + 36, cy - 36], [hx + 78, cy - 4]], v.th.text, 2);
    box(v, { x: hx + 4, y: cy - 4, w: 64, h: 42 }, { stroke: v.th.text, width: 2 });
    polyline(v, [[hx + 42, cy - 37], [hx + 74, cy - 13]], blue, 6);
    rays(hx + 56, cy - 34, 2);
    const mx = x1 - 26;
    polyline(v, [[mx - 12, cy + 38], [mx, cy - 40], [mx + 12, cy + 38]], v.th.text, 2);
    polyline(v, [[mx - 18, cy - 22], [mx + 18, cy - 22]], v.th.text, 2);
    arrow(v, hx + 78, cy + 10, mx - 18, cy + 10, blue, 2);
    arrow(v, mx - 18, cy + 26, hx + 78, cy + 26, badColor(v), 2);
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 16, { size: 12.5, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
