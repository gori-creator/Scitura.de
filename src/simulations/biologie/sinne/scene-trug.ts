/** Ansicht „Täuschungen“: gleich lange Strecken, gleiche Grautöne, gleich große Kreise; Lineal oder Blende zum Nachprüfen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, frame, label, loc, paragraph, T, type PanelView } from '../../../sim-core/bio';
import { ILLUSIONS, SAME, type Illusion } from './model';
import { ILLUSION } from './names';

const TAU = Math.PI * 2;
/** Papier und Tinte der Täuschungen: fest, damit die Vergleiche stimmen */
const PAPER = '#f4f3ef';
const INK = '#1c2230';

/** zwei Strecken gleicher Länge, einmal mit Pfeilspitzen, einmal mit umgekehrten */
function lines(v: PanelView, r: Rect, help: boolean): void {
  const g = v.g;
  const len = Math.min(r.w * 0.62, r.h * 1.5);
  const cx = r.x + r.w / 2;
  const x0 = cx - len / 2;
  const x1 = cx + len / 2;
  const fin = len * 0.11;
  const ys = [r.y + r.h * 0.3, r.y + r.h * 0.62];
  g.strokeStyle = INK;
  g.lineCap = 'round';
  g.lineWidth = 3.5;
  ys.forEach((y, i) => {
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(x1, y);
    // oben Pfeilspitzen (wirkt kürzer), unten Flügel nach außen (wirkt länger)
    const s = i === 0 ? 1 : -1;
    for (const [x, dir] of [[x0, 1], [x1, -1]] as const) {
      g.moveTo(x + dir * s * fin, y - fin * 0.75);
      g.lineTo(x, y);
      g.lineTo(x + dir * s * fin, y + fin * 0.75);
    }
    g.stroke();
    label(v, i ? 'B' : 'A', Math.max(r.x + 10, x0 - fin - 14), y, { size: 16, weight: 750, color: INK, align: 'center' });
  });
  if (!help) return;
  const ry = ys[1]! + Math.max(30, r.h * 0.18);
  const top = ys[0]! - fin;
  g.strokeStyle = '#c0392b';
  g.lineWidth = 1.5;
  g.setLineDash([5, 4]);
  for (const x of [x0, x1]) {
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x, ry);
    g.stroke();
  }
  g.setLineDash([]);
  // Lineal mit zehn gleichen Teilen
  roundRect(g, x0 - 8, ry, len + 16, 24, 4);
  g.fillStyle = '#f2d58b';
  g.fill();
  g.strokeStyle = '#9b7a2c';
  g.lineWidth = 1;
  g.stroke();
  for (let i = 0; i <= 20; i++) {
    const x = x0 + (i / 20) * len;
    g.beginPath();
    g.moveTo(x, ry);
    g.lineTo(x, ry + (i % 2 ? 5 : 9));
    g.stroke();
    if (i % 4 === 0) label(v, String(i / 2), x, ry + 16, { size: 10, align: 'center', color: INK });
  }
  label(v, T(v, 'A und B: je 10 Teile', 'A and B: 10 parts each'), cx, ry + 38, { size: 13, weight: 650, align: 'center', color: INK });
}

function greys(v: PanelView, r: Rect, help: boolean): void {
  const g = v.g;
  const half = r.w / 2;
  g.fillStyle = '#232323';
  g.fillRect(r.x, r.y, half, r.h);
  g.fillStyle = '#dedede';
  g.fillRect(r.x + half, r.y, half, r.h);
  const s = Math.round(Math.min(half * 0.46, r.h * 0.42));
  const y = Math.round(r.y + (r.h - s) / 2);
  const xs = [Math.round(r.x + half / 2 - s / 2), Math.round(r.x + half * 1.5 - s / 2)];
  if (help) {
    // Blende: alles bis auf die zwei Quadrate abdecken
    g.fillStyle = PAPER;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = '#9a9a9a';
    g.lineWidth = 1;
    g.setLineDash([4, 4]);
    for (const x of xs) g.strokeRect(x - 0.5, y - 0.5, s + 1, s + 1);
    g.setLineDash([]);
  }
  g.fillStyle = SAME.grau;
  for (const x of xs) g.fillRect(x, y, s, s);
  const ink = help ? INK : null;
  label(v, 'A', xs[0]! + s / 2, y - 16, { size: 16, weight: 750, align: 'center', color: ink ?? '#f0f0f0' });
  label(v, 'B', xs[1]! + s / 2, y - 16, { size: 16, weight: 750, align: 'center', color: INK });
  if (help) {
    label(v, T(v, 'Mit Blende: derselbe Grauton', 'With mask: the same grey'), r.x + half, y + s + 24, { size: 13, weight: 650, align: 'center', color: INK });
  }
}

