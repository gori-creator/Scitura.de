/** Ansichten: durch den Winter, Winterschlaf des Igels. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, cover, curve, fit, frame, handle, label, loc, measure, meter, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { active, bodyTemp, HEDGEHOG, massAfter, MONTHS, outside, STRATEGY, WINTER, type WinterAnimal } from './model';
import { ANIMAL, MONTH_NAMES, STRATEGIES, STRATEGY_TEXT } from './names';

const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
export const clip = (g: G, r: Rect, draw: () => void): void => {
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 11);
  g.clip();
  draw();
  g.restore();
};

/** Landschaft; snow: 0 Herbst bis 1 Winter */
function land(v: PanelView, m: Rect, snow: number): void {
  const g = v.g;
  const y = m.y + m.h * 0.64;
  const sky = g.createLinearGradient(0, m.y, 0, y);
  sky.addColorStop(0, v.th.dark ? '#33526d' : '#bcdcf0');
  sky.addColorStop(1, v.th.dark ? '#5b7a90' : '#eef6fa');
  g.fillStyle = sky;
  g.fillRect(m.x, m.y, m.w, m.h);
  g.fillStyle = v.th.dark ? '#5d6f38' : '#a9bd68';
  g.fillRect(m.x, y, m.w, m.h);
  if (snow > 0) {
    g.globalAlpha = snow;
    cover(v, 'winterlandschaft', m, 11);
    g.globalAlpha = 1;
  }
}
/** Laubhaufen oder Erdhöhle im Anschnitt */
function den(v: PanelView, x: number, y: number, w: number, leaves: boolean): void {
  const g = v.g;
  g.fillStyle = leaves ? '#6d4a26' : '#7b6a52';
  g.beginPath();
  g.ellipse(x, y, w * 0.62, w * 0.46, 0, Math.PI, TAU);
  g.fill();
  if (leaves)
    for (let i = 0; i < 130; i++) {
      const a = Math.PI + ((i * 0.618) % 1) * Math.PI;
      const q = Math.sqrt((i * 0.377) % 1);
      g.fillStyle = ['#a8662c', '#8a4f22', '#c98a3a', '#b3742f'][i % 4]!;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * w * 0.63 * q, y + Math.sin(a) * w * 0.47 * q, w * 0.055, w * 0.03, i, 0, TAU);
      g.fill();
    }
  else
    for (let i = 0; i < 60; i++) {
      const a = Math.PI + ((i * 0.618) % 1) * Math.PI;
      const q = 0.74 + 0.28 * ((i * 0.377) % 1);
      g.fillStyle = ['#8f8a80', '#a7a195', '#77726a'][i % 3]!;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * w * 0.6 * q, y + Math.sin(a) * w * 0.44 * q - w * 0.03, w * 0.1, w * 0.07, i, 0, TAU);
      g.fill();
    }
  g.fillStyle = '#2c1f13';
  g.beginPath();
  g.ellipse(x, y, w * 0.42, w * 0.33, 0, Math.PI, TAU);
  g.fill();
}
/** Kobel aus Zweigen in einer Astgabel */
function drey(v: PanelView, x: number, y: number, d: number): void {
  const g = v.g;
  g.lineCap = 'round';
  g.strokeStyle = '#5b4128';
  for (const [x0, y0, x1, y1, w] of [[0.05, 2.1, 0, 0.4, 0.34], [0, 0.6, -1.1, -0.7, 0.17], [0, 0.6, 1.1, -0.9, 0.2], [0.6, -0.15, 1.4, 0, 0.1], [-0.6, -0.1, -1.5, 0.1, 0.1]] as const) {
    g.lineWidth = d * w;
    g.beginPath();
    g.moveTo(x + x0 * d, y + y0 * d);
    g.lineTo(x + x1 * d, y + y1 * d);
    g.stroke();
  }
  g.fillStyle = '#4b3722';
  g.beginPath();
  g.ellipse(x, y, d * 0.72, d * 0.6, 0, 0, TAU);
  g.fill();
  for (let i = 0; i < 190; i++) {
    const a = (i * 2.399) % TAU;
    g.strokeStyle = ['#7a5a34', '#94724a', '#5f4426', '#6d7a3c'][i % 4]!;
    g.lineWidth = d * 0.03;
    const q = Math.sqrt((i * 0.7549) % 1) * 0.68;
    const px = x + Math.cos(a) * d * q;
    const py = y + Math.sin(a) * d * q * 0.84;
    const b = a + Math.PI / 2 + (((i * 0.377) % 1) - 0.5) * 1.6; // Zweige liegen kreuz und quer, meist am Rand entlang
    const l = d * (0.14 + 0.12 * ((i * 0.77) % 1));
    g.beginPath();
    g.moveTo(px - Math.cos(b) * l, py - Math.sin(b) * l * 0.84);
    g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l * 0.84);
    g.stroke();
  }
  g.fillStyle = '#1f150c';
  g.beginPath();
  g.ellipse(x + d * 0.3, y + d * 0.05, d * 0.17, d * 0.15, 0, 0, TAU);
  g.fill();
}

