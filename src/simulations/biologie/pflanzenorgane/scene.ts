/** Ansichten: fehlende Organe, Wurzelhaare, gefärbtes Wasser, Sog, Gewebe im Schnitt. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chipRow, fit, frame, L, label, loc, meter, num, paragraph, photo, photoRow, plate, slider, split, T, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { drawCut } from './cuts';
import { clipBox, disc, leaf, soil, stoma, TAU, unblue, withered } from './draw';
import { CUTS, ORGANS, rise, ROOT, STALK, suction, supply, surface, tinted, wilt, type Cut, type Lost } from './model';
import { CUT_NAMES, LOST_NAMES, LOST_WHY, PARTS } from './names';

const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
type Set = (x: Record<string, number | string | boolean>) => void;

/* ---------- Was fehlt der Pflanze? ---------- */
/** Anteil der Bildhöhe, in dem beim Raps die Wurzel beginnt */
const GROUND = 0.64;
/** Raps in waagerechten Streifen: so lässt er sich biegen und zerschneiden */
function plant(v: PanelView, cx: number, groundY: number, ph: number, lost: Lost, t: number): void {
  const g = v.g;
  const w = wilt(lost, t);
  const img = withered(v, 'raps-ganz', w);
  const plain = v.image('raps-ganz');
  if (!img || !plain) return;
  const [iw, ih] = [plain.width, plain.height];
  const pw = (ph * iw) / ih;
  const N = 170;
  const cut = 0.61;
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const top = u < (lost === 'spross' ? cut : GROUND);
    if (!top && lost === 'wurzel') break;
    const source = top ? img : plain;
    // oben gebogen, unten im Boden unverändert
    const up = Math.max(0, GROUND - u);
    const lift = lost === 'spross' && top ? 0.05 * ph : 0;
    const dx = top ? w * 0.9 * up * up * ph : 0;
    const y = groundY - up * ph * (1 - 0.16 * w) + Math.max(0, u - GROUND) * ph - lift;
    const sh = ih / N;
    const dh = (ph / N) * (top ? 1 - 0.16 * w : 1) + 0.6;
    const naked = lost === 'blatt' && u > 0.235 && u < GROUND - 0.02;
    const [a, b] = naked ? [0.425, 0.485] : [0, 1];
    g.drawImage(source, a * iw, i * sh, (b - a) * iw, sh, cx - 0.455 * pw + a * pw + dx, y, (b - a) * pw, dh);
  }
}
export function drawOrgans(v: PanelView, r: Rect, lost: Lost, t: number, set: Set): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.47);
  const green = v.th.series[2]!;
  const blue = v.th.series[0]!;
  card(v, a, green);
  const y = cardTitle(v, a, T(v, 'Gesund und zum Vergleich', 'Healthy and for comparison'), green, T(v, 'Vergleich', 'Comparison'));
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  clipBox(v, q, () => {
    const ph = Math.min(q.h - 44, ((q.w / 2 - 6) * 4) / 3);
    const gy = q.y + 36 + (q.h - 44 - ph) / 2 + GROUND * ph;
    soil(v, q, gy);
    plant(v, q.x + q.w * 0.25, gy, ph, 'keins', t);
    plant(v, q.x + q.w * 0.73, gy, ph, lost, t);
  });
  const pw = Math.min(170, q.w / 2 - 14);
  plate(v, { x: q.x + q.w * 0.25 - pw / 2, y: q.y + 7, w: pw, h: 26 }, loc(v, LOST_NAMES.keins), green, 13);
  plate(v, { x: q.x + q.w * 0.75 - pw / 2, y: q.y + 7, w: pw, h: 26 }, loc(v, LOST_NAMES[lost]), lost === 'keins' ? green : v.th.series[1]!, 13);

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Was fehlt der rechten Pflanze?', 'What is the right plant lacking?'), v.th.series[4]!, T(v, 'Was fehlt rechts?', 'What is missing?'));
  const chips = ORGANS.map((o) => ({ id: `weg-${o}`, name: LOST_NAMES[o], on: o === lost, color: v.th.series[4]! }));
  const [x, w] = [b.x + 14, b.w - 28];
  let cy = y1 + chipRow(v, x, y1, w, chips, 2) + 8;
  slider(v, { x, y: cy, w, h: 40 }, { id: 't', text: T(v, 'Zeit seit dem Eingriff', 'Time since the change'), value: t === 1 ? T(v, '1 Tag', '1 day') : `${num(t, v.lang)} ${T(v, 'Tage', 'days')}`, min: 0, max: 6, x: t, color: blue, set: (k) => set({ t: Math.round(k * 2) / 2 }) });
  cy += 46;
  const s = supply(lost, t);
  const gap = f.narrow ? 32 : 38;
  const pct = (k: number) => `${Math.round(k * 100)} %`;
  meter(v, x, cy, w, T(v, 'Wasser-Nachschub', 'water supply'), pct(s.water), v.hide ? null : s.water, blue);
  meter(v, x, cy + gap, w, T(v, 'Mineralstoffe', 'minerals'), pct(s.minerals), v.hide ? null : s.minerals, v.th.series[3]!);
  meter(v, x, cy + 2 * gap, w, T(v, 'Zucker', 'sugar'), pct(s.sugar), v.hide ? null : s.sugar, green);
  cy += 3 * gap + 2;
  paragraph(v, v.hide ? T(v, 'Was fehlt dieser Pflanze, und warum?', 'What is this plant lacking, and why?') : loc(v, LOST_WHY[lost]), x, cy, w, { size: f.narrow ? 14 : 15, maxH: b.y + b.h - cy - 6 });
}

