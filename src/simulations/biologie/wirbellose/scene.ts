/** Ansichten: Beine zählen, Blick ins Innere, Kriechen, Wurmglas, Wahlversuch mit Asseln. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chipRow, curve, fit, frame, handle, label, legend, lineIcon, loc, meter, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { dot, line, organColor, oval, planTop, section } from './draw';
import { countLeft, INSIDE, LEGGED, legCount, LEGS, leaves, LICE, LONG, MINUTES, mixed, ORGANS, run, segWidth, segX, SEGMENTS, SHORT, STEP, stretch, TRIALS, WEEKS, type Inside, type Legged, type Louse, type Organ, type Trial } from './model';
import { ANIMAL_NAMES, LEG_TEXT, ORGAN_NAMES, ORGAN_TEXT, SIDES, TRIAL_NAMES, TRIAL_TEXT } from './names';

/* ---------- Beine ---------- */
export function drawLegs(v: PanelView, r: Rect, k: Legged): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.5);
  const c = v.th.series[1]!;
  card(v, a, v.th.series[3]!);
  const y0 = cardTitle(v, a, loc(v, ANIMAL_NAMES[k]), v.th.series[3]!);
  const chips = LEGGED.map((q) => ({ id: `gang-${q}`, name: ANIMAL_NAMES[q], on: q === k, color: v.th.series[0]! }));
  const cols = 3;
  const ch = chipRow(v, 0, 0, 0, chips, cols, false);
  const cy = a.y + a.h - 12 - ch;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, cols);
  const th = f.narrow ? 46 : 66;
  photo(v, k, { x: a.x + 20, y: y0, w: a.w - 40, h: cy - th - y0 - 8 });
  paragraph(v, v.hide ? T(v, 'Zähle im Bauplan die Laufbeine. Zu welcher Gruppe gehört das Tier?', 'Count the walking legs in the body plan. Which group does the animal belong to?') : loc(v, LEG_TEXT[k]), a.x + 14, cy - th, a.w - 28, { size: 15, maxH: th - 6 });

  card(v, b, c);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Bauplan von oben', 'Body plan from above') : T(v, `${LEGS[k].pairs} Beinpaare = ${legCount(k)} Beine`, `${LEGS[k].pairs} pairs = ${legCount(k)} legs`), c);
  const z: Rect = { x: b.x + 26, y: y1 + 4, w: b.w - 52, h: b.y + b.h - y1 - 34 };
  const s = Math.min(z.h / 1.2, z.w / 1.02);
  const feet = planTop(v, k, z.x + z.w / 2, z.y + z.h * 0.53, s, v.still ? 0 : v.time);
  if (!v.hide) {
    const many = LEGS[k].pairs > 10;
    for (const q of feet) {
      if (many && q.n % 10 !== 0 && q.n > 2) continue;
      const side = q.n % 2 ? -1 : 1;
      label(v, String(q.n), q.x + side * (k === 'flusskrebs' && q.n < 3 ? 20 : 12), q.y + 2, { size: 13, weight: 700, align: 'center', color: c });
    }
  }
  const n = LEGS[k].antennae;
  label(v, v.hide ? '' : n ? T(v, `Fühlerpaare: ${n}${k === 'kellerassel' ? ' (ein zweites ist winzig)' : ''}`, `Pairs of antennae: ${n}${k === 'kellerassel' ? ' (a second is tiny)' : ''}`) : T(v, 'keine Fühler', 'no antennae'), b.x + b.w / 2, b.y + b.h - 16, { size: 14, weight: 600, align: 'center', color: v.th.series[0]! });
}

