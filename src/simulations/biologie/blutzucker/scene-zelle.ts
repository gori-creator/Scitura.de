/**
 * Ansicht „An der Zelle“: Insulin bindet am Rezeptor, Bläschen mit Glucosetransportern wandern
 * in die Membran, Glucose strömt ein (Muskel- und Fettzellen).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, clipTo, drawChannel, drawOrganelle, drawStraightMembrane, frame, label, paragraph, wrap, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { nucleus } from './organs';
import { drawParticle, particleColor, particleLegend } from './parts';

export interface ZelleState {
  insulin: boolean;
  rezeptor: boolean;
  /** Fortschritt der Antwort 0 … 1 */
  p: number;
}

const ramp = (x: number, a: number, b: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Rezeptor als Y-förmiges Protein mit Tasche für das Insulin; ohne passende Tasche stumpf und grau */
function receptor(v: PanelView, x: number, my: number, th: number, fits: boolean, active: number): void {
  const g = v.g;
  const c = fits ? v.th.series[5]! : v.th.muted;
  g.save();
  if (active > 0) {
    g.shadowColor = particleColor(v, 'insulin');
    g.shadowBlur = 18 * active;
  }
  g.fillStyle = mixColor(c, v.th.dark ? '#000000' : '#ffffff', 0.12);
  g.strokeStyle = mixColor(c, '#000000', 0.4);
  g.lineWidth = 1.4;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x - 9, my + th * 0.85);
  g.lineTo(x - 9, my - th * 0.55);
  if (fits) {
    g.lineTo(x - 26, my - th * 1.35);
    g.lineTo(x - 15, my - th * 1.75);
    g.lineTo(x, my - th * 1.05);
    g.lineTo(x + 15, my - th * 1.75);
    g.lineTo(x + 26, my - th * 1.35);
  } else {
    g.bezierCurveTo(x - 30, my - th * 0.7, x - 24, my - th * 1.7, x, my - th * 1.7);
    g.bezierCurveTo(x + 24, my - th * 1.7, x + 30, my - th * 0.7, x + 9, my - th * 0.55);
  }
  g.lineTo(x + 9, my - th * 0.55);
  g.lineTo(x + 9, my + th * 0.85);
  g.quadraticCurveTo(x, my + th * 1.1, x - 9, my + th * 0.85);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

/** Bläschen mit Transportern in seiner Membran */
function vesicle(v: PanelView, x: number, y: number, r: number, alpha: number): void {
  const g = v.g;
  g.save();
  g.globalAlpha = alpha;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.18 : 0.1);
  g.fill();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = Math.max(3, r * 0.2);
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha('#ffffff', 0.7);
  g.beginPath();
  g.arc(x, y, r * 0.72, Math.PI * 1.1, Math.PI * 1.55);
  g.stroke();
  for (const a of [-1.57, 0.55, 2.6]) drawChannel(g, v.th, x + Math.cos(a) * r, y + Math.sin(a) * r, { width: r * 0.55, height: r * 0.62, open: 0.6, angle: a - Math.PI / 2 });
  g.restore();
}

