/**
 * Ansicht „Überblick“: der Weg der Information als Film – abschreiben im
 * Zellkern, durch eine Kernpore ins Zellplasma, übersetzen am Ribosom.
 */
import { ease, mixColor, roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { bead, fitLabel, glossy, riboColor, sphere } from './common';
import type { Gene } from './model';

export interface WayState {
  t: number;
  gene: Gene;
  hidden: boolean;
}

export const WAY_STEPS = [0, 30, 48, 58, 88, 100] as const;

export function wayStage(t: number): 0 | 1 | 2 | 3 {
  return t < 30 ? 0 : t < 50 ? 1 : t < 88 ? 2 : 3;
}

const STAGES: readonly { de: [string, string]; en: [string, string] }[] = [
  { de: ['1. Transkription im Zellkern', 'Ein Gen der DNA wird in mRNA abgeschrieben. Die DNA bleibt erhalten.'], en: ['1. Transcription in the nucleus', 'A gene of the DNA is copied into mRNA. The DNA is kept.'] },
  { de: ['2. Die mRNA verlässt den Kern', 'Durch eine Kernpore gelangt die Abschrift ins Zellplasma. Die DNA bleibt im Kern.'], en: ['2. The mRNA leaves the nucleus', 'The copy passes through a nuclear pore into the cytoplasm. The DNA stays inside.'] },
  { de: ['3. Translation am Ribosom', 'Das Ribosom liest die mRNA Codon für Codon und verbindet Aminosäuren zu einer Kette.'], en: ['3. Translation at the ribosome', 'The ribosome reads the mRNA codon by codon and links amino acids into a chain.'] },
  { de: ['4. Das Protein faltet sich', 'Die fertige Kette faltet sich zum Protein. Vom selben Gen kann eine neue Abschrift entstehen.'], en: ['4. The protein folds', 'The finished chain folds into a protein. A new copy can be made from the same gene.'] },
];

const clamp = (x: number): number => Math.max(0, Math.min(1, x));

/** Doppelhelix mit Sprossen; `bubble` = Ort der geöffneten Stelle (0 bis 1) */
function helix(v: BioView, x: number, y: number, w: number, amp: number, bubble: number, open: number): void {
  const g = v.g;
  const n = 46;
  const at = (i: number, side: 1 | -1): [number, number] => {
    const u = i / n;
    const o = open * Math.max(0, 1 - Math.abs(u - bubble) / 0.12);
    const wave = Math.sin(u * Math.PI * 7) * amp * (1 - o);
    return [x + u * w, y + side * wave + side * o * amp * 1.5];
  };
  for (let i = 1; i < n; i += 1) {
    const [ax, ay] = at(i, 1);
    const [bx, by] = at(i, -1);
    if (Math.abs(ay - by) > amp * 2.4) continue;
    g.strokeStyle = [v.th.series[2]!, v.th.series[1]!, v.th.series[0]!, v.th.series[3]!][(i * 3) % 4]!;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
  for (const side of [1, -1] as const) {
    g.strokeStyle = side === 1 ? (v.th.dark ? '#aab9d4' : '#4d5b78') : v.th.dark ? '#d4bd92' : '#8a6b3f';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= n; i += 0.5) {
      const [px, py] = at(i, side);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
  }
}

/** Faden entlang eines Weges aus Punkten; gibt den Punkt bei u zurück */
function along(pts: [number, number][], u: number): [number, number] {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  let d = clamp(u) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i]! || i === len.length - 1) {
      const k = len[i]! ? d / len[i]! : 0;
      return [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * k, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * k];
    }
    d -= len[i]!;
  }
  return pts[0]!;
}

function strand(v: BioView, from: [number, number], to: [number, number], phase: number, amp = 4): void {
  const g = v.g;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  const n = Math.ceil(len / 4);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const w = Math.sin(u * len * 0.11 + phase) * amp * Math.sin(u * Math.PI);
    const x = from[0] + dx * u - (dy / len) * w;
    const y = from[1] + dy * u + (dx / len) * w;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
}

