/** Ansicht „Übergangsformen“: Merkmale an der Rekonstruktion antippen und zuordnen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, ink, label, loc, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { pic } from './art';
import { ANIMALS, FEATURES, readChoices, rightCount, type Animal, type Side } from './model';
import { ANIMAL, FEATURE } from './names';

type G = CanvasRenderingContext2D;
const SIZE: Record<Animal, readonly [number, number]> = { tikt: [200, 104], arch: [200, 132] };
/** Lage der Merkmale in der Zeichnung */
const SPOT: Record<Animal, readonly (readonly [number, number])[]> = {
  tikt: [[84, 36], [153, 65], [147, 95], [141, 38], [132, 78], [172, 34]],
  arch: [[189, 35], [46, 88], [128, 14], [76, 33], [146, 79]],
};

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
const dot = (g: G, fill: string, x: number, y: number, rx: number, ry = rx): void => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
};
const BONE = '#f3ead2';
const EDGE = '#5e4a2c';
/** Knochen mit dunklem Rand */
const bone = (g: G, d: string, w: number): void => {
  path(g, null, d, EDGE, w + 1.3);
  path(g, null, d, BONE, w);
};

function tiktaalik(g: G): void {
  const skin = g.createLinearGradient(0, 24, 0, 74);
  skin.addColorStop(0, '#6f7c4d');
  skin.addColorStop(1, '#b9b58a');
  // hintere Flosse
  path(g, '#8a8a62', 'M62 62 Q50 78 40 86 Q58 86 72 72 Z');
  // Schwanzflosse und Körper mit flachem Kopf
  path(g, '#8a8a62', 'M30 50 L4 30 Q12 50 6 72 L32 58 Z', '#55563a', 0.8);
  path(g, skin, 'M26 51 Q60 28 104 31 Q128 32 140 40 Q154 34 166 38 Q188 44 197 55 Q192 62 172 66 Q150 72 132 68 Q96 78 62 66 Q42 60 26 55 Z', '#4a4d30', 1);
  for (let x = 6; x <= 26; x += 5) path(g, null, `M32 54 L${x} ${34 + x * 0.25}`, '#55563a', 0.6);
  // Schuppen
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 13; col++) {
      const x = 48 + col * 6.6 + (row % 2) * 3.3;
      const y = 38 + row * 5.6;
      if (y < 35 + (x < 70 ? 10 : 0) || y > 64 - (x < 66 ? 8 : 0)) continue;
      path(g, null, `M${x} ${y - 3} Q${x + 4} ${y} ${x} ${y + 3}`, 'rgba(45,50,28,0.55)', 0.7);
    }
  // Wirbelsäule und Rippen
  bone(g, 'M32 53 Q80 43 130 45 L144 47', 2.4);
  for (let x = 88; x <= 128; x += 7) bone(g, `M${x} 46 Q${x + 7} 56 ${x + 1} 65`, 1.6);
  // Schädel und Kiemenbögen
  path(g, withAlpha(BONE, 0.9), 'M148 42 Q165 38 178 45 Q190 50 194 55 Q180 59 164 58 Q152 57 148 52 Z', EDGE, 0.9);
  for (const x of [149, 154, 159]) path(g, null, `M${x} 58 Q${x - 4} 64 ${x + 1} 69`, '#a63d2c', 1.8);
  path(g, null, 'M168 55 L192 56', EDGE, 0.8);
  // Augen oben auf dem Kopf
  for (const x of [166, 176]) {
    dot(g, '#d9d2a8', x, 40 + (x - 166) * 0.3, 4.2);
    dot(g, '#1d1a10', x, 39.4 + (x - 166) * 0.3, 2.2);
  }
  // Brustflosse: Oberarm, Unterarm, Handgelenk, Strahlen
  path(g, '#9a9870', 'M124 60 Q136 58 144 70 Q160 84 162 96 Q146 104 128 98 Q118 82 124 60 Z', '#4a4d30', 0.9);
  bone(g, 'M128 61 L131 70', 4.4);
  bone(g, 'M130 71 L126 78', 2.8);
  bone(g, 'M133 71 L137 78', 2.8);
  for (const [x, y] of [[126, 81], [131, 83], [137, 81], [130, 87], [136, 86]] as const) dot(g, BONE, x, y, 2.3);
  for (const [x, y] of [[126, 97], [134, 99], [142, 100], [151, 98], [158, 93]] as const) path(g, null, `M${133 + (x - 142) * 0.25} 88 L${x} ${y}`, '#f1e7c6', 1.1);
}

function feather(g: G, x0: number, y0: number, x1: number, y1: number, w: number): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * w;
  const ny = (dx / l) * w;
  g.fillStyle = '#6d5f52';
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(x0 + dx * 0.55 + nx, y0 + dy * 0.55 + ny, x1, y1);
  g.quadraticCurveTo(x0 + dx * 0.55 - nx, y0 + dy * 0.55 - ny, x0, y0);
  g.fill();
  g.strokeStyle = '#d8cdb9';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1 - dx * 0.08, y1 - dy * 0.08);
  g.stroke();
}

