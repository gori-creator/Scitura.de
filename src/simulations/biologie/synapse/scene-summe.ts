/** Ansichten „Erregend oder hemmend“ und „Verrechnung“: EPSP, IPSP und ihre Summe am Axonhügel. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, chart, clipTo, curve, drawChannel, drawIon, drawStraightMembrane, fluidCard, flow, frame, label, paragraph, slider, type Axes, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { drawAch } from './draw-synapse';
import { PSP, psp, ramp, sum, T0, T_END } from './model';

export type Kind = 'erreg' | 'hemm';
export const kindColor = (v: PanelView, k: Kind): string => v.th.series[k === 'erreg' ? 1 : 0]!;

/** Schwelle am Axonhügel */
function threshold(v: PanelView, a: Axes): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[4]!;
  g.setLineDash([6, 4]);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(a.left, a.Y(PSP.threshold));
  g.lineTo(a.right, a.Y(PSP.threshold));
  g.stroke();
  g.restore();
  label(v, v.tr('threshold'), a.right - 3, a.Y(PSP.threshold) - 9, { size: 12, align: 'right', color: v.th.series[4], halo: true });
}

export function drawKinds(v: PanelView, r: Rect, s: { typ: Kind }): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const cyc = 4;
  const u = v.still ? 1.6 : v.time % cyc;
  const h1 = Math.round((H - gap) * (f.narrow ? 0.38 : 0.5));
  const w1 = Math.round((full - gap) / 2);
  (['erreg', 'hemm'] as const).forEach((k, i) => {
    const b: Rect = { x: pad + i * (w1 + gap), y: pad, w: w1, h: h1 };
    const c = kindColor(v, k);
    fluidCard(v, b, () => {
      const my = b.y + b.h * 0.58;
      const th = f.narrow ? 24 : 34;
      g.fillStyle = withAlpha(v.th.dark ? '#2b2330' : '#fdeee0', 0.9);
      g.fillRect(b.x, my, b.w, b.h);
      const cx = b.x + b.w / 2;
      const cw = f.narrow ? 40 : 54;
      drawStraightMembrane(g, v.th, b.x, my, b.x + b.w, my, { thickness: th, time: v.still ? undefined : v.time, gaps: [{ at: b.w / 2, width: cw + 3 }] });
      const open = ramp(u, 1, 1.25) * (1 - ramp(u, 2.6, 2.9));
      const ion = k === 'erreg' ? 'na' : 'cl';
      drawChannel(g, v.th, cx, my, { width: cw, height: th * 1.5, open, color: mixColor(c, v.th.series[5]!, 0.25) });
      if (open > 0.4) flow(v, cx, my, th * 0.8, ion, 1, 0.65, v.time * 0.7, f.narrow ? 4.5 : 6);
      for (let q = 0; q < 6; q++) drawIon(v, b.x + b.w * [0.1, 0.24, 0.36, 0.66, 0.78, 0.91][q]! + (v.still ? 0 : Math.sin(v.time * 2 + q) * 3), my - th - 4 - (q % 2) * (f.narrow ? 11 : 20), f.narrow ? 4.5 : 6, ion);
      const down = ramp(u, 0.1, 0.95);
      for (const sd of [-1, 1]) {
        const y0 = b.y + 42;
        const y1 = my - th * 0.75 - 5;
        const away = ramp(u, 2.6, 3.3);
        g.globalAlpha = 1 - away;
        if (u < 3.4) drawAch(v, cx + sd * cw * 0.34, y0 + (y1 - y0) * down - away * 20, f.narrow ? 3.4 : 4.4);
        g.globalAlpha = 1;
      }
      label(v, v.tr(`k_${k}`), b.x + 12, b.y + 16, { size: 14.5, weight: 700, halo: true, color: c });
      if (!f.narrow) label(v, v.tr(`ko_${k}`), b.x + b.w - 12, b.y + 16, { size: 12.5, align: 'right', halo: true });
      label(v, v.hide ? '?' : v.tr(f.narrow ? `kis_${k}` : `ki_${k}`), b.x + b.w / 2, b.y + b.h - 13, { size: 12.5, weight: 650, align: 'center', halo: true });
    });
    if (s.typ === k) {
      g.save();
      roundRect(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 13);
      g.strokeStyle = c;
      g.lineWidth = 2.5;
      g.stroke();
      g.restore();
    }
    v.hit(`k_${k}`, b, v.tr(`k_${k}`));
  });
  const y2 = pad + h1 + gap;
  const w2 = f.narrow ? full : Math.round((full - gap) * 0.56);
  const h2 = f.narrow ? Math.round((H - h1 - 2 * gap) * 0.6) : H - h1 - gap;
  const c = kindColor(v, s.typ);
  const a = chart(v, { x: pad, y: y2, w: w2, h: h2 }, { title: v.tr('pspTitle'), short: v.tr('pspShort'), accent: c, x1: 40, y0: -78, y1: -50, xTicks: [0, 10, 20, 30, 40], yTicks: [-75, -70, -65, -60, -55], xLabel: v.tr('axMs'), yLabel: v.tr('axMv') });
  threshold(v, a);
  const V = (k: Kind) => (t: number) => PSP.rest + psp(t - 5, k === 'erreg' ? PSP.epsp : PSP.ipsp);
  if (!v.hide) {
    const other: Kind = s.typ === 'erreg' ? 'hemm' : 'erreg';
    curve(v, a, 40, V(other), withAlpha(kindColor(v, other), 0.35), { width: 2 });
    curve(v, a, 40, V(s.typ), c, { width: 3.2 });
    label(v, 'EPSP', a.X(9), a.Y(-64.4), { size: 13, weight: 700, color: kindColor(v, 'erreg'), halo: true });
    label(v, 'IPSP', a.X(9), a.Y(-75.2), { size: 13, weight: 700, color: kindColor(v, 'hemm'), halo: true });
  } else label(v, '?', (a.left + a.right) / 2, a.Y(-66), { size: 40, weight: 750, align: 'center', color: v.th.series[4] });
  const info: Rect = f.narrow ? { x: pad, y: y2 + h2 + gap, w: full, h: r.h - pad - y2 - h2 - gap } : { x: pad + w2 + gap, y: y2, w: full - gap - w2, h: h2 };
  card(v, info, c);
  clipTo(v, info, () => {
    const y = cardTitle(v, info, v.tr(v.hide ? 'think' : `kt_${s.typ}`), v.hide ? v.th.series[4]! : c, v.tr(v.hide ? 'think' : `kn_${s.typ}`));
    paragraph(v, v.tr(v.hide ? 'kindAsk' : `kx_${s.typ}`), info.x + inner, y, info.w - 2 * inner, { size: 13.5, maxH: info.y + info.h - y - 6 });
  });
}

