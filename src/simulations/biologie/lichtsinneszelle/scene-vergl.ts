/** Ansicht „Andere Sinneszellen“: Riechen, Hören, Tasten nach demselben Schema wie das Stäbchen. */
import { roundRect, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, drawStraightMembrane, fit, frame, label, loc, paragraph, split, T, veilField, wrap, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { ball, body, drawCgmp, drawGate, palette, TAU } from './draw';
import { SENSES, type Sense } from './model';
import { SEEING, SENSE } from './names';

/** Anteil der Breite, den die Zelle bekommt; daneben Foto und Lupe */
const MAIN = 0.68;

type Cell = (v: PanelView, r: Rect, pulse: number) => { x: number; y: number };

function soft(v: PanelView, on: boolean): void {
  v.g.shadowColor = on ? (v.th.dark ? 'rgba(0,0,0,0.55)' : 'rgba(16,24,40,0.22)') : 'transparent';
  v.g.shadowBlur = 12;
  v.g.shadowOffsetY = 4;
}
function fillPath(v: PanelView, x: number, y: number, w: number, h: number, color: string, edge: string): void {
  const g = v.g;
  soft(v, true);
  g.fillStyle = body(v, x, y, w, h, color);
  g.fill();
  soft(v, false);
  g.strokeStyle = edge;
  g.lineWidth = 1.6;
  g.stroke();
}

/** Riechsinneszelle mit Riechhärchen (Zilien) und Axon; gibt den Punkt an der Membran zurück */
const smell: Cell = (v, r, pulse) => {
  const g = v.g;
  const p = palette(v);
  const cx = r.x + r.w / 2;
  const H = r.h;
  const R = Math.min(r.w * 0.2, H * 0.14);
  const soma = r.y + H * 0.66;
  const knob = r.y + H * 0.35;
  g.lineCap = 'round';
  // Riechhärchen in der Schleimschicht
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.12 : 0.1);
  g.fillRect(r.x, r.y, r.w / MAIN, knob - r.y + 4);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const len = Math.min(H * 0.24, r.w * 0.3) * (1 - Math.abs(i - 3) * 0.05);
    const ex = cx + Math.cos(a) * len * 1.5;
    const ey = knob + Math.sin(a) * len;
    g.strokeStyle = p.cellEdge;
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(cx, knob - 6);
    g.quadraticCurveTo(cx + Math.cos(a) * len * 0.5 + Math.sin(i * 2) * 10, knob + Math.sin(a) * len * 0.6, ex, ey);
    g.stroke();
    g.fillStyle = p.rho;
    ball(v, ex, ey, 3.6, p.rho);
  }
  // Dendrit, Zellkörper, Axon
  g.beginPath();
  g.moveTo(cx - R * 0.32, knob);
  g.quadraticCurveTo(cx, knob - R * 0.6, cx + R * 0.32, knob);
  g.lineTo(cx + R * 0.24, soma - R * 0.7);
  g.lineTo(cx - R * 0.24, soma - R * 0.7);
  g.closePath();
  fillPath(v, cx - R * 0.4, knob, R * 0.8, soma - knob, p.cell, p.cellEdge);
  g.strokeStyle = p.cellEdge;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(cx, soma + R * 0.6);
  g.bezierCurveTo(cx, r.y + H * 0.84, cx + R, r.y + H * 0.86, cx + R * 1.2, r.y + H);
  g.stroke();
  g.strokeStyle = p.cell;
  g.lineWidth = 5;
  g.stroke();
  g.beginPath();
  g.ellipse(cx, soma, R * 0.9, R, 0, 0, TAU);
  fillPath(v, cx - R, soma - R, 2 * R, 2 * R, p.cell, p.cellEdge);
  ball(v, cx, soma + R * 0.1, R * 0.52, v.th.series[4]!);
  // Duftstoffe schweben heran
  for (let i = 0; i < 6; i++) {
    const t = (pulse * 0.5 + i / 6) % 1;
    const x = r.x + r.w * (0.1 + ((i * 0.37) % 0.8)) + Math.sin(pulse * 2 + i) * 6;
    const y = r.y + 10 + t * (knob - r.y - H * 0.16);
    drawCgmp(v, x, y, 5, false, 0.9);
  }
  return { x: cx + R * 0.45, y: knob - H * 0.1 };
};