function ribosome(v: BioView, x: number, y: number, s: number, alpha: number): void {
  const g = v.g;
  const c = riboColor(v);
  g.save();
  g.globalAlpha *= alpha;
  softShadow(g, v.th.dark, 12, 5);
  g.fillStyle = glossy(v, c, x, y - s * 0.45, s);
  g.beginPath();
  g.ellipse(x, y - s * 0.45, s, s * 0.68, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = glossy(v, mixColor(c, bioColors(v.th).mitochondrion, 0.2), x, y + s * 0.4, s);
  g.beginPath();
  g.ellipse(x, y + s * 0.36, s * 0.86, s * 0.38, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function drawWayView(v: BioView, r: Rect, s: WayState): void {
  const c: Rect = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 };
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, T(v, 'Vom Gen zum Protein', 'From gene to protein'), accent);
  const narrow = c.w < 560;
  const stage = wayStage(s.t);
  const text = STAGES[stage]![v.lang];
  fitLabel(v, text[0], c.x + 16, y + 6, c.w - 32, 14.5, { weight: 700, color: accent });
  paragraph(v, text[1], c.x + 16, y + 18, c.w - 32, { size: 13.5, maxH: narrow ? 60 : 24 });
  y += narrow ? 86 : 50;

  const g = v.g;
  const col = bioColors(v.th);
  const box: Rect = { x: c.x + 10, y, w: c.w - 20, h: c.y + c.h - y - 10 };
  g.save();
  // Zelle
  roundRect(g, box.x, box.y, box.w, box.h, Math.min(box.w, box.h) * 0.22);
  g.fillStyle = col.cytoplasm;
  g.fill();
  g.strokeStyle = col.membrane;
  g.lineWidth = 5;
  g.stroke();
  g.clip();

  // freie Ribosomen und Aminosäuren im Zellplasma
  const free: readonly [number, number][] = narrow ? [[0.12, 0.56], [0.9, 0.57], [0.14, 0.92], [0.38, 0.95], [0.9, 0.85]] : [[0.62, 0.14], [0.84, 0.22], [0.94, 0.5], [0.7, 0.88], [0.57, 0.8], [0.88, 0.82], [0.63, 0.34]];
  free.forEach(([fx, fy], i) => {
    const px = box.x + fx * box.w;
    const py = box.y + fy * box.h;
    if (i % 2) sphere(v, px, py, 7, mixColor(v.th.series[i % 4]!, col.cytoplasm, 0.35));
    else ribosome(v, px, py, 14, 0.45);
  });

  // Zellkern mit Kernporen
  const nx = narrow ? box.x + box.w * 0.5 : box.x + box.w * 0.3;
  const ny = narrow ? box.y + box.h * 0.27 : box.y + box.h * 0.5;
  const rx = narrow ? box.w * 0.44 : box.w * 0.25;
  const ry = narrow ? box.h * 0.22 : box.h * 0.41;
  const poreA = narrow ? Math.PI * 0.42 : 0.12;
  g.save();
  softShadow(g, v.th.dark, 16, 4);
  g.beginPath();
  g.ellipse(nx, ny, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = mixColor(col.nucleus, v.th.bg, 0.78);
  g.fill();
  g.restore();
  const pores = [poreA, poreA + 1.5, poreA + 2.7, poreA + 4, poreA + 5.2];
  g.strokeStyle = col.nucleus;
  g.lineCap = 'round';
  for (let i = 0; i < pores.length; i++) {
    const a0 = pores[i]! + 0.11;
    const a1 = (i + 1 < pores.length ? pores[i + 1]! : pores[0]! + Math.PI * 2) - 0.11;
    for (const d of [0, 7]) {
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(nx, ny, rx - d, ry - d, 0, a0, a1);
      g.stroke();
    }
  }
  const pore: [number, number] = [nx + Math.cos(poreA) * rx, ny + Math.sin(poreA) * ry];

  // DNA und Polymerase
  const hw = rx * 1.5;
  const hx = nx - hw / 2;
  const hy = ny - ry * 0.28;
  const amp = Math.min(16, ry * 0.14);
  const write = clamp((s.t - 4) / 24);
  const open = s.t < 30 ? clamp(s.t / 4) : 1 - clamp((s.t - 30) / 5);
  const bubble = 0.3 + write * 0.4;
  helix(v, hx, hy, hw, amp, bubble, open);
  const polyX = hx + bubble * hw;
  if (open > 0.02) {
    g.save();
    g.globalAlpha = open;
    g.fillStyle = glossy(v, mixColor(col.protein, v.th.bg, 0.25), polyX, hy, amp * 2.6, 0.85);
    g.beginPath();
    g.ellipse(polyX, hy, amp * 2.6, amp * 2.2, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  label(v, 'DNA', hx + 4, hy - amp - 16, { size: 13, weight: 700, halo: true });
  label(v, T(v, 'Zellkern', 'nucleus'), nx, ny - ry + 22, { size: 13.5, weight: 700, align: 'center', color: v.th.text, halo: true });
  label(v, T(v, 'Zellplasma', 'cytoplasm'), box.x + box.w - (narrow ? 44 : 70), box.y + box.h - (narrow ? 26 : 30), { size: 13.5, weight: 700, align: 'right', halo: true });

  // mRNA: entsteht im Kern, wandert dann durch die Pore
  const mLen = Math.min(rx * 1.1, narrow ? box.w * 0.7 : box.w * 0.46);
  const ribY = narrow ? box.y + box.h * 0.74 : box.y + box.h * 0.64;
  const mx0 = narrow ? box.x + box.w * 0.12 : box.x + box.w * 0.62 - 10;
  const mx1 = narrow ? box.x + box.w * 0.8 : box.x + box.w * 0.96;
  const born: [number, number] = [polyX, hy + amp * 1.9];
  const start: [number, number] = [hx + hw * 0.22, ny + ry * 0.3];
  if (s.t > 4) {
    if (s.t < 30) {
      const l = write * mLen;
      strand(v, [born[0] - l, start[1]], born, 0, 5);
      label(v, 'mRNA', born[0] - l / 2, start[1] + 18, { size: 13, weight: 700, align: 'center', color: v.th.series[4], halo: true });
    } else {
      // Weg: Entstehungsort → Pore → Lage am Ribosom
      const m = ease.inOutCubic(clamp((s.t - 32) / 18));
      const a0: [number, number] = [hx + hw * 0.7 - mLen, start[1]];
      const a1: [number, number] = [hx + hw * 0.7, start[1]];
      const b0: [number, number] = [mx0, ribY];
      const b1: [number, number] = [mx1, ribY];
      const head = along([a1, pore, b1], m);
      const tail = along([a0, pore, b0], clamp(m * 1.05 - 0.05));
      if (m > 0.12 && m < 0.88) {
        g.save();
        strand(v, tail, pore, s.t * 0.3, 5);
        strand(v, pore, head, s.t * 0.3, 5);
        g.restore();
      } else strand(v, tail, head, m < 0.5 ? 0 : 1.2, 5);
      label(v, 'mRNA', stage >= 2 ? mx0 + 18 : (tail[0] + head[0]) / 2, stage >= 2 ? ribY - 18 : Math.max(tail[1], head[1]) + 20, { size: 13, weight: 700, align: 'center', color: v.th.series[4], halo: true });
    }
  }

  // Ribosom und Kette
  const size = Math.max(28, Math.min(60, (narrow ? box.w : box.h) * 0.14));
  const join = ease.outCubic(clamp((s.t - 50) / 8));
  const run = clamp((s.t - 58) / 28);
  const rxx = mx0 + size * 0.7 + (mx1 - mx0 - size * 1.4) * run;
  const leave = ease.inOutCubic(clamp((s.t - 88) / 6));
  const aas = s.gene.chain;
  const count = s.t < 55 ? 0 : Math.min(aas.length, Math.floor(run * aas.length) + 1);
  const br = Math.max(10, size * 0.3);
  const fold = ease.inOutCubic(clamp((s.t - 89) / 10));
  if (s.t >= 50) {
    ribosome(v, rxx, ribY - leave * 4, size, join * (1 - leave));
    if (s.t < 88) label(v, T(v, 'Ribosom', 'ribosome'), rxx, ribY + size + 6, { size: 12.5, weight: 700, align: 'center', halo: true });
  }
  if (count > 0) {
    // gefaltete Form: Knäuel; ungefaltet: Kette vom Ribosom nach oben
    const cx = (mx0 + mx1) / 2;
    const cy = ribY - size * (narrow ? 1.8 : 2.9);
    const pts = Array.from({ length: count }, (_, i) => {
      const age = count - 1 - i;
      const lx = rxx - age * br * 1.55 * (run > 0.3 ? 1 : 0.6) + Math.sin(age * 1.3) * br * 0.3;
      const ly = ribY - size * 1.25 - Math.min(age, 2) * br * 1.5 + Math.sin(age * 2.1) * br * 0.5;
      const a = i * 2.4;
      const rad = br * 1.35 * Math.sqrt(i);
      const fx = cx + Math.cos(a) * rad;
      const fy = cy + Math.sin(a) * rad;
      return [lx + (fx - lx) * fold, ly + (fy - ly) * fold] as [number, number];
    });
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 3;
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.stroke();
    pts.forEach((p, i) => bead(v, p[0], p[1], br, aas[i]!, s.hidden));
    const top = Math.min(...pts.map((p) => p[1]));
    label(v, fold > 0.6 ? T(v, 'Protein', 'protein') : T(v, 'Aminosäurekette', 'amino acid chain'), fold > 0.6 ? cx : Math.min(box.x + box.w - 70, pts[pts.length - 1]![0]), top - br - 10, { size: 12.5, weight: 700, align: 'center', halo: true });
  }
  g.restore();
}
