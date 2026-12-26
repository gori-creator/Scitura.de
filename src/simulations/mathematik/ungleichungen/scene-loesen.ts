/**
 * Ansicht „Lösen“: beide Seiten als Geraden, Lösungsmenge am Zahlenstrahl mit
 * Randprobe (genau an, unter und über der Grenze) und die Umformungsschritte.
 */
import { roundRect, text, withAlpha, type Plot, type Rect } from '../../../sim-core';
import { cardRows, clamp, dot, endDot, exact, fit, font, num, numberLine, ray, sym, term, type View } from './common';
import { boundaryProbes, holds, inSolution, solve, steps, type Rel, type Solution } from './model';

export const X_RANGE: [number, number] = [-10, 10];

export const plotRegionLoesen = (W: number, H: number): Rect => ({ x: 0, y: 0, w: W, h: Math.round(H * (W < 560 ? 0.42 : 0.5)) });

/** Geraden im Koordinatensystem, Lösungsbereich als Streifen. */
export function drawLoesenPlot(v: View, plot: Plot, x: number, scanning: boolean): void {
  const { p, th } = v;
  const rel = p.rel as Rel;
  const f = (x0: number) => p.a * x0 + p.b;
  const g = (x0: number) => p.c * x0 + p.d;
  const sol = solve(p.a, p.b, p.c, p.d, rel);
  plot.begin();
  if (!v.veiled) {
    const band = (from: number, to: number) => plot.fillBetween(() => 1e4, () => -1e4, from, to, { fill: th.series[2]!, alpha: 0.12 });
    if (sol.kind === 'all') band(X_RANGE[0] - 1, X_RANGE[1] + 1);
    else if (sol.kind === 'bound') {
      if (sol.rel === 'lt' || sol.rel === 'le') band(X_RANGE[0] - 1, Math.min(sol.x, X_RANGE[1] + 1));
      else band(Math.max(sol.x, X_RANGE[0] - 1), X_RANGE[1] + 1);
    }
  }
  plot.grid({ minor: false });
  plot.axes();
  if (!v.veiled) {
    plot.fn(g, { color: th.series[1]!, width: 2.5 });
    plot.fn(f, { color: th.series[0]!, width: 2.5 });
    if (sol.kind === 'bound') {
      plot.vline(sol.x, { color: th.series[2]!, width: 1.5, dash: [5, 4] });
      plot.point(sol.x, f(sol.x), { color: th.series[2]!, radius: 5.5, hollow: !holds(f(sol.x), g(sol.x), rel) });
    }
    const ok = holds(f(x), g(x), rel);
    plot.segment([x, f(x)], [x, g(x)], { color: ok ? th.series[2]! : th.muted, width: 2, dash: [3, 3] });
    plot.point(x, g(x), { color: th.series[1]!, radius: 4.5 });
    if (scanning) plot.point(x, f(x), { color: th.series[0]!, radius: 6 });
  }
  plot.end();
}

/** Zahlenstrahl, der die Grenze sicher enthält. */
export function lineRange(sol: Solution): [number, number] {
  if (sol.kind !== 'bound' || Math.abs(sol.x) <= 9) return [-10, 10];
  const r = Math.ceil((Math.abs(sol.x) + 2) / 10) * 10;
  return [-r, r];
}