/* ---------- Wurzelhaare ---------- */
export function drawHairs(v: PanelView, r: Rect, n: number, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.5);
  const tone = v.th.series[3]!;
  const blue = v.th.series[0]!;
  card(v, a, tone);
  const y = cardTitle(v, a, n ? T(v, `${n} Wurzelhaare auf 1 cm`, `${n} root hairs on 1 cm`) : T(v, 'Wurzel ohne Haare', 'Root without hairs'), tone);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const sw = q.w * 0.36;
  // Der Keimling füllt nur die mittlere Hälfte des Fotos
  const img = v.image('kressekeimling-wurzelhaare');
  const ih = Math.min(q.h - 30, sw / 0.49);
  const iy = q.y + 24 + (q.h - 28 - ih) / 2;
  if (img) g.drawImage(img, 0.24 * img.width, 0, 0.49 * img.width, img.height, q.x + (sw - 0.49 * ih) / 2, iy, 0.49 * ih, ih);
  label(v, T(v, 'Kressekeimling', 'cress seedling'), q.x + 6, q.y + 10, { size: 13, color: v.th.muted });
  const rad = Math.min((q.w - sw) / 2 - 4, q.h / 2 - 6);
  const zx = q.x + sw + (q.w - sw) / 2;
  const zy = q.y + q.h / 2;
  zoomCircle(
    v,
    zx,
    zy,
    rad,
    (z) => {
      g.fillStyle = '#6b4a32';
      g.fillRect(z.x, z.y, z.w, z.h);
      const rnd = seededRandom(5);
      for (let i = 0; i < 90; i++) {
        g.beginPath();
        g.ellipse(z.x + rnd() * z.w, z.y + rnd() * z.h, 4 + rnd() * 9, 3 + rnd() * 7, rnd() * 3, 0, TAU);
        g.fillStyle = ['#543824', '#8b6748', '#a58462'][i % 3]!;
        g.fill();
        if (i % 2) disc(g, z.x + rnd() * z.w, z.y + rnd() * z.h, 2 + rnd() * 2, '#5aa6e0');
      }
      const half = rad * 0.17;
      const count = Math.round(n / 8);
      g.lineCap = 'round';
      g.lineWidth = 2;
      g.strokeStyle = '#f5ecd2';
      for (let i = 0; i < count; i++) {
        const side = i % 2 ? 1 : -1;
        // gleichmäßig verteilt, unabhängig von der Anzahl
        const py = z.y + ((i * 0.6180339) % 1) * z.h;
        const len = rad * (0.46 + 0.24 * ((i * 0.37) % 1));
        const bend = (((i * 0.71) % 1) - 0.5) * 26;
        g.beginPath();
        g.moveTo(zx + side * half * 0.9, py);
        g.quadraticCurveTo(zx + side * (half + len * 0.5), py + bend, zx + side * (half + len), py + bend * 0.4);
        g.stroke();
      }
      const c = g.createLinearGradient(zx - half, 0, zx + half, 0);
      c.addColorStop(0, '#d8c69a');
      c.addColorStop(0.45, '#fbf5e2');
      c.addColorStop(1, '#cdb988');
      g.fillStyle = c;
      g.fillRect(zx - half, z.y, 2 * half, z.h);
      g.strokeStyle = withAlpha('#8a744a', 0.35);
      g.lineWidth = 1;
      for (let k = 0; k < 16; k++) {
        g.beginPath();
        g.moveTo(zx - half, z.y + (k / 16) * z.h);
        g.lineTo(zx + half, z.y + (k / 16) * z.h + 4);
        g.stroke();
      }
    },
    { x: q.x + sw / 2, y: iy + ih * 0.5 },
  );

  card(v, b);
  const all = surface(n);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Wie viel Oberfläche?', 'How much surface?') : T(v, `Oberfläche: ${num(all, v.lang)} mm²`, `Surface: ${num(all, v.lang)} mm²`), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  paragraph(v, T(v, 'So groß wäre die Oberfläche von 1 cm Wurzel, ausgebreitet und vergrößert.', 'This is the surface of 1 cm of root, spread out and enlarged.'), x, y1 + 2, w, { size: 14, maxH: 40 });
  const low = f.narrow ? 100 : 128;
  const top = y1 + 48;
  const room = b.y + b.h - low - top;
  // 10 mm breit, bis 4,7 mm hoch
  const mm = Math.min(w / 10, room / 4.8);
  const bx = x + (w - 10 * mm) / 2;
  const base = top + 4.75 * mm;
  const part = (from: number, to: number, color: string, name: string): void => {
    if (to <= from) return;
    g.fillStyle = withAlpha(color, v.th.dark ? 0.5 : 0.34);
    g.fillRect(bx, base - to * mm, 10 * mm, (to - from) * mm);
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.strokeRect(bx, base - to * mm, 10 * mm, (to - from) * mm);
    if ((to - from) * mm > 20) label(v, name, bx + 5 * mm, base - ((from + to) / 2) * mm, { size: 14, weight: 650, align: 'center' });
  };
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  g.lineWidth = 1;
  for (let k = 0; k <= 10; k++) {
    g.beginPath();
    g.moveTo(bx + k * mm, base - 4.72 * mm);
    g.lineTo(bx + k * mm, base);
    g.stroke();
  }
  if (!v.hide) {
    part(ROOT / 10, all / 10, blue, T(v, 'Wurzelhaare', 'root hairs'));
  }
  part(0, ROOT / 10, tone, T(v, 'Wurzel allein', 'root alone'));
  const sy = b.y + b.h - low + 6;
  slider(v, { x, y: sy, w, h: 40 }, { id: 'n', text: T(v, 'Wurzelhaare', 'root hairs'), value: String(n), min: 0, max: 1000, x: n, color: blue, set: (k) => set({ n: Math.round(k / 50) * 50 }) });
  const times = num(all / ROOT, v.lang);
  const say = v.hide
    ? T(v, 'Jedes Haar: 1 mm lang, 0,01 mm dick. Rechne die Oberfläche aus.', 'Each hair: 1 mm long, 0.01 mm thick. Work out the surface.')
    : n
      ? T(v, `Das ist ${times}-mal so viel wie ohne Haare. So gelangt mehr Wasser in die Wurzel.`, `That is ${times} times as much as without hairs. So more water gets into the root.`)
      : T(v, 'Lass Wurzelhaare wachsen und vergleiche die Flächen.', 'Let root hairs grow and compare the areas.');
  paragraph(v, say, x, sy + 48, w, { size: 15, maxH: b.y + b.h - sy - 52 });
}

