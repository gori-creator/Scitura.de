/**
 * Ansicht „Versuch“: Nylonseiltrick. Im Becherglas liegt Adipinsäuredichlorid
 * in Heptan über Hexamethylendiamin in Natronlauge; an der Grenzfläche
 * entsteht Polyamid 6,6, das als Faden herausgezogen und auf einen Glasstab
 * gewickelt wird. Rechts Ausbeute-Zeit-Kurve und Bilanz.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawBeaker, drawSphere, drawWaterMolecule, glassColors, mixColor } from '../../../sim-core/chem';
import { axes, benchTop, card, cardTitle, clipTo, dot, footShadow, label, paragraph, polyline, ticks, type View } from './common';
import { chlorideMmol, hash, hclMmol, NYLON, NYLON_EQUATION, nylonMax, nylonYield } from './model';
import { formulaText } from './structure';

export interface ExpView {
  /** Masse Adipinsäuredichlorid (g) */
  g: number;
  naoh: boolean;
  pull: boolean;
  /** Zeit (s) */
  t: number;
  numbers: boolean;
  simple: boolean;
}

export function drawExperiment(v: View, r: Rect, s: ExpView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const labW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.45);
  const labH = narrow ? Math.round(r.h * 0.42) : r.h - 2 * pad;
  const lab: Rect = { x: pad, y: pad, w: labW, h: labH };
  const right: Rect = narrow ? { x: pad, y: lab.y + lab.h + pad, w: r.w - 2 * pad, h: r.h - lab.h - 3 * pad } : { x: lab.x + lab.w + pad, y: pad, w: r.w - labW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, lab, () => drawLab(v, lab, s));
  clipTo(v, right, () => drawData(v, right, s));
}

