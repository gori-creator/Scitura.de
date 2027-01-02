/** Artenzahl: Probeflächen auswerfen, zählen, Kurve Punkt für Punkt zusammensetzen. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, curve, fit, frame, handle, label, legend, lineIcon, split, T, type PanelView } from '../../../sim-core/bio';
import { ball, grass, pal } from './draw';
import { foundSpecies, plotSpecies, POOL, readTimes, speciesModel, T_MAX } from './model';

function plot(v: PanelView, r: Rect, species: readonly number[], seed: number): void {
  const g = v.g;
  const p = pal(v.th);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  const gr = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  gr.addColorStop(0, p.soil);
  gr.addColorStop(1, p.humus);
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, r.h);
  const q = seededRandom(70 + seed);
  g.globalAlpha = 0.55;
  for (let i = 0; i < 22; i++) grass(g, p.leaf, r.x + q() * r.w, r.y + 8 + q() * r.h, Math.min(9, r.w * 0.08), 0, 4);
  g.globalAlpha = 1;
  const n = species.length;
  if (n) {
    const cols = Math.max(3, Math.ceil(Math.sqrt(n)));
    const rows = Math.max(3, Math.ceil(n / cols));
    const cw = (r.w - 8) / cols;
    const ch = (r.h - 8) / rows;
    const rad = Math.min(cw, ch) * 0.47;
    species.forEach((k, i) => {
      const x = r.x + 4 + (i % cols) * cw + cw / 2 + (q() - 0.5) * Math.max(0, cw - 2 * rad);
      const y = r.y + 4 + Math.floor(i / cols) * ch + ch / 2 + (q() - 0.5) * Math.max(0, ch - 2 * rad);
      ball(g, x, y, rad, v.th.series[(k - 1) % 6]!);
      label(v, String(k), x, y + 0.5, { size: Math.min(13, Math.max(8.5, rad * 1.05)), weight: 700, align: 'center', color: '#ffffff' });
    });
  }
  g.restore();
  // Rahmen der Probefläche
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.strokeStyle = p.straw;
  g.lineWidth = 2.5;
  g.stroke();
}

export function drawCount(v: PanelView, r: Rect, t: number, plots: number, marks: string, model: boolean, set: (t: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.58);
  card(v, a);
  const y0 = cardTitle(v, a, T(v, `Probeflächen im Jahr ${t}`, `Sample plots in year ${t}`));
  const found = foundSpecies(t, plots);
  const listCols = f.narrow ? 20 : 15;
  const listRows = Math.ceil(POOL / listCols);
  const cell = Math.min(20, (a.w - 24) / listCols);
  const listH = listRows * cell + 24;
  const area: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - y0 - listH - 12 };
  // Aufteilung, bei der die Quadrate am größten werden
  let best = { cols: 1, s: 0 };
  for (let cols = 1; cols <= plots; cols++) {
    const s = Math.min((area.w - (cols - 1) * 8) / cols, (area.h - (Math.ceil(plots / cols) - 1) * 8) / Math.ceil(plots / cols));
    if (s > best.s) best = { cols, s };
  }
  const { cols, s } = best;
  const rows = Math.ceil(plots / cols);
  const oy = area.y + (area.h - rows * s - (rows - 1) * 8) / 2;
  for (let i = 0; i < plots; i++) {
    const inRow = Math.floor(i / cols) === rows - 1 ? plots - (rows - 1) * cols : cols;
    const ox = area.x + (area.w - inRow * s - (inRow - 1) * 8) / 2;
    plot(v, { x: ox + (i % cols) * (s + 8), y: oy + Math.floor(i / cols) * (s + 8), w: s, h: s }, plotSpecies(t, i), i);
  }
  const head = v.hide ? T(v, 'Gefundene Arten: ?', 'Species found: ?') : T(v, `Gefundene Arten: ${found.length}`, `Species found: ${found.length}`);
  const ly = a.y + a.h - listH - 4;
  label(v, head, a.x + 14, ly + 8, { size: 13.5, weight: 650 });
  const lx = a.x + (a.w - listCols * cell) / 2;
  for (let k = 1; k <= POOL; k++) {
    const x = lx + ((k - 1) % listCols) * cell;
    const y = ly + 20 + Math.floor((k - 1) / listCols) * cell;
    const on = !v.hide && found.includes(k);
    roundRect(g, x + 1, y + 1, cell - 2, cell - 2, 4);
    g.fillStyle = on ? v.th.series[(k - 1) % 6]! : withAlpha(v.th.text, 0.07);
    g.fill();
    if (cell >= 15) label(v, String(k), x + cell / 2, y + cell / 2 + 0.5, { size: Math.min(11, cell * 0.55), align: 'center', color: on ? '#ffffff' : v.th.muted, weight: on ? 700 : 400 });
  }

  const times = readTimes(marks);
  const key = [
    { text: T(v, 'deine Zählungen', 'your counts'), icon: (x: number, y: number) => ball(g, x, y, 5, v.th.series[0]!) },
    ...(model && !v.hide ? [{ text: T(v, 'Modell: ganze Fläche', 'model: whole area'), icon: lineIcon(v, v.th.series[3]!, [5, 4]) }] : []),
  ];
  const lh = legend(v, key, 0, 0, b.w - 28, false);
  const ax = chart(v, b, {
    title: T(v, 'Artenzahl im Lauf der Zeit', 'Number of species over time'),
    short: T(v, 'Artenzahl', 'Species number'),
    accent: v.th.series[0]!,
    x1: T_MAX,
    y1: POOL,
    xTicks: [0, 50, 100, 150, 200],
    yTicks: [0, 10, 20, 30, 40, 50, 60],
    xLabel: T(v, 'Jahre', 'years'),
    yLabel: T(v, 'Arten', 'species'),
    extraTop: lh,
  });
  legend(v, key, b.x + 14, ax.top - 24 - lh, b.w - 28);
  if (model && !v.hide) curve(v, ax, T_MAX, speciesModel, v.th.series[3]!, { dash: [6, 5] });
  const pts = times.map((x) => [x, foundSpecies(x, plots).length] as const);
  g.save();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2.2;
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(ax.X(x), ax.Y(y)) : g.moveTo(ax.X(x), ax.Y(y))));
  g.stroke();
  g.restore();
  handle(v, ax, t, null, v.th.series[2]!);
  for (const [x, y] of pts) ball(g, ax.X(x), ax.Y(y), 5.5, v.th.series[0]!);
  v.grab('jahr', { x: ax.left - 12, y: ax.top - 8, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 20 }, (px) => set(Math.round(Math.min(T_MAX, Math.max(0, ax.invX(px))) / 5) * 5));
  if (!times.length) label(v, T(v, '„Zählen und eintragen“ drücken', 'Press “Count and record”'), (ax.left + ax.right) / 2, ax.top + 14, { size: fit(v, T(v, '„Zählen und eintragen“ drücken', 'Press “Count and record”'), 13, ax.right - ax.left - 10), align: 'center', color: v.th.muted, halo: true });
}
