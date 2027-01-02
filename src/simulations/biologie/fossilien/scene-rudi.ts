/** Ansicht „Rudimente“: vom voll ausgebildeten Organ zum Rest, dazu die heutige Aufgabe. */
import { clamp, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, L, label, loc, paragraph, split, T, veil, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { ORGANS, type Organ } from './model';
import { ORGAN } from './names';

type G = CanvasRenderingContext2D;
const BONE = '#f3ead2';
const EDGE = '#5e4a2c';

const path = (g: G, fill: string | CanvasGradient | null, d: string, stroke?: string, width = 1): void => {
  const p = new Path2D(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke(p);
  }
};
const bone = (g: G, d: string, w: number): void => {
  path(g, null, d, EDGE, w + 1.6);
  path(g, null, d, BONE, w);
};
const dot = (g: G, fill: string | CanvasGradient, x: number, y: number, rx: number, ry = rx, rot = 0): void => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  g.fill();
};
const shade = (g: G, y0: number, y1: number, a: string, b: string): CanvasGradient => {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  return gr;
};

/** Zeichnet in ein Feld von 200 × 120 (Tier) */
function animal(g: G, o: Organ): void {
  if (o === 'wal') {
    path(g, shade(g, 20, 100, '#4d6a87', '#a9bccd'), 'M10 38 Q30 52 44 56 Q80 26 132 32 Q180 38 194 66 Q186 86 140 88 Q90 94 44 66 Q26 70 8 86 Q16 64 20 58 Q10 50 10 38 Z', '#33495f', 1.2);
    path(g, '#3f5a75', 'M132 78 Q130 100 112 110 Q114 92 118 80 Z');
    dot(g, '#14202c', 170, 62, 2.6);
    path(g, null, 'M194 69 Q176 76 156 73', '#33495f', 1.2);
    // Wirbelsäule
    for (let i = 0; i < 30; i++) dot(g, withAlpha(BONE, 0.9), 22 + i * 5, 58 - Math.sin((i / 30) * Math.PI) * 9, 2.1, 2.8);
    path(g, withAlpha(BONE, 0.9), 'M168 50 Q182 52 192 66 Q178 62 166 62 Z');
    dot(g, BONE, 74, 72, 5, 1.8, 0.3);
    return;
  }
  if (o === 'steiss') {
    // Mensch von der Seite: Rücken links, Gesäß und Oberschenkel
    path(g, shade(g, 0, 120, '#e7bd9a', '#c9906c'), 'M90 2 C84 18 96 34 89 48 C81 60 66 66 69 82 C71 96 86 97 91 104 L96 120 L120 120 C123 102 132 88 127 72 C121 58 117 50 121 36 C128 24 126 10 122 2 Z', '#8a5a3c', 1.2);
    path(g, null, 'M71 86 Q82 99 98 96', '#8a5a3c', 0.9);
    for (const [x, y] of [[100, 6], [99.5, 14], [99, 22], [98, 30], [95.5, 38], [92.5, 46]] as const) dot(g, BONE, x, y, 5, 3.2);
    path(g, BONE, 'M88 50 L98 54 L87 69 L80 68 Z', EDGE, 0.8);
    for (const [x, y, r] of [[82, 72, 2.8], [81, 76.5, 2.2], [82, 80, 1.7]] as const) dot(g, BONE, x, y, r);
    return;
  }
  // Strauß
  const feathers = shade(g, 20, 80, '#4a3f38', '#1f1a17');
  bone(g, 'M92 76 L104 96 L94 116', 3);
  bone(g, 'M112 74 L124 96 L118 116', 3);
  path(g, null, 'M94 116 l12 0 M118 116 l12 0', EDGE, 2.4);
  path(g, null, 'M128 52 Q150 46 150 22 Q150 12 158 12', '#c7a28a', 9);
  dot(g, '#c7a28a', 161, 12, 9, 7);
  path(g, '#c78c3c', 'M167 9 L182 13 L167 17 Z');
  dot(g, '#14100c', 161, 10, 2);
  dot(g, feathers, 101, 60, 40, 27);
  for (let i = 0; i < 9; i++) dot(g, '#e9e4da', 60 - (i % 3) * 4, 46 + i * 3.4, 10, 3.4, 0.5);
}

