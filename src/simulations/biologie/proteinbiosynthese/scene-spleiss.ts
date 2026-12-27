/**
 * Ansicht „Spleißen“: Aus der Vorläufer-mRNA werden die Introns im Zellkern
 * entfernt, auch mit übersprungenem Exon. Vergleich mit Bakterien.
 */
import { ease, mixColor, roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { chip, end, glossy, riboColor, sphere } from './common';
import { EXONS, exonsOf, INTRONS, matureLength, preLength, type SpliceVariant } from './model';

export interface SpliceState {
  t: number;
  variant: SpliceVariant;
  organism: 'eu' | 'pro';
  hidden: boolean;
}

export const SPLICE_STEPS = [0, 20, 45, 70, 100] as const;

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const exonColor = (v: BioView, i: number): string => v.th.series[[0, 2, 3, 5][i]!]!;

/** Breiten der Abschnitte E1 I1 E2 I2 E3 I3 E4 (nicht maßstäblich) */
const WIDTHS = [1.25, 1.2, 0.95, 1.5, 1.05, 1.0, 1.45];

function exon(v: BioView, x: number, y: number, w: number, h: number, i: number, alpha = 1): void {
  const g = v.g;
  const col = exonColor(v, i);
  g.save();
  g.globalAlpha *= alpha;
  const grad = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  grad.addColorStop(0, mixColor(col, '#ffffff', 0.35));
  grad.addColorStop(0.5, col);
  grad.addColorStop(1, mixColor(col, '#000000', 0.3));
  g.shadowColor = 'rgba(0,0,0,0.28)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 3;
  roundRect(g, x, y - h / 2, w, h, Math.min(9, h / 3));
  g.fillStyle = grad;
  g.fill();
  g.shadowColor = 'transparent';
  label(v, `E${i + 1}`, x + w / 2, y + 0.5, { size: Math.max(10, Math.min(16, w * 0.42)), weight: 800, align: 'center', color: textOn(col, v.th) });
  g.restore();
}

function eukaryote(v: BioView, box: Rect, s: SpliceState): void {
  const g = v.g;
  const col = bioColors(v.th);
  const narrow = box.w < 560;
  const nucH = box.h * 0.62;
  roundRect(g, box.x, box.y, box.w, nucH, 16);
  g.fillStyle = withAlpha(col.nucleus, v.th.dark ? 0.18 : 0.1);
  g.fill();
  g.strokeStyle = col.nucleus;
  g.lineWidth = 3;
  g.stroke();
  roundRect(g, box.x, box.y + nucH + 8, box.w, box.h - nucH - 8, 16);
  g.fillStyle = col.cytoplasm;
  g.fill();
  label(v, T(v, 'Zellkern', 'nucleus'), box.x + 12, box.y + 16, { size: 13, weight: 700 });
  label(v, T(v, 'Zellplasma', 'cytoplasm'), box.x + 12, box.y + nucH + 22, { size: 13, weight: 700 });

  // Ribosom wartet im Zellplasma auf die reife mRNA
  const ry = box.y + nucH + (box.h - nucH) * 0.62;
  const rs = Math.min(26, (box.h - nucH) * 0.2);
  if (s.t < 92) {
    sphere(v, box.x + box.w - rs * 4, ry - rs * 0.55, rs, riboColor(v));
    sphere(v, box.x + box.w - rs * 4, ry + rs * 0.55, rs * 0.7, mixColor(riboColor(v), col.mitochondrion, 0.2));
    label(v, T(v, 'Ribosom', 'ribosome'), box.x + box.w - rs * 4, ry + rs * 1.7, { size: 12, align: 'center', color: v.th.muted });
  }

  const total = WIDTHS.reduce((a, b) => a + b, 0);
  const margin = narrow ? 24 : 60;
  const unit = (box.w - 2 * margin) / total;
  const h = Math.max(28, Math.min(54, box.h * 0.11));
  const y = box.y + nucH * 0.34;
  const x0 = box.x + margin;
  const orig: number[] = [];
  WIDTHS.reduce((x, w) => {
    orig.push(x);
    return x + w * unit;
  }, x0);
  const keep = exonsOf(s.variant);
  const p = ease.inOutCubic(clamp((s.t - 20) / 45));
  const away = clamp((s.t - 60) / 12);
  // Zielplätze der reifen mRNA, mittig
  const matW = keep.reduce((a, i) => a + WIDTHS[i * 2]! * unit, 0);
  let tx = box.x + (box.w - matW) / 2;
  const target = keep.map((i) => {
    const at = tx;
    tx += WIDTHS[i * 2]! * unit;
    return at;
  });
  const leave = ease.inOutCubic(clamp((s.t - 74) / 20));
  const down = leave * (box.y + nucH + (box.h - nucH) * 0.42 - y);
  const xs = keep.map((i, k) => orig[i * 2]! + (target[k]! - orig[i * 2]!) * p);
  const widths = keep.map((i) => WIDTHS[i * 2]! * unit);

  // herausgeschnittene Schlingen
  keep.slice(0, -1).forEach((i, k) => {
    const next = keep[k + 1]!;
    const a = xs[k]! + widths[k]!;
    const b = xs[k + 1]!;
    const len = orig[next * 2]! - orig[i * 2]! - widths[k]!;
    const depth = Math.min(nucH * 0.44, len * (narrow ? 1.2 : 0.55)) * p;
    const drop = away * nucH * 0.1;
    g.save();
    g.globalAlpha *= 1 - away * (s.t < 74 ? 0.55 : 1);
    g.strokeStyle = v.th.muted;
    g.lineWidth = 4;
    g.lineCap = 'round';
    const mid = (a + b) / 2;
    const spread = len * 0.42 * p;
    const ya = y + drop;
    // abgelöste Schlinge schließt sich
    const e0 = away > 0 ? mid - 3 : a;
    const e1 = away > 0 ? mid + 3 : b;
    g.beginPath();
    g.moveTo(e0, ya);
    g.bezierCurveTo(mid - spread - (b - a) * 0.3, ya + depth * 1.3, mid + spread + (b - a) * 0.3, ya + depth * 1.3, e1, ya);
    g.stroke();
    const low = ya + depth * 0.975;
    for (let j = i + 1; j < next; j++) exon(v, mid - (WIDTHS[j * 2]! * unit * 0.7) / 2, low, WIDTHS[j * 2]! * unit * 0.7, h * 0.7, j, p > 0.05 ? 1 : 0);
    const names = Array.from({ length: next - i }, (_, j) => `I${i + j + 1}`).join(' + ');
    if (p > 0.15) label(v, names, mid, low + (next - i > 1 ? h * 0.7 : 14), { size: 12, weight: 700, align: 'center', color: v.th.muted, halo: true });
    g.restore();
  });
  // übersprungene Exons liegen vor dem Spleißen auf der Linie
  if (p <= 0.05) for (let j = 0; j < 4; j++) if (!keep.includes(j)) exon(v, orig[j * 2]!, y, WIDTHS[j * 2]! * unit, h, j);
  if (p === 0) {
    g.strokeStyle = v.th.muted;
    g.lineWidth = 4;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.moveTo(orig[k * 2]! + WIDTHS[k * 2]! * unit, y);
      g.lineTo(orig[k * 2 + 2]!, y);
      g.stroke();
      if (keep.includes(k) && keep.includes(k + 1)) label(v, `I${k + 1}`, orig[k * 2 + 1]! + (WIDTHS[k * 2 + 1]! * unit) / 2, y + 14, { size: 12, weight: 700, align: 'center', color: v.th.muted });
    }
    for (let k = 0; k < 3; k++) if (!keep.includes(k + 1)) label(v, `I${k + 1} · I${k + 2}`, orig[k * 2 + 2]! + (WIDTHS[k * 2 + 2]! * unit) / 2, y + h / 2 + 12, { size: 12, weight: 700, align: 'center', color: v.th.muted });
  }
  // Kappe, Exons, Poly-A-Schwanz
  const first = xs[0]!;
  const lastX = xs[xs.length - 1]! + widths[widths.length - 1]!;
  keep.forEach((i, k) => exon(v, xs[k]!, y + down, widths[k]!, h, i));
  const grow = clamp(s.t / 18);
  sphere(v, first - h * 0.24, y + down, h * 0.26 * grow, v.th.series[1]!);
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(lastX, y + down);
  const tail = (narrow ? 14 : 56) * grow;
  for (let u = 0; u <= tail; u += 3) g.lineTo(lastX + u, y + down + Math.sin(u * 0.35) * 3);
  g.stroke();
  if (grow > 0.9) {
    label(v, T(v, 'Kappe', 'cap'), first - h * 0.24, y + down - h * 0.75, { size: 11, align: 'center', color: v.th.muted, halo: true });
    label(v, 'AAAA', lastX + tail / 2 + 2, y + down - h * 0.6, { size: 11, align: 'center', color: v.th.muted, halo: true });
  }
  const what = s.t < 20 ? T(v, 'Vorläufer-mRNA (prä-mRNA)', 'precursor mRNA (pre-mRNA)') : s.t < 66 ? T(v, 'Spleißen: Introns werden entfernt', 'splicing: introns are removed') : T(v, 'reife mRNA', 'mature mRNA');
  label(v, what, box.x + box.w / 2, leave > 0.5 ? box.y + nucH + 22 : y - h - 12 + down * 0.4, { size: 13.5, weight: 700, align: 'center', halo: true });
  end(v, first - h * 0.62 - 8, y + down, true);
  end(v, lastX + tail + 10, y + down, false);
  if (leave > 0.5) {
    // das Gen bleibt im Kern
    const dy = box.y + nucH * 0.34;
    g.lineWidth = 4;
    for (const [off, color] of [
      [-5, v.th.dark ? '#aab9d4' : '#4d5b78'],
      [5, v.th.dark ? '#d4bd92' : '#8a6b3f'],
    ] as const) {
      g.strokeStyle = color;
      g.beginPath();
      for (let u = 0; u <= 1.001; u += 0.02) {
        const px = box.x + box.w * (0.2 + 0.6 * u);
        const py = dy + Math.sin(u * Math.PI * 7) * (off < 0 ? 7 : -7);
        if (u === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
    }
    label(v, T(v, 'die DNA bleibt im Kern', 'the DNA stays in the nucleus'), box.x + box.w / 2, dy + 24, { size: 12.5, align: 'center', color: v.th.muted });
  }
  if (leave > 0.99) {
    // Protein: je Exon ein Abschnitt
    const py = box.y + box.h - (box.h - nucH) * 0.17;
    const rad = Math.min(17, (box.h - nucH) * 0.1);
    const gap = Math.min(rad * 3.2, (box.w - 100) / keep.length);
    let px = box.x + box.w / 2 - (keep.length * gap) / 2;
    for (const i of keep) {
      sphere(v, px, py, rad, exonColor(v, i), s.hidden ? '?' : `${i + 1}`);
      px += gap;
    }
    label(v, T(v, 'Protein', 'protein'), px - gap + rad + 8, py, { size: 12.5, weight: 700 });
  }
}

function prokaryote(v: BioView, box: Rect, t: number): void {
  const g = v.g;
  const col = bioColors(v.th);
  roundRect(g, box.x, box.y, box.w, box.h - 66, Math.min(box.w * 0.3, 110));
  g.fillStyle = col.cytoplasm;
  g.fill();
  g.strokeStyle = col.wall;
  g.lineWidth = 8;
  g.stroke();
  const x0 = box.x + box.w * 0.08;
  const room = box.h - 66;
  const x1 = box.x + box.w * 0.92;
  const y = box.y + room * 0.27;
  label(v, T(v, 'Bakterium: kein Zellkern', 'bacterium: no nucleus'), box.x + box.w / 2, box.y + 26, { size: 14, weight: 700, align: 'center' });
  g.lineCap = 'round';
  for (const [dy, color] of [
    [-5, v.th.dark ? '#aab9d4' : '#4d5b78'],
    [5, v.th.dark ? '#d4bd92' : '#8a6b3f'],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x0, y + dy);
    g.lineTo(x1, y + dy);
    g.stroke();
  }
  label(v, 'DNA', x0, y - 22, { size: 13, weight: 700 });
  const m = clamp(t / 92);
  // mehrere Polymerasen nacheinander, an jeder mRNA mehrere Ribosomen
  for (let k = 0; k < 4; k++) {
    const prog = m * 1.45 - k * 0.22;
    if (prog <= 0) continue;
    const u = Math.min(1, prog);
    const px = x0 + (x1 - x0) * (0.06 + u * 0.88);
    const len = Math.min(room * 0.58, prog * room * 0.48);
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(px, y + 6);
    for (let d = 0; d <= len; d += 4) g.lineTo(px - d * 0.18 + Math.sin(d * 0.07) * 5, y + 6 + d);
    g.stroke();
    const size = Math.max(9, Math.min(17, box.w * 0.028));
    for (let q = 1; q * size * 2.6 < len; q++) {
      const d = q * size * 2.6;
      const rx = px - d * 0.18 + Math.sin(d * 0.07) * 5;
      sphere(v, rx, y + 6 + d, size, riboColor(v));
      // entstehende Kette
      const n = Math.max(1, Math.round(5 - q));
      for (let j = 1; j <= n; j++) sphere(v, rx - size - j * size * 0.62, y + 6 + d - Math.sin(j * 1.4) * 4, size * 0.34, v.th.series[3]!);
    }
    if (prog < 1) {
      g.fillStyle = glossy(v, mixColor(col.protein, v.th.bg, 0.2), px, y, 20);
      g.beginPath();
      g.ellipse(px, y, 20, 16, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  paragraph(v, T(v, 'Ribosomen übersetzen die mRNA schon, während sie noch abgeschrieben wird. Introns sind in Bakteriengenen selten.', 'Ribosomes translate the mRNA while it is still being transcribed. Introns are rare in bacterial genes.'), box.x, box.y + room + 10, box.w, { size: 13, maxH: 56 });
}

export function drawSpliceView(v: BioView, r: Rect, s: SpliceState): void {
  const c: Rect = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 };
  const accent = v.th.series[2]!;
  card(v, c, accent);
  let y = cardTitle(v, c, s.organism === 'eu' ? T(v, 'Spleißen im Zellkern (Eukaryoten)', 'Splicing in the nucleus (eukaryotes)') : T(v, 'Vergleich: Bakterien (Prokaryoten)', 'Comparison: bacteria (prokaryotes)'), accent, s.organism === 'eu' ? T(v, 'Spleißen', 'Splicing') : T(v, 'Bakterien', 'Bacteria'));
  const narrow = c.w < 560;
  const x = c.x + 14;
  const w = c.w - 28;
  const ow = narrow ? (w - 6) / 2 : 150;
  chip(v, { x, y, w: ow, h: 29 }, T(v, 'Eukaryoten', 'eukaryotes'), 'org:eu', s.organism === 'eu', accent);
  chip(v, { x: x + ow + 6, y, w: ow, h: 29 }, T(v, 'Bakterien', 'bacteria'), 'org:pro', s.organism === 'pro', accent);
  y += 36;
  if (s.organism === 'eu') {
    const variants: [SpliceVariant, string][] = [
      ['alle', T(v, 'alle Exons', 'all exons')],
      ['ohne2', T(v, 'ohne E2', 'without E2')],
      ['ohne3', T(v, 'ohne E3', 'without E3')],
    ];
    const vw = narrow ? (w - 12) / 3 : 100;
    variants.forEach(([id, text], i) => chip(v, { x: x + i * (vw + 6), y, w: vw, h: 29 }, text, `sp:${id}`, s.variant === id, accent));
    y += 36;
  }
  const info = 46 + (narrow ? 24 : 0);
  const box: Rect = { x, y, w, h: c.y + c.h - y - (s.organism === 'eu' ? info : 0) - 10 };
  if (s.organism === 'pro') {
    prokaryote(v, box, s.t);
    return;
  }
  eukaryote(v, box, s);
  const used = exonsOf(s.variant).map((i) => `E${i + 1}`).join(' – ');
  const line = s.hidden
    ? T(v, `Vorläufer: ${preLength()} Basen. Wie lang ist die reife mRNA (ohne Kappe und Schwanz)? Exons: ${EXONS.join(', ')}; Introns: ${INTRONS.join(', ')} Basen.`, `Precursor: ${preLength()} bases. How long is the mature mRNA (without cap and tail)? Exons: ${EXONS.join(', ')}; introns: ${INTRONS.join(', ')} bases.`)
    : T(v, `Vorläufer: ${preLength()} Basen. Reife mRNA: ${used} = ${matureLength(s.variant)} Basen (ohne Kappe und Schwanz). Aus einem Gen können so verschiedene Proteine entstehen. Längen nicht maßstäblich.`, `Precursor: ${preLength()} bases. Mature mRNA: ${used} = ${matureLength(s.variant)} bases (without cap and tail). One gene can give different proteins this way. Lengths not to scale.`);
  paragraph(v, line, x, box.y + box.h + 8, w, { size: 13, maxH: info - 6 });
}