/* ---------- Innen ---------- */
export function drawInner(v: PanelView, r: Rect, k: Inside, on: Organ): void {
  const f = frame(r);
  const m: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  const c = organColor(v, on);
  card(v, m, c);
  const y0 = cardTitle(v, m, v.hide ? loc(v, ANIMAL_NAMES[k]) : `${loc(v, ANIMAL_NAMES[k])}: ${loc(v, ORGAN_NAMES[on])}`, c);
  const animals = INSIDE.map((q) => ({ id: `wer-${q}`, name: ANIMAL_NAMES[q], on: q === k, color: v.th.series[0]! }));
  const organs = ORGANS.map((q) => ({ id: `organ-${q}`, name: ORGAN_NAMES[q], on: q === on, color: organColor(v, q) }));
  const cols = f.narrow ? 2 : 4;
  let y = y0 + 2;
  y += chipRow(v, m.x + 14, y, m.w - 28, animals, cols) + 12;
  const ch = chipRow(v, 0, 0, 0, organs, cols, false);
  const cy = m.y + m.h - 14 - ch;
  chipRow(v, m.x + 14, cy, m.w - 28, organs, cols);
  const th = f.narrow ? 84 : 52;
  const area: Rect = { x: m.x + 10, y, w: m.w - 20, h: cy - th - y - 8 };
  const pw = f.narrow ? 0 : Math.min(230, area.w * 0.22);
  const top = f.narrow ? Math.min(130, area.h * 0.3) : 0;
  photo(v, k, f.narrow ? { x: area.x + 40, y: area.y, w: area.w - 80, h: top } : { x: area.x + 4, y: area.y + area.h * 0.2, w: pw, h: area.h * 0.55 });
  section(v, k, on, { x: area.x + pw + 12, y: area.y + top + 6, w: area.w - pw - 20, h: area.h - top - 10 });
  paragraph(v, v.hide ? T(v, 'Beschreibe die hervorgehobenen Teile. Vergleiche mit dem Menschen.', 'Describe the highlighted parts. Compare them with humans.') : loc(v, ORGAN_TEXT[k][on]), m.x + 16, cy - th, m.w - 32, { size: 15.5, maxH: th - 4 });
}

