/** Ansicht „Darwinfinken“: Inselkarte, eine Stammform, Auffächerung der Schnabelformen. */
import { ease, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { drawFinchHead } from './art-small';
import { ell, lin, line, rnd } from './art-util';
import { BEAK, FINCHES, type Finch, type Food } from './model';

export interface FinchState {
  sel: Finch | null;
  /** Auffächerung 0 … 1 */
  z: number;
}

/** Inseln schematisch: Mitte und Radien in Anteilen der Karte */
const ISLANDS: readonly (readonly [number, number, number, number, number, string, number])[] = [
  [0.09, 0.42, 0.035, 0.12, 0, 'Fernandina', 1],
  [0.23, 0.52, 0.055, 0.31, -0.25, 'Isabela', 1],
  [0.4, 0.34, 0.042, 0.11, 0.3, 'Santiago', -1],
  [0.52, 0.58, 0.058, 0.14, 0, 'Santa Cruz', -1],
  [0.76, 0.56, 0.055, 0.11, 0.5, 'San Cristóbal', 1],
  [0.66, 0.82, 0.035, 0.07, -0.2, 'Española', 1],
  [0.45, 0.82, 0.025, 0.07, 0, 'Floreana', 1],
];

function map(v: PanelView, r: Rect): void {
  const g = v.g;
  const dark = v.th.dark;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  g.fillStyle = lin(g, 0, r.y, 0, r.y + r.h, dark ? ['#11263a', '#17344c'] : ['#a9d5ec', '#7dbbdc']);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 1.1;
  g.beginPath();
  for (let i = 0; i < 22; i++) {
    const x = r.x + rnd(i, 80) * r.w;
    const y = r.y + rnd(i, 81) * r.h;
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 5, y - 3, x + 10, y);
  }
  g.stroke();
  const mw = r.w * 0.8;
  for (const [fx, fy, frx, fry, rot, name, side] of ISLANDS) {
    const x = r.x + fx * mw;
    const y = r.y + 14 + fy * (r.h - 18);
    const rx = frx * mw;
    const ry = fry * (r.h - 14) * 0.8;
    ell(g, x, y, rx + 3, ry + 3, 'rgba(255,255,255,0.35)', rot);
    ell(g, x, y, rx, ry, dark ? '#6f6444' : '#d9c48a', rot);
    ell(g, x, y - 1, rx * 0.68, ry * 0.65, dark ? '#3c5a33' : '#7fa854', rot);
    if (r.w > 420 || ['Isabela', 'Santa Cruz', 'San Cristóbal'].includes(name)) label(v, name, x, y + side * (ry + 8), { size: 11, align: 'center', color: dark ? '#dbe7f3' : '#0e3550', weight: 600 });
  }
  // Festland im Osten
  g.beginPath();
  g.moveTo(r.x + r.w, r.y);
  g.lineTo(r.x + r.w * 0.93, r.y);
  g.bezierCurveTo(r.x + r.w * 0.86, r.y + r.h * 0.35, r.x + r.w * 0.96, r.y + r.h * 0.55, r.x + r.w * 0.9, r.y + r.h);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.closePath();
  g.fillStyle = dark ? '#3c5a33' : '#8db861';
  g.fill();
  g.strokeStyle = v.th.dark ? '#ffd67a' : '#7a4a10';
  g.lineWidth = 2;
  g.setLineDash([5, 4]);
  const ax = r.x + r.w * 0.87;
  const bx = r.x + mw * 0.86;
  const ay = r.y + r.h * 0.4;
  g.beginPath();
  g.moveTo(ax, ay);
  g.quadraticCurveTo((ax + bx) / 2, ay - 18, bx, ay + 8);
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(bx - 2, ay + 12);
  g.lineTo(bx + 2, ay + 1);
  g.lineTo(bx + 10, ay + 9);
  g.closePath();
  g.fillStyle = g.strokeStyle;
  g.fill();
  g.restore();
  const t = v.tr('fk_map');
  const s = fit(v, t, 12.5, r.w * 0.6, 700);
  label(v, t, r.x + 10, r.y + 13, { size: s, weight: 700, color: dark ? '#eef4fb' : '#0e3550' });
  const m = v.tr('fk_mainland');
  label(v, m, r.x + r.w - 8, r.y + r.h - 10, { size: fit(v, m, 11.5, r.w * 0.5), align: 'right', color: dark ? '#eef4fb' : '#0e3550', weight: 700, halo: false });
}

