/** Ansicht „Verstärkung“: Lichtteilchen, Rhodopsin, Transducine und gespaltenes cGMP als abgezählte Punkte. */
import { groupThousands, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, paragraph, plate, slider, T, veil, type PanelView } from '../../../sim-core/bio';
import { ball, drawCgmp, drawRhodopsin, drawTransducin, palette, ray } from './draw';
import { C_DOTS, C_UNITS, cgmp, T_DOTS, T_UNITS, transducins, unitFor } from './model';

export const count = (n: number): string => groupThousands(String(n));

export interface VerstState {
  p: number;
  v1: number;
  v2: number;
}

/** Punktfeld: `n` Zeichen im Rechteck, möglichst groß */
function field(v: PanelView, r: Rect, n: number, draw: (x: number, y: number, rad: number) => void): void {
  let cols = Math.max(1, Math.ceil(Math.sqrt((n * r.w) / Math.max(1, r.h))));
  let rows = Math.ceil(n / cols);
  const cell = Math.max(3, Math.min(r.w / cols, r.h / rows, 30));
  cols = Math.max(1, Math.min(n, Math.floor(r.w / cell)));
  rows = Math.ceil(n / cols);
  const x0 = r.x + (r.w - cols * cell) / 2;
  const y0 = r.y + Math.max(0, (r.h - rows * cell) / 2);
  for (let i = 0; i < n; i++) draw(x0 + ((i % cols) + 0.5) * cell, y0 + (Math.floor(i / cols) + 0.5) * cell, cell * 0.38);
}