/** Knochen im Zoomkreis, Feld −60 … 60; k = 1 voll ausgebildet, 0 Rest */
function detail(g: G, o: Organ, k: number): void {
  if (o === 'wal') {
    // Wirbel darüber
    for (let i = 0; i < 6; i++) dot(g, '#d8cfb5', -40 + i * 16, -40, 7, 9);
    const s = 0.5 + 0.5 * k;
    g.save();
    g.translate(0, -14);
    g.scale(s, s);
    bone(g, 'M-24 -4 Q0 -10 22 6', 9);
    g.restore();
    if (k > 0.03) {
      g.save();
      g.globalAlpha = clamp(k * 3, 0, 1);
      g.translate(4, -10);
      g.scale(k, k);
      bone(g, 'M0 0 L18 24', 8);
      bone(g, 'M18 24 L4 46', 6);
      bone(g, 'M4 46 L14 56', 4);
      for (const d of ['l14 4', 'l10 9', 'l3 12']) bone(g, `M14 56 ${d}`, 2.4);
      g.restore();
    }
    return;
  }
  if (o === 'steiss') {
    path(g, BONE, 'M-48 -46 Q-18 -52 -6 -30 Q-18 -8 -34 -16 Z', EDGE, 1.2);
    const n = Math.round(4 + 11 * k);
    let x = -18;
    let y = -18;
    for (let i = 0; i < n; i++) {
      const s = k > 0.05 ? 5.6 - (i / n) * 3 : 6 - i * 1.1;
      dot(g, EDGE, x, y, s + 0.9);
      dot(g, BONE, x, y, s);
      const angle = 1.05 - k * 0.5 + (i / n) * (k > 0.5 ? -0.5 : 0.9);
      const step = s * 1.75;
      x += Math.cos(angle) * step;
      y += Math.sin(angle) * step;
    }
    return;
  }
  const s = 0.72 + 0.28 * k;
  g.save();
  g.translate(-14 + 10 * (1 - k), -18);
  g.scale(s, s);
  for (let i = 0; i < 8; i++) {
    const x = -6 + i * 8;
    const len = (k > 0.5 ? 20 + 36 * k : 30) + (i % 2) * 4;
    path(g, i % 2 ? '#4a3f38' : '#2e2723', k > 0.5 ? `M${x} ${-4 + i} Q${x + 24} ${len * 0.5} ${x + 20} ${len} Q${x + 2} ${len * 0.6} ${x - 6} ${2 + i} Z` : `M${x} ${-4 + i} q14 10 4 ${len} q-2 -14 -14 ${-len * 0.6} Z`, '#a89c90', 0.5);
  }
  bone(g, 'M-34 -2 L-6 -14', 8);
  bone(g, 'M-6 -14 L26 2', 6);
  bone(g, 'M26 2 L52 -4', 4);
  bone(g, 'M26 2 L46 10', 2.6);
  g.restore();
}

