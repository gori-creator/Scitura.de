/** Bild der Synapse: Endknöpfchen, Spalt, Rezeptoren und Enzym zu jedem Augenblick der Übertragung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { bioColors, drawChannel, drawIon, drawMembrane, drawOrganelle, drawStraightMembrane, flow, ionColor, label, type MembranePoint, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { DRUG, ramp, receptorOpen, type DrugId } from './model';

export interface SynapseState {
  /** 0…7: Nummer des Schritts und Fortschritt darin */
  pos: number;
  drug: DrugId;
  /** ohne Beschriftung (Aufgaben) */
  bare?: boolean;
}

/** Plätze als Anteil der Breite */
const FUSE = [0.36, 0.5, 0.64] as const;
const REC = [0.22, 0.41, 0.59, 0.78] as const;
const ENZ = [0.315, 0.685] as const;
const CA = [0.255, 0.745] as const;
const CARRIER = 0.155;
const PARTICLES = 15;

/** Umriss als Streckenzug mit Länge und Senkrechter */
function outline(pts: readonly (readonly [number, number])[]): { length: number; point: (s: number) => MembranePoint } {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return {
    length: acc[acc.length - 1]!,
    point: (s) => {
      let i = 1;
      while (i < acc.length - 1 && acc[i]! < s) i++;
      const [ax, ay] = pts[i - 1]!;
      const [bx, by] = pts[i]!;
      const d = acc[i]! - acc[i - 1]! || 1;
      const k = (s - acc[i - 1]!) / d;
      return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, nx: (by - ay) / d, ny: -(bx - ax) / d };
    },
  };
}

const bez = (a: number, b: number, c: number, d: number, t: number): number => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;

/** Farbe des Botenstoffs Acetylcholin */
export const achColor = (v: PanelView): string => v.th.series[2]!;
export const drugColor = (v: PanelView): string => v.th.series[4]!;

/** Acetylcholin: zwei Teile (Acetat und Cholin), damit die Spaltung sichtbar wird */
export function drawAch(v: PanelView, x: number, y: number, r: number, split = 0, alpha = 1): void {
  const g = v.g;
  const c = achColor(v);
  g.save();
  g.globalAlpha *= alpha;
  for (const [s, k, col] of [
    [-1, 0.72, mixColor(c, '#ffffff', 0.35)],
    [1, 1, c],
  ] as const) {
    g.beginPath();
    g.arc(x + s * r * (0.55 + split), y, r * k, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = mixColor(c, '#000000', 0.35);
    g.lineWidth = 0.9;
    g.stroke();
  }
  g.restore();
}

/** Stoff, der am Rezeptor sitzt (Curare, Atropin, Nikotin) */
export function drawDrug(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const c = drugColor(v);
  g.save();
  g.beginPath();
  for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos((i * Math.PI) / 3) * r, y + Math.sin((i * Math.PI) / 3) * r);
  g.closePath();
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.4);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

/** Acetylcholin-Esterase: Enzym mit Tasche; `off` = blockiert */
function drawEnzyme(v: PanelView, x: number, y: number, r: number, off: boolean, bite: number): void {
  const g = v.g;
  const c = off ? v.th.muted : v.th.series[5]!;
  const a = off ? 0.25 : 0.35 + 0.3 * bite;
  g.save();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.45));
  gr.addColorStop(1, c);
  g.fillStyle = gr;
  g.strokeStyle = mixColor(c, '#000000', 0.4);
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(x, y - r * 0.1);
  g.arc(x, y, r, -Math.PI / 2 + a, Math.PI * 1.5 - a);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  if (off) drawDrug(v, x, y - r * 0.75, r * 0.48);
}

/** Vesikel mit Botenstoff; `open` 0…1 = Verschmelzen mit der Membran unten */
function drawVesicle(v: PanelView, x: number, y: number, r: number, open: number, filled: number, alpha = 1): void {
  if (alpha <= 0 || r < 1) return;
  const g = v.g;
  const m = bioColors(v.th).membrane;
  const a = open * 0.95;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.arc(x, y, r, Math.PI / 2 + a, Math.PI * 2.5 - a);
  if (!open) g.closePath();
  g.fillStyle = withAlpha(mixColor(m, '#ffffff', v.th.dark ? 0.1 : 0.7), v.th.dark ? 0.35 : 0.9);
  g.fill();
  g.strokeStyle = m;
  g.lineWidth = Math.max(2, r * 0.2);
  g.stroke();
  const n = Math.round(filled * 5);
  const q = [
    [0, 0],
    [-0.42, -0.3],
    [0.42, -0.3],
    [-0.36, 0.4],
    [0.36, 0.4],
  ] as const;
  for (let i = 0; i < n; i++) drawAch(v, x + q[i]![0] * r, y + q[i]![1] * r, r * 0.2);
  g.restore();
}