const monthText = (v: PanelView, m: number): string => loc(v, MONTH_NAMES[Math.min(7, Math.floor(m))]!);

export function drawWinter(v: PanelView, r: Rect, a: WinterAnimal, m: number, set: (m: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.52, 0.58);
  const s = STRATEGY[a];
  const acc = v.th.series[0]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, v.hide ? loc(v, ANIMAL[a]) : `${loc(v, ANIMAL[a])}: ${loc(v, STRATEGIES[s])}`, acc);
  // Kacheln mit allen Tieren
  const th = f.narrow ? 62 : 72;
  const ty = p.y + p.h - 12 - th;
  const short = (k: WinterAnimal): string => (k === 'zauneidechse' ? T(v, 'Eidechse', 'Lizard') : k === 'storch' ? T(v, 'Storch', 'Stork') : loc(v, ANIMAL[k]));
  const need = WINTER.map((k) => measure(v, short(k), 12.5, 600) + 16); // Breite nach Länge des Namens
  const sum = need.reduce((a0, b0) => a0 + b0, 0);
  const tw = p.w - 24 - 4 * 6;
  let tx = p.x + 12;
  WINTER.forEach((k, i) => {
    const w = (need[i]! / sum) * tw;
    const z: Rect = { x: tx, y: ty, w, h: th };
    tx += w + 6;
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = k === a ? withAlpha(acc, v.th.dark ? 0.3 : 0.14) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = k === a ? acc : withAlpha(v.th.text, 0.18);
    g.lineWidth = k === a ? 2.3 : 1.2;
    g.stroke();
    if (k === 'eichhoernchen') {
      if (!photo(v, k, { x: z.x + 5, y: z.y + 4, w: z.w - 10, h: z.h - 24 })) photo(v, 'walnuss', { x: z.x + 12, y: z.y + 7, w: z.w - 24, h: z.h - 29 });
    } else photo(v, k, { x: z.x + 5, y: z.y + 4, w: z.w - 10, h: z.h - 24 });
    const n = loc(v, ANIMAL[k]);
    const sn = short(k);
    label(v, sn, z.x + z.w / 2, z.y + z.h - 10, { size: fit(v, sn, 12.5, z.w - 4, 600), weight: 600, align: 'center' });
    v.hit(`tier-${k}`, z, n);
  });
  const lh = f.narrow ? 88 : 92;
  const sc: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: ty - lh - y0 - 10 };
  const snow = Math.max(0, Math.min(1, (6 - outside(m)) / 3));
  const on = active(a, m);
  clip(g, sc, () => {
    land(v, sc, snow);
    const d = Math.min(sc.h * 0.86, sc.w * 0.5);
    const x = sc.x + sc.w / 2;
    const base = sc.y + sc.h * 0.93;
    if (a === 'eichhoernchen') {
      const k = sc.h * 0.36;
      drey(v, x, sc.y + sc.h * 0.42, k);
      if (!photo(v, 'eichhoernchen', { x: Math.min(x + k * 1.1, sc.x + sc.w - d * 0.56), y: base - d * 0.6, w: d * 0.6, h: d * 0.6 })) photo(v, 'walnuss', { x: x + k * 1.5, y: base - d * 0.22, w: d * 0.22, h: d * 0.22 });
    } else if (a === 'storch' && !on) {
      const t = v.hide ? T(v, 'nicht da', 'not here') : T(v, 'im Süden', 'in the south');
      const w = measure(v, t, 17, 700) + 28;
      roundRect(g, x - w / 2, sc.y + sc.h * 0.5 - 17, w, 34, 10);
      g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.88);
      g.fill();
      label(v, t, x, sc.y + sc.h * 0.5, { size: 17, weight: 700, align: 'center' });
    }
    else if ((a === 'igel' || a === 'zauneidechse') && !on) {
      den(v, x, base, d * 1.25, a === 'igel');
      if (a !== 'igel' || !photo(v, 'igel-schlafend', { x: x - d * 0.25, y: base - d * 0.46, w: d * 0.5, h: d * 0.5 })) photo(v, a, a === 'igel' ? { x: x - d * 0.3, y: base - d * 0.44, w: d * 0.6, h: d * 0.46 } : { x: x - d * 0.42, y: base - d * 0.26, w: d * 0.84, h: d * 0.26 });
    } else photo(v, a, { x: x - d / 2, y: base - d, w: d, h: d });
  });
  const text = v.hide ? T(v, 'Wie kommt dieses Tier durch den Winter? Achte auf die Körpertemperatur.', 'How does this animal get through the winter? Look at the body temperature.') : loc(v, STRATEGY_TEXT[s]);
  paragraph(v, text, p.x + 14, sc.y + sc.h + 9, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: lh - 6 });

  const n0 = (x: number) => v.fmt.num(x, 0);
  const ax = chart(v, q, {
    title: v.hide ? T(v, `${monthText(v, m)}: außen ${n0(outside(m))} °C`, `${monthText(v, m)}: outside ${n0(outside(m))} °C`) : T(v, `${monthText(v, m)}: Körper ${n0(bodyTemp(a, m))} °C`, `${monthText(v, m)}: body ${n0(bodyTemp(a, m))} °C`),
    accent: v.th.series[1]!,
    x1: MONTHS,
    y1: 45,
    xTicks: [0, 1, 2, 3, 4, 5, 6, 7],
    xText: (x) => loc(v, MONTH_NAMES[x]!),
    yTicks: [0, 10, 20, 30, 40],
    xLabel: T(v, 'Monat (jeweils Anfang)', 'month (start of each)'),
    yLabel: T(v, 'Temperatur in °C', 'temperature in °C'),
  });
  curve(v, ax, MONTHS, outside, v.th.series[0]!, { dash: [6, 5] });
  label(v, T(v, 'außen', 'outside'), ax.X(0.12), ax.Y(3.4), { size: 13, color: v.th.series[0]!, weight: 650 });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.Y(44), w: ax.right - ax.left - 16, h: ax.Y(20) - ax.Y(44) }, T(v, 'Skizziere die Körpertemperatur', 'Sketch the body temperature'));
    handle(v, ax, m, null, v.th.series[1]!);
  } else {
    // feine Schritte, damit das kurze Aufwachen senkrecht wirkt
    g.beginPath();
    for (let i = 0; i <= 800; i++) {
      const x = (i / 800) * MONTHS;
      if (i) g.lineTo(ax.X(x), ax.Y(bodyTemp(a, x)));
      else g.moveTo(ax.X(x), ax.Y(bodyTemp(a, x)));
    }
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    g.stroke();
    handle(v, ax, m, bodyTemp(a, m), v.th.series[1]!);
  }
  v.grab('m', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(MONTHS, ax.invX(x))) * 10) / 10));
}