function food(v: PanelView, f: Food, r: Rect): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w / 120, r.h / 60);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  if (f === 'hart' || f === 'samen') {
    const big = f === 'hart';
    const n = big ? 6 : 26;
    for (let i = 0; i < n; i++) {
      const x = big ? -40 + (i % 3) * 40 + (i > 2 ? 14 : 0) : -48 + (i % 9) * 12 + (i > 8 ? 4 : 0);
      const y = big ? (i > 2 ? 12 : -8) : -10 + Math.floor(i / 9) * 12;
      const rr = big ? 14 : 4.6;
      const gr = g.createRadialGradient(x - rr * 0.3, y - rr * 0.3, 1, x, y, rr * 1.2);
      gr.addColorStop(0, big ? '#d9b078' : '#f0d684');
      gr.addColorStop(1, big ? '#7a4f22' : '#b08a2c');
      ell(g, x, y, rr, rr * 0.82, gr, (i % 5) * 0.5);
      line(g, `M${x - rr * 0.7} ${y}Q${x} ${y + rr * 0.25} ${x + rr * 0.7} ${y}`, 'rgba(60,35,10,0.5)', 0.8);
    }
  } else if (f === 'kaktus') {
    const green = lin(g, -30, 0, 30, 0, ['#4f8f4a', '#8cc070', '#3d7340']);
    ell(g, -8, 6, 22, 30, green, -0.2);
    ell(g, 26, -10, 15, 20, green, 0.5);
    for (let i = 0; i < 26; i++) {
      const x = -26 + rnd(i, 90) * 62;
      const y = -24 + rnd(i, 91) * 52;
      line(g, `M${x} ${y}l-3 -3M${x} ${y}l3 -3M${x} ${y}l0 -4`, '#f2e6bd', 0.9);
    }
    ell(g, -18, -24, 6, 8, '#f5c02c', -0.4);
    ell(g, 36, -28, 6, 7, '#c23f74', 0.5);
  } else if (f === 'larve') {
    ell(g, 0, 10, 56, 14, lin(g, 0, -4, 0, 24, ['#a5774c', '#6a4628']));
    ell(g, 56, 10, 6, 14, '#c99c6c');
    ell(g, -6, 9, 22, 7.5, '#3a2413');
    for (let i = 0; i < 6; i++) ell(g, -20 + i * 6, 9 + Math.sin(i) * 1.5, 4.6, 5.4 - Math.abs(i - 2.5) * 0.4, '#f1ddb0');
    ell(g, 14, 9, 3.4, 3.8, '#8a5a24');
    line(g, 'M-50 -22L-20 8', '#c9a96a', 2.4);
  } else {
    for (const [x, y, k] of [
      [-32, 4, 1],
      [6, -10, 0.8],
      [34, 10, 1.1],
    ] as const) {
      ell(g, x - 5 * k, y - 6 * k, 8 * k, 4 * k, 'rgba(160,190,220,0.8)', -0.7);
      ell(g, x + 4 * k, y - 7 * k, 8 * k, 4 * k, 'rgba(160,190,220,0.8)', 0.5);
      ell(g, x, y, 9 * k, 5 * k, '#4a4a52');
      ell(g, x + 10 * k, y, 4 * k, 4 * k, '#2b2b31');
      line(g, `M${x - 4 * k} ${y + 4 * k}l-3 6M${x + 1} ${y + 5 * k}l0 6M${x + 5 * k} ${y + 4 * k}l3 6`, '#4a4a52', 1.2);
    }
  }
  g.restore();
}

