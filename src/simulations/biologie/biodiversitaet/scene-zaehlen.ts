/** Ansichten „Arten zählen“ und „Vielfalt vergleichen“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, cover, curve, fit, frame, label, loc, meter, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { ANIMALS, CELLS, counted, evenness, expectedSpecies, GRID, items, shannon, shares, STOCK, type Habitat } from './model';
import { creature, NAMES, SHORT } from './species';

/** Boden der Fläche: Wiesenfoto, Rasen heller, Acker mit Furchen */
function ground(v: PanelView, r: Rect, h: Habitat): void {
  const g = v.g;
  const ok = h !== 'acker' && cover(v, 'boden', r, 8);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  if (!ok) {
    g.fillStyle = h === 'acker' ? '#cdb083' : '#5f8a45';
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  if (h === 'wiese' && ok) {
    g.fillStyle = withAlpha('#d3eba6', 0.62);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else if (h === 'rasen') {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = withAlpha(i % 2 ? '#bfe597' : '#a5d67d', 0.72);
      g.fillRect(r.x + (i * r.w) / 8, r.y, r.w / 8 + 1, r.h);
    }
  } else if (h === 'acker') {
    g.strokeStyle = withAlpha('#6d5333', 0.35);
    g.lineWidth = 4;
    for (let i = 1; i < 14; i++) {
      g.beginPath();
      g.moveTo(r.x + (i * r.w) / 14, r.y);
      g.lineTo(r.x + (i * r.w) / 14, r.y + r.h);
      g.stroke();
    }
  }
  if (v.th.dark) {
    g.fillStyle = withAlpha('#05080d', 0.25);
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
}

export function drawCount(v: PanelView, r: Rect, h: Habitat, cells: ReadonlySet<number>): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.47);
  const acc = v.th.series[2]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, 'Fläche 10 m × 10 m: tippe Felder an', 'Area 10 m × 10 m: tap squares'), acc, T(v, 'Tippe Felder an', 'Tap squares'));
  const side = Math.min(a.w - 20, a.y + a.h - y0 - (f.narrow ? 10 : 52));
  const s: Rect = { x: a.x + (a.w - side) / 2, y: y0 + 2, w: side, h: side };
  ground(v, s, h);
  const c = side / GRID;
  const size = side / 7.6;
  // zur Feldmitte hin gerückt, damit jedes Tier eindeutig in einem Feld sitzt
  const at = (t: number) => {
    const k = Math.floor(t * GRID);
    return (k + Math.max(0.27, Math.min(0.73, t * GRID - k))) * c;
  };
  for (const it of items(h)) creature(v, it.sp, s.x + at(it.x), s.y + at(it.y), size);
  for (let i = 0; i < CELLS; i++) {
    const q: Rect = { x: s.x + (i % GRID) * c, y: s.y + Math.floor(i / GRID) * c, w: c, h: c };
    const on = cells.has(i);
    if (!on) {
      g.fillStyle = withAlpha(v.th.dark ? '#0c1410' : '#26381f', 0.42);
      g.fillRect(q.x, q.y, q.w, q.h);
    }
    g.strokeStyle = withAlpha('#ffffff', on ? 0 : 0.45);
    g.lineWidth = 1;
    g.strokeRect(q.x + 0.5, q.y + 0.5, q.w - 1, q.h - 1);
  }
  // Rahmen zuletzt, damit sie über den Nachbarfeldern liegen
  for (const i of cells) {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3.5;
    roundRect(g, s.x + (i % GRID) * c + 2, s.y + Math.floor(i / GRID) * c + 2, c - 4, c - 4, 5);
    g.stroke();
  }
  for (let i = 0; i < CELLS; i++) v.hit(`z${i}`, { x: s.x + (i % GRID) * c, y: s.y + Math.floor(i / GRID) * c, w: c, h: c }, T(v, `Feld ${i + 1}`, `Square ${i + 1}`));

  // Funde
  const found = counted(h, cells);
  const tilesH = f.narrow ? b.h * 0.47 : b.h * 0.47;
  const p: Rect = { x: b.x, y: b.y, w: b.w, h: tilesH };
  card(v, p, v.th.series[0]!);
  const ty = cardTitle(v, p, v.hide ? T(v, `Funde aus ${cells.size} von 16 Feldern`, `Finds from ${cells.size} of 16 squares`) : T(v, `${found.size} Arten in ${cells.size} von 16 Feldern`, `${found.size} species in ${cells.size} of 16 squares`), v.th.series[0]!);
  const list = STOCK[h].filter(([sp]) => found.has(sp));
  const cols = 5;
  const tw = (p.w - 20) / cols;
  const th = (p.y + p.h - ty - 6) / 2;
  if (!list.length) paragraph(v, T(v, 'Noch nichts untersucht. Lege den Rahmen auf einige Felder und zähle, was darin lebt.', 'Nothing examined yet. Put the frame on some squares and count what lives there.'), p.x + 14, ty + 4, p.w - 28, { size: 14, maxH: p.h - 40 });
  list.forEach(([sp], i) => {
    const x = p.x + 10 + (i % cols) * tw + tw / 2;
    const y = ty + Math.floor(i / cols) * th;
    const im = Math.min(tw * 0.62, th - 15);
    creature(v, sp, x - tw * 0.12, y + im / 2, im);
    label(v, v.hide ? '?' : String(found.get(sp)), x + tw * 0.27, y + im * 0.5, { size: 15, weight: 750, align: 'center' });
    const name = loc(v, SHORT[sp] ?? NAMES[sp]!);
    label(v, name, x, y + im + 7, { size: fit(v, name, 11.5, tw - 4), align: 'center', color: v.th.muted });
  });

  // Sammelkurve und Hochrechnung
  const q: Rect = { x: b.x, y: p.y + p.h + f.gap, w: b.w, h: b.h - p.h - f.gap };
  const n = STOCK[h].length;
  const ax = chart(v, q, {
    title: T(v, 'Je mehr Felder, desto mehr Arten', 'More squares, more species'),
    accent: acc,
    x1: CELLS,
    y1: Math.max(4, n),
    xTicks: [0, 4, 8, 12, 16],
    yTicks: n > 6 ? (f.narrow ? [0, 5, 10] : [0, 2, 4, 6, 8, 10]) : f.narrow ? [0, 2, 4] : [0, 1, 2, 3, 4],
    xLabel: T(v, 'untersuchte Felder', 'squares examined'),
    yLabel: T(v, 'Arten', 'species'),
  });
  const col = v.th.series[0]!;
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere die Kurve im Heft', 'Sketch the curve in your notebook'));
  else {
    curve(v, ax, CELLS, (x) => expectedSpecies(h, Math.floor(x)) * (1 - (x % 1)) + expectedSpecies(h, Math.min(CELLS, Math.ceil(x))) * (x % 1), withAlpha(col, 0.55), { width: 2, dash: [5, 4] });
    g.beginPath();
    g.arc(ax.X(cells.size), ax.Y(found.size), 6.5, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.stroke();
    if (!f.narrow) label(v, T(v, 'gestrichelt: im Mittel', 'dashed: on average'), ax.right, ax.bottom - 10, { size: 11.5, color: v.th.muted, align: 'right' });
  }
  const room = a.y + a.h - s.y - side - 10;
  if (room > 34) {
    const top = list.length ? list.reduce((m, e) => (found.get(e[0])! > found.get(m[0])! ? e : m)) : null;
    const k = top ? found.get(top[0])! : 0;
    const text = !top
      ? T(v, 'Forschende zählen nur auf Probeflächen und rechnen hoch.', 'Researchers count on sample plots only and scale up.')
      : v.hide
        ? T(v, `Rechne hoch: Anzahl : ${cells.size} · 16.`, `Scale up: number : ${cells.size} · 16.`)
        : T(v, `Hochrechnung ${loc(v, NAMES[top[0]]!)}: ${k} : ${cells.size} · 16 ≈ ${Math.round((k / cells.size) * CELLS)}, wirklich sind es ${top[1]}. Modellwerte.`, `Scaling up ${loc(v, NAMES[top[0]]!)}: ${k} : ${cells.size} · 16 ≈ ${Math.round((k / cells.size) * CELLS)}, in fact there are ${top[1]}. Model values.`);
    paragraph(v, text, a.x + 14, s.y + side + 8, a.w - 28, { size: 13.5, maxH: room });
  }
}

