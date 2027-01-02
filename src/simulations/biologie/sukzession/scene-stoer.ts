/** Störung: eine Landschaft aus Feldern verschiedenen Alters. */
import { mixColor, roundRect, seededRandom, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, loc, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { ball, birch, bush, flower, grass, log, pal, stump } from './draw';
import { AGES, fieldAge, mosaic, undisturbedShare, type Age, type Disturbance } from './model';
import { AGE_NAMES, DIST_NAMES } from './names';

export function field(v: PanelView, r: Rect, age: Age, kind: Disturbance, seed: number): void {
  const g = v.g;
  const p = pal(v.th);
  const q = seededRandom(900 + seed);
  const ground = r.y + r.h * 0.74;
  const H = ground - r.y;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.clip();
  g.fillStyle = p.skyLow;
  g.fillRect(r.x, r.y, r.w, r.h);
  const burnt = age === 'offen' && kind === 'feuer';
  g.fillStyle = burnt ? mixColor(p.mark, p.rock, 0.2) : age === 'offen' && kind === 'sturm' ? p.soil : age === 'offen' ? p.straw : mixColor(p.leafDark, p.soil, 0.35);
  g.fillRect(r.x, ground, r.w, r.h);
  const X = (f: number) => r.x + f * r.w;
  if (age === 'offen') {
    if (kind === 'sturm') for (let i = 0; i < 3; i++) log(g, p, X(0.25 + i * 0.26 + q() * 0.05), ground - H * 0.06 + q() * H * 0.18, r.w * 0.5, Math.max(3, H * 0.09), (q() - 0.5) * 0.7);
    else if (kind === 'feuer') {
      for (let i = 0; i < 3; i++) {
        const x = X(0.18 + i * 0.3 + q() * 0.06);
        const h = H * (0.35 + q() * 0.35);
        g.strokeStyle = p.mark;
        g.lineWidth = Math.max(1.5, r.w * 0.045);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, ground + 2);
        g.lineTo(x + r.w * 0.01, ground - h);
        g.moveTo(x, ground - h * 0.55);
        g.lineTo(x + r.w * 0.09, ground - h * 0.8);
        g.stroke();
        ball(g, x + r.w * 0.08, ground + H * 0.08, Math.max(1.2, r.w * 0.025), p.red);
      }
    } else {
      g.strokeStyle = mixColor(p.straw, p.soil, 0.35);
      g.lineWidth = 2;
      for (let y = ground + 5; y < r.y + r.h; y += 6) {
        g.beginPath();
        g.moveTo(r.x, y);
        g.lineTo(r.x + r.w, y - 2);
        g.stroke();
      }
      for (let i = 0; i < 9; i++) grass(g, p.straw, X((i + 0.5) / 9), ground + 1, H * 0.14, 0, 3);
    }
  } else if (age === 'kraut') {
    for (let i = 0; i < 7; i++) grass(g, i % 2 ? p.leaf : p.leafLight, X((i + 0.5) / 7), ground + 3, H * (0.22 + q() * 0.14), 0, 5);
    for (let i = 0; i < 4; i++) flower(g, p, X(0.14 + i * 0.24 + q() * 0.08), ground + 4, H * (0.28 + q() * 0.14), kind === 'mahd' ? p.white : p.pink, p.yellow);
    if (kind === 'sturm') stump(g, p, X(0.72), ground + 2, r.w * 0.06);
  } else if (age === 'gebuesch') {
    for (let i = 0; i < 3; i++) bush(g, p, X(0.2 + i * 0.3 + (q() - 0.5) * 0.08), ground + 2, H * (0.42 + q() * 0.18), seed * 3 + i);
  } else if (age === 'jung') {
    for (let i = 0; i < 3; i++) birch(g, p, X(0.2 + i * 0.3 + (q() - 0.5) * 0.08), ground + 2, H * (0.74 + q() * 0.18), seed * 5 + i);
  } else {
    const trunk = mixColor(p.trunk, '#ffffff', 0.12);
    for (const [fx, fy, rr] of [
      [0.22, 0.4, 0.3],
      [0.74, 0.44, 0.3],
      [0.48, 0.28, 0.34],
    ] as const) {
      g.fillStyle = trunk;
      g.fillRect(X(fx) - r.w * 0.03, r.y + H * fy, r.w * 0.06, ground - r.y - H * fy + 3);
      ball(g, X(fx), r.y + H * fy, Math.min(r.w * rr, H * 0.4), mixColor(p.leafDark, p.leaf, q() * 0.5));
    }
  }
  g.restore();
}

export function drawStorm(v: PanelView, r: Rect, kind: Disturbance, h: number, t: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.68, 0.66);
  card(v, a);
  const title = T(v, `${loc(v, DIST_NAMES[kind])}: Fläche nach ${t} Jahren`, `${loc(v, DIST_NAMES[kind])}: the area after ${t} years`);
  const y0 = cardTitle(v, a, title, undefined, T(v, `Nach ${t} Jahren`, `After ${t} years`));
  const cols = f.narrow ? 6 : 8;
  const rows = 48 / cols;
  const gap = 4;
  const w = (a.w - 24 - (cols - 1) * gap) / cols;
  const hh = (a.y + a.h - y0 - 12 - (rows - 1) * gap) / rows;
  const since = mosaic(h, t, 48);
  const ages = since.map((s) => fieldAge(kind, s, t));
  ages.forEach((age, i) => field(v, { x: a.x + 12 + (i % cols) * (w + gap), y: y0 + Math.floor(i / cols) * (hh + gap), w, h: hh }, age, kind, i));

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Felder nach Alter', 'Fields by age'));
  const never = since.filter((s) => s === null).length;
  const rowH = f.narrow ? 22 : 44;
  AGES.forEach((age, i) => {
    const y = y1 + i * rowH;
    const tw = f.narrow ? 24 : 46;
    field(v, { x: b.x + 14, y, w: tw, h: rowH - 4 }, age, kind, 7);
    const n = ages.filter((x) => x === age).length;
    const name = loc(v, AGE_NAMES[age]);
    const right = f.narrow ? b.x + b.w * 0.6 : b.x + b.w - 14;
    label(v, name, b.x + 24 + tw, y + rowH / 2 - 2, { size: fit(v, name, 13, right - b.x - tw - 60) });
    label(v, v.hide ? '?' : String(n), right, y + rowH / 2 - 2, { size: 14, weight: 700, align: 'right' });
  });
  const pct = v.fmt.num(Math.round(undisturbedShare(h, t) * 100));
  const seen = v.hide
    ? T(v, 'Wie viele Felder blieben nie gestört?', 'How many fields were never disturbed?')
    : T(v, `Nie gestört: ${never} von 48 Feldern. Das Modell erwartet ${pct} %.`, `Never disturbed: ${never} of 48 fields. The model expects ${pct} %.`);
  if (f.narrow) {
    const x = b.x + b.w * 0.64;
    paragraph(v, seen, x, y1, b.x + b.w - x - 10, { size: 12.5, maxH: b.y + b.h - y1 - 6 });
  } else {
    const y = y1 + AGES.length * rowH + 8;
    paragraph(v, seen, b.x + 14, y, b.w - 28, { size: 14, maxH: b.y + b.h - y - 8 });
  }
}