function disc(v: PanelView, x: number, y: number, rad: number, color: string, on: boolean, draw: () => void): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#c9d3df' : '#f4f7fb';
  g.fill();
  g.clip();
  g.fillStyle = withAlpha(color, on ? 0.3 : 0.12);
  g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  draw();
  g.restore();
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.25);
  g.lineWidth = on ? 3 : 1.5;
  g.stroke();
}

function tree(v: PanelView, r: Rect, s: FinchState): void {
  const g = v.g;
  const col = v.th.series[2]!;
  card(v, r, col);
  clipTo(v, r, () => {
    const top = cardTitle(v, r, v.tr('fk_tree'), col);
    const footH = 62;
    const area: Rect = { x: r.x + 8, y: top, w: r.w - 16, h: r.y + r.h - top - footH };
    const rad = Math.max(24, Math.min(area.w / 7.2, area.h / 6.2, 44));
    const spots: readonly (readonly [number, number])[] = [
      [0.1, 0.72],
      [0.25, 0.27],
      [0.5, 0.12],
      [0.75, 0.27],
      [0.9, 0.72],
    ];
    const at = (i: number): [number, number] => [area.x + spots[i]![0] * area.w, area.y + Math.max(rad + 2, spots[i]![1] * area.h)];
    const root: [number, number] = [area.x + area.w / 2, area.y + area.h - rad - 2];
    const z = v.still ? 1 : s.z;
    FINCHES.forEach((_, i) => {
      const k = ease.inOutCubic(Math.min(1, Math.max(0, z * 1.5 - i * 0.08)));
      const [x, y] = at(i);
      const mx = root[0] + (x - root[0]) * 0.35;
      const my = y + (root[1] - y) * 0.18;
      g.strokeStyle = withAlpha(mixColor(col, v.th.text, 0.3), 0.75);
      g.lineWidth = Math.max(3, rad * 0.14);
      g.lineCap = 'round';
      g.beginPath();
      const n = Math.max(1, Math.round(30 * k));
      for (let j = 0; j <= n; j++) {
        const t = (j / 30) * (k > 0 ? 1 : 0);
        const u = 1 - t;
        const px = u * u * root[0] + 2 * u * t * mx + t * t * x;
        const py = u * u * root[1] + 2 * u * t * my + t * t * y;
        if (j) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
    });
    FINCHES.forEach((id, i) => {
      const k = Math.min(1, Math.max(0, z * 1.5 - i * 0.08 - 0.5) * 2);
      if (k <= 0) return;
      const [x, y] = at(i);
      const on = s.sel === id;
      const rr = rad * (0.5 + 0.5 * k);
      disc(v, x, y, rr, v.th.series[i % 6]!, on, () => {
        g.translate(x - rr * 0.14, y - rr * 0.02);
        g.scale(rr * 0.66, rr * 0.66);
        drawFinchHead(g, id);
      });
      if (k >= 1) {
        const lines = v.tr(`f_${id}`).split('|');
        const w = Math.min(rad * 2.7, area.w * 0.25);
        lines.forEach((t, j) => label(v, t, x, y + rr + 10 + j * 13, { size: fit(v, t, 12.5, w, 700), weight: 700, align: 'center', halo: true }));
        const name = lines.join(' ').replace('- ', '');
        v.hit(`fink_${id}`, { x: x - rr, y: y - rr, w: 2 * rr, h: 2 * rr + lines.length * 13 + 6 }, name);
      }
    });
    // Stammform
    disc(v, root[0], root[1], rad, v.th.series[3]!, false, () => {
      g.translate(root[0] - rad * 0.14, root[1]);
      g.scale(rad * 0.66, rad * 0.66);
      drawFinchHead(g, 'klein', false);
    });
    const fy = r.y + r.h - footH + 2;
    const w = r.w - 24;
    const a = v.tr('fk_stem');
    label(v, a, r.x + r.w / 2, fy + 8, { size: fit(v, a, 13.5, w, 750), weight: 750, align: 'center' });
    const b = v.tr('fk_time');
    label(v, b, r.x + r.w / 2, fy + 25, { size: fit(v, b, 12.5, w), align: 'center' });
    paragraph(v, v.tr('fk_lines'), r.x + 12, fy + 36, w, { size: 11.5, color: v.th.muted, maxH: footH - 36 });
  });
}

function info(v: PanelView, r: Rect, s: FinchState, inner: number): void {
  const g = v.g;
  const i = s.sel ? FINCHES.indexOf(s.sel) : -1;
  const col = i < 0 ? v.th.series[0]! : v.th.series[i % 6]!;
  card(v, r, col);
  clipTo(v, r, () => {
    const w = r.w - 2 * inner;
    const bottom = r.y + r.h - 6;
    if (!s.sel) {
      let y = cardTitle(v, r, v.tr('fk_pick'), col);
      y += paragraph(v, v.tr('fk_count'), r.x + inner, y, w, { size: 14, maxH: bottom - y }) + 6;
      if (bottom - y > 16) paragraph(v, v.tr('fk_why'), r.x + inner, y, w, { size: 13.5, maxH: bottom - y });
      return;
    }
    const name = v.tr(`f_${s.sel}`).replace('-|', '').replace('|', ' ');
    let y = cardTitle(v, r, name, col);
    const side = r.w > r.h * 1.15;
    const picH = side ? bottom - y : Math.min(120, (bottom - y) * 0.36);
    const picW = side ? Math.min(w * 0.36, picH * 1.1) : w;
    const rad = Math.min(picW / 2, picH / 2) - 2;
    const px = side ? r.x + r.w - inner - picW / 2 : r.x + r.w / 2;
    const py = y + picH / 2;
    disc(v, px, py, rad, col, true, () => {
      g.translate(px - rad * 0.14, py);
      g.scale(rad * 0.66, rad * 0.66);
      drawFinchHead(g, s.sel!);
    });
    const tw = side ? w - picW - 8 : w;
    if (!side) y += picH + 8;
    const row = (title: string, text: string) => {
      if (bottom - y < 28) return;
      label(v, title, r.x + inner, y + 7, { size: 12, color: v.th.muted, weight: 700 });
      y += 15;
      y += paragraph(v, v.hide ? '?' : text, r.x + inner, y, tw, { size: 14, weight: 650, maxH: bottom - y }) + 5;
    };
    row(v.tr('bk'), v.tr(`bk_${s.sel}`));
    row(v.tr('fd'), v.tr(`fd_${BEAK[s.sel].food}`));
    if (!v.hide && bottom - y > 44) food(v, BEAK[s.sel].food, { x: r.x + inner, y, w: tw, h: Math.min(84, bottom - y) });
  });
}

export function drawFinches(v: PanelView, r: Rect, s: FinchState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  if (narrow) {
    const mh = Math.round(r.h * 0.19);
    const th = Math.round(r.h * 0.48);
    map(v, { x: pad, y: pad, w: full, h: mh });
    tree(v, { x: pad, y: pad + mh + gap, w: full, h: th }, s);
    info(v, { x: pad, y: pad + mh + th + 2 * gap, w: full, h: r.h - 2 * pad - mh - th - 2 * gap }, s, inner);
    return;
  }
  const lw = Math.round((full - gap) * 0.66);
  const mh = Math.round(r.h * 0.27);
  map(v, { x: pad, y: pad, w: lw, h: mh });
  tree(v, { x: pad, y: pad + mh + gap, w: lw, h: r.h - 2 * pad - mh - gap }, s);
  info(v, { x: pad + lw + gap, y: pad, w: full - lw - gap, h: r.h - 2 * pad }, s, inner);
}