/* ---------- Kriechen ---------- */
const RING = '#d9a11c';
const LENGTH = '#d2453f';
export function drawCrawl(v: PanelView, r: Rect, phase: number, grip: boolean, ring: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = f.narrow ? split(r, f, 0.5, 0.36) : ((): [Rect, Rect] => {
    const H = r.h - 2 * f.pad - f.gap;
    const h = Math.round(H * 0.47);
    return [{ x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h }, { x: r.x + f.pad, y: r.y + f.pad + h + f.gap, w: r.w - 2 * f.pad, h: H - h }];
  })();
  card(v, a, v.th.series[3]!);
  const y0 = cardTitle(v, a, grip ? T(v, 'In der Erde: Die Borsten halten', 'In soil: the bristles hold') : T(v, 'Auf Glas: Die Borsten rutschen', 'On glass: the bristles slip'), v.th.series[3]!);
  const z: Rect = { x: a.x + 10, y: y0 + 2, w: a.w - 20, h: a.y + a.h - y0 - 12 };
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 10);
  g.clip();
  const soil = v.th.dark ? '#3d2c20' : '#9a7350';
  g.fillStyle = grip ? soil : v.th.dark ? '#203040' : '#dcebf5';
  g.fillRect(z.x, z.y, z.w, z.h);
  const unit = z.w / (f.narrow ? 25 : 34);
  const cy = z.y + z.h * 0.5;
  const tube = Math.min(unit * 1.9, z.h * 0.36);
  if (grip) {
    const rnd = seededRandom(5);
    for (let i = 0; i < 120; i++) oval(g, z.x + rnd() * z.w, z.y + rnd() * z.h, 2 + rnd() * 5, 1.5 + rnd() * 3, withAlpha(rnd() < 0.5 ? '#000000' : '#e9d3b4', 0.16), rnd() * 3);
    g.fillStyle = mixColor(soil, v.th.dark ? '#000000' : '#ffffff', v.th.dark ? 0.35 : 0.55);
    roundRect(g, z.x - 20, cy - tube * 0.86, z.w + 40, tube * 1.72, tube * 0.8);
    g.fill();
  } else {
    g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.12 : 0.6);
    g.fillRect(z.x, cy + tube * 0.62, z.w, z.h);
  }
  // in der Erde kriecht der Wurm durchs Bild, auf Glas bleibt er auf der Stelle
  const scale = unit * 0.84;
  const body = ((LONG + SHORT) / 2) * SEGMENTS;
  const room = z.w / scale + body;
  const from = f.narrow ? body * 0.96 : body + 3;
  const shift = grip ? ((from + STEP * phase) % room) - STEP * phase : from + (f.narrow ? 0 : 2) - STEP * phase;
  const X = (i: number): number => z.x + (segX(i, phase) + shift) * scale;
  for (let i = SEGMENTS - 1; i >= 0; i--) {
    const s = stretch(i + 0.5, phase);
    const x1 = X(i);
    const x0 = X(i + 1);
    const end = i === 0 ? 0.55 : i === 1 ? 0.85 : i > SEGMENTS - 3 ? 0.6 : 1;
    const h = tube * 0.62 * segWidth(s) * end;
    const col = i >= 7 && i <= 10 ? '#e39a72' : '#c4786d';
    const gr = g.createLinearGradient(0, cy - h, 0, cy + h);
    gr.addColorStop(0, mixColor(col, '#ffffff', 0.25));
    gr.addColorStop(1, mixColor(col, '#000000', 0.28));
    g.fillStyle = gr;
    roundRect(g, x0 - 0.8, cy - h, x1 - x0 + 1.6, 2 * h, Math.min(5, (x1 - x0) * 0.4));
    g.fill();
    // Borsten: ausgefahren, wenn der Ring dick ist
    if (s < 0.45) {
      const l = tube * 0.2 * (1 - s);
      for (const d of [-1, 1]) line(g, [[(x0 + x1) / 2, cy + d * h * 0.95], [(x0 + x1) / 2 - 2, cy + d * (h + l)]], v.th.dark ? '#f3e2cf' : '#3a2117', 1.8);
    }
    if (i === ring) {
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 3;
      roundRect(g, x0, cy - h - 4, x1 - x0, 2 * h + 8, 5);
      g.stroke();
    }
  }
  const px = X(ring + 0.5);
  line(g, [[px, cy - tube * 1.05], [px, z.y + 24]], v.th.series[0]!, 1.6);
  g.restore();
  label(v, T(v, 'Ring 12', 'ring 12'), Math.min(z.x + z.w - 30, Math.max(z.x + 30, px)), z.y + 13, { size: 14, weight: 700, align: 'center', color: v.th.series[0]!, halo: true });

  const s = stretch(ring + 0.5, phase);
  card(v, b, v.th.series[0]!);
  const long = s > 0.5;
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Ring 12 vergrößert', 'Ring 12 enlarged') : long ? T(v, 'Ring 12: lang und dünn', 'Ring 12: long and thin') : T(v, 'Ring 12: kurz und dick', 'Ring 12: short and thick'), v.th.series[0]!);
  const half = f.narrow ? b.w - 28 : b.w * 0.46;
  const bh = f.narrow ? (b.y + b.h - y1) * 0.5 : b.y + b.h - y1 - 14;
  const mx = b.x + 14 + half / 2;
  const my = y1 + bh / 2;
  const k = Math.min(half / 2.5, bh / 2.05);
  const w = k * (0.95 + 0.95 * s);
  const h = (k * 1.5) / Math.sqrt((0.95 + 0.95 * s) / 0.95);
  roundRect(g, mx - w / 2, my - h / 2, w, h, 12);
  g.fillStyle = v.th.dark ? '#5b3a35' : '#f0cfc6';
  g.fill();
  roundRect(g, mx - w / 2 + 5, my - h * 0.3, w - 10, h * 0.6, 8);
  g.fillStyle = withAlpha('#58a6e0', 0.45);
  g.fill();
  // Längsmuskeln: waagerecht, innen; Ringmuskeln: Schnittpunkte außen
  for (const d of [-1, 1]) {
    line(g, [[mx - w / 2 + 10, my + d * h * 0.35], [mx + w / 2 - 10, my + d * h * 0.35]], LENGTH, 4 + 7 * (1 - s));
    const n = 7;
    for (let i = 0; i < n; i++) dot(g, mx - w / 2 + 12 + ((w - 24) * i) / (n - 1), my + d * h * 0.44, 3 + 3 * s, RING);
    const l = k * 0.16 * (1 - s);
    for (const e of [-0.25, 0.25]) if (l > k * 0.05) line(g, [[mx + e * w, my + d * h * 0.5], [mx + e * w - 3, my + d * (h * 0.5 + l)]], v.th.text, 2.4);
  }
  label(v, T(v, 'Flüssigkeit', 'fluid'), mx, my, { size: fit(v, T(v, 'Flüssigkeit', 'fluid'), 13.5, w - 14, 600), weight: 600, align: 'center' });
  const tx = f.narrow ? b.x + 14 : b.x + half + 34;
  let ty = f.narrow ? y1 + bh + 6 : y1 + 2;
  const tw = b.x + b.w - 14 - tx;
  const pct = (x: number) => `${v.fmt.num(Math.round(x * 20) * 5)} %`;
  meter(v, tx, ty, tw, T(v, 'Ringmuskeln angespannt', 'Circular muscles contracted'), pct(s), v.hide ? null : s, RING);
  ty += 36;
  meter(v, tx, ty, tw, T(v, 'Längsmuskeln angespannt', 'Longitudinal muscles contracted'), pct(1 - s), v.hide ? null : 1 - s, LENGTH);
  ty += 38;
  const text = v.hide
    ? T(v, 'Welche Muskeln sind gerade angespannt? Was bewirken die Borsten?', 'Which muscles are contracted right now? What do the bristles do?')
    : !grip
      ? T(v, 'Dieselben Wellen, aber ohne Halt: Der Wurm bleibt auf der Stelle. Auf Papier hört man die Borsten kratzen.', 'The same waves but no hold: the worm stays in place. On paper you can hear the bristles scratch.')
      : long
        ? T(v, 'Ringmuskeln drücken den Ring zusammen. Die Flüssigkeit weicht aus, der Ring streckt sich und schiebt sich vor.', 'Circular muscles squeeze the ring. The fluid gives way, the ring stretches and moves forwards.')
        : T(v, 'Längsmuskeln verkürzen den Ring. Er wird dick, seine Borsten halten ihn an der Wand fest.', 'Longitudinal muscles shorten the ring. It becomes thick and its bristles hold it to the wall.');
  paragraph(v, text, tx, ty, tw, { size: 15, maxH: b.y + b.h - ty - 10 });
}