/** Haarsinneszelle: Härchenbündel biegt sich, unten Botenstoff an die Nervenfaser */
const hair: Cell = (v, r, pulse) => {
  const g = v.g;
  const p = palette(v);
  const cx = r.x + r.w / 2;
  const H = r.h;
  const W = Math.min(r.w * 0.42, H * 0.36);
  const top = r.y + H * 0.36;
  const bottom = r.y + H * 0.78;
  const bend = Math.sin(pulse * 3) * 0.16 + 0.1;
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.14 : 0.09);
  g.fillRect(r.x, r.y, r.w / MAIN, top - r.y + 6);
  // Härchen: nach rechts immer länger, mit feinen Verbindungsfäden
  const tips: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const x = cx - W * 0.32 + (i * W * 0.64) / 5;
    const len = H * (0.09 + i * 0.026);
    const tx = x + Math.sin(bend) * len;
    const ty = top - Math.cos(bend) * len;
    g.lineCap = 'round';
    g.strokeStyle = p.cellEdge;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(x, top + 4);
    g.lineTo(tx, ty);
    g.stroke();
    g.strokeStyle = mixColor(p.cell, '#ffffff', 0.3);
    g.lineWidth = 4;
    g.stroke();
    tips.push([tx, ty]);
  }
  g.strokeStyle = p.trans;
  g.lineWidth = 1.5;
  for (let i = 0; i + 1 < tips.length; i++) {
    g.beginPath();
    g.moveTo(tips[i]![0], tips[i]![1]);
    g.lineTo(tips[i + 1]![0] - 1, tips[i + 1]![1] + H * 0.035);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(cx - W * 0.44, top);
  g.lineTo(cx + W * 0.44, top);
  g.bezierCurveTo(cx + W * 0.56, top + H * 0.14, cx + W * 0.6, bottom, cx, bottom);
  g.bezierCurveTo(cx - W * 0.6, bottom, cx - W * 0.56, top + H * 0.14, cx - W * 0.44, top);
  g.closePath();
  fillPath(v, cx - W / 2, top, W, bottom - top, p.cell, p.cellEdge);
  ball(v, cx, top + (bottom - top) * 0.55, W * 0.16, v.th.series[4]!);
  // Botenstoff und Nervenfaser
  for (let i = 0; i < 4; i++) ball(v, cx - W * 0.18 + i * W * 0.12, bottom - 10 + (i % 2) * 4, 3.4, p.glut);
  for (let i = 0; i < 5; i++) ball(v, cx - W * 0.22 + i * W * 0.11, bottom + 6 + ((pulse + i * 0.3) % 1) * 7, 2.6, p.glut);
  g.beginPath();
  g.moveTo(cx - W * 0.34, bottom + 24);
  g.quadraticCurveTo(cx, bottom + 12, cx + W * 0.34, bottom + 24);
  g.quadraticCurveTo(cx + W * 0.2, bottom + 40, cx + W * 0.06, bottom + 36);
  g.quadraticCurveTo(cx + W * 0.04, r.y + H, cx + W * 0.4, r.y + H);
  g.lineTo(cx + W * 0.14, r.y + H);
  g.quadraticCurveTo(cx - W * 0.1, r.y + H, cx - W * 0.08, bottom + 36);
  g.closePath();
  fillPath(v, cx - W * 0.4, bottom + 14, W * 0.8, 40, mixColor(v.th.series[2]!, p.base, 0.55), mixColor(v.th.series[2]!, p.base, 0.2));
  return { x: cx + W * 0.2, y: top - H * 0.06 };
};

/** Tastkörperchen: Nervenendigung in Schalen wie eine Zwiebel; darüber drückt ein Stift */
const touch: Cell = (v, r, pulse) => {
  const g = v.g;
  const p = palette(v);
  const cx = r.x + r.w / 2;
  const H = r.h;
  const press = (Math.sin(pulse * 2) + 1) / 2;
  const R = Math.min(r.w * 0.36, H * 0.26);
  const cy = r.y + H * 0.58;
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.1 : 0.1);
  g.fillRect(r.x, r.y + H * 0.27, r.w / MAIN, H);
  for (let i = 4; i >= 0; i--) {
    const k = 0.34 + i * 0.165;
    const squeeze = 1 - press * 0.13 * (i / 4);
    g.beginPath();
    g.ellipse(cx, cy + press * 5 * (i / 4), R * k * 1.05, R * k * 1.18 * squeeze, 0, 0, TAU);
    fillPath(v, cx - R * k, cy - R * k, 2 * R * k, 2 * R * k, mixColor(p.cell, p.base, i % 2 ? 0.45 : 0.15), p.cellEdge);
  }
  g.lineCap = 'round';
  g.strokeStyle = mixColor(v.th.series[3]!, '#000000', 0.35);
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(cx, cy - R * 0.28);
  g.lineTo(cx, cy + R * 1.2);
  g.bezierCurveTo(cx, r.y + H * 0.92, cx + R * 0.5, r.y + H * 0.94, cx + R, r.y + H);
  g.stroke();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 7;
  g.stroke();
  // Druckstift
  const tip = r.y + H * 0.27 + press * (cy - R * 1.2 - r.y - H * 0.27);
  g.beginPath();
  roundRect(g, cx - R * 0.22, r.y - 10, R * 0.44, tip - r.y + 10, R * 0.22);
  fillPath(v, cx - R * 0.22, r.y, R * 0.44, tip - r.y, v.th.dark ? '#7b879b' : '#a7b1c2', v.th.dark ? '#aab5c8' : '#66728a');
  return { x: cx + R * 0.1, y: cy - R * 0.2 };
};