/** ein Herzschlag als Kurve, u von 0 bis 1 */
function beat(u: number): number {
  if (u < 0.12) return 0.14 * Math.sin((u / 0.12) * Math.PI);
  if (u < 0.2) return 0;
  if (u < 0.24) return -0.14 * ((u - 0.2) / 0.04);
  if (u < 0.29) return -0.14 + 1.14 * ((u - 0.24) / 0.05);
  if (u < 0.34) return 1 - 1.25 * ((u - 0.29) / 0.05);
  if (u < 0.38) return -0.25 + 0.25 * ((u - 0.34) / 0.04);
  if (u < 0.5) return 0;
  if (u < 0.72) return 0.26 * Math.sin(((u - 0.5) / 0.22) * Math.PI);
  return 0;
}
export function drawSleep(v: PanelView, r: Rect, sleep: boolean, mass: number): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.5, 0.5);
  const h = HEDGEHOG[sleep ? 'schlaf' : 'wach'];
  const acc = v.th.series[sleep ? 0 : 1]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, sleep ? T(v, 'Igel im Winterschlaf', 'Hedgehog in hibernation') : T(v, 'Igel, wach', 'Hedgehog, awake'), acc);
  const by = p.y + p.h - 48;
  const bw = (p.w - 24 - 8) / 2;
  [false, true].forEach((s, i) => {
    const z: Rect = { x: p.x + 12 + i * (bw + 8), y: by, w: bw, h: 36 };
    const t = s ? T(v, 'Winterschlaf', 'hibernation') : T(v, 'wach', 'awake');
    chip(v, z, t, s === sleep, v.th.series[s ? 0 : 1]!, 14);
    v.hit(`schlaf-${s ? 1 : 0}`, z, t);
  });
  const mh = 58;
  const sc: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: by - mh - y0 - 10 };
  clip(g, sc, () => {
    land(v, sc, sleep ? 1 : 0);
    const d = Math.min(sc.h * 0.9, sc.w * 0.55);
    const x = sc.x + sc.w / 2;
    const base = sc.y + sc.h * 0.94;
    const k = 1 + 0.02 * Math.sin((v.still ? 0 : v.time) * (h.atem / 60) * TAU);
    if (sleep) den(v, x, base, d * 1.3, true);
    const z = (sleep ? d * 0.58 : d * 0.9) * k;
    if (!sleep || !photo(v, 'igel-schlafend', { x: x - z * 0.45, y: base - z * 0.84, w: z * 0.9, h: z * 0.9 })) photo(v, 'igel', { x: x - z / 2, y: base - z * 0.86, w: z, h: z * 0.86 });
  });
  const n = (x: number) => v.fmt.num(x, 0);
  const a = massAfter(mass);
  const my = by - mh;
  label(v, T(v, `Masse im Herbst: ${n(mass)} g`, `autumn mass: ${n(mass)} g`), p.x + 14, my + 8, { size: 14, weight: 600 });
  label(v, v.hide ? T(v, 'Frühling: ?', 'spring: ?') : T(v, `Frühling: ${n(a)} g`, `spring: ${n(a)} g`), p.x + p.w - 14, my + 8, { size: 14, weight: 700, align: 'right' });
  const w = p.w - 28;
  roundRect(g, p.x + 14, my + 22, (w * mass) / 1400, 14, 7);
  g.fillStyle = withAlpha(v.th.series[3]!, 0.35);
  g.fill();
  if (!v.hide) {
    roundRect(g, p.x + 14, my + 22, (w * a) / 1400, 14, 7);
    g.fillStyle = v.th.series[3]!;
    g.fill();
  }

  card(v, q);
  const y1 = cardTitle(v, q, T(v, 'Herzschlag in 10 Sekunden', 'Heartbeat in 10 seconds'));
  const mt = q.y + q.h - 3 * 40 - 6;
  const e: Rect = { x: q.x + 14, y: y1 + 2, w: q.w - 28, h: mt - y1 - 14 };
  clip(g, e, () => {
    g.fillStyle = v.th.dark ? '#0e1a16' : '#f2f8f4';
    g.fillRect(e.x, e.y, e.w, e.h);
    g.strokeStyle = withAlpha(v.th.series[2]!, 0.2);
    g.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      g.beginPath();
      g.moveTo(e.x + (e.w * i) / 10, e.y);
      g.lineTo(e.x + (e.w * i) / 10, e.y + e.h);
      g.stroke();
    }
    if (v.hide) return;
    const t0 = v.still ? 0 : v.time;
    const per = 60 / h.puls;
    const width = Math.min(per, 0.9); // ein Schlag dauert im Modell höchstens 0,9 s
    g.beginPath();
    for (let i = 0; i <= e.w; i += 0.15) {
      const t = t0 + (i / e.w) * 10;
      const u = (((t % per) + per) % per) / width;
      const y = e.y + e.h * (0.64 - 0.44 * (u < 1 ? beat(u) : 0));
      if (i) g.lineTo(e.x + i, y);
      else g.moveTo(e.x, y);
    }
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.stroke();
  });
  if (v.hide) veil(v, { x: e.x + 6, y: e.y + 6, w: e.w - 12, h: e.h - 12 }, T(v, 'Wie ändert sich der Herzschlag?', 'How does the heartbeat change?'));
  meter(v, q.x + 14, mt, q.w - 28, T(v, 'Herzschläge je Minute', 'heartbeats per minute'), n(h.puls), v.hide ? null : h.puls / 200, v.th.series[2]!);
  meter(v, q.x + 14, mt + 40, q.w - 28, T(v, 'Atemzüge je Minute', 'breaths per minute'), n(h.atem), v.hide ? null : h.atem / 50, v.th.series[0]!);
  meter(v, q.x + 14, mt + 80, q.w - 28, T(v, 'Körpertemperatur', 'body temperature'), `${n(h.temp)} °C`, v.hide ? null : h.temp / 40, v.th.series[1]!);
}