export function drawSynapse(v: PanelView, r: Rect, s: SynapseState): void {
  const g = v.g;
  const pos = s.pos;
  const d = DRUG[s.drug];
  // alle Größen wachsen mit dem Bild
  const k0 = Math.max(0.4, Math.min(1, r.w / 400, (r.h / 450) * 1.12));
  const ion = Math.max(3.2, 5.4 * k0);
  const th = Math.max(11, 26 * k0);
  const y1 = r.y + r.h * 0.515;
  const y2 = r.y + r.h * 0.795;
  const X = (q: number) => r.x + q * r.w;
  const gapTop = y1 + th / 2;
  const gapBot = y2 - th / 2;
  const cleft = gapBot - gapTop;
  const pr = Math.max(2.3, 4.2 * k0);
  const vr = 17 * k0;
  const wob = (i: number, k = 1) => (v.still ? 0 : Math.sin(v.time * 2.3 + i * 2.1) * k);

  /* Zellen */
  const inside = v.th.dark ? '#2b2330' : '#fdeee0';
  g.fillStyle = withAlpha(inside, 0.95);
  g.fillRect(r.x, y2, r.w, r.y + r.h - y2);
  const ax = 0.12;
  const left: [number, number][] = [];
  const yTop = r.y - 6;
  const neck = r.y + r.h * 0.07;
  const corner = Math.min(r.w * 0.07, r.h * 0.1);
  left.push([X(0.5 - ax), yTop], [X(0.5 - ax), neck]);
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    left.push([bez(X(0.5 - ax), X(0.5 - ax), X(0.075), X(0.075), t), bez(neck, neck + r.h * 0.12, neck + r.h * 0.05, y1 - corner - r.h * 0.05, t)]);
  }
  for (let i = 1; i <= 8; i++) {
    const w = (i / 8) * (Math.PI / 2);
    left.push([X(0.075) + corner * (1 - Math.cos(w)), y1 - corner + corner * Math.sin(w)]);
  }
  const mir = (p: [number, number]): [number, number] => [2 * X(0.5) - p[0], p[1]];
  const right = [...left].reverse().map(mir);
  const path = () => {
    g.beginPath();
    for (const p of left) g.lineTo(p[0], p[1]);
    for (const p of right) g.lineTo(p[0], p[1]);
    g.closePath();
  };
  g.save();
  path();
  g.fillStyle = inside;
  g.fill();
  g.clip();
  // ankommendes Aktionspotenzial: Umpolung läuft das Axon hinunter
  if (pos < 2) {
    const f = Math.min(1, pos);
    const y = r.y + f * (y1 - r.y);
    const k = pos < 1 ? 1 : 1 - (pos - 1);
    const h = 60 * k0;
    const gr = g.createLinearGradient(0, y - h, 0, y + h * 0.35);
    const c = v.th.series[1]!;
    gr.addColorStop(0, withAlpha(c, 0));
    gr.addColorStop(0.72, withAlpha(c, 0.5 * k));
    gr.addColorStop(1, withAlpha(c, 0));
    g.fillStyle = gr;
    g.fillRect(r.x, y - h, r.w, h * 1.4);
  }
  g.restore();
  if (r.h > 200 && r.w > 260) drawOrganelle(g, v.th, 'mitochondrion', X(0.24), y1 - 104 * k0, 26 * k0, { angle: -0.35 });

  /* Membranen */
  const L = outline(left);
  const R = outline(right);
  const t = v.still ? undefined : v.time;
  drawMembrane(g, v.th, L.length, L.point, { thickness: th, time: t });
  drawMembrane(g, v.th, R.length, R.point, { thickness: th, time: t });
  const bx0 = left[left.length - 1]![0];
  const bx1 = right[0]![0];
  const cw = 30 * k0;
  const openAt = (k: number) => (d.release ? ramp(pos, 2.4 + 0.12 * k, 2.8 + 0.12 * k) * (1 - ramp(pos, 3.3, 3.7)) : 0);
  drawStraightMembrane(g, v.th, bx0, y1, bx1, y1, {
    thickness: th,
    time: t,
    gaps: [...CA.map((q) => ({ at: X(q) - bx0, width: cw + 3 })), { at: X(CARRIER) - bx0, width: cw * 0.8 }, ...FUSE.map((q, k) => ({ at: X(q) - bx0, width: openAt(k) * vr * 1.7 })).filter((x) => x.width > 2)],
  });
  const rw = 40 * k0;
  drawStraightMembrane(g, v.th, r.x, y2, r.x + r.w, y2, { thickness: th, time: t, gaps: REC.map((q) => ({ at: X(q) - r.x, width: rw + 3 })) });

  /* Ca²⁺-Kanäle und Cholin-Carrier */
  const ca = ramp(pos, 1, 1.25) * (1 - ramp(pos, 2.2, 2.5));
  for (const q of CA) {
    drawChannel(g, v.th, X(q), y1, { width: cw, height: th * 1.45, open: ca, color: mixColor(ionColor(v, 'ca'), v.th.series[5]!, 0.25) });
    if (ca > 0.4) flow(v, X(q), y1, th * 0.85, 'ca', -1, 0.6, v.time * 0.6 + q, ion);
  }
  drawChannel(g, v.th, X(CARRIER), y1, { width: cw * 0.75, height: th * 1.3, open: 0, color: mixColor(achColor(v), v.th.muted, 0.35) });
  const caIn = ramp(pos, 1.3, 1.9) * (1 - ramp(pos, 3, 3.6));
  if (caIn > 0) for (let i = 0; i < 6; i++) drawIon(v, X(0.29 + i * 0.084) + wob(i, 4), y1 - th * 0.5 - 16 * k0 - (i % 2) * 15 * k0, ion, 'ca', caIn);
  // Ca²⁺ im Spalt wartet draußen
  const caOut = 1 - ramp(pos, 1.6, 2.2);
  if (caOut > 0) for (let i = 0; i < 6; i++) drawIon(v, X([0.13, 0.2, 0.31, 0.69, 0.8, 0.87][i]!) + wob(i, 3), gapTop + cleft * (0.3 + 0.16 * (i % 2)), ion, 'ca', caOut);

  /* Vesikel */
  const rest = [
    [0.4, 3.9],
    [0.62, 4.2],
    [0.74, 2.7],
    [0.51, 5.2],
    [0.8, 4.4],
  ] as const;
  rest.forEach(([q, k], i) => drawVesicle(v, X(q) + wob(i + 9, 1.5), y1 - k * vr + wob(i, 1.5), vr * 0.92, 0, 1));
  FUSE.forEach((q, k) => {
    const home = y1 - vr * (k === 1 ? 3 : 2.4) - th * 0.3;
    const dock = y1 - th * 0.5 - vr * 0.95;
    const down = ramp(pos, 1.7 + 0.1 * k, 2.35 + 0.1 * k);
    if (!d.release) return drawVesicle(v, X(q), home + (dock - home) * down * (1 - ramp(pos, 6.2, 6.9)), vr, 0, 1);
    const open = openAt(k);
    const melt = ramp(pos, 3, 3.6);
    if (melt < 1) drawVesicle(v, X(q), home + (dock - home) * down + (melt * vr) / 1.2, vr * (1 - melt * 0.8), pos > 2.4 ? Math.max(open, melt) : 0, 1 - ramp(pos, 2.45 + 0.12 * k, 2.85 + 0.12 * k), 1 - melt);
    const back = ramp(pos, 6.3, 6.95);
    if (back > 0) drawVesicle(v, X(q), home, vr * back, 0, back, back);
  });

  /* Rezeptoren */
  const metabo = s.drug === 'atropin';
  const naIn = !metabo && receptorOpen(pos, s.drug) > 0.5 && (d.agonist || !d.enzyme || pos >= 4.95);
  const siteY = gapBot - 9 * k0;
  REC.forEach((q, j) => {
    const open = receptorOpen(pos, s.drug, j);
    const c = mixColor(v.th.series[0]!, v.th.series[5]!, 0.25);
    drawChannel(g, v.th, X(q), y2, { width: rw, height: th * 1.6, open: metabo ? 0 : open, color: metabo ? mixColor(v.th.series[3]!, v.th.muted, 0.35) : c });
    if (naIn) flow(v, X(q), y2, th * 0.95, 'na', 1, 0.5, v.time * 0.75 + j * 0.3, ion);
    if (d.blocked || d.agonist) for (const sd of [-1, 1]) drawDrug(v, X(q) + sd * rw * 0.34, siteY + 2 * k0, 7.5 * k0);
  });
  // Na⁺ außen
  if (!metabo) for (let i = 0; i < 6; i++) drawIon(v, X([0.03, 0.13, 0.32, 0.5, 0.68, 0.96][i]!) + wob(i + 4, 3), gapBot - cleft * (0.14 + 0.1 * (i % 2)), ion, 'na', 0.85);

  /* Enzym */
  const work = d.enzyme ? ramp(pos, 6, 6.2) * (0.5 + 0.5 * Math.sin(v.time * 9)) : 0;
  ENZ.forEach((q) => drawEnzyme(v, X(q), gapBot - cleft * 0.3, 14 * k0, !d.enzyme, work));

  /* Botenstoff im Spalt */
  if (!d.enzyme) {
    // Acetylcholin aus früheren Übertragungen ist noch da
    REC.forEach((q, j) => [-1, 1].forEach((sd) => drawAch(v, X(q) + sd * rw * 0.34, siteY + wob(j, 0.6), pr)));
    for (let i = 0; i < 9; i++) drawAch(v, X(0.14 + i * 0.09) + wob(i, 6), gapTop + cleft * (0.28 + 0.24 * ((i * 5) % 3) * 0.6) + wob(i + 3, 4), pr);
  }
  if (d.release)
    for (let i = 0; i < PARTICLES; i++) {
      const k = i % 3;
      const go = 2.62 + 0.12 * k + 0.05 * Math.floor(i / 3);
      if (pos < go) continue;
      const sx = X(FUSE[k]!) + ((i % 5) - 2) * 2;
      const bound = i < 8 && !d.blocked && !d.agonist && d.enzyme;
      const j = Math.floor(i / 2) % 4;
      const tx = bound ? X(REC[j]!) + (i % 2 ? 1 : -1) * rw * 0.34 : X(0.17 + ((i * 0.618) % 1) * 0.68);
      const ty = bound ? siteY : gapTop + cleft * (0.3 + 0.32 * ((i * 0.37) % 1));
      const f = ramp(pos, go, 4.15 + 0.03 * i);
      let x = sx + (tx - sx) * f + Math.sin(f * Math.PI * 3 + i) * 9 * (1 - f) * (f > 0 ? 1 : 0) + (bound && f > 0.98 ? 0 : wob(i, 3));
      let y = gapTop + 3 + (ty - gapTop - 3) * f + (bound && f > 0.98 ? 0 : wob(i + 5, 2));
      let split = 0;
      let alpha = 1;
      if (d.enzyme) {
        const e = ramp(pos, 6 + 0.03 * i, 6.3 + 0.03 * i);
        const enz = X(ENZ[x < X(0.5) ? 0 : 1]!);
        x += (enz - x) * e;
        y += (gapBot - cleft * 0.3 - 16 * k0 - y) * e;
        const away = ramp(pos, 6.32 + 0.03 * i, 6.95);
        split = away > 0 ? 0.4 + away * 1.5 : 0;
        x += (X(CARRIER) - x) * away * 0.9;
        y += (gapTop - y) * away * 0.8;
        alpha = 1 - ramp(pos, 6.8, 7);
      } else alpha = 1 - ramp(pos, 6.4, 7);
      drawAch(v, x, y, pr, split, alpha);
    }
}