/** Umformungsschritte als Zeilen mit der Umformung daneben. */
export function stepRows(v: View): { t: string; note?: string; color: string; bold?: boolean; flip?: boolean }[] {
  const { p, th } = v;
  const rel = p.rel as Rel;
  const st = steps(p.a, p.b, p.c, p.d, rel);
  const xTerm = (k: number) => (k === 1 ? 'x' : k === -1 ? '−x' : `${num(v, k)}x`);
  const rows: ReturnType<typeof stepRows> = [{ t: `${term(v, p.a, p.b)} ${sym(rel)} ${term(v, p.c, p.d)}`, color: th.text, bold: true }];
  // Die Umformung steht in der Zeile, auf die sie angewendet wird.
  const note = (s: string) => (rows[rows.length - 1]!.note = s);
  if (p.c !== 0) {
    note(`| ${p.c > 0 ? `− ${xTerm(p.c)}` : `+ ${xTerm(-p.c)}`}`);
    rows.push({ t: `${term(v, st.k, p.b)} ${sym(rel)} ${num(v, p.d)}`, color: th.text });
  }
  if (st.k === 0) {
    rows.push({
      t: v.tr('allLine', { s: `${num(v, p.b)} ${sym(rel)} ${num(v, p.d)}`, w: v.tr(holds(p.b, p.d, rel) ? 'wTrue' : 'wFalse') }),
      color: th.text,
      bold: true,
    });
    return rows;
  }
  if (p.b !== 0) {
    note(`| ${p.b > 0 ? `− ${num(v, p.b)}` : `+ ${num(v, -p.b)}`}`);
    rows.push({ t: `${xTerm(st.k)} ${sym(rel)} ${num(v, st.m)}`, color: th.text });
  }
  if (st.k !== 1) {
    const q = st.m / st.k;
    note(`| : ${st.k < 0 ? `(${num(v, st.k)})` : num(v, st.k)}`);
    rows.push({ t: `x ${sym(st.rel)} ${exact(v, q)}`, color: st.flipped ? th.series[1]! : th.series[2]!, bold: true, flip: st.flipped });
  } else rows[rows.length - 1]!.color = th.series[2]!;
  return rows;
}

function drawSteps(v: View, r: Rect): void {
  const { g, th } = v;
  if (v.veiled) {
    cardRows(v, r, [
      { text: `${term(v, v.p.a, v.p.b)} ${sym(v.p.rel as Rel)} ${term(v, v.p.c, v.p.d)}`, weight: 800, scale: 1.3 },
      { text: v.tr('veil'), color: th.muted, weight: 500 },
    ], th.series[0]);
    return;
  }
  cardRows(v, r, [], th.series[0]);
  const rows = stepRows(v);
  const flipped = rows.some((x) => x.flip);
  const total = rows.length + (flipped ? 1 : 0);
  const lh = Math.min(v.fs * 2.1, (r.h - 12) / total);
  const size = clamp(lh * 0.6, 12, v.fs * 1.2);
  const y0 = r.y + (r.h - lh * total) / 2;
  const x = r.x + 14;
  const noteX = r.x + r.w - 14;
  rows.forEach((row, i) => {
    const y = y0 + lh * (i + 0.5);
    fit(v, row.t, x, y, r.w - 28 - (row.note ? 90 : 0), row.bold ? 800 : 600, size, row.color, 'left');
    if (row.note) text(g, row.note, noteX, y, { font: font(v, 700, size * 0.88), color: rows[i + 1]?.flip ? th.series[1]! : th.muted, align: 'right' });
  });
  if (flipped) {
    const y = y0 + lh * (rows.length + 0.5);
    fit(v, v.tr('flipNote'), x, y, r.w - 28, 800, size * 0.92, th.series[1]!, 'left');
  }
}

/** Randprobe: drei Zahlen an der Grenze, jede mit ✓ oder ✗. */
function drawProbes(v: View, r: Rect, sol: Solution): void {
  const { g, th, p } = v;
  const rel = p.rel as Rel;
  const probes = boundaryProbes(sol);
  const column = r.h > r.w * 0.55;
  const head = v.tr(sol.kind === 'bound' ? 'probeHead' : 'probeHeadAny');
  fit(v, head, r.x + r.w / 2, r.y + 9, r.w, 700, v.fs * 0.9, th.muted);
  const top = r.y + 20;
  const gap = 6;
  const w = column ? r.w : (r.w - 2 * gap) / 3;
  const h = column ? (r.h - 20 - 2 * gap) / 3 : r.h - 20;
  probes.forEach((pr, i) => {
    const x = r.x + (column ? 0 : i * (w + gap));
    const y = top + (column ? i * (h + gap) : 0);
    const col = pr.ok ? th.series[2]! : th.series[3]!;
    roundRect(g, x, y, w, h, 9);
    g.fillStyle = withAlpha(col, 0.13);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = sol.kind === 'bound' && i === 1 ? 2.6 : 1.2;
    g.stroke();
    const l = p.a * pr.x + p.b;
    const rr = p.c * pr.x + p.d;
    fit(v, `x = ${exact(v, pr.x, false)}  ${pr.ok ? '✓' : '✗'}`, x + w / 2, y + h * 0.33, w - 10, 800, Math.min(v.fs * 1.1, h * 0.34), th.text);
    // falsche Aussage durchgestrichen als Zeichen ≮ wäre schwer lesbar: Wort dazu
    fit(v, `${num(v, l)} ${sym(rel)} ${num(v, rr)}${pr.ok ? '' : ` ${v.tr('wFalseShort')}`}`, x + w / 2, y + h * 0.72, w - 8, 500, Math.min(v.fs * 0.9, h * 0.28), th.muted);
  });
}

