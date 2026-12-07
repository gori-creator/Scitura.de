/**
 * Schnitt durch eine Brennstoffzelle mit Gaskanälen, Gasdiffusionslagen,
 * Katalysator, Elektrolyt, äußerem Stromkreis und Verbraucher. Die Teilchen
 * kommen aus `cycleParticles` (model.ts); hier wird nur gezeichnet.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawLightBulb, drawMotor, mixColor } from '../../../sim-core/chem';
import { cycleParticles, fuelCell, LAYERS, SUBSTANCE_COLORS, type FuelCellId, type Particle, type ParticleKind, type PartId } from './model';
import { alongPath, arrow, fitFont, roleColors, type Box, type Lang, type Pt, type Theme } from './util';

export interface CellSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  id: FuelCellId;
  /** Zyklusphase der Teilchen (wächst mit dem Strom). */
  phase: number;
  /** Füllstand der Gaskanäle (0 … 1): ohne Gas keine Teilchen und kein Strom. */
  supply: number;
  load: 'lamp' | 'motor';
  /** Helligkeit der Lampe bzw. Drehwinkel des Motors. */
  brightness: number;
  motorAngle: number;
  highlight: PartId | null;
  roles: boolean;
  /** Zeilen mit Teilchen (Standard 3). */
  rows?: number;
}

export interface CellSceneLayout {
  parts: Partial<Record<PartId, Box>>;
  /** Weg der Elektronen im Draht (Minuspol → Verbraucher → Pluspol). */
  wire: Pt[];
  cell: Box;
}

/** Kurzbeschriftung jeder Teilchensorte. */
const LABEL: Record<ParticleKind, string> = { h2: 'H₂', o2: 'O₂', h2o: 'H₂O', hplus: 'H⁺', oh: 'OH⁻', o2m: 'O²⁻', e: 'e⁻', meoh: 'CH₃OH', co2: 'CO₂', n2: 'N₂' };

/** Farben der Schichten (Stofffarben aus model.ts, abgetönt mit dem Theme). */
function layerColors(t: Theme, id: FuelCellId) {
  const S = SUBSTANCE_COLORS;
  const tone = (c: string, a: number) => mixColor(c, t.bg, t.dark ? 0.55 : a);
  const electrolyte = id === 'afc' ? S.koh : id === 'sofc' ? S.ceramic : S.membrane;
  return {
    plate: tone(id === 'sofc' ? S.steelPlate : S.graphitePlate, 0.15),
    channel: withAlpha(t.text, t.dark ? 0.06 : 0.035),
    gdl: tone(S.carbonPaper, 0.55),
    cat: tone(S.carbonPaper, 0.3),
    electrolyte: tone(electrolyte, 0.15),
  };
}

/** Ein Atom als Kugel. */
function atom(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, r: number, color: string, alpha: number): void {
  g.save();
  g.globalAlpha = alpha;
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  grad.addColorStop(0, mixColor(color, t.bg, 0.45));
  grad.addColorStop(1, color);
  g.fillStyle = grad;
  g.strokeStyle = withAlpha(t.text, 0.45);
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}

/** Ladungszeichen neben einem Teilchen. */
function chargeMark(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, r: number, text: string, alpha: number): void {
  g.save();
  g.globalAlpha = alpha;
  subText(g, text, x + r * 1.05, y - r * 0.95, { size: Math.max(8, r * 1.25), family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 2.5 });
  g.restore();
}