function archaeopteryx(g: G): void {
  // Federn am Schwanz
  for (let i = 0; i < 9; i++) {
    const x = 92 - i * 8.6;
    const y = 73 + i * 3.6;
    feather(g, x, y, x - 17, y - 7, 5);
    feather(g, x, y, x - 11, y + 13, 5);
  }
  // Flügel: Schwungfedern hängen an Unterarm und Hand
  for (let i = 0; i < 7; i++) feather(g, 140 - i * 5.4, 54 - i * 3.4, 98 - i * 10, 78 - i * 7.5, 7);
  for (let i = 0; i < 7; i++) feather(g, 104 + i * 2.6, 32 - i * 1.8, 40 + i * 9.5, 40 - i * 6, 6);
  // Körper
  const body = g.createLinearGradient(0, 55, 0, 92);
  body.addColorStop(0, '#6a5a4c');
  body.addColorStop(1, '#b7a68c');
  path(g, body, 'M88 70 Q112 50 142 56 Q154 50 160 38 Q166 27 177 28 Q190 30 197 37 Q188 43 178 40 Q170 44 166 56 Q158 74 144 82 Q120 94 98 82 Z', '#4c3f33', 0.9);
  // Schwanzwirbel
  for (let i = 0; i < 17; i++) dot(g, EDGE, 96 - i * 4.9, 71.5 + i * 2.06, 3.1 - i * 0.07);
  for (let i = 0; i < 17; i++) dot(g, BONE, 96 - i * 4.9, 71.5 + i * 2.06, 2.4 - i * 0.07);
  // Rumpf, Hals, Schädel
  bone(g, 'M96 71 Q122 60 143 61 Q158 52 162 38 Q165 32 173 32', 3);
  for (let x = 118; x <= 138; x += 6) bone(g, `M${x} 62 Q${x + 8} 72 ${x + 2} 83`, 1.4);
  path(g, BONE, 'M170 27 Q179 24 186 30 L198 36 L183 38 L172 37 Z', EDGE, 0.9);
  bone(g, 'M174 38 L195 40', 1.6);
  dot(g, '#1d1a10', 177, 30, 2.8);
  for (let i = 0; i < 6; i++) {
    path(g, '#ffffff', `M${181 + i * 2.6} 37 l1.1 3 l1.1 -3 Z`, EDGE, 0.35);
  }
  // Arm und drei Finger mit Krallen
  bone(g, 'M144 62 L140 49', 3.6);
  bone(g, 'M140 49 L104 31', 2.6);
  bone(g, 'M104 31 L117 20 L128 17', 1.5);
  bone(g, 'M104 31 L120 24 L134 23', 1.5);
  bone(g, 'M104 31 L119 29 L131 31', 1.5);
  for (const [x, y] of [[128, 17], [134, 23], [131, 31]] as const) path(g, null, `M${x} ${y} q5 0 5 5`, '#2c2113', 1.5);
  // Gabelbein
  bone(g, 'M140 67 Q141 81 149 81 Q154 75 152 64', 2);
  // Beine
  for (const dx of [0, 14]) {
    bone(g, `M${100 + dx} 76 L${115 + dx} 90`, 4);
    bone(g, `M${115 + dx} 90 L${104 + dx} 109`, 3);
    bone(g, `M${104 + dx} 109 L${111 + dx} 122`, 2.4);
    for (const d of [`l14 3`, `l11 7`, `l-7 5`]) bone(g, `M${111 + dx} 122 ${d}`, 1.3);
  }
}