/* ---------- Gefärbtes Wasser ---------- */
export function drawDye(v: PanelView, r: Rect, t: number, leaves: boolean, h: number, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.48);
  const blue = v.th.series[0]!;
  const up = rise(t, leaves);
  card(v, a, blue);
  const y = cardTitle(v, a, T(v, `Nach ${num(t, v.lang)} Stunden`, `After ${num(t, v.lang)} hours`), blue);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const ph = Math.min(q.h, (q.w * 4) / 3);
  const pw = ph * 0.75;
  const px = q.x + (q.w - pw) / 2 - (f.narrow ? 20 : 0);
  const py = q.y + q.h - ph;
  // Blätter setzen bei 0,40 der Bildhöhe an, die Stange steht bei 0,90 auf dem Glasboden
  const [LEAF, FOOT] = [0.4, 0.9];
  const Y = (cm: number): number => py + (FOOT - (cm / STALK) * (FOOT - LEAF)) * ph;
  const pure = unblue(v, 'sellerie-gefaerbt', 0.5);
  const dyed = v.image('sellerie-gefaerbt');
  const clip = (from: number, to: number, draw: () => void, right = 1): void => {
    g.save();
    g.beginPath();
    g.rect(px, py + from * ph, right * pw, (to - from) * ph);
    g.clip();
    draw();
    g.restore();
  };
  if (pure && dyed) {
    const all = (): void => g.drawImage(pure, px, py, pw, ph);
    // ohne Blätter auch die Blattspitze rechts neben der Stange weglassen
    if (leaves) clip(0, 0.47, all);
    else clip(LEAF, 0.47, all, 0.54);
    clip(0.47, 1, all);
    const c = tinted(t, leaves);
    if (c > 0)
      clip(0, LEAF, () => {
        g.globalAlpha = c;
        g.drawImage(dyed, px, py, pw, ph);
      });
  }
  // Schnittlinie zum Ziehen
  const hy = Y(h);
  const red = v.th.series[1]!;
  g.strokeStyle = red;
  g.lineWidth = 2.5;
  g.setLineDash([7, 5]);
  g.beginPath();
  g.moveTo(px + pw * 0.24, hy);
  g.lineTo(px + pw * 0.9, hy);
  g.stroke();
  g.setLineDash([]);
  const tag: Rect = { x: Math.min(px + pw * 0.78, q.x + q.w - 104), y: hy - 14, w: 104, h: 28 };
  plate(v, tag, T(v, `Schnitt ${num(h, v.lang, 0)} cm`, `cut ${num(h, v.lang, 0)} cm`), red, 13, true);
  v.grab('h', { x: q.x, y: Y(STALK) - 14, w: q.w, h: Y(0) - Y(STALK) + 28 }, (_x, my) => set({ h: clampTo(Math.round(((py + FOOT * ph - my) / ((FOOT - LEAF) * ph)) * STALK), 1, STALK) }));

  card(v, b);
  const y1 = cardTitle(v, b, T(v, `Schnitt in ${num(h, v.lang, 0)} cm Höhe`, `Cut at ${num(h, v.lang, 0)} cm`), red);
  const [x, w] = [b.x + 14, b.w - 28];
  const low = f.narrow ? 176 : 190;
  const z: Rect = { x, y: y1, w, h: b.y + b.h - low - y1 };
  const there = up >= h;
  const cut = there ? v.image('sellerie-querschnitt') : unblue(v, 'sellerie-querschnitt', 1);
  if (cut) {
    const s = Math.min(z.w, z.h * 1.1);
    g.drawImage(cut, z.x + (z.w - s) / 2, z.y + (z.h - s) / 2, s, s);
  }
  let cy = b.y + b.h - low + 4;
  slider(v, { x, y: cy, w, h: 40 }, { id: 't', text: T(v, 'Zeit im blauen Wasser', 'Time in the blue water'), value: `${num(t, v.lang)} h`, min: 0, max: 24, x: t, color: blue, set: (k) => set({ tf: Math.round(k) }) });
  cy += 46;
  const chips = [
    { id: 'bl-1', name: L('mit Blättern', 'with leaves'), on: leaves, color: v.th.series[2]! },
    { id: 'bl-0', name: L('ohne Blätter', 'without leaves'), on: !leaves, color: v.th.series[2]! },
  ];
  cy += chipRow(v, x, cy, w, chips, 2) + 10;
  const say = v.hide
    ? T(v, 'Wo läuft das Wasser, und was treibt es an?', 'Where does the water run, and what drives it?')
    : there
      ? T(v, 'Blau sind nur die Punkte: Das sind die Leitungsbahnen. Von außen sieht man davon fast nichts.', 'Only the dots are blue: these are the vascular bundles. From outside you can hardly see them.')
      : leaves
        ? T(v, `Hier ist noch keine Farbe. Schneide tiefer oder warte.`, 'No dye here yet. Cut lower or wait.')
        : T(v, 'Ohne Blätter steigt das Wasser kaum. Es fehlt die Verdunstung, die es nachzieht.', 'Without leaves the water hardly rises. The evaporation that draws it up is missing.');
  const ph2 = paragraph(v, say, x, cy, w, { size: 15, maxH: 62 });
  label(v, T(v, 'Die Stange ist ein Blattstiel. Höhen im Modell.', 'The stick is a leaf stalk. Heights are a model.'), x, Math.min(cy + ph2 + 12, b.y + b.h - 11), { size: fit(v, 'Die Stange ist ein Blattstiel. Höhen im Modell.', 12.5, w), color: v.th.muted });
}