/* ---------- Wurmglas ---------- */
function jar(v: PanelView, z: Rect, worms: number, weeks: number, seed: number): void {
  const g = v.g;
  const m = mixed(worms, weeks);
  const lf = leaves(worms, weeks);
  const rnd = seededRandom(seed);
  const cols = 17;
  const cw = z.w / cols;
  const rows = Math.max(8, Math.round((z.h * 0.8) / cw));
  const top = z.y + z.h * 0.2;
  const ch = (z.h * 0.8) / rows;
  const dark = '#4a3221';
  const sand = '#dcbf8b';
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 12);
  g.clip();
  g.fillStyle = withAlpha('#9cc3dd', v.th.dark ? 0.16 : 0.22);
  g.fillRect(z.x, z.y, z.w, z.h);
  g.fillStyle = mixColor(dark, sand, 0.4);
  g.fillRect(z.x, top, z.w, z.h);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const own = Math.floor((y / rows) * 6) % 2;
      const swap = rnd() < m * 0.5;
      const tone = rnd();
      const c = (own === 1) !== swap ? sand : dark;
      const col = mixColor(mixColor(c, '#7d5d3c', m * 0.35), tone < 0.5 ? '#000000' : '#ffffff', tone * 0.14);
      // Krümel mit unregelmäßigem Rand statt eines Rasters
      oval(g, z.x + (x + 0.5 + (rnd() - 0.5) * 0.7) * cw, top + (y + 0.5 + (rnd() - 0.5) * 0.7) * ch, cw * (0.75 + 0.35 * rnd()), ch * (0.7 + 0.3 * rnd()), col, rnd() * 3);
    }
  // Gänge und Würmer
  for (let i = 0; i < worms; i++) {
    const x = z.x + z.w * (0.12 + 0.76 * rnd());
    const depth = (0.3 + 0.6 * rnd()) * Math.min(1, weeks / 2);
    if (weeks === 0) continue;
    const pts = Array.from({ length: 9 }, (_, j) => [x + Math.sin(j * 0.9 + i) * z.w * 0.06, top + (z.h * 0.8 * depth * j) / 8] as const);
    line(g, pts, withAlpha('#1c120b', 0.7), 5);
    const w0 = Math.floor(rnd() * 5);
    line(g, pts.slice(w0, w0 + 4), '#cf8377', 3.6);
  }
  // Laub
  const n = Math.round(22 * lf);
  for (let i = 0; i < n; i++) oval(g, z.x + z.w * (0.05 + 0.9 * ((i * 0.618) % 1)), top - 3 - (i % 4) * z.h * 0.022, z.w * 0.08, z.h * 0.014 + 2, ['#a8622b', '#8a4a22', '#c08a3a'][i % 3]!, Math.sin(i * 5) * 0.6);
  g.restore();
  g.strokeStyle = withAlpha(v.th.dark ? '#cfe3f2' : '#56788f', 0.8);
  g.lineWidth = 2.5;
  roundRect(g, z.x, z.y, z.w, z.h, 12);
  g.stroke();
  line(g, [[z.x + 7, z.y + z.h * 0.24], [z.x + 7, z.y + z.h * 0.8]], withAlpha('#ffffff', 0.45), 3);
}
export function drawJar(v: PanelView, r: Rect, worms: number, weeks: number, set: (w: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.52);
  card(v, a, v.th.series[3]!);
  const y0 = cardTitle(v, a, T(v, `Nach ${weeks} ${weeks === 1 ? 'Woche' : 'Wochen'}`, `After ${weeks} ${weeks === 1 ? 'week' : 'weeks'}`), v.th.series[3]!);
  const gap = 12;
  const w = (a.w - 28 - 2 * gap) / 3;
  const th = f.narrow ? 58 : 76;
  const h = Math.min(a.y + a.h - th - y0 - 26, w * 2.2);
  const jy = y0 + (a.y + a.h - th - y0 - 26 - h) / 2;
  const names = [T(v, 'ohne Würmer', 'without worms'), T(v, worms === 1 ? '1 Wurm' : `${worms} Würmer`, worms === 1 ? '1 worm' : `${worms} worms`), T(v, 'echtes Glas', 'real jar')];
  names.forEach((t, i) => {
    const z: Rect = { x: a.x + 14 + i * (w + gap), y: jy, w, h };
    if (i < 2) jar(v, z, i ? worms : 0, weeks, 31);
    else photo(v, 'wurmglas', z);
    label(v, t, z.x + w / 2, jy + h + 14, { size: fit(v, t, 14, w + 8, 650), weight: 650, align: 'center' });
  });
  paragraph(v, v.hide ? T(v, 'Vergleiche beide Gläser. Was tun die Würmer mit Erde und Laub?', 'Compare the two jars. What do the worms do to soil and leaves?') : T(v, 'Regenwürmer ziehen Laub in ihre Gänge, fressen es mit Erde und düngen mit ihrem Kot. Ihre Gänge lassen Luft und Wasser in den Boden.', 'Earthworms pull leaves into their burrows, eat them with soil and fertilise with their casts. Their burrows let air and water into the soil.'), a.x + 14, a.y + a.h - th, a.w - 28, { size: 15, maxH: th - 8 });

  const c1 = v.th.series[1]!;
  const c2 = v.th.series[2]!;
  const ax = chart(v, b, { title: T(v, 'Durchmischung und Laub', 'Mixing and leaves'), accent: v.th.series[4]!, x1: WEEKS, y1: 100, xTicks: [0, 2, 4, 6, 8, 10, 12], yTicks: [0, 25, 50, 75, 100], xLabel: T(v, 'Wochen', 'weeks'), yLabel: '%', extraTop: 26 });
  legend(v, [{ text: T(v, 'Erde durchmischt', 'soil mixed'), icon: lineIcon(v, c1) }, { text: T(v, 'Laub übrig', 'leaves left'), icon: lineIcon(v, c2) }], b.x + 14, b.y + 38, b.w - 28);
  if (v.hide) veil(v, { x: ax.left, y: ax.top, w: ax.right - ax.left, h: ax.bottom - ax.top }, T(v, 'Wie verlaufen die Kurven?', 'How do the curves run?'));
  else {
    curve(v, ax, WEEKS, (x) => 100 * mixed(worms, x), c1, { width: 3 });
    curve(v, ax, WEEKS, (x) => 100 * leaves(worms, x), c2, { width: 3 });
    dot(v.g, ax.X(weeks), ax.Y(100 * leaves(worms, weeks)), 6, c2);
  }
  handle(v, ax, weeks, v.hide ? null : 100 * mixed(worms, weeks), c1);
  v.grab('wochen', { x: ax.left - 12, y: ax.top, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 30 }, (x) => set(Math.round(Math.min(WEEKS, Math.max(0, ax.invX(x))))));
}