export function drawLoesenBelow(v: View, t0: number, stamps: ReadonlySet<number>): void {
  const { g, th, p, W, H, fs } = v;
  const rel = p.rel as Rel;
  const sol = solve(p.a, p.b, p.c, p.d, rel);
  const top = plotRegionLoesen(W, H).h;
  const x0 = v.narrow ? 24 : 40;
  const x1 = W - (v.narrow ? 24 : 40);
  const ly = top + fs * (v.narrow ? 3.6 : 2.9);
  const label =
    v.veiled ? v.tr('solLabel') : sol.kind === 'all' ? v.tr('lineAll') : sol.kind === 'none' ? v.tr('lineNone') : v.tr('lineBound', { r: sym(sol.rel), v: exact(v, sol.x), in: v.tr(sol.rel === 'le' || sol.rel === 'ge' ? 'endIn' : 'endOut') });
  // am Handy in zwei Zeilen: erst die Menge, darunter die Bedeutung des Randpunkts
  const cut = v.narrow ? label.indexOf(' (') : -1;
  fit(v, cut < 0 ? label : label.slice(0, cut), W / 2, top + fs * 0.75, W - 20, 700, fs * 0.95, th.text);
  if (cut > 0) fit(v, label.slice(cut + 2, -1), W / 2, top + fs * 1.9, W - 20, 500, fs * 0.9, th.muted);
  const [lo, hi] = lineRange(sol);
  const axis = numberLine(v, x0, x1, ly, lo, hi);
  if (!v.veiled) {
    const col = th.series[2]!;
    if (sol.kind === 'all') ray(v, axis, ly, -1e9, 1e9, col);
    else if (sol.kind === 'bound') {
      const left = sol.rel === 'lt' || sol.rel === 'le';
      ray(v, axis, ly, left ? -1e9 : sol.x, left ? sol.x : 1e9, col);
      endDot(v, axis.X(sol.x), ly, sol.rel === 'le' || sol.rel === 'ge', col);
    }
    for (const k of stamps) {
      const value = k / 2;
      dot(v, axis.X(value), ly - fs * 0.85, fs * 0.22, inSolution(sol, value) ? th.series[2]! : th.series[3]!);
    }
    const ok = inSolution(sol, t0);
    g.fillStyle = ok ? th.series[0]! : th.muted;
    const tx = axis.X(clamp(t0, lo, hi));
    g.beginPath();
    g.moveTo(tx, ly - fs * 0.45);
    g.lineTo(tx - fs * 0.4, ly - fs * 1.15);
    g.lineTo(tx + fs * 0.4, ly - fs * 1.15);
    g.closePath();
    g.fill();
  }
  const y = ly + fs * 2.2;
  const rest = H - y - 8;
  if (v.veiled) return drawSteps(v, { x: 8, y, w: W - 16, h: rest });
  if (v.narrow) {
    const probes = clamp(rest * 0.34, 62, 90);
    drawSteps(v, { x: 8, y, w: W - 16, h: rest - probes - 6 });
    drawProbes(v, { x: 8, y: H - probes - 6, w: W - 16, h: probes }, sol);
  } else {
    const w = Math.round((W - 24) * 0.66);
    drawSteps(v, { x: 8, y, w, h: rest });
    drawProbes(v, { x: 16 + w, y, w: W - 24 - w, h: rest }, sol);
  }
}