/* ---------- Vielfalt ---------- */

export const MIX = ['heuschrecke', 'honigbiene', 'schnecke', 'schmetterling', 'spinne', 'grasfrosch', 'zauneidechse', 'feldmaus'] as const;

export function drawMix(v: PanelView, r: Rect, s: number, d: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.42);
  const acc = v.th.series[2]!;
  const n = shares(s, d);
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, '40 Tiere auf einer Wiese', '40 animals in a meadow'), acc);
  const m: Rect = { x: a.x + 10, y: y0 + 2, w: a.w - 20, h: a.y + a.h - y0 - 12 };
  ground(v, m, 'wiese');
  const list = n.flatMap((k, i) => Array.from({ length: k }, () => i));
  const cols = m.w > m.h * 1.15 ? 8 : 7;
  const rows = Math.ceil(ANIMALS / cols);
  const cw = m.w / cols;
  const ch = m.h / rows;
  // feste Mischung: jede 11. Stelle, 11 und 40 sind teilerfremd
  for (let i = 0; i < ANIMALS; i++) {
    const k = list[(i * 11) % ANIMALS]!;
    const jx = Math.sin(i * 12.9) * cw * 0.12;
    const jy = Math.sin(i * 7.3 + 1) * ch * 0.12;
    creature(v, MIX[k]!, m.x + ((i % cols) + 0.5) * cw + jx, m.y + (Math.floor(i / cols) + 0.5) * ch + jy, Math.min(cw, ch) * 0.98);
  }

  card(v, b, v.th.series[0]!);
  const ty = cardTitle(v, b, T(v, 'Wie vielfältig ist das?', 'How diverse is this?'), v.th.series[0]!);
  const x = b.x + 14;
  const w = b.w - 28;
  const H = shannon(n);
  const E = evenness(n);
  const fixed = 3 * 34 + (f.narrow ? 66 : 84);
  const rh = Math.min(f.narrow ? 24 : 32, (b.y + b.h - ty - fixed) / s);
  n.forEach((k, i) => {
    const y = ty + (i + 0.5) * rh;
    creature(v, MIX[i]!, x + 12, y, Math.min(28, rh * 1.15));
    const full = w - 62;
    v.g.fillStyle = v.th.series[i % v.th.series.length]!;
    roundRect(v.g, x + 30, y - rh * 0.28, Math.max(4, (full * k) / ANIMALS), rh * 0.56, 3);
    v.g.fill();
    label(v, String(k), x + 36 + (full * k) / ANIMALS, y, { size: 12, weight: 650 });
  });
  let y = ty + s * rh + 8;
  const num = (z: number) => v.fmt.num(z, 2);
  meter(v, x, y, w, T(v, 'Artenzahl', 'Number of species'), String(s), v.hide ? null : s / 8, v.th.series[2]!);
  meter(v, x, y + 34, w, T(v, 'Gleichmäßigkeit', 'Evenness'), E === null ? '–' : num(E), v.hide ? null : (E ?? 0), v.th.series[3]!);
  meter(v, x, y + 68, w, T(v, 'Vielfaltsindex (Shannon)', 'Diversity index (Shannon)'), num(H), v.hide ? null : H / Math.log(8), v.th.series[0]!);
  y += 102;
  const text = v.hide
    ? T(v, 'Ist die Wiese vielfältiger, wenn eine Art überwiegt? Begründe.', 'Is the meadow more diverse if one species dominates? Give reasons.')
    : s === 1
      ? T(v, 'Nur eine Art: Der Index ist null.', 'Only one species: the index is zero.')
      : d >= 60
        ? T(v, `${s} Arten, aber fast alle Tiere gehören zu einer. Der Index sinkt, obwohl keine Art fehlt.`, `${s} species, but almost all animals belong to one. The index falls although no species is missing.`)
        : d >= 20
          ? T(v, 'Eine Art überwiegt. Das senkt die Gleichmäßigkeit und damit den Index.', 'One species dominates. That lowers the evenness and so the index.')
          : T(v, 'Alle Arten sind etwa gleich häufig. Bei dieser Artenzahl ist der Index am größten.', 'All species are about equally common. For this number of species the index is at its maximum.');
  paragraph(v, text, x, y, w, { size: 13.5, maxH: b.y + b.h - y - 8 });
}