/* ---------- Wahlversuch ---------- */
function louse(v: PanelView, x: number, y: number, s: number, a: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (let i = -3; i <= 3; i++) line(g, [[i * s * 0.2, -s * 0.52], [i * s * 0.2, s * 0.52]], '#55606d', 1.3);
  for (const d of [-1, 1]) line(g, [[s * 0.8, d * s * 0.1], [s * 1.15, d * s * 0.35]], '#55606d', 1.3);
  oval(g, 0, 0, s * 0.9, s * 0.42, '#7b8694');
  g.strokeStyle = '#3f4853';
  g.lineWidth = 1;
  g.stroke();
  for (let i = -3; i <= 3; i++) line(g, [[i * s * 0.22, -s * 0.34], [i * s * 0.22, s * 0.34]], withAlpha('#2c333c', 0.6), 1);
  g.restore();
}
/** `shown`: gezeigte Minute, darf zwischen zwei Minuten liegen */
export function drawTrial(v: PanelView, r: Rect, trial: Trial, seed: number, minute: number, shown: number, set: (m: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const all = run(trial, seed);
  const [a, b] = split(r, f, 0.54, 0.56);
  card(v, a, v.th.series[2]!);
  const y0 = cardTitle(v, a, T(v, `${LICE} Kellerasseln, Minute ${minute}`, `${LICE} woodlice, minute ${minute}`), v.th.series[2]!);
  const chips = TRIALS.map((q) => ({ id: `versuch-${q}`, name: TRIAL_NAMES[q], on: q === trial, color: v.th.series[0]! }));
  const ch = chipRow(v, 0, 0, 0, chips, 3, false);
  const cy = a.y + a.h - 12 - ch;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, 3);
  const th = f.narrow ? 62 : 76;
  const z: Rect = { x: a.x + 14, y: y0 + 24, w: a.w - 28, h: cy - th - y0 - 34 };
  const names = SIDES[trial];
  const now = all[minute]!;
  const n = countLeft(now);
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 14);
  g.clip();
  const base = v.th.dark ? '#8d7f6b' : '#efe4cf';
  const sides = trial === 'feucht' ? ['#9fb9c9', base] : trial === 'licht' ? ['#5c5a58', '#fff3c4'] : [base, base];
  sides.forEach((c, i) => {
    g.fillStyle = v.th.dark ? mixColor(c, '#101820', trial === 'licht' && i ? 0.15 : 0.35) : c;
    g.fillRect(z.x + (i * z.w) / 2, z.y, z.w / 2 + 1, z.h);
  });
  if (trial === 'feucht') {
    const rnd = seededRandom(3);
    for (let i = 0; i < 40; i++) oval(g, z.x + rnd() * z.w * 0.48, z.y + rnd() * z.h, 2 + rnd() * 3, 1.5 + rnd() * 2, withAlpha('#3a7ba8', 0.35));
  }
  const i0 = Math.min(MINUTES, Math.floor(shown));
  const i1 = Math.min(MINUTES, i0 + 1);
  const u = shown - i0;
  const s = Math.min(15, z.w / 34);
  const at = (l: Louse): readonly [number, number] => [(l.left ? 0 : 0.5) + 0.03 + l.x * 0.44, 0.07 + l.y * 0.86];
  all[i0]!.forEach((l, j) => {
    const p = at(l);
    const q = at(all[i1]![j]!);
    const walk = u > 0 && u < 1;
    const ang = walk ? Math.atan2((q[1] - p[1]) * z.h, (q[0] - p[0]) * z.w) : l.a;
    louse(v, z.x + (p[0] + (q[0] - p[0]) * u) * z.w, z.y + (p[1] + (q[1] - p[1]) * u) * z.h, s, ang);
  });
  g.restore();
  line(g, [[z.x + z.w / 2, z.y], [z.x + z.w / 2, z.y + z.h]], withAlpha(v.th.text, 0.5), 1.5);
  names.forEach((t, i) => label(v, v.hide ? loc(v, t) : `${loc(v, t)}: ${i ? LICE - n : n}`, z.x + z.w * (0.25 + i * 0.5), y0 + 11, { size: 15, weight: 700, align: 'center' }));
  paragraph(v, v.hide ? T(v, 'Zähle die Asseln auf beiden Seiten. Was folgt daraus für ihren Lebensraum?', 'Count the woodlice on both sides. What does this say about their habitat?') : loc(v, TRIAL_TEXT[trial]), a.x + 14, cy - th, a.w - 28, { size: 15, maxH: th - 6 });

  const c = v.th.series[0]!;
  const side = loc(v, names[0]);
  const ax = chart(v, b, { title: T(v, `Asseln auf der Seite „${side}“`, `Woodlice on the “${side}” side`), short: T(v, `Asseln: ${side}`, `Woodlice: ${side}`), accent: c, x1: MINUTES, y1: LICE, xTicks: [0, 3, 6, 9, 12, 15], yTicks: [0, 5, 10, 15, 20], xLabel: T(v, 'Zeit in Minuten', 'time in minutes'), yLabel: T(v, 'Anzahl', 'number') });
  line(g, [[ax.left, ax.Y(LICE / 2)], [ax.right, ax.Y(LICE / 2)]], withAlpha(v.th.muted, 0.8), 1.6);
  label(v, T(v, 'Hälfte', 'half'), ax.right - 4, ax.Y(LICE / 2) + 11, { size: 12.5, align: 'right', color: v.th.muted });
  if (!v.hide) {
    line(g, all.slice(0, minute + 1).map((l, i) => [ax.X(i), ax.Y(countLeft(l))] as const), c, 2.6);
    all.slice(0, minute + 1).forEach((l, i) => dot(g, ax.X(i), ax.Y(countLeft(l)), 4, c));
  }
  handle(v, ax, minute, v.hide ? null : n, c);
  v.grab('minute', { x: ax.left - 12, y: ax.top, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 30 }, (x) => set(Math.round(Math.min(MINUTES, Math.max(0, ax.invX(x))))));
}
