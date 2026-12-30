/** Ansicht „Kreislauf und Fluss“: Stoffe laufen im Kreis, Energie geht nur in eine Richtung. */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, frame, label, fit, paragraph, type PanelView } from '../../../sim-core/bio';
import { arrow, drawOrganism, plate, type Pt } from './common';
import { rnd } from './art-util';
import { scenery } from './bg';

export interface CycleState {
  dest: boolean;
  /** Fortschritt 0 … 1 ohne Destruenten */
  z: number;
}

export function drawCycle(v: PanelView, r: Rect, s: CycleState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const msgH = narrow ? 126 : 86;
  const box: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: r.h - 2 * pad - msgH - gap };
  scenery(v, box, 'wiese');
  const P = (fx: number, fy: number): Pt => ({ x: box.x + box.w * fx, y: box.y + box.h * fy });
  const S = Math.min(narrow ? 92 : 100, box.w * 0.22, box.h * 0.2);
  const air = P(0.5, narrow ? 0.09 : 0.1);
  const prod = P(narrow ? 0.2 : 0.22, narrow ? 0.39 : 0.42);
  const cons = P(narrow ? 0.8 : 0.78, narrow ? 0.39 : 0.42);
  const dest = P(narrow ? 0.72 : 0.68, narrow ? 0.74 : 0.79);
  const soil = P(narrow ? 0.26 : 0.3, narrow ? 0.76 : 0.79);
  const off = !s.dest;
  const z = off ? s.z : 0;
  const matter = v.th.series[2]!;
  const flow = !v.hide;
  const lab = (p: Pt, t: string) => {
    const text = v.hide ? '?' : t;
    plate(v, text, p.x, p.y, narrow ? 104 : 140, { size: 12.5 });
  };
  const mat = (a: Pt, b: Pt, o: { dim?: boolean; vertical?: boolean } = {}) => arrow(v, a, b, { color: matter, vertical: o.vertical ?? false, width: 3.4, flow: flow && !o.dim, alpha: o.dim ? 0.22 : 1, dash: o.dim ? [6, 6] : undefined });

  // Boden
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 12);
  g.clip();
  g.fillStyle = withAlpha(v.th.dark ? '#35291c' : '#a8845a', 0.55);
  g.beginPath();
  g.moveTo(box.x, box.y + box.h * 0.84);
  g.quadraticCurveTo(box.x + box.w * 0.5, box.y + box.h * 0.8, box.x + box.w, box.y + box.h * 0.85);
  g.lineTo(box.x + box.w, box.y + box.h);
  g.lineTo(box.x, box.y + box.h);
  g.fill();
  g.restore();

  // Luft als Wolke
  const aw = Math.min(narrow ? 250 : 290, box.w * 0.7);
  g.fillStyle = withAlpha(v.th.dark ? '#cfdbe8' : '#ffffff', v.th.dark ? 0.2 : 0.85);
  // eine Wolke aus überlappenden Kreisen
  g.beginPath();
  g.ellipse(air.x, air.y + 8, aw * 0.42, 17, 0, 0, Math.PI * 2);
  for (const [dx, dy, rr] of [[-0.25, 2, 19], [-0.11, -5, 25], [0.05, -8, 27], [0.2, -2, 22], [0.31, 5, 16]] as const) {
    g.moveTo(air.x + dx * aw + rr, air.y + dy);
    g.arc(air.x + dx * aw, air.y + dy, rr, 0, Math.PI * 2);
  }
  g.fill();
  lab({ x: air.x, y: air.y + 6 }, v.tr('rAir'));

  // Sonne und Energie (Einbahnstraße)
  const sun = P(0.07, 0.07);
  g.beginPath();
  g.arc(sun.x, sun.y, 14, 0, Math.PI * 2);
  g.fillStyle = '#f2b91f';
  g.fill();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + (v.still ? 0 : v.time * 0.3);
    g.strokeStyle = '#f2b91f';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(sun.x + Math.cos(a) * 18, sun.y + Math.sin(a) * 18);
    g.lineTo(sun.x + Math.cos(a) * 24, sun.y + Math.sin(a) * 24);
    g.stroke();
  }
  const wavy = (a: Pt, b: Pt, color: string, width: number, dim = false) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const phase = v.still ? 0 : v.time * 7;
    g.save();
    g.globalAlpha *= dim ? 0.2 : 1;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const w = Math.sin(t * len * 0.22 - phase) * 4 * Math.min(1, (1 - t) * 4);
      const x = a.x + dx * t + nx * w;
      const y = a.y + dy * t + ny * w;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
    drawArrowHead(g, b.x + (dx / len) * 4, b.y + (dy / len) * 4, Math.atan2(dy, dx), 11, color);
    g.restore();
  };
  const sunC = '#e59a0f';
  wavy({ x: sun.x + 8, y: sun.y + 28 }, { x: prod.x - S * 0.3, y: prod.y - S * 0.62 }, sunC, 3);
  label(v, v.hide ? '?' : v.tr('rSun'), sun.x + 22, sun.y + 22, { size: 12.5, weight: 700, halo: true });
  // Wärme verlässt das System, nach außen
  const heat = v.th.series[1]!;
  wavy({ x: prod.x - S * 0.4, y: prod.y - S * 0.15 }, { x: box.x + 8, y: prod.y - S * 0.7 }, heat, 2.6, off && z > 0.9);
  wavy({ x: cons.x + S * 0.45, y: cons.y - S * 0.2 }, { x: box.x + box.w - 8, y: cons.y - S * 0.8 }, heat, 2.6);
  wavy({ x: dest.x + S * 0.55, y: dest.y - S * 0.1 }, { x: box.x + box.w - 8, y: dest.y - S * 0.65 }, heat, 2.6, off);
  const heatText = v.hide ? '?' : v.tr('rHeat');
  label(v, heatText, box.x + box.w - 8, cons.y - S * 0.8 - 14, { size: 12.5, weight: 700, align: 'right', halo: true });
  label(v, heatText, box.x + 8, prod.y - S * 0.7 - 14, { size: 12.5, weight: 700, halo: true });

  // Stoffe im Kreis
  mat({ x: prod.x + S * 0.6, y: prod.y }, { x: cons.x - S * 0.6, y: cons.y });
  mat({ x: cons.x, y: cons.y + S * 0.7 }, { x: dest.x + S * 0.2, y: dest.y - S * 0.55 }, { vertical: true });
  mat({ x: prod.x + S * 0.35, y: prod.y + S * 0.68 }, { x: dest.x - S * 0.4, y: dest.y - S * 0.45 }, { vertical: true });
  mat({ x: dest.x - S * 0.7, y: dest.y + S * 0.15 }, { x: soil.x + S * 0.6, y: soil.y + S * 0.15 }, { dim: off });
  mat({ x: soil.x - S * 0.15, y: soil.y - S * 0.35 }, { x: prod.x - S * 0.12, y: prod.y + S * 0.72 }, { vertical: true, dim: off && z > 0.9 });
  // Atmung und Fotosynthese
  mat({ x: air.x - aw * 0.38, y: air.y + 20 }, { x: prod.x + S * 0.15, y: prod.y - S * 0.6 }, { vertical: true, dim: off && z > 0.9 });
  mat({ x: cons.x - S * 0.15, y: cons.y - S * 0.6 }, { x: air.x + aw * 0.38, y: air.y + 20 }, { vertical: true });
  const small = (p: Pt, t: string) => {
    const text = v.hide ? '?' : t;
    label(v, text, p.x, p.y, { size: fit(v, text, 12.5, narrow ? 96 : 120, 650), weight: 650, align: 'center', halo: true });
  };
  small({ x: (prod.x + cons.x) / 2, y: prod.y - 14 }, v.tr('rFood'));
  small({ x: (prod.x + dest.x) / 2 + (narrow ? 26 : 20), y: (prod.y + dest.y) / 2 + 6 }, v.tr('rDead'));
  small({ x: (soil.x + dest.x) / 2, y: dest.y + S * 0.15 - 13 }, v.tr('rBack'));
  small({ x: soil.x - S * 0.5 - (narrow ? 6 : 12), y: (soil.y + prod.y) / 2 + S * 0.35 }, v.tr('rUptake'));
  small({ x: air.x - aw * 0.34, y: (air.y + prod.y) / 2 - 8 }, v.tr('rPhoto'));
  small({ x: air.x + aw * 0.34, y: (air.y + cons.y) / 2 - 8 }, v.tr('rBreath'));

  // Mineralstoffe im Boden: werden ohne Destruenten weniger
  const dots = Math.round(22 * (1 - z * 0.92));
  for (let i = 0; i < dots; i++) {
    const x = soil.x + (rnd(i, 61) - 0.5) * S * 1.2;
    const y = soil.y + (rnd(i, 62) - 0.3) * S * 0.5;
    g.beginPath();
    g.arc(x, y, 3.2, 0, Math.PI * 2);
    g.fillStyle = v.th.series[0]!;
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 1;
    g.stroke();
  }
  lab({ x: soil.x, y: soil.y + S * 0.46 }, v.tr('rSoil'));

  // Produzenten welken ohne Mineralstoffe
  const vigor = 1 - z * 0.4;
  drawOrganism(v, 'eiche', prod.x - S * 0.12, prod.y + S * 0.5 * (1 - vigor), S * 1.15 * vigor, { alpha: 1 - z * 0.45 });
  drawOrganism(v, 'wgras', prod.x + S * 0.38, prod.y + S * (0.3 + 0.2 * (1 - vigor)), S * 0.62 * vigor, { glow: false, alpha: 1 - z * 0.45 });
  lab({ x: prod.x, y: prod.y + S * 0.66 }, v.tr('rProd'));
  drawOrganism(v, 'reh', cons.x + S * 0.16, cons.y - S * 0.04, S * 1.05, { bob: 1 });
  drawOrganism(v, 'raupe', cons.x - S * 0.36, cons.y + S * 0.32, S * 0.6, { glow: false, bob: 2 });
  lab({ x: cons.x, y: cons.y + S * 0.66 }, v.tr('rCons'));
  drawOrganism(v, 'pilze', dest.x - S * 0.14, dest.y - S * 0.05, S, { alpha: off ? 0.25 : 1 });
  drawOrganism(v, 'regenwurm', dest.x + S * 0.36, dest.y + S * 0.18, S * 0.66, { alpha: off ? 0.25 : 1, glow: false });
  lab({ x: dest.x, y: dest.y + S * 0.62 - (narrow ? 0 : 4) }, v.tr('rDest'));
  if (off) {
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(dest.x - S * 0.45, dest.y - S * 0.4);
    g.lineTo(dest.x + S * 0.45, dest.y + S * 0.3);
    g.stroke();
    // Haufen toter Reste (welke Blätter) wächst
    const n = Math.round(4 + z * 34);
    for (let i = 0; i < n; i++) {
      const h = Math.sqrt(i / 38);
      const x = box.x + box.w * 0.5 + (rnd(i, 71) - 0.5) * S * (1.5 - h);
      const y = box.y + box.h - 12 - h * S * 0.45 + rnd(i, 72) * 5;
      g.save();
      g.translate(x, y);
      g.rotate(rnd(i, 73) * 3.14);
      g.fillStyle = ['#8a5a2b', '#a8742f', '#6e4a22'][i % 3]!;
      g.beginPath();
      g.ellipse(0, 0, S * 0.1, S * 0.045, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  const msg: Rect = { x: pad, y: r.h - pad - msgH, w: r.w - 2 * pad, h: msgH };
  card(v, msg, v.th.series[2]!);
  const title = v.hide ? v.tr('rHidden') : v.tr(off ? 'rOff' : 'rOn');
  label(v, title, msg.x + inner + 4, msg.y + 18, { size: fit(v, title, 15, msg.w - 2 * inner, 750), weight: 750 });
  let y = msg.y + 32;
  if (!v.hide) y += paragraph(v, v.tr(off ? 'rTextOff' : 'rTextOn'), msg.x + inner + 4, y, msg.w - 2 * inner - 8, { size: 13.5, maxH: msg.y + msg.h - y - 20 }) + 8;
  // Legende
  const ly = msg.y + msg.h - 12;
  g.fillStyle = matter;
  roundRect(g, msg.x + inner + 4, ly - 3, 18, 6, 3);
  g.fill();
  const a = v.tr('rMatter');
  const w = label(v, v.hide ? '?' : a, msg.x + inner + 28, ly, { size: 12.5, weight: 650 });
  const ex = msg.x + inner + 28 + Math.max(36, w) + 20;
  wavy({ x: ex, y: ly }, { x: ex + 28, y: ly }, heat, 2.2);
  label(v, v.hide ? '?' : v.tr('rEnergy'), ex + 38, ly, { size: 12.5, weight: 650 });
}
