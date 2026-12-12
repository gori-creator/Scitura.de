/**
 * Ansicht „Stufenwachstum“: Teilchenbild mit zweiwertigen Monomeren A–A und
 * B–B, die sich zufällig verknüpfen (Wasser wird frei); rechts die
 * Carothers-Kurve (X̄ₙ gegen Umsatz, logarithmisch) mit Kettenwachstum zum
 * Vergleich, das Histogramm der Molekülgrößen und Kennzahlen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, card, cardTitle, clipTo, dot, font, label, measure, paragraph, polyline, ticks, type View } from './common';
import { carothers, hash, maxDegree, meanDegree, stepStateAt, type StepRun } from './model';

export interface StepView {
  run: StepRun;
  /** Mengenverhältnis A : B */
  r: number;
  t: number;
  numbers: boolean;
  simple: boolean;
}

/** Zufallsweg für eine Kette (Einheitsquadrat), d = Schrittweite */
export function chainPath(seed: number, n: number, d: number): { x: number; y: number }[] {
  let x = 0.06 + hash(seed * 11 + 2) * 0.88;
  let y = 0.06 + hash(seed * 13 + 4) * 0.88;
  let a = hash(seed * 17 + 6) * Math.PI * 2;
  const pts = [{ x, y }];
  for (let i = 1; i <= n; i++) {
    a += (hash(seed * 31 + i * 7) - 0.5) * 1.4;
    let nx = x + Math.cos(a) * d;
    let ny = y + Math.sin(a) * d;
    if (nx < 0.03 || nx > 0.97) {
      a = Math.PI - a;
      nx = x + Math.cos(a) * d;
    }
    if (ny < 0.03 || ny > 0.97) {
      a = -a;
      ny = y + Math.sin(a) * d;
    }
    x = Math.min(0.97, Math.max(0.03, nx));
    y = Math.min(0.97, Math.max(0.03, ny));
    pts.push({ x, y });
  }
  return pts;
}

export function drawStep(v: View, r: Rect, s: StepView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.5);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.4) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawParticles(v, left, s));
  clipTo(v, right, () => drawStats(v, right, s));
}