/* ---------- Sog in den Blättern ---------- */
export interface SuctionState {
  leaves: number;
  open: number;
  humidity: number;
  wind: number;
  /** Lage der Luftblase, 0 … 100 mm */
  pos: number;
}
function potometer(v: PanelView, q: Rect, s: SuctionState, speed: number): void {
  const g = v.g;
  const dark = v.th.dark;
  const X = (k: number) => q.x + k * q.w;
  const Y = (k: number) => q.y + k * q.h;
  const time = v.still ? 0.4 : v.time;
  const back = g.createLinearGradient(0, q.y, 0, q.y + q.h);
  back.addColorStop(0, dark ? '#22364c' : '#e9f3fb');
  back.addColorStop(1, dark ? '#1b2a3b' : '#f8fbfd');
  g.fillStyle = back;
  g.fillRect(q.x, q.y, q.w, q.h);
  g.fillStyle = dark ? '#5a4634' : '#c9a882';
  g.fillRect(q.x, Y(0.93), q.w, q.h * 0.07);
  const glass = dark ? '#a9c6dd' : '#7d9db8';
  const water = '#5fb0e6';
  const tx = X(0.7);
  const ty = Y(0.6);
  const cy = Y(0.78);
  const tube = Math.max(6, q.w * 0.016);
  const x0 = X(0.1);
  // Becherglas links
  g.fillStyle = withAlpha(water, 0.6);
  g.fillRect(X(0.04), Y(0.85), q.w * 0.14, q.h * 0.08);
  g.strokeStyle = glass;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(X(0.04), Y(0.81));
  g.lineTo(X(0.04), Y(0.93));
  g.lineTo(X(0.18), Y(0.93));
  g.lineTo(X(0.18), Y(0.81));
  g.stroke();
  // Rohr: Becher, waagerechtes Messstück, senkrecht zum Zweig
  const path = (): void => {
    g.beginPath();
    g.moveTo(x0, Y(0.91));
    g.lineTo(x0, cy);
    g.lineTo(tx, cy);
    g.lineTo(tx, ty + 8);
  };
  g.lineJoin = 'round';
  g.strokeStyle = glass;
  g.lineWidth = tube + 4;
  path();
  g.stroke();
  g.strokeStyle = water;
  g.lineWidth = tube;
  path();
  g.stroke();
  // Zweig
  const head = Y(0.1);
  g.strokeStyle = '#6a8a3c';
  g.lineWidth = Math.max(5, q.w * 0.012);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(tx, ty + 14);
  g.quadraticCurveTo(tx + 8, (ty + head) / 2, tx - 2, head + q.h * 0.08);
  g.stroke();
  const size = Math.min(q.h * 0.3, q.w * 0.25);
  const sway = v.still ? 0 : Math.sin(time * 5) * 0.045 * s.wind;
  for (let i = 0; i < s.leaves; i++) {
    const left = i % 2 === 1;
    const ly = ty - q.h * 0.07 - Math.floor(i / 2) * q.h * 0.115 - (left ? q.h * 0.05 : 0);
    leaf(v, tx + 3, ly, size, left, 0.12 + sway);
  }
  // Wasserdampf
  const rate = Math.min(1, speed / 40);
  const rnd = seededRandom(9);
  for (let i = 0; i < 34; i++) {
    const [a, b, c] = [rnd(), rnd(), rnd()];
    if (c > rate || !s.leaves) continue;
    const k = (a + time * 0.22) % 1;
    disc(g, tx + (b - 0.5) * size * 1.9 + s.wind * k * q.w * 0.07, Y(0.5) - k * q.h * 0.42, 3.2, withAlpha('#2f86d6', 1 - k));
  }
  // Stopfen und Skala
  roundRect(g, tx - 13, ty, 26, 15, 3);
  g.fillStyle = '#9a5b3a';
  g.fill();
  const s0 = X(0.23);
  const s1 = X(0.64);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.3;
  for (let k = 0; k <= 10; k++) {
    const px = s0 + ((s1 - s0) * k) / 10;
    g.beginPath();
    g.moveTo(px, cy + tube / 2 + 5);
    g.lineTo(px, cy + tube / 2 + (k % 5 ? 9 : 14));
    g.stroke();
    if (k % 5 === 0) label(v, k === 10 ? '100 mm' : String(k * 10), px, cy + tube / 2 + 23, { size: 12, align: 'center' });
  }
  const bx = s0 + ((s1 - s0) * s.pos) / 100;
  roundRect(g, bx - 9, cy - tube / 2, 18, tube, tube / 2);
  g.fillStyle = dark ? '#f5f9fc' : '#ffffff';
  g.fill();
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2;
  g.stroke();
  label(v, T(v, 'Luftblase', 'air bubble'), clampTo(bx, s0 + 28, s1 - 20), cy - tube / 2 - 13, { size: 13, weight: 650, align: 'center', color: v.th.series[1]! });
  // Ventilator
  const fx = X(0.15);
  const fy = Y(0.36);
  const fr = Math.min(q.w * 0.085, q.h * 0.14);
  g.fillStyle = dark ? '#8fa0b3' : '#5f7186';
  g.fillRect(fx - 3, fy, 6, Y(0.66) - fy);
  roundRect(g, fx - fr * 0.7, Y(0.65), fr * 1.4, 8, 4);
  g.fill();
  disc(g, fx, fy, fr, dark ? '#1a2634' : '#ffffff');
  for (let k = 0; k < 4; k++) {
    g.save();
    g.translate(fx, fy);
    g.rotate((k * TAU) / 4 + (s.wind ? time * 9 * s.wind : 0.3));
    g.beginPath();
    g.ellipse(fr * 0.5, 0, fr * 0.4, fr * 0.2, 0.25, 0, TAU);
    g.fillStyle = withAlpha(v.th.series[0]!, 0.75);
    g.fill();
    g.restore();
  }
  disc(g, fx, fy, fr * 0.16, dark ? '#dfe7ef' : '#40546a');
  g.beginPath();
  g.arc(fx, fy, fr, 0, TAU);
  g.strokeStyle = dark ? '#8fa0b3' : '#5f7186';
  g.lineWidth = 3;
  g.stroke();
  if (s.wind)
    for (let k = 0; k < 3; k++) {
      const shift = (time * 0.9 * s.wind + k * 0.33) % 1;
      const wx = fx + fr + 8 + shift * q.w * 0.2;
      const wy = fy + (k - 1) * fr * 0.6;
      g.strokeStyle = withAlpha(v.th.series[0]!, 0.6 * (1 - shift));
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(wx, wy);
      g.quadraticCurveTo(wx + 9, wy - 5, wx + 18, wy);
      g.stroke();
    }
}
export function drawSuction(v: PanelView, r: Rect, s: SuctionState, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.46);
  const blue = v.th.series[0]!;
  const green = v.th.series[2]!;
  const speed = suction(s.leaves, s.open, s.humidity, s.wind);
  card(v, a, blue);
  const title = v.hide ? T(v, 'Wie schnell wandert die Luftblase?', 'How fast does the air bubble move?') : T(v, `Die Blase wandert ${num(speed, v.lang)} mm in der Minute`, `The bubble moves ${num(speed, v.lang)} mm per minute`);
  const y = cardTitle(v, a, title, blue, v.hide ? T(v, 'Wie schnell ist die Blase?', 'How fast is the bubble?') : T(v, `${num(speed, v.lang)} mm je Minute`, `${num(speed, v.lang)} mm per minute`));
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  clipBox(v, q, () => potometer(v, q, s, speed));
  label(v, T(v, 'zehnfach schneller', 'ten times faster'), q.x + 10, q.y + 13, { size: 12.5, color: v.th.muted });

  card(v, b, green);
  const y1 = cardTitle(v, b, T(v, 'Spaltöffnung auf der Blattunterseite', 'Stoma on the underside of the leaf'), green, T(v, 'Spaltöffnung in der Lupe', 'Stoma magnified'));
  const [x, w] = [b.x + 14, b.w - 28];
  const two = f.narrow;
  const low = two ? 148 : 246;
  const z: Rect = { x: b.x + 8, y: y1, w: b.w - 16, h: b.y + b.h - low - y1 };
  clipBox(v, z, () => {
    g.fillStyle = '#a9d185';
    g.fillRect(z.x, z.y, z.w, z.h);
    // verzahnte Hautzellen
    g.strokeStyle = '#6f9f55';
    g.lineWidth = 2;
    const rnd = seededRandom(3);
    for (let i = -1; i < 9; i++)
      for (let j = -1; j < 5; j++) {
        const px = z.x + (i + (j % 2) * 0.5) * (z.w / 7);
        const py = z.y + j * (z.h / 3.4);
        g.beginPath();
        for (let k = 0; k <= 24; k++) {
          const an = (k / 24) * TAU;
          const rr = 1 + 0.13 * Math.sin(5 * an + i) + rnd() * 0.02;
          const xx = px + Math.cos(an) * rr * z.w * 0.082;
          const yy = py + Math.sin(an) * rr * z.h * 0.17;
          if (k) g.lineTo(xx, yy);
          else g.moveTo(xx, yy);
        }
        g.closePath();
        g.fillStyle = withAlpha('#c6e3a4', 0.75);
        g.fill();
        g.stroke();
      }
    const big = Math.min(z.h * 0.42, z.w * 0.24);
    stoma(v, z.x + z.w / 2, z.y + z.h / 2, big, s.open);
    const time = v.still ? 0.4 : v.time;
    const m = Math.round(14 * Math.min(1, s.open * (1 - s.humidity / 100) * 1.6));
    for (let i = 0; i < m; i++) {
      const k = (i / 14 + time * 0.25 * (1 + s.wind * 0.5)) % 1;
      const an = i * 2.4;
      disc(g, z.x + z.w / 2 + Math.cos(an) * k * big * 1.9, z.y + z.h / 2 + Math.sin(an) * k * big * 1.1, 3.2, withAlpha('#2f86d6', 1 - k * 0.8));
    }
  });
  const cw = two ? (w - 16) / 2 : w;
  const sy = b.y + b.h - low + 4;
  const at = (i: number): Rect => (two ? { x: x + (i % 2) * (cw + 16), y: sy + Math.floor(i / 2) * 44, w: cw, h: 40 } : { x, y: sy + i * 43, w, h: 40 });
  const open = s.open <= 0.05 ? T(v, 'zu', 'closed') : `${Math.round(s.open * 100)} %`;
  slider(v, at(0), { id: 'spalt', text: T(v, 'Öffnung', 'opening'), value: open, min: 0.05, max: 1, x: s.open, color: green, set: (k) => set({ spalt: Math.round(k * 20) / 20 }) });
  slider(v, at(1), { id: 'a', text: T(v, 'Blätter', 'leaves'), value: String(s.leaves), min: 0, max: 8, x: s.leaves, color: green, set: (k) => set({ a: Math.round(k) }) });
  slider(v, at(2), { id: 'f', text: T(v, 'Luftfeuchte', 'humidity'), value: `${s.humidity} %`, min: 0, max: 100, x: s.humidity, color: blue, set: (k) => set({ f: Math.round(k / 10) * 10 }) });
  slider(v, at(3), { id: 'wind', text: T(v, 'Wind', 'wind'), value: s.wind ? T(v, `Stufe ${s.wind}`, `level ${s.wind}`) : T(v, 'aus', 'off'), min: 0, max: 2, x: s.wind, color: blue, set: (k) => set({ wind: Math.round(k) }) });
  const ty = sy + (two ? 90 : 176);
  const say = v.hide
    ? T(v, 'Was macht die Blase schneller, was langsamer?', 'What makes the bubble faster, what slower?')
    : !s.leaves
      ? T(v, 'Ohne Blätter verdunstet fast nichts. Die Blase steht.', 'Without leaves hardly anything evaporates. The bubble stands still.')
      : s.humidity === 100
        ? T(v, 'Die Luft ist schon voll Wasserdampf. Nichts verdunstet, nichts strömt nach.', 'The air is already full of water vapour. Nothing evaporates, nothing flows in.')
        : s.open <= 0.05
          ? T(v, 'Bei Trockenheit schließen sich die Spalten. Dann kommt auch kaum Kohlenstoffdioxid hinein.', 'In drought the pores close. Then hardly any carbon dioxide gets in either.')
          : T(v, 'Oben verdunstet Wasser. Der Wasserfaden reißt nicht, darum strömt unten neues nach.', 'Water evaporates at the top. The thread of water does not break, so new water flows in below.');
  paragraph(v, say, x, ty, w, { size: two ? 14 : 15, maxH: b.y + b.h - ty - 4 });
}