function drawLab(v: View, r: Rect, s: ExpView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, v.tr('nylonTitle'), v.th.series[2]);
  const inner: Rect = { x: r.x + 12, y: y0 + 4, w: r.w - 24, h: r.y + r.h - y0 - 34 };
  const floor = inner.y + inner.h - 5;
  benchTop(v, inner.x, inner.x + inner.w, floor);
  // Becherglas mit zwei Phasen
  const bh = Math.min(inner.h * 0.5, inner.w * 0.5, 200);
  const bx = inner.x + bh * 0.45 + 10;
  const water = mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.6 : 0.82);
  const heptane = mixColor(v.th.series[3]!, v.th.bg, 0.7);
  footShadow(v, bx, floor, bh * 0.48);
  drawBeaker(g, { x: bx, y: floor - 1, h: bh, theme: v.th, level: 0.85, liquid: water, marks: false });
  const full = bh * 0.8 * 0.85;
  const hw = bh * 0.39 - 3;
  const surface = floor - 1 - full;
  const boundary = floor - 1 - full * 0.55;
  g.save();
  g.globalAlpha = v.th.dark ? 0.7 : 0.75;
  g.fillStyle = heptane;
  g.fillRect(bx - hw, surface, 2 * hw, boundary - surface);
  g.restore();
  // Oberfläche und Glaskante als Ellipsen: der Becher wirkt räumlich
  const glass = glassColors(v.th);
  g.save();
  g.fillStyle = withAlpha(heptane, 0.85);
  g.strokeStyle = glass.edge;
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(bx, surface, hw + 1, Math.max(3, hw * 0.09), 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(bx, floor - 1 - bh, hw + 3, Math.max(3.5, hw * 0.11), 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  // Nylonhaut an der Grenzfläche
  const y = nylonYield(s.t, s.pull, s.naoh);
  g.save();
  g.strokeStyle = withAlpha(mixColor(v.th.grid, v.th.series[3]!, 0.15), 0.95);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(bx - hw, boundary);
  g.lineTo(bx + hw, boundary);
  g.stroke();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  label(v, v.tr('phaseTop'), bx + hw + 8, (surface + boundary) / 2, { size: 10.5, color: v.th.muted });
  label(v, v.tr('phaseBottom'), bx + hw + 8, (boundary + floor) / 2, { size: 10.5, color: v.th.muted });
  // Glasstab über dem Becher, Faden von der Grenzfläche nach oben
  const rodY = inner.y + 18;
  const rodX0 = bx - bh * 0.35;
  const rodX1 = bx + bh * 0.55;
  g.save();
  const rod = g.createLinearGradient(0, rodY - 4.5, 0, rodY + 4.5);
  rod.addColorStop(0, mixColor(v.th.axis, v.th.bg, 0.35));
  rod.addColorStop(0.3, mixColor(v.th.series[5] ?? v.th.axis, '#ffffff', 0.75));
  rod.addColorStop(1, mixColor(v.th.axis, v.th.bg, 0.1));
  g.fillStyle = rod;
  roundRect(g, rodX0, rodY - 4.5, rodX1 - rodX0, 9, 4.5);
  g.fill();
  g.strokeStyle = glass.edge;
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  // aufgewickelter Faden: Wicklungen nach Masse
  const turns = Math.round(y * 30);
  g.save();
  g.strokeStyle = mixColor(v.th.grid, v.th.series[3]!, 0.15);
  g.lineWidth = 1.6;
  for (let k = 0; k < turns; k++) {
    const wx = bx - 10 + (k % 12) * 2.2 + Math.floor(k / 12) * 1.2;
    g.beginPath();
    g.ellipse(wx, rodY, 2.5, 5 + Math.floor(k / 12) * 1.5, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  if (s.pull && s.t > 0) {
    // Faden: leicht schwingend, bei laufendem Versuch wandern Knoten nach oben
    g.save();
    g.strokeStyle = mixColor(v.th.grid, v.th.series[3]!, 0.15);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(bx, boundary);
    for (let k = 1; k <= 20; k++) {
      const yy = boundary + ((rodY - boundary) * k) / 20;
      const sway = v.still ? 0 : Math.sin(v.time * 2 + k * 0.6) * 1.5;
      g.lineTo(bx + sway, yy);
    }
    g.stroke();
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  // Teilchen-Zoom an der Grenzfläche
  // über dem Becher, damit die Beschriftung der Phasen frei bleibt
  const zR = Math.min(60, (inner.x + inner.w - (bx + hw + 16)) / 2 - 4, (surface - rodY - 40) / 2);
  if (zR >= 28) {
    const zx = inner.x + inner.w - zR - 4;
    const zy = rodY + zR + 12;
    drawZoom(v, zx, zy, zR, s);
    label(v, v.tr('zoomNylon'), zx, zy + zR + 12, { size: 10.5, color: v.th.muted, align: 'center' });
  }
  label(v, v.tr('nylonCaption', { m: v.fmt.num(s.g, 2), b: v.tr(s.naoh ? 'withNaoh' : 'withoutNaoh') }), r.x + 14, r.y + r.h - 14, { size: 11.5, color: v.th.muted });
}

/** Zoom: oben Säurechlorid, unten Diamin, an der Grenze Nylonkette; HCl wird von OH⁻ gebunden */
function drawZoom(v: View, x: number, y: number, R: number, s: ExpView): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.fillStyle = mixColor(v.th.series[3]!, v.th.bg, 0.7);
  g.fill();
  g.clip();
  g.fillStyle = mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.7 : 0.85);
  g.fillRect(x - R, y, 2 * R, R);
  const r = R * 0.075;
  // Wasser ist das Lösungsmittel der unteren Phase.
  for (const angle of [0.22, 0.47, 0.72, 0.86]) {
    const phi = angle * Math.PI;
    drawWaterMolecule(g, {
      x: x + Math.cos(phi) * R * 0.62,
      y: y + Math.sin(phi) * R * 0.62,
      radius: r * 0.85,
      angle: phi,
      colors: v.colors,
      theme: v.th,
      alpha: 0.65,
    });
  }
  const cA = v.th.series[0]!;
  const cB = v.th.series[1]!;
  const cCl = atomColor(v.colors, 'Cl');
  // Säurechlorid oben, Diamin unten (als Hanteln), wenige bleiben übrig, je mehr umgesetzt ist
  const left = 1 - nylonYield(s.t, s.pull, s.naoh);
  for (let i = 0; i < 6; i++) {
    if (hash(i * 3 + 1) > left + 0.15) continue;
    const px = x + (hash(i * 7 + 2) - 0.5) * R * 1.4;
    const py = y - R * 0.25 - hash(i * 11) * R * 0.55;
    drawSphere(g, px - r * 1.5, py, r, cA, { dark: v.th.dark });
    drawSphere(g, px + r * 1.5, py, r, cA, { dark: v.th.dark });
    drawSphere(g, px - r * 2.8, py - r, r * 0.8, cCl, { dark: v.th.dark });
    drawSphere(g, px + r * 2.8, py - r, r * 0.8, cCl, { dark: v.th.dark });
  }
  for (let i = 0; i < 7; i++) {
    const px = x + (hash(i * 5 + 9) - 0.5) * R * 1.4;
    const py = y + R * 0.3 + hash(i * 13) * R * 0.5;
    drawSphere(g, px - r * 1.5, py, r, cB, { dark: v.th.dark });
    drawSphere(g, px + r * 1.5, py, r, cB, { dark: v.th.dark });
  }
  // Kette an der Grenzfläche
  let px = x - R;
  let k = 0;
  while (px < x + R) {
    drawSphere(g, px, y + Math.sin(k * 1.3) * r * 0.6, r, k % 2 === 0 ? cA : cB, { dark: v.th.dark });
    px += r * 2.3;
    k++;
  }
  // HCl bzw. Na⁺Cl⁻ in der unteren Phase
  const ncl = s.naoh ? 5 : 8;
  for (let i = 0; i < ncl; i++) {
    const px = x + (hash(i * 17 + 4) - 0.5) * R * 1.5;
    const py = y + R * 0.15 + hash(i * 19) * R * 0.75;
    drawSphere(g, px, py, r * 0.55, cCl, { dark: v.th.dark });
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.axis, 0.8);
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function drawData(v: View, r: Rect, s: ExpView): void {
  card(v, r, v.th.series[0]);
  const y = cardTitle(v, r, v.tr('yieldTitle'), v.th.series[0]);
  const infoH = s.simple ? 66 : s.numbers ? 140 : 84;
  const maxM = nylonMax(s.g);
  const yMax = Math.max(0.2, Math.ceil(nylonMax(1) * 10) / 10);
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - infoH }, {
    x1: NYLON.duration,
    y1: yMax,
    xTicks: ticks(NYLON.duration, 6),
    yTicks: ticks(yMax, 5),
    xLabel: v.tr('axisTs'),
    yLabel: v.tr('axisMass'),
    xFmt: (x) => v.fmt.num(x, 0),
    yFmt: (n) => v.fmt.num(n, 1),
    padLeft: 38,
  });
  const curve = (pull: boolean, naoh: boolean, upTo: number): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 120; i++) {
      const t = (Math.min(upTo, NYLON.duration) * i) / 120;
      pts.push([t, maxM * nylonYield(t, pull, naoh)]);
    }
    return pts;
  };
  const g = v.g;
  // Höchstausbeute
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.7);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(ax.left, ax.Y(maxM));
  g.lineTo(ax.right, ax.Y(maxM));
  g.stroke();
  g.restore();
  label(v, v.tr('maxLine', { m: v.fmt.fixed(maxM, 2) }), ax.left + 6, ax.Y(maxM) - 8, { size: 11, color: v.th.muted, halo: true });
  // Vergleich: jeweils die andere Natronlauge-Einstellung
  if (!s.simple) polyline(v, ax, curve(s.pull, !s.naoh, NYLON.duration), withAlpha(v.th.series[1]!, 0.8), { width: 1.8, dash: [7, 5] });
  // vor dem Start: blasse Vorschau des Verlaufs
  if (s.t <= 0) {
    polyline(v, ax, curve(s.pull, s.naoh, NYLON.duration), withAlpha(v.th.series[0]!, 0.3), { width: 2.2 });
    label(v, v.lang === 'de' ? 'Vorschau' : 'Preview', (ax.left + ax.right) / 2, ax.top + 14, { size: 11.5, color: v.th.muted, align: 'center' });
  }
  polyline(v, ax, curve(s.pull, s.naoh, s.t), v.th.series[0]!, { width: 2.6 });
  const mNow = maxM * nylonYield(s.t, s.pull, s.naoh);
  dot(v, ax.X(Math.min(NYLON.duration, s.t)), ax.Y(mNow), v.th.series[0]!, 4, true);
  const lx = ax.right - 4;
  label(v, v.tr(s.naoh ? 'legNaoh' : 'legNoNaoh'), lx, ax.bottom - 28, { size: 11.5, color: v.th.series[0], weight: 650, align: 'right', halo: true });
  if (!s.simple) label(v, v.tr(s.naoh ? 'legNoNaoh' : 'legNaoh'), lx, ax.bottom - 12, { size: 11.5, color: v.th.series[1], weight: 650, align: 'right', halo: true });
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 10;
  label(v, v.tr('nylonNow', { t: v.fmt.num(s.t, 0), m: v.fmt.fixed(mNow, 2) }), x0, ty + 4, { size: 13, weight: 650 });
  ty += 20;
  if (s.simple) {
    paragraph(v, v.tr(s.pull ? 'nylonSimple' : 'nylonNoPull'), x0, ty - 4, w, { size: 11.5, color: v.th.muted, maxLines: 2, whole: true });
    return;
  }
  if (s.numbers) {
    const n = chlorideMmol(s.g);
    ty += paragraph(v, v.tr('nylonCalc', { n: v.fmt.fixed(n, 2), m: v.fmt.fixed(maxM, 3), h: v.fmt.fixed(hclMmol(s.g, s.t, s.pull, s.naoh), 2) }), x0, ty - 4, w, { size: 11.5, maxLines: 2 }) + 2;
    ty += paragraph(v, formulaText(NYLON_EQUATION), x0, ty - 4, w, { size: 11, color: v.th.muted, maxLines: 2, whole: true }) + 2;
  }
  paragraph(v, v.tr(!s.pull ? 'nylonNoPull' : s.naoh ? 'nylonRule' : 'nylonNoBase'), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
}