export function drawRudiment(v: PanelView, r: Rect, o: Organ, s: number, set: (s: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.65, 0.54);
  const info = ORGAN[o];
  const k = 1 - s / 100;
  card(v, a, v.th.series[4]);
  cardTitle(v, a, loc(v, info.name), v.th.series[4]);
  const box: Rect = { x: a.x + 8, y: a.y + 40, w: a.w - 16, h: a.h - 40 - 72 };
  const tall = box.h > box.w * 0.9;
  const animalBox: Rect = tall ? { ...box, h: box.h * 0.46 } : { x: box.x, y: box.y, w: box.w * 0.54, h: box.h };
  const rad = tall ? Math.min(box.w / 2 - 20, (box.h - animalBox.h) / 2 - 4) : Math.min((box.w - animalBox.w) / 2 - 4, box.h / 2 - 4);
  const cx = tall ? box.x + box.w / 2 : box.x + box.w - rad - 4;
  const cy = tall ? box.y + box.h - rad - 2 : box.y + box.h / 2;
  const sc = Math.min(animalBox.w / 200, animalBox.h / 122);
  const ox = animalBox.x + (animalBox.w - 200 * sc) / 2;
  const oy = animalBox.y + (animalBox.h - 122 * sc) / 2;
  g.save();
  g.translate(ox, oy);
  g.scale(sc, sc);
  animal(g, o);
  g.restore();
  const at = o === 'wal' ? [74, 72] : o === 'steiss' ? [82, 75] : [82, 52];
  zoomCircle(
    v,
    cx,
    cy,
    rad,
    (q) => {
      g.save();
      g.translate(q.x + q.w / 2, q.y + q.h / 2);
      g.scale(q.w / 124, q.w / 124);
      detail(g, o, k);
      g.restore();
    },
    { x: ox + at[0]! * sc, y: oy + at[1]! * sc },
  );
  // Schieber vom vollen Organ zum Rest
  const x0 = a.x + 24;
  const x1 = a.x + a.w - 24;
  const y = a.y + a.h - 52;
  roundRect(g, x0, y - 4, x1 - x0, 8, 4);
  g.fillStyle = withAlpha(v.th.text, 0.15);
  g.fill();
  const px = x0 + ((x1 - x0) * s) / 100;
  g.beginPath();
  g.arc(px, y, 10, 0, Math.PI * 2);
  g.fillStyle = v.th.series[4]!;
  g.fill();
  label(v, T(v, 'voll ausgebildet', 'fully developed'), x0 - 8, y + 20, { size: 12, color: v.th.muted });
  label(v, T(v, 'Rest', 'remnant'), x1 + 8, y + 20, { size: 12, color: v.th.muted, align: 'right' });
  const note = T(v, 'Vergleich, keine echten Zwischenformen', 'comparison, not real intermediate forms');
  label(v, note, a.x + a.w / 2, a.y + a.h - 13, { size: fit(v, note, 11.5, a.w - 20), color: v.th.muted, align: 'center' });
  v.grab('organ', { x: x0 - 14, y: y - 18, w: x1 - x0 + 28, h: 36 }, (mx) => set(Math.round(clamp((mx - x0) / (x1 - x0), 0, 1) * 100)));

  card(v, b);
  const x = b.x + f.inner;
  const w = b.w - 2 * f.inner;
  let ty = b.y + 10;
  ORGANS.forEach((id, i) => {
    const q: Rect = { x, y: ty + i * 31, w, h: 27 };
    const name = loc(v, ORGAN[id].name);
    chip(v, q, name, id === o, v.th.series[4]!, 13);
    v.hit(`org-${id}`, q, name);
  });
  ty += ORGANS.length * 31 + 4;
  // die Beschriftung gilt nur an den Enden, dazwischen passt keine der beiden zum Bild
  const state = s <= 5 ? info.full : s >= 90 ? info.rest : L('gedachter Übergang zwischen beiden', 'imagined transition between the two');
  ty += paragraph(v, loc(v, state), x, ty, w, { size: 13.5, weight: 700, maxH: 54 }) + 8;
  const room = b.y + b.h - ty - 8;
  if (v.hide) {
    veil(v, { x, y: ty, w, h: room }, T(v, 'Welche Aufgabe heute?', 'Which job today?'));
    return;
  }
  paragraph(v, `${T(v, 'Heute', 'Today')}: ${loc(v, info.task)} ${loc(v, info.shows)}`, x, ty, w, { size: 13.5, maxH: room });
}
