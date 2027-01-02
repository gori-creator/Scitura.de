/** Ansichten „Chromosomenbild“ und „Alter und Trisomie 21“. */
import { mixColor, roundRect, withAlpha, seededRandom, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, curve, fit, frame, handle, label, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { bloodTube, chromosome, markColor } from './draw';
import { ANCHORS, chromosomes, deviation, per1000, ROWS, shape, type Chr, type Fall } from './model';
import { FALL_NAME, FALL_TEXT } from './names';

const chrIndex = (c: Chr): number => (c === 'X' ? 22 : c === 'Y' ? 23 : c);

const color = (v: PanelView, c: Chr): string => mixColor(v.th.series[c === 'X' || c === 'Y' ? 3 : 0]!, v.th.dark ? '#c9d4e3' : '#4a5a75', 0.55);

interface Spot {
  c: Chr;
  x: number;
  y: number;
  len: number;
  angle: number;
}

/** Geordnete Plätze je Chromosom, dazu die Felder der Paare */
function sorted(list: readonly Chr[], area: Rect, cw: number, rows: readonly (readonly Chr[])[] = ROWS): { spots: Spot[]; slots: { c: Chr; r: Rect }[] } {
  const spots: Spot[] = [];
  const slots: { c: Chr; r: Rect }[] = [];
  const maxLens = rows.map((row) => Math.max(...row.map((c) => shape(c).len)));
  const numH = area.h < 260 ? 14 : 18;
  const scale = Math.min((area.h - rows.length * (numH + 6)) / maxLens.reduce((a, b) => a + b, 0), 0.4);
  const total = maxLens.reduce((a, b) => a + b * scale + numH + 6, 0);
  let y = area.y + (area.h - total) / 2;
  rows.forEach((row, i) => {
    const h = maxLens[i]! * scale;
    const slot = area.w / Math.max(...rows.map((x) => x.length));
    const x0 = area.x + (area.w - slot * row.length) / 2;
    row.forEach((c, k) => {
      const mine = list.filter((x) => x === c);
      const mid = x0 + slot * (k + 0.5);
      const base = y + h;
      mine.forEach((_, j) => {
        const len = shape(c).len * scale;
        spots.push({ c, x: mid + (j - (mine.length - 1) / 2) * (cw + 1.5), y: base - len / 2, len, angle: 0 });
      });
      slots.push({ c, r: { x: mid - slot / 2 + 1, y: y - 2, w: slot - 2, h: h + numH + 2 } });
    });
    y += h + numH + 6;
  });
  return { spots, slots };
}

/** Ungeordnet: Chromosomen wie nach dem Ausstreichen verteilt, Reihenfolge wie in `sorted` */
function scattered(target: readonly Spot[], area: Rect, seed: number): Spot[] {
  const rand = seededRandom(seed);
  const cols = 7;
  const rows = Math.ceil(target.length / cols);
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j]!, cells[i]!];
  }
  return target.map((s, i) => {
    const cell = cells[i]!;
    return {
      ...s,
      x: area.x + ((cell % cols) + 0.5 + (rand() - 0.5) * 0.5) * (area.w / cols),
      y: area.y + (Math.floor(cell / cols) + 0.5 + (rand() - 0.5) * 0.4) * (area.h / rows),
      angle: (rand() - 0.5) * 2.4,
    };
  });
}

/** Nur das geordnete Chromosomenbild (Aufgabenbild) */
export function drawSet(v: PanelView, r: Rect, fall: Fall): void {
  const area = { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 8 };
  // flache Fläche (Handy): zwei lange Reihen statt vier, damit die Chromosomen größer bleiben
  const rows = area.h < 260 ? [[...ROWS[0]!, ...ROWS[1]!], [...ROWS[2]!, ...ROWS[3]!]] : ROWS;
  const cw = Math.max(3.5, Math.min(10, area.w / 60, area.h / 18));
  const { spots, slots } = sorted(chromosomes(fall), area, cw, rows);
  for (const s of slots) label(v, String(s.c), s.r.x + s.r.w / 2, s.r.y + s.r.h - 8, { size: 11, align: 'center', color: v.th.muted });
  for (const s of spots) chromosome(v, s.x, s.y, cw, s.len, shape(s.c).cen, chrIndex(s.c), color(v, s.c));
}