function drawParticles(v: View, r: Rect, s: StepView): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  const y0 = cardTitle(v, r, v.tr('stepTitle'), v.th.series[0]);
  // Legende: Einträge brechen in eine zweite Zeile um, statt wegzufallen
  const legKeys = ['legAA', 'legBB', 'legLink', 'legWater'];
  let legRows = 1;
  let legW = 0;
  for (const k of legKeys) {
    const iw = measure(v, v.tr(k), 11) + 28;
    if (legW > 0 && r.x + 16 + legW + iw - 6 > r.x + r.w - 6) {
      legRows++;
      legW = 0;
    }
    legW += iw;
  }
  const legendH = 22 + (legRows - 1) * 16;
  const box: Rect = { x: r.x + 12, y: y0 + 2, w: r.w - 24, h: r.y + r.h - y0 - legendH - 12 };
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.06 : 0.04);
  g.fillRect(box.x, box.y, box.w, box.h);
  g.restore();
  const st = stepStateAt(s.run, s.t);
  const cA = v.th.series[0]!;
  const cB = v.th.series[1]!;
  const cW = v.th.series[5] ?? v.th.muted;
  const side = Math.min(box.w, box.h);
  const P = (q: { x: number; y: number }) => ({ x: box.x + (box.w - side) / 2 + q.x * side, y: box.y + (box.h - side) / 2 + q.y * side });
  const d = 0.038;
  const lw = Math.max(3, side * 0.012);
  // abgespaltenes Wasser als kleine gewinkelte Moleküle
  const nW = Math.min(90, st.water);
  g.save();
  g.strokeStyle = withAlpha(cW, 0.7);
  g.lineWidth = 1.4;
  for (let i = 0; i < nW; i++) {
    const q = P({ x: 0.03 + hash(i * 19 + 3) * 0.94, y: 0.03 + hash(i * 23 + 9) * 0.94 });
    const wob = v.still ? 0 : Math.sin(v.time * 1.5 + i) * 1.5;
    g.beginPath();
    g.moveTo(q.x - 3, q.y + 2 + wob);
    g.lineTo(q.x, q.y + wob);
    g.lineTo(q.x + 3, q.y + 2 + wob);
    g.stroke();
  }
  g.restore();
  // Moleküle: Kette aus Monomeren entlang eines Zufallswegs
  for (const ch of st.chains) {
    const seed = Math.min(...ch) + 1;
    const path = chainPath(seed, ch.length, d).map(P);
    const long = ch.length > 1;
    ch.forEach((m, i) => {
      const a = path[i]!;
      const b = path[i + 1]!;
      const ix = (b.x - a.x) * 0.16;
      const iy = (b.y - a.y) * 0.16;
      const col = s.run.type[m] === 0 ? cA : cB;
      g.save();
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(a.x + ix, a.y + iy);
      g.lineTo(b.x - ix, b.y - iy);
      g.stroke();
      g.restore();
      // Verknüpfung zum nächsten Monomer
      if (i < ch.length - 1) {
        g.save();
        g.fillStyle = v.th.series[2]!;
        g.beginPath();
        g.arc(b.x, b.y, lw * 0.55, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    });
    if (long && !s.simple && ch.length >= 20) {
      const mid = path[Math.floor(ch.length / 2)]!;
      label(v, String(ch.length), mid.x, mid.y - 8, { size: 10, color: v.th.text, align: 'center', weight: 700, halo: true });
    }
  }
  // Legende
  const items: [string, string][] = [
    [v.tr('legAA'), cA],
    [v.tr('legBB'), cB],
    [v.tr('legLink'), v.th.series[2]!],
    [v.tr('legWater'), cW],
  ];
  g.save();
  g.font = font(v, 11);
  let lx = r.x + 16;
  let ly = r.y + r.h - legendH / 2 - 6 - (legRows - 1) * 8;
  for (const [text, color] of items) {
    const tw = g.measureText(text).width;
    if (lx > r.x + 16 && lx + tw + 22 > r.x + r.w - 6) {
      lx = r.x + 16;
      ly += 16;
    }
    g.fillStyle = color;
    g.fillRect(lx, ly - 2, 10, 4);
    label(v, text, lx + 14, ly, { size: 11, color: v.th.muted });
    lx += tw + 28;
  }
  g.restore();
}

function drawStats(v: View, r: Rect, s: StepView): void {
  const g = v.g;
  card(v, r, v.th.series[4]);
  const y = cardTitle(v, r, v.tr('carTitle'), v.th.series[4]);
  const st = stepStateAt(s.run, s.t);
  const xn = meanDegree(st);
  const infoH = s.simple ? 64 : s.numbers ? 96 : 76;
  // wenig Platz (schmal): Histogramm weglassen, damit die Kurve lesbar bleibt
  const free = r.y + r.h - y - infoH;
  const histH = free < 250 ? 0 : Math.max(70, free * 0.36);
  const plotH = free - histH;
  // Carothers-Kurve, y logarithmisch (1 … 1000)
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: plotH }, {
    x1: 100,
    y1: 3,
    xTicks: ticks(100, 5),
    yTicks: [0, 1, 2, 3],
    xLabel: v.tr('axisP'),
    yLabel: v.tr('axisXn'),
    xFmt: (x) => v.fmt.num(x, 0),
    yFmt: (n) => v.fmt.num(Math.pow(10, n), 0),
    padLeft: 40,
  });
  const curve = (rr: number): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 200; i++) {
      const p = Math.min(0.9995, i / 200);
      pts.push([p * 100, Math.min(3, Math.log10(carothers(p, rr)))]);
    }
    return pts;
  };
  // Kettenwachstum: lange Ketten von Anfang an (Polymerisation, z. B. P̄ₙ ≈ 500)
  polyline(v, ax, [[0, Math.log10(500)], [100, Math.log10(500)]], v.th.muted, { width: 1.6, dash: [6, 5] });
  label(v, v.tr('chainGrowth'), ax.left + 6, ax.Y(Math.log10(500)) - 9, { size: 10.5, color: v.th.muted, halo: true });
  polyline(v, ax, curve(1), v.th.series[4]!, { width: 2.4 });
  if (s.r < 1) {
    polyline(v, ax, curve(s.r), v.th.series[1]!, { width: 2.2, dash: [7, 4] });
    label(v, v.tr('legR', { r: v.fmt.num(s.r, 2) }), ax.right - 4, ax.Y(Math.log10(maxDegree(s.r))) - 9, { size: 10.5, color: v.th.series[1], align: 'right', halo: true });
  }
  dot(v, ax.X(st.p * 100), ax.Y(Math.min(3, Math.log10(Math.max(1, xn)))), s.r < 1 ? v.th.series[1]! : v.th.series[4]!, 4.5, true);
  // Histogramm der Molekülgrößen
  if (histH > 0) {
    const hy = y + plotH + 4;
    const bins = [1, 2, 3, 4, 5, 10, 20, 50, 1e9];
    const labels = ['1', '2', '3', '4', '5–9', '10–19', '20–49', '≥ 50'];
    const counts = labels.map(() => 0);
    for (const n of st.sizes) {
      const k = bins.findIndex((b, i) => n >= b && n < bins[i + 1]!);
      if (k >= 0) counts[k]!++;
    }
    const maxC = Math.max(1, ...counts);
    const hx = r.x + 46;
    const hw = r.w - 62;
    const bw = hw / counts.length;
    label(v, v.tr('histTitle'), r.x + 16, hy + 6, { size: 11.5, color: v.th.muted });
    const base = hy + histH - 14;
    const top = hy + 18;
    counts.forEach((c, i) => {
      const h = ((base - top) * c) / maxC;
      g.save();
      g.fillStyle = withAlpha(v.th.series[4]!, 0.75);
      g.fillRect(hx + i * bw + 2, base - h, bw - 4, h);
      g.restore();
      if (c) label(v, String(c), hx + i * bw + bw / 2, base - h - 7, { size: 10, align: 'center', color: v.th.muted });
      label(v, labels[i]!, hx + i * bw + bw / 2, base + 8, { size: 9.5, align: 'center', color: v.th.muted });
    });
  }
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 8;
  label(v, v.tr('stepNow', { p: v.fmt.num(st.p * 100, 0), k: st.sizes.length, x: v.fmt.num(xn, 1) }), x0, ty + 4, { size: 12.5, weight: 650 });
  ty += 20;
  if (s.numbers) {
    const theo = carothers(st.p, s.r);
    ty += paragraph(v, v.tr(s.r < 1 ? 'carLineR' : 'carLine', { p: v.fmt.fixed(st.p, 3), x: v.fmt.num(theo, 1), r: v.fmt.num(s.r, 2) }), x0, ty - 4, w, { size: 11.5, maxLines: 2 }) + 2;
  }
  paragraph(v, v.tr(s.simple ? 'stepExplainSimple' : s.r < 1 ? 'stepExplainR' : 'stepExplain'), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
}