function cell(v: PanelView, r: Rect, s: ZelleState): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  const my = r.y + r.h * 0.36;
  const th = Math.min(34, Math.max(20, r.w / 16));
  const blood = g.createLinearGradient(0, r.y, 0, my);
  blood.addColorStop(0, withAlpha(v.th.series[1]!, v.th.dark ? 0.2 : 0.1));
  blood.addColorStop(1, withAlpha(v.th.series[1]!, v.th.dark ? 0.32 : 0.2));
  g.fillStyle = blood;
  g.fillRect(r.x, r.y, r.w, my - r.y);
  const plasma = g.createLinearGradient(0, my, 0, r.y + r.h);
  plasma.addColorStop(0, mixColor(v.th.series[5]!, v.th.dark ? '#10161f' : '#ffffff', 0.82));
  plasma.addColorStop(1, mixColor(v.th.series[5]!, v.th.dark ? '#10161f' : '#ffffff', 0.9));
  g.fillStyle = plasma;
  g.fillRect(r.x, my, r.w, r.y + r.h - my);
  const nr = Math.min(r.w, r.h) * 0.11;
  nucleus(v, r.x + nr + 14, r.y + r.h - nr - 14, nr);
  drawOrganelle(g, v.th, 'mitochondrion', r.x + r.w * 0.31, r.y + r.h * 0.92, nr * 0.7);
  drawOrganelle(g, v.th, 'mitochondrion', r.x + r.w * 0.9, r.y + r.h * 0.57, nr * 0.65);
  // ein Vorratsbläschen bleibt im Zellinneren
  vesicle(v, r.x + r.w * 0.72, r.y + r.h * 0.91, Math.min(20, r.w * 0.04, r.h * 0.065), 1);

  const t = v.still ? 0.4 : v.time;
  const works = s.insulin && s.rezeptor;
  const p = works ? s.p : 0;
  const rx = r.x + r.w * 0.15;
  const slots = [0.42, 0.62, 0.82].map((q) => r.x + r.w * q);
  const merged = ramp(p, 0.72, 0.9);
  const basal = r.x + r.w * 0.94;
  const cw = th * 1.05;
  const gaps = [{ at: basal - r.x, width: cw * 0.7 }, ...(merged > 0.4 ? slots.map((x) => ({ at: x - r.x, width: cw })) : [])];
  drawStraightMembrane(g, v.th, r.x, my, r.x + r.w, my, { thickness: th, gaps, time: v.still ? undefined : v.time });
  drawChannel(g, v.th, basal, my, { width: cw * 0.7, height: th * 1.5, open: 1 });
  const vr = Math.min(26, r.w * 0.052, r.h * 0.085);
  const home = my + (r.y + r.h - my) * 0.68;
  const travel = ramp(p, 0.3, 0.75);
  slots.forEach((x, i) => {
    const y = home + (my + th / 2 + vr * 0.6 - home) * travel + (v.still || travel === 1 ? 0 : Math.sin(t * 2 + i * 2) * 3) + (i === 1 ? 10 * (1 - travel) : 0);
    if (merged < 1) vesicle(v, x, y, vr, 1 - merged);
    if (merged > 0) {
      g.globalAlpha = merged;
      drawChannel(g, v.th, x, my, { width: cw, height: th * 1.55, open: 1 });
      g.globalAlpha = 1;
    }
  });

  receptor(v, rx, my, th, s.rezeptor, works ? ramp(p, 0.15, 0.35) : 0);
  if (s.insulin) {
    const down = works ? ramp(p, 0, 0.18) : 0;
    const tx = rx;
    const ty = my - th * 1.5;
    const sx = r.x + r.w * 0.3;
    const sy = r.y + r.h * 0.1;
    const hover = s.rezeptor ? 0 : Math.abs(Math.sin(t * 2.2)) * th * 0.7;
    drawParticle(v, 'insulin', s.rezeptor ? sx + (tx - sx) * down : tx, s.rezeptor ? sy + (ty - sy) * down : ty - th * 0.75 - hover, th * 0.34);
    for (let i = 0; i < 4; i++) drawParticle(v, 'insulin', r.x + r.w * [0.34, 0.55, 0.72, 0.9][i]! + Math.sin(t * 1.3 + i * 2) * 6, r.y + r.h * [0.14, 0.07, 0.17, 0.1][i]! + Math.cos(t * 1.7 + i) * 4, th * 0.28);
  }
  // Signal im Zellinneren
  const signal = works ? ramp(p, 0.2, 0.38) * (1 - ramp(p, 0.92, 1) * 0.45) : 0;
  if (signal > 0) {
    g.save();
    g.globalAlpha = signal;
    g.strokeStyle = particleColor(v, 'insulin');
    g.lineWidth = 2.5;
    g.setLineDash([6, 6]);
    g.lineDashOffset = -t * 30;
    slots.forEach((x) => {
      g.beginPath();
      g.moveTo(rx, my + th * 1.1);
      g.quadraticCurveTo((rx + x) / 2, home + vr * 1.6, x - vr, home + vr * 0.3);
      g.stroke();
    });
    g.restore();
  }
  // Glucose im Blut und im Zellinneren
  const gr = Math.max(4.5, th * 0.22);
  const out = 16 - Math.round(merged * 6);
  for (let i = 0; i < out; i++) {
    const x = r.x + r.w * (0.27 + ((i * 0.618) % 0.7));
    const y = r.y + r.h * (0.05 + (((i * 7919) % 101) / 101) * 0.19);
    drawParticle(v, 'glucose', x + Math.sin(t * 1.5 + i) * 5, y + Math.cos(t * 1.9 + i * 2) * 4, gr);
  }
  const doors = merged > 0.4 ? [...slots, basal] : [basal];
  doors.forEach((x, k) => {
    const n = x === basal ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const u = (i / n + t * 0.35 + k * 0.23) % 1;
      drawParticle(v, 'glucose', x, my - th * 1.7 + u * th * 3.6, gr);
    }
  });
  for (let i = 0; i < Math.round(merged * 10); i++) {
    const x = r.x + r.w * (0.3 + ((i * 0.618) % 0.66));
    const y = my + th + (r.y + r.h - my - th * 2) * (0.08 + (((i * 6337) % 97) / 97) * 0.42);
    drawParticle(v, 'glucose', x + Math.sin(t + i) * 4, y, gr);
  }
  g.restore();

  label(v, v.tr('blood'), r.x + 12, r.y + 16, { size: 13, weight: 700, halo: true });
  label(v, v.tr('cellName'), r.x + r.w - 12, r.y + r.h - 14, { size: 13, weight: 700, align: 'right', halo: true });
  const recName = v.tr(s.rezeptor ? 'receptor' : 'noReceptor');
  wrap(v, recName, r.w * 0.27, 12, 650).forEach((line, i) => label(v, line, r.x + 10, my + th * 1.6 + i * 14, { size: 12, weight: 650, halo: true }));
  label(v, v.tr(merged > 0.5 ? 'transporter' : 'vesicle'), r.x + r.w * 0.62, merged > 0.5 ? my + th * 1.55 : home + (my + th / 2 + vr * 0.6 - home) * travel - vr - 14, { size: 12, weight: 650, align: 'center', halo: true });
  v.hit('rz_x', { x: rx - 30, y: my - th * 2, w: 60, h: th * 3.2 }, v.tr('togRec'));
}