export function drawKaryo(v: PanelView, r: Rect, fall: Fall, t: number, picked: Chr | null, sortedOn: boolean): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.68, 0.7);
  const accent = v.th.series[0]!;
  card(v, left, accent);
  const top = cardTitle(v, left, T(v, 'Chromosomen einer Zelle', 'Chromosomes of one cell'), accent, T(v, 'Chromosomen', 'Chromosomes'));
  const area = { x: left.x + 8, y: top, w: left.w - 16, h: left.y + left.h - top - 10 };
  const list = chromosomes(fall);
  const cw = Math.max(6, Math.min(13, area.w / 52));
  const { spots, slots } = sorted(list, area, cw);
  const edge = Math.max(...spots.map((s) => s.len)) * 0.3;
  const from = scattered(spots, { x: area.x + edge * 0.4, y: area.y + edge, w: area.w - edge * 0.8, h: area.h - edge * 2 }, 41 + list.length);
  const e = t * t * (3 - 2 * t);
  const dev = deviation(fall);
  const odd = (c: Chr) => (dev === 21 ? c === 21 : dev === 'G' && (c === 'X' || c === 'Y'));
  const g = v.g;
  if (e > 0.98) {
    for (const s of slots) {
      const show = !v.hide && odd(s.c);
      if (show || picked === s.c) {
        roundRect(g, s.r.x, s.r.y, s.r.w, s.r.h, 8);
        g.fillStyle = withAlpha(show ? markColor(v) : v.th.series[3]!, 0.18);
        g.fill();
        g.strokeStyle = show ? markColor(v) : v.th.series[3]!;
        g.lineWidth = 2;
        g.stroke();
      }
      label(v, String(s.c), s.r.x + s.r.w / 2, s.r.y + s.r.h - 9, { size: 12.5, weight: 650, align: 'center' });
      g.strokeStyle = withAlpha(v.th.muted, 0.4);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(s.r.x + 3, s.r.y + s.r.h - 18);
      g.lineTo(s.r.x + s.r.w - 3, s.r.y + s.r.h - 18);
      g.stroke();
      v.hit(`chr-${s.c}`, s.r, T(v, `Chromosom ${s.c}`, `Chromosome ${s.c}`));
    }
  }
  spots.forEach((s, i) => {
    const a = from[i]!;
    chromosome(v, a.x + (s.x - a.x) * e, a.y + (s.y - a.y) * e, cw, s.len, shape(s.c).cen, chrIndex(s.c), color(v, s.c), a.angle * (1 - e));
  });

  card(v, right, v.th.series[2]!);
  let y = cardTitle(v, right, T(v, 'Befund', 'Finding'), v.th.series[2]!) + 4;
  const x = right.x + 14;
  let w = right.w - 28;
  const picW = f.narrow ? Math.min(74, w * 0.22) : w;
  const picH = f.narrow ? right.y + right.h - y - 10 : Math.min(110, right.h * 0.24);
  const pic = f.narrow ? { x: right.x + right.w - picW - 10, y, w: picW, h: picH } : { x, y: right.y + right.h - picH - 34, w, h: picH };
  bloodTube(v, pic);
  if (f.narrow) w -= picW + 6;
  else {
    const t2 = T(v, 'Blutprobe: weiße Blutzellen', 'Blood sample: white blood cells');
    label(v, t2, x + w / 2, right.y + right.h - 17, { size: fit(v, t2, 12, w), align: 'center', color: v.th.muted });
  }
  const bottom = f.narrow ? right.y + right.h - 10 : pic.y - 8;
  const head = v.hide ? '?' : FALL_NAME[fall][v.lang];
  const count = v.hide ? T(v, 'Anzahl: ?', 'Number: ?') : T(v, `${list.length} Chromosomen`, `${list.length} chromosomes`);
  label(v, head, x, y + 14, { size: fit(v, head, 24, w, 750), weight: 750 });
  label(v, count, x, y + 38, { size: fit(v, count, 13.5, w), color: v.th.muted });
  y += 52;
  const text = v.hide
    ? sortedOn
      ? T(v, 'Zähle die Chromosomen und tippe die Stelle an, die abweicht.', 'Count the chromosomes and tap the place that differs.')
      : T(v, 'Ordne zuerst mit dem Schalter „Ordnen“.', 'First sort them with the “Sort” switch.')
    : !sortedOn
      ? T(v, 'Ungeordnet sieht man die Abweichung kaum. Schalte „Ordnen“ ein.', 'Unsorted, the difference is hard to see. Switch on “Sort”.')
      : picked !== null
        ? odd(picked)
          ? T(v, `Richtig: Hier liegt die Abweichung. ${FALL_TEXT[fall].de}`, `Correct: this is the difference. ${FALL_TEXT[fall].en}`)
          : T(v, `Bei ${picked} ist die Anzahl wie üblich. ${FALL_TEXT[fall].de}`, `At ${picked} the number is as usual. ${FALL_TEXT[fall].en}`)
        : FALL_TEXT[fall][v.lang];
  paragraph(v, text, x, y, w, { size: 13.5, maxH: bottom - y });
}