/* ---------- Gewebe im Schnitt ---------- */
export function drawTissue(v: PanelView, r: Rect, org: Cut, sel: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.47);
  const parts = PARTS[org];
  const tone = v.th.series[2]!;
  card(v, a, tone);
  const title = org === 'baum' ? T(v, 'Querschnitt durch einen Baumstamm', 'Cross section of a tree trunk') : org === 'blatt' ? T(v, 'Schnitt durch ein Blatt', 'Section through a leaf') : `${T(v, 'Querschnitt', 'Cross section')}: ${loc(v, CUT_NAMES[org])}`;
  const y = cardTitle(v, a, title, tone, loc(v, CUT_NAMES[org]));
  drawCut(v, { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y }, org, sel, (i, h) => v.hit(`teil-${i}`, h, v.hide ? `${T(v, 'Gewebe', 'tissue')} ${i + 1}` : loc(v, parts[i]!.name)));

  card(v, b);
  const now = sel >= 0 ? parts[sel]! : null;
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Welches Gewebe ist das?', 'Which tissue is this?') : now ? loc(v, now.name) : T(v, 'Tippe ein Gewebe an', 'Tap a tissue'), v.hide || !now ? v.th.series[4]! : now.color);
  const [x, w] = [b.x + 14, b.w - 28];
  const chips = CUTS.map((c) => ({ id: `org-${c}`, name: CUT_NAMES[c], on: c === org, color: v.th.series[4]! }));
  const cy = y1 + chipRow(v, x, y1, w, chips, f.narrow ? 4 : 2) + 10;
  const rh = f.narrow ? 27 : 34;
  parts.forEach((p, i) => {
    const q: Rect = { x, y: cy + i * (rh + 4), w, h: rh };
    const on = i === sel && !v.hide;
    roundRect(g, q.x, q.y, q.w, q.h, 8);
    g.fillStyle = withAlpha(on ? p.color : v.th.text, on ? 0.24 : 0.045);
    g.fill();
    if (on) {
      g.strokeStyle = p.color;
      g.lineWidth = 1.8;
      g.stroke();
    }
    disc(g, q.x + 15, q.y + q.h / 2, 7, v.hide ? withAlpha(v.th.muted, 0.5) : p.color);
    const name = loc(v, p.name);
    label(v, name, q.x + 31, q.y + q.h / 2, { size: fit(v, name, 14.5, w - 40, 600), weight: on ? 700 : 500 });
    if (!v.hide) v.hit(`teil-${i}`, q, name);
  });
  const ty = cy + parts.length * (rh + 4) + 6;
  const say = v.hide ? T(v, 'Tippe im Bild ein Gewebe an. Nenne seinen Namen und seine Aufgabe.', 'Tap a tissue in the picture. Name it and say what it does.') : now ? loc(v, now.job) : org === 'baum' ? T(v, 'Foto einer Baumscheibe. Bast und Kambium sind in Wirklichkeit viel dünner.', 'Photo of a tree disc. Bast and cambium are much thinner in reality.') : T(v, 'Die Zeichnung ist vereinfacht, die Farben sind erfunden.', 'The drawing is simplified and the colours are invented.');
  paragraph(v, say, x, ty, w, { size: f.narrow ? 14 : 15, maxH: b.y + b.h - ty - 4 });
}