export function drawZelle(v: PanelView, r: Rect, s: ZelleState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const cw = f.narrow ? full : Math.round((full - gap) * 0.62);
  const ch = f.narrow ? Math.round((H - gap) * 0.54) : H;
  cell(v, { x: pad, y: pad, w: cw, h: ch }, s);
  const info: Rect = f.narrow ? { x: pad, y: pad + ch + gap, w: full, h: H - ch - gap } : { x: pad + cw + gap, y: pad, w: full - cw - gap, h: H };
  card(v, info, particleColor(v, 'insulin'));
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = info.y + 10;
    const half = (w - 8) / 2;
    const side = f.narrow;
    const b1 = { x, y, w: side ? half : w, h: 32 };
    const b2 = side ? { x: x + half + 8, y, w: half, h: 32 } : { x, y: y + 38, w, h: 32 };
    chip(v, b1, v.tr(s.insulin ? 'insOn' : 'insOff'), s.insulin, particleColor(v, 'insulin'), 13);
    chip(v, b2, v.tr(s.rezeptor ? 'recOn' : 'recOff'), s.rezeptor, v.th.series[5]!, 13);
    v.hit('in_x', b1, v.tr('togIns'));
    v.hit('rz_y', b2, v.tr('togRec'));
    y = b2.y + 42;
    const legendH = particleLegend(v, ['glucose', 'insulin'], x, 0, w, false);
    const bottom = info.y + info.h - 8 - legendH;
    if (v.hide) paragraph(v, v.tr('cellAsk'), x, y, w, { size: 14, maxH: bottom - y });
    else if (s.insulin && s.rezeptor) {
      const note = info.h > 300 ? v.tr('cellNote') : '';
      const noteH = note ? paragraph(v, note, x, 0, w, { size: 12, draw: false }) + 6 : 0;
      const row = Math.min(50, (bottom - y - noteH) / 4);
      [0.12, 0.3, 0.6, 0.85].forEach((at, i) => {
        const on = s.p >= at;
        const g = v.g;
        g.beginPath();
        g.arc(x + 10, y + row / 2, 10, 0, Math.PI * 2);
        g.fillStyle = on ? particleColor(v, 'insulin') : withAlpha(v.th.text, 0.1);
        g.fill();
        label(v, String(i + 1), x + 10, y + row / 2 + 0.5, { size: 12, weight: 700, align: 'center', color: on ? (v.th.dark ? '#0d131c' : '#ffffff') : v.th.muted });
        const lines = wrap(v, v.tr(`cs_${i + 1}`), w - 28, 12.5, on ? 650 : 400);
        lines.slice(0, 3).forEach((line, k) => label(v, line, x + 27, y + row / 2 + (k - (Math.min(3, lines.length) - 1) / 2) * 14, { size: 12.5, weight: on ? 650 : 400, color: on ? v.th.text : v.th.muted }));
        y += row;
      });
      if (note) paragraph(v, note, x, y + 4, w, { size: 12, color: v.th.muted, maxH: bottom - y - 4 });
    } else paragraph(v, v.tr(!s.rezeptor ? (s.insulin ? 'cellNoRec' : 'cellNone') : 'cellNoIns'), x, y, w, { size: 14, maxH: bottom - y });
    particleLegend(v, ['glucose', 'insulin'], x, info.y + info.h - 6 - legendH, w);
  });
}
