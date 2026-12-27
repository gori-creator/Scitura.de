/** „Üben“: Aufgabenkarte mit Antwort, Skizze zu den Angaben und Lösungsweg. */
import { pointInPolygon, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { pondOutline, polygonArea } from './model';
import type { Sketch, Task } from './tasks';
import { badge, card, chip, label, marker, para, tone, wrap, type View } from './ui';

export interface QuizState {
  q: number;
  task: Task;
  answer: string;
  /** null: noch nicht geprüft; got null: Eingabe fehlt */
  verdict: { ok: boolean; got: number | null } | null;
  tries: number;
  level: 1 | 2;
}

export const showsSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => !!s.verdict && s.verdict.got !== null && (s.verdict.ok || s.tries >= 2);

function sketch(v: View, r: Rect, s: Sketch): void {
  const g = v.g;
  const th = v.th;
  const capH = 26;
  const side = Math.max(0, Math.min(r.w, r.h - capH));
  if (side < 50) return;
  const q: Rect = { x: r.x + (r.w - side) / 2, y: r.y, w: side, h: side };
  const rnd = seededRandom(77);
  const frame = () => {
    g.fillStyle = th.bg;
    g.fillRect(q.x, q.y, q.w, q.h);
    g.strokeStyle = th.axis;
    g.lineWidth = 2;
    g.strokeRect(q.x, q.y, q.w, q.h);
  };
  const dots = (pts: readonly (readonly [number, number, boolean])[], rad: number) => {
    for (const hit of [true, false]) {
      g.fillStyle = hit ? th.series[0]! : th.series[1]!;
      g.beginPath();
      for (const [x, y, h] of pts) if (h === hit) marker(g, q.x + x * q.w, q.y + (1 - y) * q.h, rad, hit);
      g.fill();
    }
  };
  const arc = () => {
    g.beginPath();
    g.moveTo(q.x, q.y + q.h);
    g.arc(q.x, q.y + q.h, q.w, -Math.PI / 2, 0);
    g.fillStyle = withAlpha(th.series[0]!, 0.09);
    g.fill();
    g.beginPath();
    g.arc(q.x, q.y + q.h, q.w, -Math.PI / 2, 0);
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.5;
    g.stroke();
  };
  /** `count` Zufallspunkte, davon genau `hits` Treffer (passend zum Anteil in der Aufgabe). */
  const matched = (count: number, hits: number, test: (x: number, y: number) => boolean): [number, number, boolean][] => {
    const want = [hits, count - hits];
    const out: [number, number, boolean][] = [];
    for (let i = 0; i < 20_000 && out.length < count; i++) {
      const x = 0.02 + rnd() * 0.96;
      const y = 0.02 + rnd() * 0.96;
      const hit = test(x, y);
      const slot = hit ? 0 : 1;
      if (!want[slot]) continue;
      want[slot]!--;
      out.push([x, y, hit]);
    }
    return out;
  };
  if (s.kind === 'quarter') {
    frame();
    arc();
    if (s.exact && s.k !== null) {
      // genau n Punkte, davon k im Kreis, ohne Überlappung
      const pts: [number, number, boolean][] = [];
      const want = [s.k, s.n - s.k];
      let guard = 0;
      while ((want[0]! > 0 || want[1]! > 0) && guard++ < 20_000) {
        const x = 0.04 + rnd() * 0.92;
        const y = 0.04 + rnd() * 0.92;
        const inside = x * x + y * y <= 1;
        const slot = inside ? 0 : 1;
        if (!want[slot] || Math.abs(Math.hypot(x, y) - 1) < 0.04) continue;
        if (pts.some(([a, b]) => Math.hypot(a - x, b - y) < 0.09)) continue;
        pts.push([x, y, inside]);
        want[slot]!--;
      }
      dots(pts, Math.max(3, side / 45));
    } else {
      const count = 180;
      const share = s.k === null ? null : s.k / s.n;
      const pts = matched(count, Math.round(count * (share ?? Math.PI / 4)), (x, y) => x * x + y * y <= 1);
      // ohne Trefferzahl (Gesuchtes) bleiben die Punkte grau
      if (share === null) {
        g.fillStyle = withAlpha(th.muted, 0.5);
        g.beginPath();
        for (const [x, y] of pts) marker(g, q.x + x * q.w, q.y + (1 - y) * q.h, Math.max(1.5, side / 110), true);
        g.fill();
        badge(v, '?', q.x + side * 0.4, q.y + side * 0.6, th.series[0]!, 18);
      } else dots(pts, Math.max(1.5, side / 110));
    }
  } else if (s.kind === 'pond') {
    const h = side * 0.8;
    const top = q.y + (side - h) / 2;
    g.fillStyle = tone(th.series[2]!, th.dark ? -0.35 : 0.4);
    g.fillRect(q.x, top, side, h);
    g.beginPath();
    // Teich so groß zeichnen, wie es zur Trefferzahl der Aufgabe passt
    const base = pondOutline(1);
    const grow = Math.min(1.25, Math.sqrt((s.share * 8000) / polygonArea(base)));
    const outline = base.map(([x, y]): [number, number] => [50 + (x - 48) * grow, 40 + (y - 41) * grow]);
    outline.forEach(([x, y], i) => {
      const px = q.x + (x / 100) * side;
      const py = top + h - (y / 80) * h;
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    });
    g.closePath();
    g.fillStyle = tone(th.series[0]!, 0.05);
    g.fill();
    g.strokeStyle = tone(th.series[3]!, 0.4);
    g.lineWidth = 3;
    g.stroke();
    for (const [x, y, inside] of matched(70, Math.round(70 * s.share), (x, y) => pointInPolygon(x * 100, y * 80, outline))) {
      g.beginPath();
      marker(g, q.x + x * side, top + h - y * h, Math.max(1.8, side / 90), inside);
      g.fillStyle = inside ? th.bg : th.series[1]!;
      g.fill();
    }
    badge(v, `${v.fmt.num(s.w, 0)} m`, q.x + side / 2, top + 1, th.muted, 12);
    badge(v, `${v.fmt.num(s.h, 0)} m`, q.x + 20, top + h / 2, th.muted, 12);
  } else if (s.kind === 'figure') {
    frame();
    g.beginPath();
    if (s.shape === 'triangle') {
      g.moveTo(q.x, q.y + side);
      g.lineTo(q.x + side, q.y + side);
      g.lineTo(q.x + side, q.y);
    } else if (s.shape === 'circle') {
      g.arc(q.x + side / 2, q.y + side / 2, side / 2, 0, Math.PI * 2);
    } else {
      g.moveTo(q.x, q.y + side);
      for (let i = 0; i <= 40; i++) g.lineTo(q.x + (i / 40) * side, q.y + side - (i / 40) ** 2 * side);
      g.lineTo(q.x + side, q.y + side);
    }
    g.closePath();
    g.fillStyle = withAlpha(th.series[4]!, 0.28);
    g.fill();
    g.strokeStyle = th.series[4]!;
    g.lineWidth = 2.5;
    g.stroke();
    badge(v, 'A = ?', q.x + side * (s.shape === 'circle' ? 0.5 : 0.7), q.y + side * (s.shape === 'circle' ? 0.5 : 0.78), th.series[4]!, 14);
    badge(v, `${v.fmt.num(s.side, 0)} cm`, q.x + side / 2, q.y + 12, th.muted, 12);
  } else if (s.kind === 'fullcircle') {
    frame();
    g.beginPath();
    g.arc(q.x + side / 2, q.y + side / 2, side / 2, 0, Math.PI * 2);
    g.fillStyle = withAlpha(th.series[0]!, 0.15);
    g.fill();
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.5;
    g.stroke();
    g.strokeStyle = th.series[2]!;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(q.x + side / 2, q.y + side / 2);
    g.lineTo(q.x + side, q.y + side / 2);
    g.stroke();
    g.setLineDash([]);
    badge(v, 'r = 1', q.x + side * 0.75, q.y + side / 2 - 16, th.series[2]!, 13);
    badge(v, '2', q.x + side / 2, q.y + side - 14, th.muted, 13);
  } else if (s.kind === 'needle') {
    frame();
    const gap = side / 4;
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2;
    for (let j = 1; j < 4; j++) {
      g.beginPath();
      g.moveTo(q.x, q.y + j * gap);
      g.lineTo(q.x + side, q.y + j * gap);
      g.stroke();
    }
    const len = (s.l / s.d) * gap;
    g.lineCap = 'round';
    // 12 Nadeln, davon so viele kreuzend wie in der Aufgabe
    const want = [Math.round(12 * s.share), 12 - Math.round(12 * s.share)];
    for (let i = 0; i < 2000 && want[0]! + want[1]! > 0; i++) {
      const cx = q.x + side * (0.12 + rnd() * 0.76);
      const cy = q.y + side * (0.12 + rnd() * 0.72);
      const a = rnd() * Math.PI;
      const hx = (Math.cos(a) * len) / 2;
      const hy = (Math.sin(a) * len) / 2;
      const cross = Math.floor((cy - Math.abs(hy) - q.y) / gap) !== Math.floor((cy + Math.abs(hy) - q.y) / gap);
      // Grenzfälle auslassen: Ob eine Nadel kreuzt, soll man deutlich sehen
      const unclear = [cy - Math.abs(hy), cy + Math.abs(hy)].some((y) => Math.abs((y - q.y) / gap - Math.round((y - q.y) / gap)) * gap < 5);
      if (unclear) continue;
      const slot = cross ? 0 : 1;
      if (!want[slot]) continue;
      want[slot]!--;
      g.strokeStyle = cross ? th.series[1]! : th.muted;
      g.lineWidth = cross ? 4 : 2.5;
      g.beginPath();
      g.moveTo(cx - hx, cy - hy);
      g.lineTo(cx + hx, cy + hy);
      g.stroke();
    }
    badge(v, `d = ${v.fmt.num(s.d, 0)} cm, l = ${v.fmt.num(s.l, 1)} cm`, q.x + side / 2, q.y + side - 14, th.muted, 12, side);
  } else if (s.kind === 'widths') {
    frame();
    for (const [row, width, text] of [
      [0.3, 0.8, `n = ${v.fmt.num(s.from, 0)}`],
      [0.72, 0.8 / s.to, 'n = ?'],
    ] as const) {
      const y = q.y + side * row;
      g.fillStyle = withAlpha(th.series[0]!, 0.3);
      g.fillRect(q.x + side * (0.5 - width / 2), y - 14, side * width, 28);
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(q.x + side / 2, y - 20);
      g.lineTo(q.x + side / 2, y + 20);
      g.stroke();
      label(v, text, q.x + side / 2, y - 26, side - 8, { size: 14, weight: 700, align: 'center' });
    }
  } else if (s.kind === 'clusters') {
    frame();
    arc();
    const pts: [number, number, boolean][] = [];
    for (let i = 0; i < 120; i++) {
      const x = s.good ? rnd() : rnd() ** 2.2;
      const y = s.good ? rnd() : rnd() ** 2.2;
      pts.push([x, y, x * x + y * y <= 1]);
    }
    dots(pts, Math.max(1.8, side / 80));
  } else {
    // Würfel mit eingeschriebener Kugel
    const d = side * 0.22;
    const a = side - d;
    g.strokeStyle = th.axis;
    g.lineWidth = 1.8;
    g.strokeRect(q.x, q.y + d, a, a);
    g.strokeRect(q.x + d, q.y, a, a);
    for (const [px, py] of [[0, d], [a, d], [0, d + a], [a, d + a]] as const) {
      g.beginPath();
      g.moveTo(q.x + px, q.y + py);
      g.lineTo(q.x + px + d, q.y + py - d);
      g.stroke();
    }
    const cx = q.x + side / 2;
    const cy = q.y + side / 2;
    const rad = a / 2;
    const grad = g.createRadialGradient(cx - rad * 0.35, cy - rad * 0.4, rad * 0.05, cx, cy, Math.max(0.1, rad));
    grad.addColorStop(0, withAlpha(th.series[0]!, 0.2));
    grad.addColorStop(1, withAlpha(th.series[0]!, 0.6));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fill();
  }
  label(v, s.caption[v.lang], r.x + r.w / 2, q.y + side + 19, r.w, { size: 13.5, weight: 700, align: 'center' });
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const th = v.th;
  const inner = card(v, r, v.say(`Aufgabe ${s.q}`, `Task ${s.q}`), th.series[0]);
  label(v, s.level === 1 ? v.say('Grundlagen', 'basics') : v.say('erweitert', 'advanced'), r.x + r.w - 12, r.y + 22, r.w * 0.4, { size: 12.5, color: th.muted, align: 'right' });
  const wide = !v.compact;
  const sideW = wide ? inner.w * 0.46 : 0;
  const w = inner.w - sideW - (wide ? 16 : 0);
  const x = inner.x;
  const bottom = inner.y + inner.h;
  let y = inner.y;
  y += para(v, task.question[v.lang], x, y, w, { size: v.compact ? 14.5 : 16, weight: 500, maxLines: 9 }) + 10;
  const shown = showsSolution(s);
  const chosen = (i: number) => s.answer.trim() === String(i + 1);
  if (task.options) {
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 20, 13);
      const h = Math.max(38, lines.length * 17 + 14);
      const right = shown && task.answer === i + 1;
      const color = right ? th.series[2]! : chosen(i) ? th.series[1]! : th.series[0]!;
      const rect: Rect = { x, y, w, h };
      chip(v, rect, '', color, { active: chosen(i) || right, id: `ans:${i + 1}`, aria: o[v.lang] });
      lines.forEach((ln, k) => label(v, k === 0 && right ? `✓ ${ln}` : ln, x + w / 2, y + h / 2 - ((lines.length - 1) * 17) / 2 + k * 17 + 4.5, w - 12, { size: 13, weight: right || chosen(i) ? 700 : 500, align: 'center' }));
      y += h + 6;
    });
  } else {
    const rect: Rect = { x, y, w: Math.max(0, Math.min(w, 340)), h: 40 };
    chip(v, rect, '', th.series[0]!, { active: s.answer !== '' });
    label(v, `${v.say('Deine Antwort', 'Your answer')}: ${s.answer === '' ? '…' : s.answer} ${task.unit[v.lang]}`, x + 12, y + 25, rect.w - 20, { size: 14, weight: 700 });
    y += 48;
  }
  if (wide) sketch(v, { x: x + w + 16, y: inner.y, w: sideW, h: inner.h }, task.sketch);
  if (!s.verdict) {
    y += para(v, task.options ? v.say('Antwort antippen, dann „Prüfen“.', 'Tap an answer, then “Check”.') : v.say('Zahl unter der Bühne eintragen, dann „Prüfen“.', 'Enter the number below, then “Check”.'), x, y, w, { size: 13, color: th.muted }) + 8;
  } else {
    const msg = s.verdict.got === null
      ? v.say('Deine Antwort fehlt noch.', 'Your answer is still missing.')
      : s.verdict.ok
        ? v.say('✓ Richtig!', '✓ Correct!')
        : shown
          ? v.say('✗ Noch nicht. So geht es:', '✗ Not yet. Here is how:')
          : v.say(`✗ Noch nicht. Tipp: ${task.hint.de}`, `✗ Not yet. Hint: ${task.hint.en}`);
    y += para(v, msg, x, y + 4, w, { size: 14, weight: 700, color: s.verdict.ok ? th.series[2]! : th.series[1]! }) + 10;
    if (shown) {
      const size = 13.5;
      const lines = task.solution.flatMap((l) => wrap(v, l[v.lang], w - 20, size));
      const lh = Math.min(20, Math.max(14, (bottom - y - 12) / Math.max(1, lines.length)));
      v.g.fillStyle = withAlpha(th.series[2]!, 0.1);
      v.g.fillRect(x, y, w, lines.length * lh + 10);
      lines.forEach((ln, i) => label(v, ln, x + 10, y + 6 + (i + 0.75) * lh, w - 20, { size }));
      y += lines.length * lh + 16;
    }
  }
  // Handy: Skizze unter der Aufgabe, wenn Platz bleibt
  if (!wide && bottom - y > 100) sketch(v, { x, y: y + 4, w, h: Math.min(bottom - y - 4, 300) }, task.sketch);
}
