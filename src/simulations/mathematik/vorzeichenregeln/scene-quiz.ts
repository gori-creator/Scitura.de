/** Ansicht „Üben“: Aufgabe, Antworten, Skizze zur Aufgabe und Fotos. */
import { drawArrowHead, drawCard, roundRect, text, textOn, withAlpha, type Rect } from '../../../sim-core';
import { kit, type Kit, type View } from './common';
import type { Figure, Task, Verdict } from './tasks';
import { drawStrip, fillTiles } from './tiles';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder dem zweiten Fehlversuch. */
export const showsSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === 'ok' || (s.verdict === 'no' && s.tries >= 2);

function figure(v: View, k: Kit, r: Rect, f: Figure): void {
  const { g, th } = v;
  const { n, font, colOf, fitText, numberCard } = k;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.025);
  g.fill();
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const S = Math.max(13, Math.min(22, Math.min(r.w / 14, r.h / 9)));
  if (f.kind === 'tafel') {
    const cs = Math.min((r.w - 16) / 3, (r.h - 16) / 3, 70);
    const x0 = cx - cs * 1.5;
    const y0 = cy - cs * 1.5;
    const head = ['', '+', '−'];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const x = x0 + j * cs;
        const y = y0 + i * cs;
        if (i === 0 && j === 0) {
          text(g, f.op, x + cs / 2, y + cs / 2, { font: font(800, cs * 0.5), color: th.muted });
          continue;
        }
        roundRect(g, x + 3, y + 3, cs - 6, cs - 6, 8);
        g.fillStyle = withAlpha(th.text, i && j ? 0.04 : 0.09);
        g.fill();
        text(g, i === 0 ? head[j]! : j === 0 ? head[i]! : '?', x + cs / 2, y + cs / 2 + 1, { font: font(800, cs * 0.45), color: i && j ? th.muted : th.text });
      }
    return;
  }
  if (f.kind === 'line') {
    const m = Math.max(16, ...f.marks.map((x) => Math.abs(x) + 4));
    const R = Math.ceil(m / 4) * 4;
    const x0 = r.x + 18;
    const x1 = r.x + r.w - 22;
    const px = (x: number) => x0 + ((x + R) / (2 * R)) * (x1 - x0);
    g.strokeStyle = th.axis;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0 - 6, cy);
    g.lineTo(x1 + 6, cy);
    g.stroke();
    drawArrowHead(g, x1 + 14, cy, 0, 9, th.axis);
    g.font = font(500, 12);
    const step = [1, 2, 4, 5, 8, 10, 20].find((s) => (s * (x1 - x0)) / (2 * R) > g.measureText(n(-R)).width + 8) ?? 20;
    for (let x = -R; x <= R; x++) {
      const big = x % step === 0;
      g.beginPath();
      g.moveTo(px(x), cy - (big ? 7 : 3));
      g.lineTo(px(x), cy + (big ? 7 : 3));
      g.lineWidth = x === 0 ? 2.5 : 1;
      g.stroke();
      if (big) text(g, n(x), px(x), cy + 20, { font: font(x === 0 ? 800 : 500, 12), color: x === 0 ? th.text : th.muted });
    }
    f.marks.forEach((x) => {
      k.dot(px(x), cy, 9, colOf(x));
      text(g, n(x), px(x), cy - 24, { font: font(800, S), color: colOf(x) });
    });
    return;
  }
  if (f.kind === 'scale') {
    const vals = [...f.marks, 0];
    const lo = Math.floor((Math.min(...vals) - 6) / 10) * 10;
    const hi = Math.ceil((Math.max(...vals) + 6) / 10) * 10;
    const top = r.y + 16;
    const bot = r.y + r.h - 16;
    const py = (t: number) => bot - ((t - lo) / (hi - lo)) * (bot - top);
    // je Messwert eine eigene Skala, damit sich keine Linien und Zahlen kreuzen
    const x = r.x + r.w * (f.marks.length > 1 ? 0.34 : 0.44);
    const gap = Math.min(90, r.w * 0.32);
    g.strokeStyle = withAlpha(th.series[0]!, 0.6);
    g.lineWidth = 1.5;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(x - 6, py(0));
    g.lineTo(r.x + r.w - 10, py(0));
    g.stroke();
    g.setLineDash([]);
    f.marks.forEach((t, i) => {
      const mx = x + i * gap;
      g.strokeStyle = th.axis;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(mx, top - 6);
      g.lineTo(mx, bot + 6);
      g.stroke();
      for (let tick = lo; tick <= hi; tick += 5) {
        g.beginPath();
        g.moveTo(mx - (tick % 10 ? 3 : 6), py(tick));
        g.lineTo(mx + (tick % 10 ? 3 : 6), py(tick));
        g.stroke();
      }
      k.dot(mx, py(t), 8, colOf(t));
      const label = `${n(t)} ${f.unit}`;
      g.font = font(800, 13);
      const w = g.measureText(label).width;
      g.fillStyle = th.bg;
      g.fillRect(mx + 12, py(t) - 10, w + 6, 20);
      text(g, label, mx + 15, py(t), { font: font(800, 13), color: colOf(t), align: 'left' });
    });
    for (let tick = lo; tick <= hi; tick += 10) text(g, `${n(tick)} ${f.unit}`, x - 12, py(tick), { font: font(tick === 0 ? 800 : 500, 12), color: tick === 0 ? th.series[0]! : th.muted, align: 'right' });
    return;
  }
  if (f.kind === 'cards') {
    const m = f.values.length;
    const cols = Math.min(m, 3);
    const rows = Math.ceil(m / cols);
    const cw = Math.min((r.w - 20 - (cols - 1) * 8) / cols, 92, ((r.h - 16 - (rows - 1) * 8) / rows) * 1.5);
    const ch = cw / 1.5;
    f.values.forEach((val, i) => {
      const inRow = i < (rows - 1) * cols ? cols : m - (rows - 1) * cols;
      const x = cx - (inRow * cw + (inRow - 1) * 8) / 2 + (i % cols) * (cw + 8);
      const y = cy - (rows * ch + (rows - 1) * 8) / 2 + Math.floor(i / cols) * (ch + 8);
      numberCard(x, y, cw, ch, `${val > 0 ? '+' : ''}${n(val)}${f.unit ? ` ${f.unit}` : ''}`, colOf(val));
      if (f.cross) {
        g.strokeStyle = th.series[3]!;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x + 8, y + ch - 8);
        g.lineTo(x + cw - 8, y + 8);
        g.stroke();
      }
    });
    return;
  }
  if (f.kind === 'signs') {
    // jedes Zeichen mit Nummer darunter
    const fs = Math.min(44, r.w / 8, r.h / 3);
    g.font = font(800, fs);
    const widths = f.parts.map((p) => g.measureText(p).width + (p === '(' || p === ')' ? 4 : fs * 0.45));
    let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
    let no = 0;
    f.parts.forEach((p, i) => {
      const w = widths[i]!;
      const isSign = i === 0 || i === 2 || i === 4;
      if (isSign) {
        no++;
        roundRect(g, x + 2, cy - fs * 0.65, w - 4, fs * 1.3, 8);
        g.fillStyle = withAlpha(th.series[3]!, 0.16);
        g.fill();
        g.beginPath();
        g.arc(x + w / 2, cy + fs * 0.65 + 18, 11, 0, Math.PI * 2);
        g.fillStyle = th.series[3]!;
        g.fill();
        text(g, String(no), x + w / 2, cy + fs * 0.65 + 19, { font: font(800, 13), color: textOn(th.series[3]!, th) });
      }
      text(g, p, x + w / 2, cy, { font: font(800, fs), color: th.text });
      x += w;
    });
    return;
  }
  if (f.kind === 'term') {
    fitText(f.text, cx, cy, r.w - 20, 800, Math.min(30, S * 1.6), th.text, 'center');
    return;
  }
  // Merkbild: ein blaues und ein rotes Plättchen heben sich auf
  const rad = Math.min(26, r.w / 8, r.h / 5);
  [-1, 1].forEach((side) => {
    const col = side < 0 ? th.series[0]! : th.series[1]!;
    g.beginPath();
    g.arc(cx + side * rad * 1.6, cy - rad * 0.5, rad, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
    text(g, side < 0 ? '+' : '−', cx + side * rad * 1.6, cy - rad * 0.5 + 1, { font: font(800, rad * 1.2), color: textOn(col, th) });
  });
  fitText(v.tr('pairZero'), cx, cy + rad * 1.3, r.w - 16, 800, 16, th.text, 'center');
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const { g, th } = v;
  const k = kit(v);
  const { font, fitText, paragraph, wrapLines } = k;
  const accent = th.series[0]!;
  const wide = r.w >= 560;
  const c: Rect = { x: 8, y: 8, w: r.w - 16, h: r.h - 16 };
  drawCard(g, c, th, accent);
  const x = c.x + 14;
  let y = c.y + 8;
  const level = task.level === 'basic' ? v.say('Grundniveau', 'basic') : v.say('erhöhtes Niveau', 'advanced');
  fitText(`${v.say('Aufgabe', 'Task')} ${s.n} · ${level}`, x, y + 12, c.w - 28, 700, wide ? 16.5 : 14.5, accent);
  const score = v.say(`${s.score.right} von ${s.score.total} richtig, Serie ${s.score.streak}`, `${s.score.right} of ${s.score.total} correct, streak ${s.score.streak}`);
  if (wide) text(g, score, c.x + c.w - 14, y + 12, { font: font(500, 13), color: th.muted, align: 'right' });
  else {
    y += 19;
    text(g, score, x, y + 12, { font: font(500, 12.5), color: th.muted, align: 'left' });
  }
  y += 30;
  const bottom = c.y + c.h - 10;
  const full = c.w - 28;
  const solved = showsSolution(s) && !v.veiled;
  // Breit: Frage und Antworten links, Skizze und Fotos rechts
  const w = wide ? Math.round(full * 0.6) : full;
  y += paragraph(task.question[v.lang], x, y, w, 600, wide ? 19 : 15, th.text) + (wide ? 16 : 8);

  if (task.options) {
    text(g, v.say('Tippe eine Antwort an, dann „Prüfen“.', 'Tap an answer, then “Check”.'), x, y + 7, { font: font(500, 12.5), color: th.muted, align: 'left' });
    y += 20;
    const size = wide ? 17 : 13.5;
    task.options.forEach((o, i) => {
      const lines = wrapLines(o[v.lang], w - 46, 500, size);
      const rect: Rect = { x, y, w, h: Math.max(wide ? 52 : 34, lines.length * Math.round(size * 1.38) + 10) };
      const chosen = s.answer === String(i + 1);
      const right = solved && task.answer === i + 1;
      const color = right ? th.series[2]! : chosen ? th.series[1]! : accent;
      roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
      g.fillStyle = withAlpha(color, chosen || right ? 0.22 : 0.08);
      g.fill();
      g.strokeStyle = chosen || right ? color : withAlpha(color, 0.5);
      g.lineWidth = chosen || right ? 2.5 : 1.2;
      g.stroke();
      const mid = rect.y + rect.h / 2;
      text(g, right ? '✓' : String(i + 1), rect.x + 14, mid + 1, { font: font(700, 13), color: th.text });
      const lh = Math.round(size * 1.38);
      lines.forEach((ln, j) => text(g, ln, rect.x + 34, mid - ((lines.length - 1) * lh) / 2 + j * lh + 1, { font: font(500, size), color: th.text, align: 'left' }));
      v.hit(`da:${i + 1}`, rect, o[v.lang]);
      y += rect.h + (wide ? 8 : 5);
    });
  } else {
    const rect: Rect = { x, y, w: Math.min(w, 340), h: 42 };
    roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
    g.fillStyle = withAlpha(accent, s.answer !== '' ? 0.22 : 0.08);
    g.fill();
    g.strokeStyle = withAlpha(accent, 0.6);
    g.lineWidth = 1.5;
    g.stroke();
    fitText(`${v.say('Deine Antwort', 'Your answer')}: ${s.answer === '' ? '…' : s.answer} ${task.unit}`, x + 12, y + 22, rect.w - 20, 700, 15, th.text);
    y += 48;
    y += paragraph(v.say('Zahl ins Feld unter der Bühne eintragen, dann „Prüfen“.', 'Enter the number in the field below, then “Check”.'), x, y, w, 500, 12.5, th.muted) + 6;
  }

  if (s.verdict === 'invalid') y += paragraph(v.say('Bitte eine ganze Zahl eintragen oder eine Antwort antippen.', 'Please enter a whole number or tap an answer.'), x, y, w, 700, 13, th.series[1]!) + 6;
  else if (s.verdict) {
    const msg =
      s.verdict === 'ok'
        ? v.say('✓ Richtig!', '✓ Correct!')
        : solved
          ? v.say('✗ Noch nicht. Hier die Lösung:', '✗ Not yet. Here is the solution:')
          : v.say('✗ Noch nicht. Versuch es noch einmal.', '✗ Not yet. Try once more.');
    y += paragraph(msg, x, y, w, 700, 14, th.text) + 4;
  }
  const info = solved ? task.solution[v.lang] : `${v.say('Tipp', 'Hint')}: ${task.tip[v.lang]}`;
  let size = wide ? 14 : 12.5;
  const height = () => wrapLines(info, w - 20, 500, size).length * Math.round(size * 1.38) + 12;
  while (solved && size > 12 && y + height() > bottom) size -= 0.5;
  if (solved || y + height() < bottom - (wide ? 0 : 110)) {
    const h = height();
    roundRect(g, x, y + 2, w, h, 8);
    g.fillStyle = withAlpha(th.text, th.dark ? (solved ? 0.12 : 0.07) : solved ? 0.06 : 0.035);
    g.fill();
    paragraph(info, x + 10, y + 8, w - 20, 500, size, solved ? th.text : th.muted);
    y += h + 8;
  }

  // Skizze und Fotos füllen den Rest
  if (wide) {
    // Skizze rechts oben; Fotos unter den Antworten, sonst unter der Skizze
    const area: Rect = { x: x + w + 14, y: c.y + 42, w: full - w - 14, h: bottom - (c.y + 42) };
    const below = bottom - y - 4;
    if (below >= 100) {
      figure(v, k, area, task.figure);
      const h = Math.min(170, below);
      drawStrip(v, { x, y: bottom - h, w, h }, task.tiles);
    } else {
      const fh = Math.min(area.h * 0.55, area.w * 1.1);
      figure(v, k, { ...area, h: fh }, task.figure);
      fillTiles(v, { x: area.x, y: area.y + fh + 8, w: area.w, h: area.h - fh - 8 }, task.tiles);
    }
    return;
  }
  const rest = bottom - y - 2;
  if (rest >= 190) {
    const th2 = Math.min(128, rest * 0.42);
    figure(v, k, { x, y: y + 2, w: full, h: rest - th2 - 8 }, task.figure);
    drawStrip(v, { x, y: bottom - th2, w: full, h: th2 }, task.tiles);
  } else if (rest >= 62) drawStrip(v, { x, y: y + 2 + Math.max(0, (rest - 140) / 2), w: full, h: Math.min(140, rest) }, task.tiles);
}