export function drawCascade(v: PanelView, r: Rect, s: VerstState, set: (key: 'p' | 'v1' | 'v2', x: number) => void): void {
  const f = frame(r);
  const pal = palette(v);
  const g = v.g;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const foot = f.narrow ? 64 : 52;
  const cardsH = H - foot - f.gap;
  const gap = f.narrow ? 16 : 22;
  const parts = f.narrow ? [0.3, 0.3, 0.4] : [0.24, 0.33, 0.43];
  const rects: Rect[] = [];
  let at = 0;
  parts.forEach((k, i) => {
    const size = f.narrow ? (cardsH - 2 * gap) * k : (W - 2 * gap) * k;
    rects.push(f.narrow ? { x: r.x + f.pad, y: r.y + f.pad + at, w: W, h: size } : { x: r.x + f.pad + at, y: r.y + f.pad, w: size, h: cardsH });
    at += size + gap;
    void i;
  });
  const [a, b, c] = rects as [Rect, Rect, Rect];
  const t = transducins(s.p, s.v1);
  const total = cgmp(s.p, s.v1, s.v2);
  const tu = unitFor(t, T_UNITS, T_DOTS);
  const cu = unitFor(total, C_UNITS, C_DOTS);
  // am Handy stehen die Regler nur unter dem Bild, sonst bliebe für die Punkte kein Platz
  const sl = f.narrow ? 0 : 46;

  card(v, a, pal.rho);
  const ya = cardTitle(v, a, T(v, '1. Licht und Rhodopsin', '1. Light and rhodopsin'), pal.rho, T(v, '1. Rhodopsin', '1. Rhodopsin'));
  const fa: Rect = { x: a.x + 10, y: ya, w: a.w - 20, h: a.y + a.h - ya - sl - (f.narrow ? 26 : 42) };
  const n = s.p;
  const cols = f.narrow ? n : n > 2 ? 2 : 1;
  const rows = Math.ceil(n / cols);
  const cw = fa.w / cols;
  const ch = fa.h / rows;
  const h = Math.min(ch * 0.66, cw * 0.62, 74);
  for (let i = 0; i < n; i++) {
    const x = fa.x + cw * ((i % cols) + 0.5) + (f.narrow ? 0 : 6);
    const y = fa.y + ch * (Math.floor(i / cols) + 0.5) + h * 0.14;
    drawRhodopsin(v, x, y, h, true);
    ray(v, x - h * 0.75, y - h * 0.75, x - h * 0.12, y - h * 0.18, 1, v.still ? 0 : v.time * 8);
  }
  const l1 = T(v, `${s.p} Lichtteilchen`, `${s.p} ${s.p === 1 ? 'photon' : 'photons'}`);
  const l2 = `→ ${s.p} Rhodopsin`;
  if (f.narrow) label(v, `${l1} ${l2}`, a.x + a.w / 2, a.y + a.h - sl - 14, { size: 13, weight: 650, align: 'center' });
  else [l1, l2].forEach((l, i) => label(v, l, a.x + a.w / 2, a.y + a.h - sl - 30 + i * 17, { size: fit(v, l, 13.5, a.w - 14, 700), weight: 700, align: 'center' }));
  if (!f.narrow) slider(v, { x: a.x + 12, y: a.y + a.h - sl - 2, w: a.w - 24, h: 40 }, { id: 'p', text: T(v, 'Lichtteilchen', 'Photons'), value: String(s.p), min: 1, max: 5, x: s.p, color: pal.light, set: (x) => set('p', x) });

  card(v, b, pal.trans);
  const yb = cardTitle(v, b, T(v, '2. Transducine', '2. Transducins'), pal.trans);
  const fb: Rect = { x: b.x + 10, y: yb, w: b.w - 20, h: b.y + b.h - yb - sl - 42 };
  field(v, fb, t / tu, (x, y, rad) => drawTransducin(v, x - rad * 0.1, y - rad * 0.1, Math.max(1, Math.min(rad * 0.95, 11))));
  label(v, T(v, `${count(t)} aktive Transducine`, `${count(t)} active transducins`), b.x + b.w / 2, b.y + b.h - sl - 30, { size: 13.5, weight: 700, align: 'center' });
  label(v, T(v, `1 Zeichen = ${tu}`, `1 symbol = ${tu}`), b.x + b.w / 2, b.y + b.h - sl - 12, { size: 11.5, align: 'center', color: v.th.muted });
  if (!f.narrow) slider(v, { x: b.x + 12, y: b.y + b.h - sl - 2, w: b.w - 24, h: 40 }, { id: 'v1', text: T(v, 'je Rhodopsin', 'per rhodopsin'), value: String(s.v1), min: 50, max: 300, x: s.v1, color: pal.trans, set: (x) => set('v1', x) });

  card(v, c, pal.cgmp);
  const yc = cardTitle(v, c, T(v, '3. gespaltenes cGMP', '3. broken-down cGMP'), pal.cgmp, T(v, '3. cGMP', '3. cGMP'));
  const fc: Rect = { x: c.x + 10, y: yc, w: c.w - 20, h: c.y + c.h - yc - sl - 42 };
  if (v.hide) veil(v, fc, T(v, 'erst rechnen', 'work it out first'));
  else field(v, fc, total / cu, (x, y, rad) => drawCgmp(v, x, y, Math.min(rad, 9)));
  label(v, v.hide ? T(v, '? Moleküle cGMP', '? molecules of cGMP') : T(v, `${count(total)} Moleküle cGMP`, `${count(total)} molecules of cGMP`), c.x + c.w / 2, c.y + c.h - sl - 30, { size: 13.5, weight: 700, align: 'center' });
  label(v, v.hide ? '' : T(v, `1 Zeichen = ${count(cu)}`, `1 symbol = ${count(cu)}`), c.x + c.w / 2, c.y + c.h - sl - 12, { size: 11.5, align: 'center', color: v.th.muted });
  if (!f.narrow) slider(v, { x: c.x + 12, y: c.y + c.h - sl - 2, w: c.w - 24, h: 40 }, { id: 'v2', text: T(v, 'cGMP je Transducin', 'cGMP per transducin'), value: String(s.v2), min: 100, max: 500, x: s.v2, color: pal.cgmp, set: (x) => set('v2', x) });

  // Pfeile zwischen den Stufen
  for (const [q, w] of [[a, b], [b, c]] as const) {
    const x = f.narrow ? q.x + q.w / 2 : (q.x + q.w + w.x) / 2;
    const y = f.narrow ? (q.y + q.h + w.y) / 2 : q.y + q.h / 2;
    g.save();
    g.translate(x, y);
    g.rotate(f.narrow ? Math.PI / 2 : 0);
    g.fillStyle = v.th.series[3]!;
    g.beginPath();
    g.moveTo(-7, -5);
    g.lineTo(0, -5);
    g.lineTo(0, -10);
    g.lineTo(9, 0);
    g.lineTo(0, 10);
    g.lineTo(0, 5);
    g.lineTo(-7, 5);
    g.closePath();
    g.fill();
    g.restore();
  }

  const y = r.y + f.pad + cardsH + f.gap;
  const sum: Rect = { x: r.x + f.pad, y, w: W, h: foot };
  card(v, sum);
  roundRect(g, sum.x + 1, sum.y + 1, sum.w - 2, sum.h - 2, 11);
  g.fillStyle = withAlpha(pal.cgmp, 0.08);
  g.fill();
  const head = v.hide ? '? ' : '';
  const calc = v.hide
    ? T(v, `${s.p} · ${s.v1} · ${s.v2} = ${head}cGMP`, `${s.p} × ${s.v1} × ${s.v2} = ${head}cGMP`)
    : T(v, `${s.p} · ${s.v1} · ${s.v2} = ${count(total)} cGMP`, `${s.p} × ${s.v1} × ${s.v2} = ${count(total)} cGMP`);
  label(v, calc, sum.x + sum.w / 2, sum.y + 18, { size: 16, weight: 750, align: 'center' });
  paragraph(v, T(v, 'Modellzahlen, gewählt. In echten Zellen sind die Werte anders.', 'Chosen model numbers. Real cells have other values.'), sum.x + 12, sum.y + 30, sum.w - 24, { size: 12, color: v.th.muted, maxH: foot - 32 });
  void plate;
  void ball;
}