/* ---------- Verrechnung ---------- */

export interface SumState {
  e: number;
  i: number;
  dt: number;
  setDt: (x: number) => void;
}

/** Plätze der Endknöpfchen als Anteil des Bildes: erregend an den Dendriten, hemmend nahe am Zellkörper */
const EX = [
  [0.1, 0.2],
  [0.3, 0.13],
  [0.07, 0.47],
  [0.52, 0.14],
  [0.1, 0.76],
  [0.31, 0.87],
] as const;
const INH = [
  [0.27, 0.36],
  [0.49, 0.36],
  [0.26, 0.65],
  [0.43, 0.73],
] as const;

function drawCell(v: PanelView, r: Rect, s: SumState, spike: boolean): void {
  const g = v.g;
  const X = (q: number) => r.x + q * r.w;
  const Y = (q: number) => r.y + q * r.h;
  const cx = X(0.38);
  const cy = Y(0.51);
  const k = Math.min(r.w, r.h * 1.2);
  const body = v.th.dark ? '#5a4c62' : '#f2d9c4';
  const edge = bioColors(v.th).membrane;
  const temporal = s.dt > 0;
  // Umriss (dick) und Füllung (dünner) übereinander ergeben eine gemeinsame Zellhülle
  for (const pass of [0, 1]) {
    const lw = pass ? 0 : 5;
    g.save();
    g.strokeStyle = pass ? body : edge;
    g.fillStyle = pass ? body : edge;
    g.lineCap = 'round';
    for (const [q, y] of EX) {
      g.lineWidth = k * 0.045 + lw;
      g.beginPath();
      g.moveTo(cx, cy);
      const tx = X(q) + (cx - X(q)) * 0.1;
      const ty = Y(y) + (cy - Y(y)) * 0.1;
      g.quadraticCurveTo((cx + tx) / 2 + (ty - cy) * 0.12, (cy + ty) / 2 - (tx - cx) * 0.12, tx, ty);
      g.stroke();
    }
    // Axon mit Hügel
    g.beginPath();
    g.moveTo(cx, cy - k * 0.11);
    g.quadraticCurveTo(X(0.56), cy - k * 0.04, X(0.64), cy - k * 0.022 - lw / 2);
    g.lineTo(X(1.05), cy - k * 0.022 - lw / 2);
    g.lineTo(X(1.05), cy + k * 0.022 + lw / 2);
    g.lineTo(X(0.64), cy + k * 0.022 + lw / 2);
    g.quadraticCurveTo(X(0.56), cy + k * 0.04, cx, cy + k * 0.11);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(cx, cy, k * 0.125 + lw / 2, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  const nc = bioColors(v.th).nucleus;
  g.fillStyle = withAlpha(nc, 0.75);
  g.beginPath();
  g.arc(cx, cy, k * 0.055, 0, Math.PI * 2);
  g.fill();
  // Axonhügel
  g.save();
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 2;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.ellipse(X(0.575), cy, k * 0.055, k * 0.085, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  label(v, v.tr('hillock'), X(0.535), cy + k * 0.085 + 13, { size: 12.5, weight: 650, color: v.th.series[4], halo: true });
  // Aktionspotenzial läuft das Axon entlang
  if (spike && !v.hide) {
    for (const o of [0, 0.5]) {
      const f = v.still ? 0.4 + o * 0.6 : (v.time * 0.45 + o) % 1;
      const x = X(0.62 + 0.42 * f);
      const gr = g.createRadialGradient(x, cy, 1, x, cy, k * 0.06);
      gr.addColorStop(0, withAlpha(v.th.series[1]!, 0.95));
      gr.addColorStop(1, withAlpha(v.th.series[1]!, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, cy, k * 0.06, 0, Math.PI * 2);
      g.fill();
    }
  }
  const knob = (q: number, y: number, on: boolean, plus: boolean, id: string, name: string, to: readonly [number, number]) => {
    const x = X(q);
    const yy = Y(y);
    const rad = Math.max(13, k * 0.043);
    const c = kindColor(v, plus ? 'erreg' : 'hemm');
    const col = on ? c : mixColor(v.th.muted, v.th.dark ? '#1a2331' : '#ffffff', 0.55);
    // Zuleitung von außen
    const dx = x - to[0];
    const dy = yy - to[1];
    const n = Math.hypot(dx, dy) || 1;
    g.save();
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineWidth = rad * 0.45;
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + (dx / n) * rad * 2, yy + (dy / n) * rad * 2);
    g.stroke();
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, yy, rad, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = mixColor(col, '#000000', 0.3);
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
    label(v, plus ? '+' : '−', x, yy + 0.5, { size: rad * 1.35, weight: 800, align: 'center', color: on ? (v.th.dark ? '#0f1620' : '#ffffff') : v.th.text });
    v.hit(id, { x: x - 19, y: yy - 19, w: 38, h: 38 }, name);
  };
  EX.forEach(([q, y], n) => {
    knob(q, y, temporal ? n === 0 && s.e > 0 : n < s.e, true, `e_${n + 1}`, v.tr('tapE', { n: n + 1 }), [cx, cy]);
    if (temporal && n === 0 && s.e > 0) label(v, `${s.e} ×`, X(q) + 20, Y(y) - 20, { size: 15, weight: 750, color: kindColor(v, 'erreg'), halo: true });
  });
  INH.forEach(([q, y], n) => knob(q, y, n < s.i, false, `i_${n + 1}`, v.tr('tapI', { n: n + 1 }), [cx, cy]));
}

export function drawSum(v: PanelView, r: Rect, s: SumState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const res = sum(s.e, s.i, s.dt);
  const w1 = f.narrow ? full : Math.round((full - gap) * 0.52);
  const h1 = f.narrow ? Math.round((H - 2 * gap) * 0.38) : Math.round((H - gap) * 0.68);
  const pic: Rect = { x: pad, y: pad, w: w1, h: h1 };
  const plot: Rect = f.narrow ? { x: pad, y: pad + h1 + gap, w: full, h: Math.round((H - 2 * gap) * 0.32) } : { x: pad + w1 + gap, y: pad, w: full - gap - w1, h: h1 };
  const low: Rect = f.narrow ? { x: pad, y: plot.y + plot.h + gap, w: full, h: r.h - pad - plot.y - plot.h - gap } : { x: pad, y: pad + h1 + gap, w: full, h: H - h1 - gap };
  fluidCard(v, pic, () => {
    drawCell(v, pic, s, res.spike !== null);
    label(v, v.tr('axon'), pic.x + pic.w - 10, pic.y + pic.h * 0.51 - 18, { size: 12.5, weight: 650, align: 'right', halo: true });
    label(v, v.tr(s.dt > 0 ? 'oneSyn' : 'manySyn'), pic.x + pic.w - 10, pic.y + 14, { size: 12.5, weight: 650, align: 'right', halo: true });
  });
  const yes = res.spike !== null;
  const c = v.hide ? v.th.series[4]! : yes ? v.th.series[2]! : v.th.series[0]!;
  const a = chart(v, plot, { title: v.tr('sumTitle'), short: v.tr('sumShort'), accent: c, x1: T_END, y0: -92, y1: -44, xTicks: [0, 10, 20, 30, 40, 50], yTicks: [-90, -80, -70, -60, -50], xLabel: v.tr('axMs'), yLabel: v.tr('axMv') });
  threshold(v, a);
  // Zeitpunkte der Signale
  for (let k = 0; k < (s.dt > 0 ? s.e : Math.min(1, s.e)); k++) {
    const x = a.X(T0 + k * s.dt);
    g.fillStyle = kindColor(v, 'erreg');
    g.beginPath();
    g.moveTo(x, a.bottom - 11);
    g.lineTo(x - 4.5, a.bottom - 2);
    g.lineTo(x + 4.5, a.bottom - 2);
    g.closePath();
    g.fill();
  }
  if (v.hide) label(v, '?', (a.left + a.right) / 2, a.Y(-66), { size: 40, weight: 750, align: 'center', color: v.th.series[4] });
  else {
    // feine Punkte, damit die Sprünge senkrecht bleiben
    g.save();
    g.beginPath();
    for (let q = 0; q <= 1000; q++) g.lineTo(a.X((q / 1000) * T_END), a.Y(res.V((q / 1000) * T_END)));
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.stroke();
    if (res.spike !== null) {
      const x = a.X(res.spike);
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(x, a.Y(PSP.rest));
      g.lineTo(x, a.top - 4);
      g.stroke();
      g.fillStyle = v.th.series[1]!;
      g.beginPath();
      g.moveTo(x, a.top - 12);
      g.lineTo(x - 5, a.top - 3);
      g.lineTo(x + 5, a.top - 3);
      g.closePath();
      g.fill();
      label(v, v.tr('ap'), x + 10, a.top - 4, { size: 12.5, weight: 700, color: v.th.series[1], halo: true });
    }
    g.restore();
  }
  card(v, low, c);
  clipTo(v, low, () => {
    const lw = f.narrow ? low.w : low.w * 0.44;
    const x = low.x + inner;
    const top = low.y + (f.narrow ? 10 : 18);
    slider(v, { x, y: top, w: lw - 2 * inner, h: 40 }, { id: 'sl_dt', text: v.tr('slDt'), value: s.dt === 0 ? v.tr('same') : `${v.fmt.num(s.dt, 0)} ms`, min: 0, max: 10, x: s.dt, color: v.th.series[4]!, set: s.setDt });
    if (!f.narrow) paragraph(v, v.tr(s.dt > 0 ? 'temporal' : 'spatial'), x, top + 52, lw - 2 * inner, { size: 13, color: v.th.muted, maxH: low.y + low.h - top - 58 });
    const ix = f.narrow ? x : low.x + lw + 6;
    const iw = f.narrow ? low.w - 2 * inner : low.w - lw - inner - 6;
    let y = f.narrow ? top + 52 : low.y + 22;
    label(v, v.hide ? v.tr('sumAsk') : v.tr(yes ? 'sumYes' : 'sumNo'), ix, y + 2, { size: 15.5, weight: 700, color: c });
    if (!v.hide) label(v, `${v.fmt.num(res.peak, 1)} mV`, ix + iw, y + 2, { size: 15.5, weight: 750, align: 'right' });
    y += 18;
    const simple = s.dt === 0 && !v.hide;
    if (simple) {
      const t = `−70 ${s.e ? `+ ${s.e} · 6 ` : ''}${s.i ? `− ${s.i} · 5 ` : ''}= ${v.fmt.num(res.peak, 0)} mV`;
      label(v, t, ix, y + 8, { size: 14, weight: 650 });
      y += 22;
    }
    paragraph(v, v.tr(v.hide ? 'sumHint' : yes ? 'sumYesT' : s.e === 0 && s.i === 0 ? 'sumZero' : 'sumNoT'), ix, y, iw, { size: 13.5, maxH: low.y + low.h - y - 6 });
  });
}