export function drawLink(v: PanelView, r: Rect, animal: Animal, m: number, z: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.65, 0.5);
  const info = ANIMAL[animal];
  const colors: Record<Side, string> = { a: v.th.series[3]!, b: v.th.series[2]! };
  const picks = readChoices(z, animal);
  const n = FEATURES[animal].length;
  const sel = m >= 1 && m <= n ? m - 1 : -1;
  card(v, a, v.th.series[2]);
  cardTitle(v, a, `${loc(v, info.name)}, ${loc(v, info.age)}`, v.th.series[2], loc(v, info.name));
  const box: Rect = { x: a.x + 6, y: a.y + 44, w: a.w - 12, h: a.h - 72 };
  const [sw, sh] = SIZE[animal];
  const k = Math.min(box.w / sw, box.h / sh);
  const ox = box.x + (box.w - sw * k) / 2;
  const oy = box.y + (box.h - sh * k) / 2;
  g.save();
  g.translate(ox, oy);
  g.scale(k, k);
  (animal === 'tikt' ? tiktaalik : archaeopteryx)(g);
  g.restore();
  const note = T(v, 'Rekonstruktion, vereinfacht', 'Reconstruction, simplified');
  label(v, note, a.x + a.w / 2, a.y + a.h - 15, { size: fit(v, note, 12, a.w - 20), color: v.th.muted, align: 'center' });
  const rad = Math.max(11, Math.min(14, k * 5));
  SPOT[animal].forEach(([px, py], i) => {
    const x = ox + px * k;
    const y = oy + py * k;
    const pickSide = picks[i];
    g.save();
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = pickSide ? colors[pickSide] : ink(v);
    g.shadowColor = 'rgba(0,0,0,0.35)';
    g.shadowBlur = 5;
    g.fill();
    g.shadowBlur = 0;
    g.lineWidth = sel === i ? 3.5 : 1.5;
    g.strokeStyle = sel === i ? v.th.series[0]! : v.th.text;
    g.stroke();
    g.restore();
    label(v, String(i + 1), x, y + 0.5, { size: 13, weight: 750, align: 'center', color: pickSide ? (v.th.dark ? '#0d1117' : '#ffffff') : v.th.text });
    v.hit(`mk-${i + 1}`, { x: x - rad - 2, y: y - rad - 2, w: 2 * rad + 4, h: 2 * rad + 4 }, `${T(v, 'Merkmal', 'Feature')} ${i + 1}: ${loc(v, FEATURE[animal][i]!.name)}`);
  });

  card(v, b);
  const x = b.x + f.inner;
  const w = b.w - 2 * f.inner;
  let y = b.y + 10;
  const bw = (w - 7) / 2;
  ANIMALS.forEach((an, i) => {
    const q: Rect = { x: x + i * (bw + 7), y, w: bw, h: 29 };
    const name = loc(v, ANIMAL[an].name);
    chip(v, q, name, an === animal, v.th.series[0]!, 13.5);
    v.hit(`tier-${an}`, q, name);
  });
  y += 39;
  const bottom = b.y + b.h - 8;
  const assigned = picks.filter(Boolean).length;
  const right = rightCount(z, animal);
  if (sel < 0) {
    y += paragraph(v, T(v, 'Tippe ein Merkmal in der Zeichnung an. Ordne es dann einer Gruppe zu.', 'Tap a feature in the drawing. Then assign it to a group.'), x, y, w, { size: 14 }) + 10;
  } else {
    const name = `${sel + 1}. ${loc(v, FEATURE[animal][sel]!.name)}`;
    label(v, name, x, y + 9, { size: fit(v, name, 15, w, 700), weight: 700 });
    y += 24;
    y += paragraph(v, loc(v, FEATURE[animal][sel]!.text), x, y, w, { size: 13, maxH: f.narrow ? 54 : 96 }) + 8;
    // nebeneinander, in schmalen Karten untereinander
    const stack = w < 270;
    (['a', 'b'] as const).forEach((side, i) => {
      const q: Rect = stack ? { x, y: y + i * 37, w, h: 32 } : { x: x + i * (bw + 7), y, w: bw, h: 33 };
      const text = loc(v, info[side]);
      chip(v, q, text, picks[sel] === side, colors[side], 13);
      v.hit(`grp-${side}`, q, text);
    });
    y += stack ? 78 : 41;
    if (picks[sel] && !v.hide) {
      const ok = picks[sel] === FEATURES[animal][sel];
      label(v, ok ? T(v, '✓ passt', '✓ correct') : T(v, '✗ überlege noch einmal', '✗ think again'), x, y + 6, { size: 13.5, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
      y += 20;
    }
  }
  const all = !v.hide && right === n;
  const status = all
    ? T(v, `Mosaik: ${FEATURES[animal].filter((s) => s === 'a').length} Merkmale ${info.a.de}, ${FEATURES[animal].filter((s) => s === 'b').length} ${info.b.de}. Jedes war für sich brauchbar. ${info.note.de}`, `Mosaic: ${FEATURES[animal].filter((s) => s === 'a').length} features ${info.a.en}, ${FEATURES[animal].filter((s) => s === 'b').length} ${info.b.en}. Each was useful on its own. ${info.note.en}`)
    : T(v, `${assigned} von ${n} Merkmalen zugeordnet.`, `${assigned} of ${n} features assigned.`);
  const photoH = bottom - y;
  if (all) {
    paragraph(v, status, x, y, w, { size: 13, maxH: photoH });
    return;
  }
  label(v, status, x, y + 7, { size: fit(v, status, 12.5, w), color: v.th.muted });
  y += 20;
  const room = bottom - y - 16;
  if (animal === 'arch' && room > 55) {
    pic(v, 'archaeopteryx', { x, y, w, h: Math.min(room, 170) });
    const cap = T(v, 'Bild einer Platte, nachgestellt', 'Picture of a slab, artist’s version');
    label(v, cap, x + w / 2, y + Math.min(room, 170) + 9, { size: fit(v, cap, 11.5, w), color: v.th.muted, align: 'center' });
  }
}
