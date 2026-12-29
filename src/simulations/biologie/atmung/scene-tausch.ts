/** Ansicht „Gasaustausch“: Traube, ein Bläschen mit Kapillare und die dünne Wand. */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { PARTIAL } from './model';
import { bloodCell, branch, colors, fitBox, molecule } from './shapes';

export type Depth = 'traube' | 'blaeschen' | 'wand';
export const DEPTHS: readonly Depth[] = ['traube', 'blaeschen', 'wand'];

export interface SwapState {
  depth: Depth;
  setDepth: (d: Depth) => void;
}

const W = 300;
const H = 240;
const wrap1 = (x: number): number => ((x % 1) + 1) % 1;

function arrow(v: PanelView, x0: number, y0: number, x1: number, y1: number, color: string): void {
  const g = v.g;
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  drawArrowHead(g, x1 + (x1 - x0) * 0.08, y1 + (y1 - y0) * 0.08, Math.atan2(y1 - y0, x1 - x0), 9);
}

/** Zeichnet in Entwurfskoordinaten 300 × 240; `t` läuft in Sekunden */
export function drawSwap(v: PanelView, box: Rect, depth: Depth, o: { labels: boolean; particles: boolean }): void {
  const g = v.g;
  const c = colors(v);
  const t = v.still ? 1.3 : v.time;
  const p = fitBox(box, W, H);
  const air = mixColor(c.tube, c.cavity, v.th.dark ? 0.7 : 0.72);
  const size = Math.max(11 / p.s, 11);
  const text = (s: string, x: number, y: number, extra: Partial<Parameters<typeof label>[4]> = {}) => label(v, s, x, y, { size, align: 'center', halo: true, ...extra });
  g.save();
  g.beginPath();
  g.rect(box.x, box.y, box.w, box.h);
  g.clip();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (depth === 'traube') {
    const net = (x: number) => mixColor(c.poor, c.rich, Math.max(0, Math.min(1, (x - 90) / 120)));
    // Bronchiole
    branch(g, 150, -6, Math.PI / 2, 52, 24, 0, c.tubeDark);
    branch(g, 150, -6, Math.PI / 2, 52, 18, 0, c.tube);
    const sacs = [[110, 84, 34], [190, 80, 34], [150, 70, 28], [96, 140, 36], [204, 138, 36], [150, 122, 36], [128, 184, 34], [176, 182, 34]] as const;
    // Zuleitung (sauerstoffarm) und Ableitung (sauerstoffreich)
    g.lineWidth = 15;
    g.strokeStyle = c.poor;
    g.beginPath();
    g.moveTo(-10, 52);
    g.quadraticCurveTo(52, 62, 66, 120);
    g.stroke();
    g.strokeStyle = c.rich;
    g.beginPath();
    g.moveTo(234, 148);
    g.quadraticCurveTo(262, 190, 310, 196);
    g.stroke();
    for (const [x, y, r] of sacs) {
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, 2, x, y, r);
      gr.addColorStop(0, mixColor(c.lung, '#ffffff', 0.55));
      gr.addColorStop(1, c.lung);
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = c.lungDark;
      g.lineWidth = 1.5;
      g.stroke();
      // Kapillarnetz
      g.save();
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.clip();
      g.strokeStyle = net(x);
      g.lineWidth = 2.6;
      for (let k = -2; k <= 2; k++) {
        g.beginPath();
        g.moveTo(x - r, y + k * r * 0.42 - 5);
        g.bezierCurveTo(x - r * 0.3, y + k * r * 0.42 + 12, x + r * 0.3, y + k * r * 0.42 - 16, x + r, y + k * r * 0.42 + 4);
        g.stroke();
      }
      for (let k = -1; k <= 1; k++) {
        g.beginPath();
        g.moveTo(x + k * r * 0.55 - 4, y - r);
        g.quadraticCurveTo(x + k * r * 0.55 + 14, y, x + k * r * 0.55 - 6, y + r);
        g.stroke();
      }
      g.restore();
    }
    for (let i = 0; i < 5; i++) {
      const f = wrap1(i / 5 + t * 0.14);
      const u = 1 - f;
      bloodCell(v, u * u * -10 + 2 * u * f * 52 + f * f * 66, u * u * 52 + 2 * u * f * 62 + f * f * 120, 6, mixColor(c.poor, '#ffffff', 0.12), 1);
      bloodCell(v, u * u * 234 + 2 * u * f * 262 + f * f * 310, u * u * 148 + 2 * u * f * 190 + f * f * 196, 6, mixColor(c.rich, '#ffffff', 0.12), 0.5);
    }
    if (o.labels) {
      text(v.tr('xFromHeart'), 40, 30);
      text(v.tr('xPoor'), 40, 30 - size - 2, { weight: 700, color: c.poor });
      text(v.tr('xToHeart'), 262, 224);
      text(v.tr('xRich'), 262, 224 - size - 2, { weight: 700, color: c.rich });
    }
  } else if (depth === 'blaeschen') {
    const cx = 150;
    const cy = 96;
    const R = 104;
    // Kapillare unter dem Bläschen
    const path = (f: number): [number, number] => {
      if (f < 0.2) return [cx - R - 46 * (1 - f / 0.2) * 0.9, cy - 4 - 20 * (1 - f / 0.2)];
      if (f > 0.8) return [cx + R + 46 * ((f - 0.8) / 0.2) * 0.9, cy - 4 - 20 * ((f - 0.8) / 0.2)];
      const a = Math.PI * 1.01 - ((f - 0.2) / 0.6) * Math.PI * 1.02;
      return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
    };
    const color = (f: number) => mixColor(c.poor, c.rich, Math.max(0, Math.min(1, (f - 0.25) / 0.45)));
    for (const [w, edge] of [[40, true], [34, false]] as const) {
      for (let i = 0; i < 60; i++) {
        const a = path(i / 60);
        const b = path((i + 1) / 60);
        g.strokeStyle = edge ? mixColor(color(i / 60), c.cavity, 0.1) : mixColor(color(i / 60), c.cavity, v.th.dark ? 0.55 : 0.6);
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.stroke();
      }
    }
    // Bläschen
    g.beginPath();
    g.arc(cx, cy, 82, -Math.PI / 2 + 0.2, Math.PI * 1.5 - 0.2);
    g.lineTo(cx - 13, -8);
    g.lineTo(cx + 13, -8);
    g.closePath();
    g.fillStyle = air;
    g.fill();
    g.strokeStyle = c.lungDark;
    g.lineWidth = 6;
    g.stroke();
    for (let i = 0; i < 6; i++) {
      const f = wrap1(i / 6 + t * 0.06);
      const q = path(f);
      const n = path(Math.min(1, f + 0.01));
      bloodCell(v, q[0], q[1], 13, color(f), Math.atan2(n[1] - q[1], n[0] - q[0]));
    }
    if (o.particles) {
      for (let i = 0; i < 9; i++) {
        const f = wrap1(i * 0.37 + t * 0.22);
        const a = Math.PI * (0.92 - (i / 8) * 0.55);
        const r = 56 + f * 48;
        g.globalAlpha = Math.sin(Math.PI * f);
        molecule(v, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 'o2', 3.6);
      }
      for (let i = 0; i < 7; i++) {
        const f = wrap1(i * 0.41 + t * 0.2);
        const a = Math.PI * (0.55 - (i / 6) * 0.47);
        const r = 104 - f * 50;
        g.globalAlpha = Math.sin(Math.PI * f);
        molecule(v, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 'co2', 3.4);
      }
      g.globalAlpha = 1;
      arrow(v, cx - 36, cy + 32, cx - 56, cy + 62, c.o2);
      arrow(v, cx + 56, cy + 62, cx + 36, cy + 32, c.co2);
    }
    for (let i = 0; i < 9; i++) molecule(v, cx - 44 + (i % 3) * 40 + Math.sin(t + i) * 5, cy - 44 + Math.floor(i / 3) * 22 + Math.cos(t * 0.8 + i) * 4, i % 4 === 3 ? 'co2' : 'o2', 3);
    if (o.labels) {
      text(v.tr('xAir'), cx, cy + 4, { weight: 750, size: size + 3 });
      text(v.tr('xBlood'), cx, cy + R + 1, { weight: 750, color: '#ffffff', halo: false });
      text(v.tr('xFromHeart'), 34, 30);
      text(v.tr('xPoor'), 34, 30 + size + 2, { weight: 700, color: c.poor });
      text(v.tr('xToHeart'), 266, 30);
      text(v.tr('xRich'), 266, 30 + size + 2, { weight: 700, color: c.rich });
    }
  } else {
    // Luft, zwei dünne Zellschichten, Blut
    g.fillStyle = air;
    roundRect(g, 0, 0, W, 108, 10);
    g.fill();
    g.fillStyle = mixColor(c.rich, c.cavity, v.th.dark ? 0.72 : 0.8);
    roundRect(g, 0, 138, W, H - 138, 10);
    g.fill();
    for (const [y, color] of [[108, c.lung], [124, mixColor(c.lung, c.rich, 0.35)]] as const) {
      g.fillStyle = color;
      g.fillRect(0, y, W, 14);
      g.strokeStyle = c.lungDark;
      g.lineWidth = 1.4;
      g.strokeRect(-2, y, W + 4, 14);
      g.fillStyle = c.lungDark;
      for (const x of [y === 108 ? 52 : 110, y === 108 ? 250 : 292]) {
        g.beginPath();
        g.ellipse(x, y + 7, 15, 5, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.save();
    g.beginPath();
    g.rect(0, 138, W, H - 138);
    g.clip();
    for (let i = 0; i < 3; i++) {
      const f = wrap1(i / 3 + t * 0.05);
      const x = -50 + f * (W + 100);
      bloodCell(v, x, 190, 40, mixColor(c.poor, c.rich, Math.max(0, Math.min(1, (x - 40) / 200))), 0.1);
    }
    g.restore();
    if (o.particles) {
      for (let i = 0; i < 7; i++) {
        const f = wrap1(i * 0.29 + t * 0.2);
        molecule(v, 22 + i * 21, 60 + f * 120, 'o2', 4.2);
      }
      for (let i = 0; i < 6; i++) {
        const f = wrap1(i * 0.37 + t * 0.18);
        molecule(v, 180 + i * 21, 188 - f * 126, 'co2', 4);
      }
      arrow(v, 90, 62, 90, 160, c.o2);
      arrow(v, 222, 160, 222, 62, c.co2);
    }
    for (let i = 0; i < 10; i++) molecule(v, 20 + i * 29 + Math.sin(t + i) * 6, 36 + (i % 3) * 13 + Math.cos(t + i * 2) * 4, i % 4 === 3 ? 'co2' : 'o2', 3.6);
    // Maß für die Wand
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(148, 108);
    g.lineTo(160, 108);
    g.moveTo(154, 108);
    g.lineTo(154, 138);
    g.moveTo(148, 138);
    g.lineTo(160, 138);
    g.stroke();
    if (o.labels) {
      text(v.tr('xAir'), 150, 14, { weight: 750, size: size + 2 });
      text(v.tr('xBlood'), 150, 228, { weight: 750 });
      text(v.tr('xWallAir'), 150, 98);
      text(v.tr('xWallCap'), 150, 148);
      text(v.tr('xThick'), 150, 84, { weight: 700 });
    }
  }
  g.restore();
}

function legendRow(v: PanelView, x: number, y: number, w: number): void {
  const items = [['o2', v.tr('o2')], ['co2', v.tr('co2')]] as const;
  let cx = x;
  const size = fit(v, items.map((i) => i[1]).join('      '), 12.5, w - 40);
  for (const [kind, name] of items) {
    molecule(v, cx + 9, y, kind, 3.6);
    cx += 22 + label(v, name, cx + 22, y, { size }) + 14;
  }
}

function pressures(v: PanelView, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const c = colors(v);
  const rows = [['pdIn', PARTIAL.zu], ['pdAir', PARTIAL.alveole], ['pdOut', PARTIAL.ab]] as const;
  const rh = Math.min(26, h / 4);
  const col = Math.min(52, w * 0.18);
  const title = w < 300 ? v.tr('pdShort') : v.tr('pdTitle');
  label(v, title, x, y + rh * 0.45, { size: fit(v, title, 13, w, 700), weight: 700 });
  molecule(v, x + w - col * 1.5, y + rh * 1.2, 'o2', 3.4);
  molecule(v, x + w - col * 0.5, y + rh * 1.2, 'co2', 3.2);
  rows.forEach(([key, val], i) => {
    const cy = y + rh * (2.05 + i * 0.95);
    roundRect(g, x - 4, cy - rh * 0.45, w + 8, rh * 0.9, 6);
    g.fillStyle = withAlpha(v.th.text, i % 2 ? 0 : v.th.dark ? 0.08 : 0.05);
    g.fill();
    label(v, v.tr(key), x + 2, cy, { size: fit(v, v.tr(key), 13, w - 2 * col - 8) });
    label(v, String(val.o2), x + w - col * 1.5, cy, { size: 14, weight: 750, align: 'center', color: c.o2 });
    label(v, String(val.co2), x + w - col * 0.5, cy, { size: 14, weight: 750, align: 'center', color: c.co2 });
  });
}

export function drawExchange(v: PanelView, r: Rect, s: SwapState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const Hh = r.h - 2 * pad;
  const main: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round(Hh * 0.55) } : { x: pad, y: pad, w: Math.round(full * 0.62), h: Hh };
  const info: Rect = f.narrow ? { x: pad, y: main.y + main.h + gap, w: full, h: Hh - main.h - gap } : { x: main.x + main.w + gap, y: pad, w: full - main.w - gap, h: Hh };
  card(v, main, v.th.series[1]);
  clipTo(v, main, () => {
    const short = v.tr(`d_${s.depth}`);
    const y = cardTitle(v, main, v.tr(`xTitle_${s.depth}`), v.th.series[1]!, short);
    const chipH = 30;
    const legendH = v.hide ? 0 : 20;
    drawSwap(v, { x: main.x + 10, y: y + 2, w: main.w - 20, h: main.y + main.h - chipH - 16 - legendH - y }, s.depth, { labels: !v.hide, particles: !v.hide });
    if (!v.hide) legendRow(v, main.x + inner, main.y + main.h - chipH - 18, main.w - 2 * inner);
    const w = Math.min(120, (main.w - 2 * inner - 12) / 3);
    DEPTHS.forEach((d, i) => {
      const q: Rect = { x: main.x + main.w / 2 - 1.5 * w - 6 + i * (w + 6), y: main.y + main.h - chipH - 6, w, h: chipH };
      chip(v, q, v.tr(`d_${d}`), d === s.depth, v.th.series[1]!);
      v.hit(`tiefe_${d}`, q, v.tr('goDepth', { d: v.tr(`d_${d}`) }));
    });
  });
  card(v, info);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    if (v.hide) {
      veil(v, { x: info.x + 10, y: info.y + 10, w: info.w - 20, h: info.h - 20 }, v.tr('xHidden'));
      return;
    }
    const tableH = Math.min(122, info.h * 0.5);
    const textH = info.h - tableH - 16;
    let y = info.y + 10;
    const first = s.depth === 'blaeschen' ? v.tr('xWhy') : s.depth === 'traube' ? v.tr('xArea') : `${v.tr('xArea')} ${v.tr('xNet')}`;
    const size = f.narrow ? 13 : 16.5;
    y += paragraph(v, first, x, y, w, { size, maxH: textH * (f.narrow ? 1 : 0.55) });
    const second = s.depth === 'blaeschen' ? v.tr('xNet') : s.depth === 'traube' ? v.tr('xWhy') : '';
    if (second && info.y + textH - y > 34) paragraph(v, second, x, y + 8, w, { size: f.narrow ? 12.5 : 14.5, color: v.th.muted, maxH: info.y + textH - y - 8 });
    pressures(v, x, info.y + info.h - tableH - 6, w, tableH);
  });
}