/** Beschriftung der Zellen und des Spalts */
export function synapseLabels(v: PanelView, r: Rect, post: string): void {
  const small = r.h < 300 || r.w < 300;
  const o = { size: 12.5, weight: 650, halo: true } as const;
  label(v, v.tr(small ? 'preS' : 'pre'), r.x + 10, r.y + 14, o);
  label(v, v.tr('cleft'), r.x + 8, r.y + r.h * 0.65, { ...o, size: 12 });
  label(v, post, r.x + 10, r.y + r.h - 13, o);
}

/* ---------- Was der Mensch davon merkt ---------- */

/** Muskel mit Sehnen; `k` 0 = entspannt, 1 = verkürzt */
export function drawMuscle(v: PanelView, r: Rect, k: number): void {
  const g = v.g;
  const cy = r.y + r.h / 2;
  const len = Math.min(r.w * 0.62, r.h * 2.6) * (1 - 0.24 * k);
  const h = Math.min(r.h * 0.42, len * 0.3) * (1 + 0.42 * k);
  const cx = r.x + r.w / 2;
  const red = v.th.dark ? '#d9675c' : '#c8473d';
  g.save();
  // Sehnen
  g.strokeStyle = v.th.dark ? '#d8d2c4' : '#e7dfcc';
  g.lineCap = 'round';
  g.lineWidth = Math.max(5, h * 0.24);
  g.beginPath();
  g.moveTo(cx - r.w * 0.44, cy);
  g.lineTo(cx - len * 0.42, cy);
  g.moveTo(cx + r.w * 0.44 - r.w * 0.11 * k, cy);
  g.lineTo(cx + len * 0.42, cy);
  g.stroke();
  const shape = () => {
    g.beginPath();
    g.moveTo(cx - len / 2, cy);
    g.bezierCurveTo(cx - len * 0.28, cy - h * 0.95, cx + len * 0.28, cy - h * 0.95, cx + len / 2, cy);
    g.bezierCurveTo(cx + len * 0.28, cy + h * 0.95, cx - len * 0.28, cy + h * 0.95, cx - len / 2, cy);
    g.closePath();
  };
  shape();
  const gr = g.createLinearGradient(0, cy - h, 0, cy + h);
  gr.addColorStop(0, mixColor(red, '#ffffff', 0.32));
  gr.addColorStop(0.5, red);
  gr.addColorStop(1, mixColor(red, '#000000', 0.32));
  g.fillStyle = gr;
  g.fill();
  g.clip();
  // Fasern
  g.strokeStyle = withAlpha('#ffffff', 0.28);
  g.lineWidth = 1.2;
  for (let i = -3; i <= 3; i++) {
    g.beginPath();
    g.moveTo(cx - len / 2, cy);
    g.bezierCurveTo(cx - len * 0.28, cy + i * h * 0.25, cx + len * 0.28, cy + i * h * 0.25, cx + len / 2, cy);
    g.stroke();
  }
  g.restore();
}