const DRAW: Record<Sense, Cell> = { riechen: smell, hoeren: hair, tasten: touch };

function photoInset(v: PanelView, r: Rect, sense: Sense): void {
  const g = v.g;
  const key = SENSE[sense].photo;
  const img = v.image(key);
  g.save();
  g.shadowColor = 'rgba(16,24,40,0.2)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 2;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = v.th.dark ? '#232d3c' : '#ffffff';
  g.fill();
  g.restore();
  if (img) {
    const k = Math.min((r.w - 10) / img.width, (r.h - 10) / img.height);
    g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
    return;
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w, r.h) / 2 - 8;
  g.strokeStyle = v.th.text;
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  if (sense === 'hoeren') {
    g.moveTo(cx - s * 0.3, cy - s);
    g.lineTo(cx - s * 0.3, cy);
    g.quadraticCurveTo(cx, cy + s * 0.4, cx + s * 0.3, cy);
    g.lineTo(cx + s * 0.3, cy - s);
    g.moveTo(cx, cy + s * 0.22);
    g.lineTo(cx, cy + s);
    g.stroke();
  } else if (sense === 'riechen') {
    roundRect(g, cx - s * 0.5, cy - s * 0.2, s, s * 1.1, 6);
    g.stroke();
    roundRect(g, cx - s * 0.2, cy - s * 0.7, s * 0.4, s * 0.5, 3);
    g.stroke();
  } else {
    g.moveTo(cx - s * 0.8, cy + s * 0.8);
    g.quadraticCurveTo(cx - s * 0.3, cy - s * 0.4, cx + s * 0.8, cy - s * 0.8);
    for (let i = 0; i < 4; i++) {
      g.moveTo(cx - s * 0.5 + i * s * 0.3, cy + s * 0.3 - i * s * 0.35);
      g.lineTo(cx - s * 0.5 + i * s * 0.3 + s * 0.35, cy + s * 0.35 - i * s * 0.28);
    }
    g.stroke();
  }
}

function drawScene(v: PanelView, r: Rect, sense: Sense, guess: string): void {
  const g = v.g;
  const p = palette(v);
  card(v, r, v.th.series[2]!);
  cardTitle(v, r, loc(v, SENSE[sense].cell).replace(/^./, (c) => c.toUpperCase()), v.th.series[2]!);
  const bw = (r.w - 20 - 12) / 3;
  SENSES.forEach((s, i) => {
    const q = { x: r.x + 10 + i * (bw + 6), y: r.y + 38, w: bw, h: 30 };
    chip(v, q, loc(v, SENSE[s].name), s === sense, v.th.series[2]!, 13.5);
    v.hit(`typ-${s}`, q, loc(v, SENSE[s].name));
  });
  const box: Rect = { x: r.x + 10, y: r.y + 76, w: r.w - 20, h: r.h - 86 };
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 10);
  g.clip();
  const main: Rect = { x: box.x, y: box.y, w: box.w * MAIN, h: box.h };
  const at = DRAW[sense](v, main, v.still ? 0.8 : v.time);
  g.restore();
  // Foto des Reizes
  // in niedrigen Flächen (Handy) steht das Foto links, damit die Lupe rechts Platz hat
  const low = box.h < 190;
  const pw = Math.min(box.w * 0.3, low ? 54 : 96);
  photoInset(v, { x: low ? box.x + 2 : box.x + box.w - pw - 4, y: box.y + 4, w: pw, h: pw }, sense);
  // Lupe: Kanal in der Membran
  const rad = Math.min(box.w * 0.17, box.h * (box.h < 190 ? 0.26 : 0.19), 66);
  const cx = box.x + box.w - rad - 6;
  const cy = box.y + box.h - rad - 24;
  const known = guess !== '' && !v.hide;
  zoomCircle(
    v,
    cx,
    cy,
    rad,
    (q) => {
      const my = q.y + q.h / 2;
      drawStraightMembrane(g, v.th, q.x, my, q.x + q.w, my, { thickness: rad * 0.34, gaps: [{ at: rad, width: rad * 0.55 }] });
      const open = known ? 1 : 0;
      drawGate(v, cx, my, rad * 0.55, rad * 0.75, open);
      if (known) for (let i = 0; i < 4; i++) ball(v, cx, q.y + ((((v.still ? 0.3 : v.time * 0.5) + i / 4) % 1) * q.h), rad * 0.07, p.trans);
    },
    at,
    T(v, 'Kanal', 'channel'),
  );
  if (!known) veilField(v, cx, cy, rad * 0.75);
}