function circles(v: PanelView, r: Rect, help: boolean): void {
  const g = v.g;
  // großer Ring (9,4 R hoch) samt Buchstaben und Hinweis passt in die Fläche
  const R = Math.min(r.w * SAME.kreise, (r.h - 64) / 9.4);
  const y = r.y + r.h * 0.5;
  const xs = [r.x + r.w * 0.27, r.x + r.w * 0.74];
  const draw = (x: number, yy: number, rad: number, col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, yy, rad, 0, TAU);
    g.fill();
  };
  const big = Math.min(R * 1.6, r.w * 0.1);
  const ringBig = R + big + R * 0.5;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    draw(xs[0]! + Math.cos(a) * ringBig, y + Math.sin(a) * ringBig, big, '#5a6b8c');
  }
  const small = R * 0.4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    draw(xs[1]! + Math.cos(a) * (R + small + R * 0.25), y + Math.sin(a) * (R + small + R * 0.25), small, '#5a6b8c');
  }
  for (const x of xs) draw(x, y, R, '#d9762b');
  const top = y - ringBig - big - 14;
  label(v, 'A', xs[0]!, Math.max(r.y + 12, top), { size: 16, weight: 750, align: 'center', color: INK });
  label(v, 'B', xs[1]!, Math.max(r.y + 12, top), { size: 16, weight: 750, align: 'center', color: INK });
  if (help) {
    g.strokeStyle = '#c0392b';
    g.lineWidth = 1.5;
    for (const yy of [y - R, y + R]) {
      g.beginPath();
      g.moveTo(r.x + 10, yy);
      g.lineTo(r.x + r.w - 10, yy);
      g.stroke();
    }
    label(v, T(v, 'Beide Kreise passen genau zwischen die Linien', 'Both circles fit exactly between the lines'), r.x + r.w / 2, Math.min(r.y + r.h - 12, y + ringBig + big + 20), { size: r.w < 360 ? 11 : 13, weight: 650, align: 'center', color: INK });
  }
}

export function drawTrug(v: PanelView, r: Rect, bild: Illusion, help: boolean): void {
  const g = v.g;
  const f = frame(r);
  const acc = v.th.series[5]!;
  const p: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  card(v, p, acc);
  const y = cardTitle(v, p, T(v, 'Täuschungen zum Nachmessen', 'Illusions you can measure'), acc, T(v, 'Täuschungen', 'Illusions'));
  const x = p.x + 12;
  const w = p.w - 24;
  const chipW = (w - 14) / 3;
  ILLUSIONS.forEach((b, i) => {
    const rr: Rect = { x: x + i * (chipW + 7), y: y + 2, w: chipW, h: 31 };
    chip(v, rr, loc(v, ILLUSION[b].name), b === bild, acc, 12.5);
    v.hit(`bild-${b}`, rr, loc(v, ILLUSION[b].name));
  });
  const d = ILLUSION[bild];
  const on = help && !v.hide;
  const ask = paragraph(v, loc(v, d.ask), x, y + 40, w, { size: 15, weight: 700, maxH: 44 });
  const textH = f.narrow ? 66 : 42;
  const paper: Rect = { x, y: y + 46 + ask, w, h: p.y + p.h - (y + 46 + ask) - textH - 52 };
  g.save();
  roundRect(g, paper.x, paper.y, paper.w, paper.h, 10);
  g.fillStyle = PAPER;
  g.fill();
  g.clip();
  if (bild === 'lyer') lines(v, paper, on);
  else if (bild === 'grau') greys(v, paper, on);
  else circles(v, paper, on);
  g.restore();
  roundRect(g, paper.x, paper.y, paper.w, paper.h, 10);
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.stroke();
  const bw = Math.min(220, w);
  const btn: Rect = { x: x + (w - bw) / 2, y: paper.y + paper.h + 8, w: bw, h: 32 };
  const text = v.hide ? T(v, 'Erst schätzen', 'Estimate first') : on ? T(v, 'Wieder wegnehmen', 'Take it away') : loc(v, d.help);
  chip(v, btn, text, on, acc, 14);
  if (!v.hide) v.hit('help', btn, text);
  paragraph(v, on ? loc(v, d.truth) : T(v, 'Schätze zuerst und prüfe dann.', 'Estimate first, then check.'), x, btn.y + 40, w, { size: 13.5, maxH: p.y + p.h - btn.y - 46 });
}