/** Auge; `k` 0 = enge, 1 = weite Pupille */
export function drawEye(v: PanelView, r: Rect, k: number): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const h = Math.min(r.h * 0.46, r.w * 0.2);
  const w = h * 2.1;
  g.save();
  g.beginPath();
  g.moveTo(cx - w, cy);
  g.quadraticCurveTo(cx, cy - h * 1.9, cx + w, cy);
  g.quadraticCurveTo(cx, cy + h * 1.8, cx - w, cy);
  g.closePath();
  g.fillStyle = '#fbfaf7';
  g.fill();
  g.save();
  g.clip();
  const ir = h * 0.92;
  const gr = g.createRadialGradient(cx, cy, ir * 0.2, cx, cy, ir);
  gr.addColorStop(0, '#8a6a3a');
  gr.addColorStop(0.65, '#5f8a6a');
  gr.addColorStop(1, '#2f5147');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(cx, cy, ir, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    g.moveTo(cx + Math.cos(a) * ir * 0.45, cy + Math.sin(a) * ir * 0.45);
    g.lineTo(cx + Math.cos(a) * ir * 0.93, cy + Math.sin(a) * ir * 0.93);
  }
  g.stroke();
  g.fillStyle = '#0b0b0d';
  g.beginPath();
  g.arc(cx, cy, ir * (0.32 + 0.42 * k), 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath();
  g.arc(cx - ir * 0.34, cy - ir * 0.38, ir * 0.13, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.strokeStyle = v.th.dark ? '#caa88f' : '#8d5f47';
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx - w, cy);
  g.quadraticCurveTo(cx, cy - h * 1.9, cx + w, cy);
  g.quadraticCurveTo(cx, cy + h * 1.8, cx - w, cy);
  g.stroke();
  g.restore();
}

/** Folge von Aktionspotenzialen in der nächsten Nervenzelle; `rate` = Zahl im Bild */
export function drawSpikes(v: PanelView, r: Rect, rate: number): void {
  const g = v.g;
  const base = r.y + r.h * 0.78;
  const top = r.y + r.h * 0.12;
  const shift = v.still ? 0 : (v.time * 0.12) % (1 / rate);
  g.save();
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2.4;
  g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i <= 300; i++) {
    const f = i / 300;
    const u = (((f + shift) * rate) % 1) * 12;
    const y = u < 0.5 ? u * 2 : u < 1 ? 2 - u * 2 : u < 2.2 ? -0.12 * (2.2 - u) : 0;
    g.lineTo(r.x + f * r.w, base + (top - base) * y);
  }
  g.stroke();
  g.restore();
}