export function drawAge(v: PanelView, r: Rect, age: number, set: (a: number) => void): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.52, 0.5);
  const accent = markColor(v);
  card(v, left, accent);
  let y = cardTitle(v, left, T(v, `Alter der Mutter: ${age} Jahre`, `Age of the mother: ${age} years`), accent, T(v, `${age} Jahre`, `${age} years`)) + 2;
  const k = per1000(age);
  const x = left.x + 14;
  const w = left.w - 28;
  const value = v.hide ? '?' : v.fmt.num(k, k < 3 ? 1 : 0);
  const head = T(v, `etwa ${value} von 1000 Geburten`, `about ${value} in 1000 births`);
  label(v, head, x, y + 10, { size: fit(v, head, 17, w, 700), weight: 700 });
  y += 26;
  const foot = 40;
  const cols = 40;
  const rows = 25;
  const cell = Math.min(w / cols, (left.y + left.h - y - foot) / rows);
  const ox = x + (w - cell * cols) / 2;
  const oy = y + (left.y + left.h - y - foot - cell * rows) / 2;
  const g = v.g;
  const rad = cell * 0.38;
  g.fillStyle = withAlpha(v.th.text, 0.2);
  g.beginPath();
  for (let i = 0; i < 1000; i++) {
    const cx = ox + ((i % cols) + 0.5) * cell;
    const cy = oy + (Math.floor(i / cols) + 0.5) * cell;
    g.moveTo(cx + rad, cy);
    g.arc(cx, cy, rad, 0, Math.PI * 2);
  }
  g.fill();
  if (!v.hide) {
    g.fillStyle = accent;
    // angefangene Punkte als Teil eines Kreises
    for (let i = 0; i < Math.ceil(k); i++) {
      const cx = ox + ((i % cols) + 0.5) * cell;
      const cy = oy + (Math.floor(i / cols) + 0.5) * cell;
      const part = Math.min(1, k - i);
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, rad * 1.45, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part);
      g.closePath();
      g.fill();
    }
  }
  paragraph(v, T(v, '1000 Punkte = 1000 Geburten. Farbig: Trisomie 21. Modell, gilt nicht für ein einzelnes Kind.', '1000 dots = 1000 births. Coloured: trisomy 21. A model; it says nothing about a single child.'), x, left.y + left.h - foot + 4, w, { size: 12, color: v.th.muted, maxH: foot - 8 });

  const a = chart(v, right, {
    title: T(v, 'Häufigkeit nach Alter', 'Frequency by age'),
    accent: v.th.series[0]!,
    x0: 20,
    x1: 45,
    y1: 35,
    xTicks: [20, 25, 30, 35, 40, 45],
    yTicks: [0, 5, 10, 15, 20, 25, 30, 35],
    xLabel: T(v, 'Alter in Jahren', 'age in years'),
    yLabel: T(v, 'je 1000 Geburten', 'per 1000 births'),
  });
  if (!v.hide) {
    curve(v, a, 45, per1000, v.th.series[0]!, { x0: 20, fill: true });
    for (const [x0, n] of ANCHORS) {
      g.beginPath();
      g.arc(a.X(x0), a.Y(1000 / n), 3.5, 0, Math.PI * 2);
      g.fillStyle = v.th.text;
      g.fill();
      const t = `1 : ${v.fmt.num(n, 0)}`;
      label(v, t, a.X(x0) + (x0 >= 45 ? -6 : x0 <= 20 ? 6 : 0), a.Y(1000 / n) - 14, { size: 12, align: x0 >= 45 ? 'right' : x0 <= 20 ? 'left' : 'center', halo: true });
    }
  }
  handle(v, a, age, v.hide ? null : per1000(age), v.th.series[3]!);
  v.grab('age', { x: a.left - 14, y: a.top - 14, w: a.right - a.left + 28, h: a.bottom - a.top + 28 }, (px) => set(Math.round(Math.max(20, Math.min(45, a.invX(px))))));
}