function drawTable(v: PanelView, r: Rect, sense: Sense, guess: string): void {
  const narrow = r.w < 420 && r.w < r.h * 1.4;
  const g = v.g;
  const p = palette(v);
  card(v, r, p.rho);
  let y = cardTitle(v, r, T(v, 'Gleiches Schema, andere Zelle', 'Same scheme, another cell'), p.rho, T(v, 'Das Schema', 'The scheme'));
  const x = r.x + 12;
  const w = r.w - 24;
  const known = guess !== '' && !v.hide;
  const info = SENSE[sense];
  const q = narrow ? T(v, 'Was tun die Kanäle?', 'What do the channels do?') : T(v, `Öffnen oder schließen sich beim ${info.name.de} die Kanäle?`, `Do the channels open or close in ${info.name.en.toLowerCase()}?`);
  y += paragraph(v, q, x, y, w, { size: 13.5, weight: 700, maxH: 38 }) + 4;
  const bw = (w - 8) / 2;
  [
    ['auf', T(v, 'Sie öffnen', 'They open')],
    ['zu', T(v, 'Sie schließen', 'They close')],
  ].forEach(([id, name], i) => {
    const b = { x: x + i * (bw + 8), y, w: bw, h: 30 };
    const mine = guess === id;
    chip(v, b, name!, mine, mine && !v.hide ? v.th.series[id === 'auf' ? 2 : 1]! : v.th.series[0]!, 13);
    v.hit(`g-${id}`, b, name!);
  });
  y += 38;
  const verdict = !known ? '' : guess === 'auf' ? T(v, 'Richtig: Die Kanäle öffnen.', 'Correct: the channels open.') : T(v, 'Noch nicht: Hier öffnen sie sich.', 'Not yet: here they open.');
  if (verdict) label(v, verdict, x, y + 7, { size: fit(v, verdict, 12.5, w, 650), weight: 650, color: v.th.series[guess === 'auf' ? 2 : 1] });
  y += 20;
  const rows = [
    [T(v, 'Reiz', 'Stimulus'), SEEING.stimulus, info.stimulus],
    [T(v, 'Kanäle', 'Channels'), SEEING.channel, info.channel],
    [T(v, 'Spannung', 'Voltage'), SEEING.volt, info.volt],
    [T(v, 'Weiter', 'Then'), SEEING.next, info.next],
  ] as const;
  const colW = (w - 8) / 2;
  const heads = [loc(v, SEEING.name), loc(v, info.name)];
  heads.forEach((h, i) => label(v, h, x + i * (colW + 8) + 6, y + 8, { size: fit(v, h, 13, colW - 8, 750), weight: 750, color: i ? v.th.series[2] : p.rho }));
  y += 20;
  const avail = r.y + r.h - y - 8;
  const rh = avail / rows.length;
  rows.forEach(([name, see, other], i) => {
    const top = y + i * rh;
    for (let c = 0; c < 2; c++) {
      const cx = x + c * (colW + 8);
      roundRect(g, cx, top + 2, colW, rh - 5, 8);
      g.fillStyle = withAlpha(c ? v.th.series[2]! : p.rho, v.th.dark ? 0.13 : 0.07);
      g.fill();
    }
    label(v, name!, x + 7, top + 11, { size: 11, color: v.th.muted, weight: 700 });
    const cell = (text: string, cx: number) => paragraph(v, text, cx + 7, top + 17, colW - 13, { size: narrow ? 11.5 : 12.5, maxH: rh - 19 });
    cell(loc(v, see as { de: string; en: string }), x);
    const secret = i > 0 && !known;
    if (secret) label(v, '?', x + colW + 8 + colW / 2, top + rh / 2 + 6, { size: 22, weight: 750, align: 'center', color: v.th.series[4] });
    else cell(loc(v, other as { de: string; en: string }), x + colW + 8);
  });
  void wrap;
}

export function drawCompare(v: PanelView, r: Rect, sense: Sense, guess: string): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.44, 0.4);
  drawScene(v, a, sense, guess);
  drawTable(v, b, sense, guess);
}