/** Zeichnet ein Teilchen als Kugelmodell an (x, y) mit Grundradius r. */
export function drawParticle(g: CanvasRenderingContext2D, t: Theme, kind: ParticleKind, x: number, y: number, r: number, alpha = 1): void {
  const S = SUBSTANCE_COLORS;
  const rc = roleColors(t);
  const H = S.hydrogen;
  const O = S.oxygen;
  switch (kind) {
    case 'h2':
      atom(g, t, x - r * 0.45, y, r * 0.62, H, alpha);
      atom(g, t, x + r * 0.45, y, r * 0.62, H, alpha);
      break;
    case 'o2':
      atom(g, t, x - r * 0.55, y, r * 0.8, O, alpha);
      atom(g, t, x + r * 0.55, y, r * 0.8, O, alpha);
      break;
    case 'n2':
      atom(g, t, x - r * 0.5, y, r * 0.75, S.nitrogen, alpha);
      atom(g, t, x + r * 0.5, y, r * 0.75, S.nitrogen, alpha);
      break;
    case 'h2o':
      atom(g, t, x - r * 0.62, y + r * 0.45, r * 0.5, H, alpha);
      atom(g, t, x + r * 0.62, y + r * 0.45, r * 0.5, H, alpha);
      atom(g, t, x, y, r * 0.8, O, alpha);
      break;
    case 'hplus':
      atom(g, t, x, y, r * 0.5, rc.cation, alpha);
      chargeMark(g, t, x, y, r * 0.5, '+', alpha);
      break;
    case 'oh':
      atom(g, t, x + r * 0.55, y + r * 0.25, r * 0.45, H, alpha);
      atom(g, t, x, y, r * 0.75, O, alpha);
      chargeMark(g, t, x, y, r * 0.75, '−', alpha);
      break;
    case 'o2m':
      atom(g, t, x, y, r * 0.8, O, alpha);
      chargeMark(g, t, x, y, r * 0.8, '2−', alpha);
      break;
    case 'e':
      g.save();
      g.globalAlpha = alpha;
      g.fillStyle = rc.electron;
      g.beginPath();
      g.arc(x, y, Math.max(2.5, r * 0.32), 0, Math.PI * 2);
      g.fill();
      g.restore();
      break;
    case 'meoh':
      atom(g, t, x - r * 0.5, y, r * 0.72, S.carbon, alpha);
      atom(g, t, x + r * 0.55, y, r * 0.72, O, alpha);
      atom(g, t, x - r * 1.05, y - r * 0.5, r * 0.42, H, alpha);
      atom(g, t, x - r * 1.05, y + r * 0.5, r * 0.42, H, alpha);
      atom(g, t, x - r * 0.5, y - r * 0.85, r * 0.42, H, alpha);
      atom(g, t, x + r * 1.05, y - r * 0.4, r * 0.42, H, alpha);
      break;
    case 'co2':
      atom(g, t, x - r * 0.9, y, r * 0.65, O, alpha);
      atom(g, t, x + r * 0.9, y, r * 0.65, O, alpha);
      atom(g, t, x, y, r * 0.7, S.carbon, alpha);
      break;
  }
}

