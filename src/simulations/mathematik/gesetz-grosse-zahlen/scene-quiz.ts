/** Skizzen zu den Aufgaben: zeigen genau die Angaben, Gesuchtes als „?“. */
import { textOn, withAlpha, type Rect } from '../../../sim-core';
import { sumWays } from './model';
import { drawPiece } from './scene-table';
import type { Figure } from './tasks';
import { box, chart, coinMark, drawDie, label, line, para, ticks, type View } from './ui';

export function drawFigure(v: View, r: Rect, f: Figure, solved: boolean): void {
  const th = v.th;
  const cx = r.x + r.w / 2;
  if (r.w < 20 || r.h < 20) return;
  if (f.kind === 'object') {
    const size = Math.min(r.w * 0.45, r.h - 34);
    drawPiece(v, f.exp, cx, r.y + (r.h - 30) / 2, size * (f.exp === 'tack' ? 0.8 : 1), f.exp === 'die' ? f.face - 1 : f.exp === 'coin' ? 1 : 0);
    label(v, `${v.fmt.num(f.n, 0)} ${v.say('Würfe', 'throws')}`, cx, r.y + r.h - 8, r.w, { size: 17, weight: 800, align: 'center' });
    return;
  }
  if (f.kind === 'curve') {
    const total = f.history.length;
    const h = f.history[f.mark - 1]!;
    const around = f.history.slice(Math.floor(total * 0.05));
    let lo = Math.floor((Math.min(...around, h) - 0.03) * 10) / 10;
    let hi = Math.ceil((Math.max(...around, h) + 0.03) * 10) / 10;
    lo = Math.max(0, lo);
    hi = Math.min(1, hi);
    const step = hi - lo > 0.45 ? 0.1 : 0.05;
    const yTicks: number[] = [];
    for (let t = lo; t <= hi + 1e-9; t += step) yTicks.push(Math.round(t * 100) / 100);
    const a = chart(v, r, { x: [0, total], y: [lo, hi], xTicks: ticks(total, 5).filter((t) => t <= total), yTicks, left: 34 });
    line(v, a, f.history.map((y, i): [number, number] => [i + 1, y]), th.series[0]!, 2);
    line(v, a, [[f.mark, lo], [f.mark, hi]], th.series[4]!, 2, [5, 4]);
    if (f.p !== null && solved) line(v, a, [[0, f.p], [total, f.p]], th.series[2]!, 2, [7, 5]);
    const text = solved ? `h ≈ ${v.fmt.num(h, 3)}` : 'h = ?';
    const x = Math.min(a.X(f.mark), r.x + r.w - 46);
    box(v, { x: x - 42, y: a.plot.y, w: 84, h: 20 }, 6, th.bg, th.series[4]!);
    label(v, text, x, a.plot.y + 14.5, 80, { size: 13, weight: 800, align: 'center' });
    return;
  }
  if (f.kind === 'rows') {
    // Hohe Fläche: Name und Zahlen oben, darunter ein breiter Balken
    const tall = (r.h - 4) / f.rows.length >= 90;
    const rh = tall ? Math.min(118, (r.h - 4) / f.rows.length) : Math.min(58, (r.h - 4) / f.rows.length);
    const y0 = r.y + (r.h - rh * f.rows.length) / 2;
    f.rows.forEach((row, i) => {
      const y = y0 + i * rh;
      box(v, { x: r.x, y: y + 3, w: r.w, h: rh - 6 }, 9, th.bg, withAlpha(th.text, 0.16));
      if (tall) {
        const bar: Rect = { x: r.x + 12, y: y + rh * 0.54, w: r.w - 24, h: rh * 0.26 };
        label(v, row.name[v.lang], bar.x, y + rh * 0.36, r.w * 0.44, { size: 15, weight: 700 });
        label(v, `${row.k === null ? '?' : v.fmt.num(row.k, 0)} ${v.say('von', 'of')} ${v.fmt.num(row.n, 0)}`, bar.x + bar.w, y + rh * 0.36, r.w * 0.5, { size: 17, weight: 800, align: 'right' });
        box(v, bar, 8, withAlpha(th.muted, 0.2));
        if (row.k !== null) box(v, { ...bar, w: (bar.w * row.k) / row.n }, 8, th.series[0]!);
        else label(v, '?', bar.x + bar.w / 2, bar.y + bar.h / 2 + 6, bar.w, { size: 17, weight: 800, align: 'center' });
        return;
      }
      const mid = y + rh / 2 + 4.5;
      label(v, row.name[v.lang], r.x + 10, mid, r.w * 0.28, { size: 13, weight: 700 });
      const text = `${row.k === null ? '?' : v.fmt.num(row.k, 0)} ${v.say('von', 'of')} ${v.fmt.num(row.n, 0)}`;
      label(v, text, r.x + r.w - 10, mid, r.w * 0.34, { size: 15, weight: 800, align: 'right' });
      const bx = r.x + r.w * 0.34;
      const bw = r.w * 0.28;
      box(v, { x: bx, y: y + rh / 2 - 6, w: bw, h: 12 }, 6, withAlpha(th.muted, 0.2));
      if (row.k !== null) box(v, { x: bx, y: y + rh / 2 - 6, w: (bw * row.k) / row.n, h: 12 }, 6, th.series[0]!);
      else label(v, '?', bx + bw / 2, mid, bw, { size: 12, weight: 800, align: 'center' });
    });
    return;
  }
  if (f.kind === 'coins') {
    const n = f.seq.length + 1;
    // Hohe Fläche: mehrere Zeilen, dafür größere Münzen
    const cols = r.h > r.w * 0.9 && n > 6 ? Math.ceil(n / Math.ceil(n / 4)) : n;
    const lines = Math.ceil(n / cols);
    const rad = Math.min(24, (r.w - 6) / cols / 2.25, r.h / (lines * 2.3 + 1));
    const step = rad * 2.25;
    const x0 = cx - (step * cols) / 2 + step / 2;
    const y0 = r.y + r.h / 2 - 8 - ((lines - 1) * step) / 2;
    const at = (i: number): [number, number] => [x0 + (i % cols) * step, y0 + Math.floor(i / cols) * step];
    f.seq.forEach((c, i) => coinMark(v, ...at(i), rad, c === 1));
    const [qx, qy] = at(n - 1);
    box(v, { x: qx - rad, y: qy - rad, w: rad * 2, h: rad * 2 }, rad, th.bg, th.text, 2);
    label(v, '?', qx, qy + rad * 0.4, rad * 2, { size: Math.max(12, rad), weight: 800, align: 'center' });
    label(v, v.say('K = Kopf, Z = Zahl', 'H = heads, T = tails'), cx, y0 + (lines - 1) * step + rad + 22, r.w, { size: 12, color: th.muted, align: 'center' });
    return;
  }
  if (f.kind === 'bars') {
    const k = f.counts[0]!;
    const max = Math.max(k, f.expected) * 1.25;
    const base = r.y + r.h - 22;
    const span = Math.max(10, r.h - 46);
    const bw = Math.min(90, r.w * 0.28);
    const items: [number, string, string][] = [
      [f.expected, v.say('erwartet', 'expected'), th.series[2]!],
      [k, v.say('gezählt', 'counted'), th.series[1]!],
    ];
    items.forEach(([val, name, color], i) => {
      const x = cx + (i ? 10 : -bw - 10);
      box(v, { x, y: base - (span * val) / max, w: bw, h: (span * val) / max }, 5, color);
      label(v, v.fmt.num(val, 0), x + bw / 2, base - (span * val) / max - 5, bw, { size: 15, weight: 800, align: 'center' });
      label(v, name, x + bw / 2, base + 16, bw + 14, { size: 12.5, color: th.muted, align: 'center' });
    });
    drawDie(v, r.x + Math.min(30, r.w * 0.09), r.y + r.h / 2, Math.min(40, r.w * 0.12, r.h * 0.4), 6);
    return;
  }
  if (f.kind === 'grid') {
    const cell = Math.max(3, Math.min(r.w / 7, r.h / 7));
    const x0 = cx - cell * 3.5;
    const y0 = r.y + (r.h - cell * 7) / 2;
    for (let i = 1; i <= 6; i++) {
      drawDie(v, x0 + i * cell + cell / 2, y0 + cell / 2, cell * 0.76, i, 0, false);
      drawDie(v, x0 + cell / 2, y0 + i * cell + cell / 2, cell * 0.76, i, 0, false);
      for (let j = 1; j <= 6; j++) {
        const hit = solved && i + j === f.s;
        box(v, { x: x0 + j * cell + 1, y: y0 + i * cell + 1, w: cell - 2, h: cell - 2 }, 3, hit ? th.series[4]! : withAlpha(th.muted, 0.14));
        if (cell >= 13) label(v, String(i + j), x0 + j * cell + cell / 2, y0 + i * cell + cell / 2 + 4, cell, { size: Math.min(13, cell * 0.55), color: hit ? textOn(th.series[4]!, th) : th.text, align: 'center' });
      }
    }
    if (r.w / 2 - cell * 3.5 > 40 && solved) label(v, `${sumWays(f.s)}/36`, x0 + cell * 7 + 6, y0 + cell * 4, r.w / 2 - cell * 3.5 - 6, { size: 15, weight: 800 });
    return;
  }
  if (f.kind === 'hospital') {
    const each = (r.w - 10) / 2;
    [
      { n: f.small, name: v.say('klein', 'small') },
      { n: f.large, name: v.say('groß', 'large') },
    ].forEach((hos, i) => {
      const x = r.x + i * (each + 10);
      box(v, { x, y: r.y, w: each, h: r.h }, 10, th.bg, withAlpha(th.text, 0.18));
      label(v, `${hos.name}: ${hos.n} ${v.say('am Tag', 'a day')}`, x + each / 2, r.y + 17, each - 8, { size: 13, weight: 800, align: 'center' });
      const area = { w: each - 14, h: r.h - 30 };
      let cell = Math.min(20, Math.sqrt((area.w * area.h) / hos.n));
      while (cell > 3 && Math.floor(area.w / cell) * Math.floor(area.h / cell) < hos.n) cell -= 0.5;
      const cols = Math.max(1, Math.floor(area.w / cell));
      const rows = Math.ceil(hos.n / cols);
      for (let k = 0; k < hos.n; k++) {
        v.g.fillStyle = withAlpha(th.series[3]!, 0.8);
        v.g.beginPath();
        v.g.arc(x + (each - cols * cell) / 2 + (k % cols) * cell + cell / 2, r.y + 24 + (area.h - rows * cell) / 2 + Math.floor(k / cols) * cell + cell / 2, Math.max(1, cell * 0.36), 0, Math.PI * 2);
        v.g.fill();
      }
    });
    return;
  }
  // Trichter um 0,5
  const max = f.n * 1.15;
  const span = Math.min(0.5, f.half * 3);
  const a = chart(v, { ...r, h: r.h - 20 }, { x: [0, max], y: [0.5 - span, 0.5 + span], xTicks: f.ask === 'n' && !solved ? [0] : [0, f.n], yTicks: [0.5], yFmt: () => '50 %', left: 40 });
  for (const sign of [1, -1]) line(v, a, Array.from({ length: 101 }, (_, i): [number, number] => [Math.max(1, (max * i) / 100), 0.5 + sign / Math.sqrt(Math.max(1, (max * i) / 100))]), th.series[2]!, 2.2);
  line(v, a, [[0, 0.5], [max, 0.5]], th.axis, 1.4, [6, 5]);
  line(v, a, [[f.n, 0.5 - f.half], [f.n, 0.5 + f.half]], th.series[4]!, 4);
  const half = f.ask === 'half' && !solved ? '?' : `${v.fmt.num(f.half * 100, 1)} %`;
  const n = f.ask === 'n' && !solved ? '?' : v.fmt.num(f.n, 0);
  para(v, v.say(`Bei n = ${n}: ± ${half}`, `At n = ${n}: ± ${half}`), r.x, r.y + r.h - 19, r.w, { size: 13.5, weight: 800, align: 'center' });
}