/* ---------- Aufgabenbilder ---------- */
/** Bohrkern aus einem Stamm: je Jahr ein heller und ein dunkler Streifen */
function core(v: PanelView, r: Rect, years: number): void {
  const g = v.g;
  const h = Math.min(64, r.h * 0.5);
  const q: Rect = { x: r.x + 14, y: r.y + (r.h - h) / 2, w: r.w - 28, h };
  const bark = q.w * 0.07;
  clipBox(v, q, () => {
    g.fillStyle = '#5d4029';
    g.fillRect(q.x + q.w - bark, q.y, bark, q.h);
    const rnd = seededRandom(years * 7);
    const widths = Array.from({ length: years }, () => 0.75 + rnd() * 0.5);
    const sum = widths.reduce((s, k) => s + k, 0);
    let x = q.x;
    widths.forEach((k) => {
      const w = ((q.w - bark) * k) / sum;
      const c = g.createLinearGradient(x, 0, x + w, 0);
      c.addColorStop(0, '#f1d7a5');
      c.addColorStop(0.62, '#e2b877');
      c.addColorStop(0.74, '#8a5a2b');
      c.addColorStop(1, '#6f4520');
      g.fillStyle = c;
      g.fillRect(x, q.y, w + 0.5, q.h);
      x += w;
    });
  });
  label(v, T(v, 'Mitte', 'centre'), q.x, q.y + q.h + 15, { size: 13, color: v.th.muted });
  label(v, T(v, 'Rinde', 'bark'), q.x + q.w, q.y + q.h + 15, { size: 13, align: 'right', color: v.th.muted });
}
export type TaskFigure = { pics?: readonly string[]; cut?: Cut; part?: number; years?: number };
export function drawTaskPic(v: PanelView, r: Rect, f: TaskFigure): void {
  if (f.years) core(v, r, f.years);
  else if (f.cut) drawCut(v, { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 }, f.cut, f.part ?? -1, () => {});
  else photoRow(v, r, f.pics ?? []);
}