/** Platinkörner oder Keramikkörner im Katalysator (fest verteilt). */
function catalystGrains(g: CanvasRenderingContext2D, t: Theme, b: Box, id: FuelCellId, seed: number): void {
  const n = Math.max(6, Math.round(b.h / 9));
  g.save();
  for (let i = 0; i < n; i++) {
    const fx = (((Math.sin((i + 1) * 12.9898 + seed) * 43758.5453) % 1) + 1) % 1;
    const x = b.x + b.w * (0.2 + fx * 0.6);
    const y = b.y + ((i + 0.5) / n) * b.h;
    g.fillStyle = id === 'sofc' ? withAlpha(t.text, 0.25) : mixColor(SUBSTANCE_COLORS.platinum, t.text, t.dark ? 0.1 : 0.25);
    g.beginPath();
    g.arc(x, y, Math.max(1.6, b.w * 0.18), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Fasern der Gasdiffusionslage. */
function gdlFibres(g: CanvasRenderingContext2D, t: Theme, b: Box): void {
  g.save();
  g.strokeStyle = withAlpha(t.bg, t.dark ? 0.18 : 0.35);
  g.lineWidth = 1;
  for (let y = b.y + 6; y < b.y + b.h; y += 9) {
    g.beginPath();
    g.moveTo(b.x + 1, y);
    g.lineTo(b.x + b.w - 1, y + 4);
    g.stroke();
  }
  g.restore();
}

/**
 * Zeichnet die ganze Szene: Zelle im Schnitt, Gasströme, Draht mit
 * Elektronen, Verbraucher und Beschriftungen.
 */
export function drawCellScene(g: CanvasRenderingContext2D, o: CellSceneOptions): CellSceneLayout {
  const t = o.theme;
  const de = o.lang === 'de';
  const f = fuelCell(o.id);
  const rc = roleColors(t);
  const col = layerColors(t, o.id);
  const { box } = o;
  const rows = o.rows ?? 3;
  // Platz: oben Draht und Verbraucher, unten Beschriftungen
  const top = box.y + Math.max(78, box.h * 0.24);
  // Pol-Beschriftung: eine Zeile, wenn sie neben die andere passt, sonst zwei Zeilen (schmal)
  const minus = o.roles ? (de ? 'Minuspol: Anode (Oxidation)' : 'negative pole: anode (oxidation)') : de ? 'Minuspol' : 'negative pole';
  const plus = o.roles ? (de ? 'Pluspol: Kathode (Reduktion)' : 'positive pole: cathode (reduction)') : de ? 'Pluspol' : 'positive pole';
  const halfW = box.w * 0.44;
  const oneLine = Math.min(fitFont(g, minus, halfW, 13, t.font, 700, 10.5), fitFont(g, plus, halfW, 13, t.font, 700, 10.5));
  const bottom = box.y + box.h - Math.max(oneLine ? 60 : 78, box.h * 0.13);
  const plateW = Math.max(10, box.w * 0.035);
  const cell: Box = { x: box.x + plateW + 4, y: top, w: box.w - 2 * plateW - 8, h: bottom - top };
  const X = (u: number) => cell.x + u * cell.w;
  const parts: Partial<Record<PartId, Box>> = {};
  // Schichten
  const layer = (k: keyof typeof LAYERS, fill: string) => {
    const [a, b] = LAYERS[k];
    const r: Box = { x: X(a), y: cell.y, w: X(b) - X(a), h: cell.h };
    g.fillStyle = fill;
    g.fillRect(r.x, r.y, r.w, r.h);
    parts[k] = r;
    return r;
  };
  layer('chanA', col.channel);
  gdlFibres(g, t, layer('gdlA', col.gdl));
  catalystGrains(g, t, layer('catA', col.cat), o.id, 1);
  const el = layer('electrolyte', col.electrolyte);
  catalystGrains(g, t, layer('catC', col.cat), o.id, 7);
  gdlFibres(g, t, layer('gdlC', col.gdl));
  layer('chanC', col.channel);
  // Elektrolyt: Membran schraffiert, Lauge mit Wellen, Keramik mit Körnern
  g.save();
  g.beginPath();
  g.rect(el.x, el.y, el.w, el.h);
  g.clip();
  g.strokeStyle = withAlpha(t.text, 0.08);
  g.lineWidth = 1;
  if (o.id === 'afc')
    for (let y = el.y + 10; y < el.y + el.h; y += 14) {
      g.beginPath();
      for (let x = el.x; x <= el.x + el.w; x += 4) g.lineTo(x, y + Math.sin(x / 7) * 2);
      g.stroke();
    }
  else if (o.id === 'sofc')
    for (let y = el.y + 6; y < el.y + el.h; y += 12)
      for (let x = el.x + 6 + ((y / 12) % 2) * 6; x < el.x + el.w; x += 12) {
        g.beginPath();
        g.arc(x, y, 4.5, 0, Math.PI * 2);
        g.stroke();
      }
  else
    for (let x = el.x - el.h; x < el.x + el.w; x += 10) {
      g.beginPath();
      g.moveTo(x, el.y + el.h);
      g.lineTo(x + el.h, el.y);
      g.stroke();
    }
  g.restore();
  // Platten (Pole)
  const plateA: Box = { x: box.x + 2, y: cell.y - 6, w: plateW, h: cell.h + 12 };
  const plateC: Box = { x: box.x + box.w - plateW - 2, y: cell.y - 6, w: plateW, h: cell.h + 12 };
  for (const p of [plateA, plateC]) {
    g.fillStyle = col.plate;
    roundRect(g, p.x, p.y, p.w, p.h, 3);
    g.fill();
  }
  parts.plateA = plateA;
  parts.plateC = plateC;
  // Rahmen und Hervorhebung
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1.2;
  g.strokeRect(cell.x, cell.y, cell.w, cell.h);
  if (o.highlight && parts[o.highlight]) {
    const h = parts[o.highlight]!;
    g.save();
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 3;
    g.setLineDash([6, 4]);
    g.strokeRect(h.x - 1, h.y - 1, h.w + 2, h.h + 2);
    g.restore();
  }
  // Gas strömt: Pfeile oben hinein, unten heraus
  const gasOn = o.supply > 0.05;
  const fuelLabel = f.fuel === 'CH3OH(l)' ? (de ? 'Methanol + Wasser' : 'methanol + water') : 'H₂';
  const outA = f.fuel === 'CH3OH(l)' ? 'CO₂' : f.waterAt === 'anode' ? (o.id === 'sofc' ? 'H₂O (Dampf) + H₂' : 'H₂O + H₂') : de ? 'H₂ (Rest)' : 'H₂ (unused)';
  const outC = f.waterAt === 'cathode' ? (de ? 'H₂O + Luft' : 'H₂O + air') : de ? 'Luft (O₂ ärmer)' : 'air (less O₂)';
  const ax = X(0.09);
  const cx = X(0.91);
  const gasColor = (on: boolean) => (on ? t.text : withAlpha(t.muted, 0.5));
  arrow(g, ax, cell.y - 30, ax, cell.y - 4, gasColor(gasOn), 2.4, 9);
  arrow(g, cx, cell.y - 30, cx, cell.y - 4, t.text, 2.4, 9);
  arrow(g, ax, cell.y + cell.h + 4, ax, cell.y + cell.h + 22, withAlpha(t.text, 0.6), 2, 8);
  arrow(g, cx, cell.y + cell.h + 4, cx, cell.y + cell.h + 22, withAlpha(t.text, 0.6), 2, 8);
  const small = Math.max(10.5, Math.min(13, box.w * 0.022));
  const tag = (text: string, x: number, y: number, align: CanvasTextAlign, color: string) =>
    subText(g, text, x, y, { size: small, family: t.font, weight: 700, color, align, halo: t.bg, haloWidth: 3 });
  tag(gasOn ? fuelLabel : de ? `${fuelLabel}: zu` : `${fuelLabel}: off`, ax - 6, cell.y - 36, 'left', gasOn ? t.text : t.series[1]!);
  tag(de ? 'Luft (O₂, N₂)' : 'air (O₂, N₂)', cx + 6, cell.y - 36, 'right', t.text);
  tag(outA, ax - 6, cell.y + cell.h + 34, 'left', t.muted);
  tag(outC, cx + 6, cell.y + cell.h + 34, 'right', t.muted);
  // Teilchen
  const rowH = cell.h / rows;
  const r = Math.max(4, Math.min(rowH * 0.11, cell.w * 0.03));
  const wire: Pt[] = [];
  const wy = box.y + Math.max(26, box.h * 0.07);
  const loadX = box.x + box.w / 2;
  wire.push({ x: plateA.x + plateA.w / 2, y: plateA.y }, { x: plateA.x + plateA.w / 2, y: wy }, { x: loadX - 26, y: wy });
  wire.push({ x: loadX + 26, y: wy }, { x: plateC.x + plateC.w / 2, y: wy }, { x: plateC.x + plateC.w / 2, y: plateC.y });
  // Draht
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.65);
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.beginPath();
  wire.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
  g.restore();
  // Verbraucher in der Mitte
  const devSize = Math.max(26, Math.min(44, box.h * 0.1));
  const term =
    o.load === 'motor'
      ? drawMotor(g, { x: loadX, y: wy + devSize * 0.55, size: devSize, theme: t, angle: o.motorAngle })
      : drawLightBulb(g, { x: loadX, y: wy + devSize * 0.15, size: devSize, theme: t, brightness: o.brightness });
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.65);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(loadX - 26, wy);
  g.lineTo(term.left.x, term.left.y);
  g.moveTo(loadX + 26, wy);
  g.lineTo(term.right.x, term.right.y);
  g.stroke();
  g.restore();
  parts.load = { x: loadX - devSize * 0.8, y: wy - devSize * 0.9, w: devSize * 1.6, h: devSize * 1.9 };
  // Elektronenweg für die Teilchen: über den Verbraucher
  const ePath: Pt[] = [wire[0]!, wire[1]!, wire[2]!, term.left, term.right, wire[3]!, wire[4]!, wire[5]!];
  for (let k = 0; k < rows; k++) {
    const cy = cell.y + (k + 0.5) * rowH;
    const list = gasOn || o.supply > 0 ? cycleParticles(o.id, o.phase + k / rows) : [];
    // Ohne Gas: Nur noch das, was schon in der Zelle ist (ausblenden mit dem Füllstand)
    const fade = Math.min(1, o.supply * 1.4);
    for (const p of list) drawCellParticle(g, t, p, X, cy, rowH, r, ePath, fade);
  }
  // Ionenrichtung im Elektrolyten
  const dir = f.ionDirection;
  const ay = cell.y + cell.h - 14;
  arrow(g, dir === 1 ? el.x + el.w * 0.2 : el.x + el.w * 0.8, ay, dir === 1 ? el.x + el.w * 0.8 : el.x + el.w * 0.2, ay, f.ionDirection === 1 ? rc.cation : rc.anion, 2.2, 8);
  // Elektronenrichtung am Draht
  arrow(g, wire[1]!.x + 18, wy - 9, wire[1]!.x + 52, wy - 9, rc.electron, 2, 7);
  tag('e⁻', wire[1]!.x + 60, wy - 6, 'left', rc.electron);
  // Pole und Rollen
  const poleY = box.y + box.h - 8;
  subText(g, '−', plateA.x + plateA.w / 2, plateA.y - 10, { size: 18, family: t.font, weight: 800, color: rc.ox });
  subText(g, '+', plateC.x + plateC.w / 2, plateC.y - 10, { size: 18, family: t.font, weight: 800, color: rc.red });
  const pole = (text: string, x: number, align: CanvasTextAlign, color: string) => {
    const lines = oneLine ? [text] : text.split(': ').map((l, i, a) => (i < a.length - 1 ? `${l}:` : l));
    const size = oneLine || Math.max(9, Math.min(12, ...lines.map((l) => fitFont(g, l, halfW, 12, t.font, 700, 9) || 9)));
    lines.forEach((l, i) => subText(g, l, x, poleY - (lines.length - 1 - i) * (size + 3), { size, family: t.font, weight: 700, color, align, halo: t.bg, haloWidth: 3 }));
  };
  pole(minus, cell.x, 'left', rc.ox);
  pole(plus, cell.x + cell.w, 'right', rc.red);
  return { parts, wire: ePath, cell };
}

function drawCellParticle(g: CanvasRenderingContext2D, t: Theme, p: Particle, X: (u: number) => number, cy: number, rowH: number, r: number, ePath: Pt[], fade: number): void {
  const alpha = p.alpha * (p.kind === 'n2' || p.kind === 'o2' ? 1 : fade);
  if (alpha <= 0.02) return;
  if (p.wire !== undefined) {
    const q = alongPath(ePath, p.wire);
    drawParticle(g, t, 'e', q.x, q.y, r, alpha);
    return;
  }
  drawParticle(g, t, p.kind, X(p.u), cy + p.v * rowH * 0.8, r, alpha);
}

/** Legende der Teilchen (Kugelmodell und Formel), waagerecht. */
export function drawLegend(g: CanvasRenderingContext2D, t: Theme, kinds: readonly ParticleKind[], x: number, y: number, w: number): void {
  // Breite jedes Eintrags messen (Teilchen + Formel); bei Platzmangel kleiner schreiben, Lücken gleich verteilen
  const r = Math.max(5, Math.min(8, w / kinds.length / 9));
  let size = 11.5;
  const widths = (sz: number) => {
    g.save();
    g.font = `600 ${sz}px ${t.font}`;
    const out = kinds.map((k) => 2.6 * r + 4 + g.measureText(LABEL[k]).width);
    g.restore();
    return out;
  };
  let ws = widths(size);
  const need = (list: number[]) => list.reduce((a, b) => a + b, 0) + 6 * (kinds.length - 1);
  if (need(ws) > w) {
    size = Math.max(9, size * (w / need(ws)));
    ws = widths(size);
  }
  const gap = Math.max(4, (w - ws.reduce((a, b) => a + b, 0)) / kinds.length);
  let cx = x + gap / 2;
  kinds.forEach((k, i) => {
    drawParticle(g, t, k, cx + 1.3 * r, y, r);
    subText(g, LABEL[k], cx + 2.6 * r + 4, y + 0.5, { size, family: t.font, weight: 600, color: t.text, align: 'left', halo: t.bg, haloWidth: 3 });
    cx += ws[i]! + gap;
  });
}

/** Teilchensorten, die im Schnitt des Zelltyps vorkommen. */
export function legendKinds(id: FuelCellId): ParticleKind[] {
  if (id === 'dmfc') return ['meoh', 'h2o', 'co2', 'hplus', 'e', 'o2', 'n2'];
  if (id === 'afc') return ['h2', 'oh', 'h2o', 'e', 'o2', 'n2'];
  if (id === 'sofc') return ['h2', 'o2m', 'h2o', 'e', 'o2', 'n2'];
  return ['h2', 'hplus', 'e', 'o2', 'h2o', 'n2'];
}
