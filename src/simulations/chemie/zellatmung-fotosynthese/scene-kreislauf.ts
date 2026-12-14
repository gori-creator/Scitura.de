/**
 * Ansicht „Kreislauf“: Blatt und Maus tauschen über die Luft Sauerstoff und
 * Kohlenstoffdioxid aus; darunter die beiden Reaktionen als Wortgleichung
 * (Formeln nur „vertieft“) oder als Kugelmodell mit Zählleiste.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, T, zoomCircle, type View } from './common';
import {
  ANIMAL_EXCHANGE,
  atomCount,
  ELEMENTS_SHOWN,
  particleCount,
  plantExchange,
  REACTION,
  SUBSTANCE,
  type Element,
  type Exchange,
  type ReactionId,
  type SubstanceId,
} from './model';
import { arrow, chip, drawCell, drawLeaf, drawMouse, drawParticle, drawSun, particleSize } from './shapes';

export interface CycleState {
  light: boolean;
  deep: boolean;
  particles: boolean;
  reaction: ReactionId;
  hi: Element | null;
}

interface CycleLayout {
  vertical: boolean;
  plant: Rect;
  air: Rect;
  animal: Rect;
  bottom: Rect;
}

function layout(r: Rect): CycleLayout {
  const pad = 12;
  const gap = 12;
  const vertical = r.w < 600;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (!vertical) {
    const topH = Math.round((inner.h - gap) * 0.55);
    const cw = Math.round(inner.w * 0.3);
    return {
      vertical,
      plant: { x: inner.x, y: inner.y, w: cw, h: topH },
      air: { x: inner.x + cw + gap, y: inner.y, w: inner.w - 2 * cw - 2 * gap, h: topH },
      animal: { x: inner.x + inner.w - cw, y: inner.y, w: cw, h: topH },
      bottom: { x: inner.x, y: inner.y + topH + gap, w: inner.w, h: inner.h - topH - gap },
    };
  }
  const bottomH = Math.round(inner.h * 0.4);
  const arrowZone = 34;
  const airH = 48;
  const cardH = Math.floor((inner.h - bottomH - gap - 2 * arrowZone - airH) / 2);
  const plant: Rect = { x: inner.x, y: inner.y, w: inner.w, h: cardH };
  const air: Rect = { x: inner.x, y: plant.y + cardH + arrowZone, w: inner.w, h: airH };
  const animal: Rect = { x: inner.x, y: air.y + airH + arrowZone, w: inner.w, h: cardH };
  return { vertical, plant, air, animal, bottom: { x: inner.x, y: animal.y + cardH + gap, w: inner.w, h: inner.y + inner.h - (animal.y + cardH + gap) } };
}

/* ------------------------------------------------------------------ */
/* Lebewesen                                                           */
/* ------------------------------------------------------------------ */

function organism(v: View, r: Rect, kind: 'plant' | 'animal', s: CycleState): void {
  const accent = kind === 'plant' ? v.th.series[2]! : v.th.series[1]!;
  card(v, r, accent);
  const compact = r.w > 480;
  const titleY = cardTitle(v, r, kind === 'plant' ? T(v, 'Pflanze (Blatt)', 'Plant (leaf)') : T(v, 'Tier (Maus)', 'Animal (mouse)'), accent);
  const chips = kind === 'plant' ? 2 : 1;
  const stack = !compact && r.w < 300 && chips === 2;
  const chipsH = stack ? 54 : 32;
  const area: Rect = { x: r.x, y: titleY - 2, w: r.w, h: r.y + r.h - chipsH - (titleY - 2) - 4 };
  const rad = Math.max(24, Math.min(46, area.w * 0.17, area.h * 0.36));
  const zx = r.x + r.w - rad - 14;
  const zy = area.y + area.h * 0.5 - 6;
  const dx = (zx - rad - r.x) / 2; // Mitte der Zeichnung links vom Zoom
  if (kind === 'plant') {
    const lh = Math.min(area.h * 0.72, 140);
    const lw = lh * 0.48;
    drawLeaf(v, r.x + dx + lw * 0.1 + 12, area.y + area.h * 0.46, lw, lh, 0.3);
    drawSun(v, r.x + 30, area.y + 26, 13, s.light, v.time);
    if (s.light) {
      v.g.save();
      v.g.strokeStyle = withAlpha(v.th.series[3]!, 0.7);
      v.g.lineWidth = 2;
      v.g.setLineDash([4, 5]);
      v.g.lineDashOffset = v.still ? 0 : -v.time * 14;
      for (const k of [-0.25, 0.05, 0.35]) {
        v.g.beginPath();
        v.g.moveTo(r.x + 50, area.y + 38 + k * 30);
        v.g.lineTo(r.x + dx - lw * 0.1 + 6, area.y + area.h * 0.5 - 28 + k * 56);
        v.g.stroke();
      }
      v.g.restore();
    } else {
      label(v, T(v, 'dunkel', 'dark'), r.x + 12, area.y + 54, { size: 12.5, color: v.th.muted });
    }
  } else {
    drawMouse(v, r.x + dx, area.y + area.h * 0.5, Math.min(area.h * 0.34, (zx - rad - r.x - 16) / 2.9));
  }
  zoomCircle(
    v,
    zx,
    zy,
    rad,
    (box) => drawCell(v, box, kind, s.deep),
    undefined,
    kind === 'plant' ? (r.w < 400 ? T(v, 'Pflanzenzelle', 'plant cell') : T(v, 'Zelle mit Chloroplasten', 'cell with chloroplasts')) : T(v, 'Zelle', 'cell'),
  );
  // Vorgänge
  const y1 = r.y + r.h - chipsH / 2 - 4;
  if (kind === 'plant') {
    const w1 = chip(v, r.x + 12, stack ? y1 - 14 : y1, T(v, 'Fotosynthese', 'Photosynthesis'), { color: v.th.series[2]!, active: s.light, size: 12.5 });
    chip(v, stack ? r.x + 12 : r.x + 12 + w1 + 6, stack ? y1 + 14 : y1, T(v, 'Zellatmung', 'Respiration'), { color: v.th.series[3]!, size: 12.5 });
  } else {
    chip(v, r.x + 12, y1, T(v, 'Zellatmung in allen Zellen', 'Respiration in all cells'), { color: v.th.series[3]!, size: 12.5 });
  }
}

/* ------------------------------------------------------------------ */
/* Luft und Gaspfeile                                                  */
/* ------------------------------------------------------------------ */

interface Lane {
  gas: 'o2' | 'co2';
  /** Position quer zur Pfeilrichtung */
  pos: number;
}

function gasChip(v: View, x: number, y: number, gas: 'o2' | 'co2', short: boolean): void {
  const id: SubstanceId = gas;
  const name = loc(v, SUBSTANCE[id].name);
  const f = gas === 'o2' ? 'O₂' : 'CO₂';
  chip(v, x, y, short ? f : `${name} ${f}`, { color: gas === 'o2' ? v.th.series[0]! : v.th.series[1]!, icon: id, size: 12, align: 'center' });
}

/** Pfeile zwischen einem Lebewesen und der Luft; `ex` aus Sicht des Lebewesens */
function flows(v: View, L: CycleLayout, who: 'plant' | 'animal', ex: Exchange, width: number): void {
  const org = who === 'plant' ? L.plant : L.animal;
  const lanes: Lane[] = [
    { gas: 'o2', pos: 0 },
    { gas: 'co2', pos: 1 },
  ];
  for (const lane of lanes) {
    const dir = lane.gas === 'o2' ? ex.o2 : ex.co2;
    const color = lane.gas === 'o2' ? v.th.series[0]! : v.th.series[1]!;
    if (!L.vertical) {
      const y = org.y + org.h * (lane.pos === 0 ? 0.3 : 0.52);
      const near = who === 'plant' ? org.x + org.w + 3 : org.x - 3;
      const far = who === 'plant' ? L.air.x + L.air.w / 2 - 8 : L.air.x + L.air.w / 2 + 8;
      const [a, b] = dir === 'out' ? [near, far] : [far, near];
      arrow(v, a, y, b, y, color, width, true);
      gasChip(v, (near + far) / 2, y - 21, lane.gas, L.air.w < 400);
    } else {
      const x = org.x + org.w * (lane.pos === 0 ? 0.2 : 0.6);
      const near = who === 'plant' ? org.y + org.h + 2 : org.y - 2;
      const far = who === 'plant' ? L.air.y + 3 : L.air.y + L.air.h - 3;
      const [a, b] = dir === 'out' ? [near, far] : [far, near];
      arrow(v, x, a, x, b, color, width, true);
      gasChip(v, x + 66, (near + far) / 2, lane.gas, true);
    }
  }
}

function air(v: View, L: CycleLayout, s: CycleState): void {
  const g = v.g;
  g.save();
  roundRect(g, L.air.x, L.air.y, L.air.w, L.air.h, 14);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.12 : 0.06);
  g.fill();
  g.restore();
  if (!L.vertical) label(v, T(v, 'Luft', 'Air'), L.air.x + L.air.w / 2, L.air.y + 20, { size: 15, weight: 700, align: 'center', color: v.th.muted });
  const note = s.light
    ? T(v, 'Bei Licht überwiegt die Fotosynthese: Die Pflanze gibt Sauerstoff ab.', 'In light photosynthesis wins: the plant gives off oxygen.')
    : T(v, 'Im Dunkeln läuft nur die Zellatmung: Auch die Pflanze nimmt Sauerstoff auf.', 'In the dark only respiration runs: the plant takes in oxygen too.');
  if (L.vertical) {
    paragraph(v, note, L.air.x + 12, L.air.y + 5, L.air.w - 24, { size: 12, color: v.th.muted, maxH: L.air.h - 8, lineHeight: 15 });
  } else {
    paragraph(v, note, L.air.x + 16, L.air.y + L.air.h - 72, L.air.w - 32, { size: 13, color: v.th.muted, maxH: 66, lineHeight: 17 });
  }
  flows(v, L, 'plant', plantExchange(s.light), s.light ? 5 : 2.5);
  flows(v, L, 'animal', ANIMAL_EXCHANGE, 4);
}

/* ------------------------------------------------------------------ */
/* Gleichungen                                                         */
/* ------------------------------------------------------------------ */

function formulaLine(id: ReactionId): string {
  return id === 'foto' ? '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂' : 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O';
}

/** Wortgleichung mit Etiketten: Ausgangsstoffe, Pfeil, Produkte */
function equationCard(v: View, r: Rect, id: ReactionId, active: boolean, deep: boolean): void {
  const rx = REACTION[id];
  const accent = id === 'foto' ? v.th.series[2]! : v.th.series[3]!;
  card(v, r, accent);
  v.g.save();
  if (!active) v.g.globalAlpha = 0.5;
  const y0 = cardTitle(v, r, loc(v, rx.name), accent);
  const where = id === 'foto' ? T(v, 'in den Chloroplasten, mit Licht', 'in the chloroplasts, with light') : deep ? T(v, 'in allen Zellen (Mitochondrien), Tag und Nacht', 'in all cells (mitochondria), day and night') : T(v, 'in allen Zellen, Tag und Nacht', 'in all cells, day and night');
  label(v, where, r.x + 14, y0 + 6, { size: 12.5, color: v.th.muted });
  const rowH = 32;
  const row = (terms: typeof rx.left, y: number) => {
    let x = r.x + 16;
    terms.forEach((t, i) => {
      if (i) x += label(v, '+', x + 2, y, { size: 16, weight: 700, color: v.th.muted }) + 12;
      const name = loc(v, SUBSTANCE[t.s].name);
      x += chip(v, x, y, deep ? `${t.n > 1 ? `${t.n} ` : ''}${name}` : name, { color: t.s === 'glc' ? v.th.series[3]! : t.s === 'o2' ? v.th.series[0]! : t.s === 'co2' ? v.th.series[1]! : v.th.series[5]!, icon: t.s, size: 12.5 });
    });
  };
  const ya = y0 + 34;
  row(rx.left, ya);
  const ay = ya + rowH * 0.95;
  arrow(v, r.x + 40, ay - 8, r.x + 40, ay + 12, v.th.text, 2.5);
  label(v, id === 'foto' ? T(v, 'mit Lichtenergie', 'using light energy') : T(v, 'Energie wird frei', 'energy is released'), r.x + 54, ay + 2, { size: 12.5, weight: 650, color: id === 'foto' ? v.th.series[3]! : v.th.series[1]! });
  row(rx.right, ay + 28);
  if (deep) label(v, formulaLine(id), r.x + 16, r.y + r.h - 16, { size: 13, weight: 650, color: v.th.muted });
  v.g.restore();
  if (!active) label(v, T(v, 'Ohne Licht: keine Fotosynthese', 'No light: no photosynthesis'), r.x + r.w - 14, r.y + 22, { size: 12.5, weight: 700, align: 'right', color: v.th.series[1] });
}

/** Teilchenkarte: Ausgangsstoffe | Pfeil | Produkte, darunter die Zählleiste */
function particleCard(v: View, r: Rect, id: ReactionId, hi: Element | null, deep: boolean): void {
  const rx = REACTION[id];
  const accent = id === 'foto' ? v.th.series[2]! : v.th.series[3]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, `${loc(v, rx.name)}: ${T(v, 'Teilchenbild', 'particle picture')}`, accent);
  const vertical = r.w < 560;
  const cols = (n: number) => (n >= 6 ? 3 : n);
  const sideUnits = (side: typeof rx.left) =>
    side.reduce((a, t) => a + cols(t.n) * (particleSize(t.s).w + 0.8), 0) + (side.length - 1) * 1.8;
  const sideRows = (side: typeof rx.left) => Math.max(...side.map((t) => Math.ceil(t.n / cols(t.n)) * (particleSize(t.s).h + 0.8)));
  const countsH = vertical ? 74 : 44;
  const availH = r.y + r.h - y0 - countsH - 10;
  const availW = r.w - 40;
  let s: number;
  if (vertical) s = Math.min(17, availW / Math.max(sideUnits(rx.left), sideUnits(rx.right)), (availH - 30) / (sideRows(rx.left) + sideRows(rx.right)));
  else s = Math.min(17, (availW - 70) / (sideUnits(rx.left) + sideUnits(rx.right)), availH / Math.max(sideRows(rx.left), sideRows(rx.right)));
  const side = (terms: typeof rx.left, x0: number, cy: number, width: number) => {
    let x = x0 + (width - sideUnits(terms) * s) / 2;
    terms.forEach((t, i) => {
      const sz = particleSize(t.s);
      const c = cols(t.n);
      const rows = Math.ceil(t.n / c);
      const cellW = (sz.w + 0.8) * s;
      const cellH = (sz.h + 0.8) * s;
      for (let k = 0; k < t.n; k++) {
        const bob = v.still ? 0 : Math.sin(v.time * 1.6 + k * 1.9 + i) * 1.4;
        drawParticle(v, t.s, x + (k % c) * cellW + cellW / 2, cy + (Math.floor(k / c) - (rows - 1) / 2) * cellH - 6, s, { hi, dy: bob });
      }
      label(v, `${t.n} × ${formulaOf(t.s)}`, x + (c * cellW) / 2, cy + (rows * cellH) / 2 + 4, { size: 12, align: 'center', color: v.th.muted });
      x += c * cellW;
      if (i < terms.length - 1) {
        label(v, '+', x + 0.9 * s, cy - 6, { size: 16, weight: 700, align: 'center', color: v.th.muted });
        x += 1.8 * s;
      }
    });
  };
  if (!vertical) {
    const cy = y0 + availH / 2 + 4;
    const aw = 70;
    const lw = (availW - aw) * (sideUnits(rx.left) / (sideUnits(rx.left) + sideUnits(rx.right)));
    side(rx.left, r.x + 20, cy - 4, lw);
    side(rx.right, r.x + 20 + lw + aw, cy - 4, availW - aw - lw);
    arrow(v, r.x + 20 + lw + 8, cy - 4, r.x + 20 + lw + aw - 8, cy - 4, v.th.text, 3);
    label(v, id === 'foto' ? T(v, 'Licht', 'light') : T(v, 'Energie', 'energy'), r.x + 20 + lw + aw / 2, cy - 22, { size: 12.5, weight: 650, align: 'center', color: id === 'foto' ? v.th.series[3] : v.th.series[1] });
  } else {
    const blockH = (availH - 28) / 2;
    side(rx.left, r.x + 20, y0 + blockH / 2 + 2, availW);
    arrow(v, r.x + r.w / 2, y0 + blockH + 4, r.x + r.w / 2, y0 + blockH + 26, v.th.text, 3);
    label(v, id === 'foto' ? T(v, 'Licht', 'light') : T(v, 'Energie', 'energy'), r.x + r.w / 2 + 14, y0 + blockH + 16, { size: 12, weight: 650, color: id === 'foto' ? v.th.series[3] : v.th.series[1] });
    side(rx.right, r.x + 20, y0 + blockH + 30 + blockH / 2, availW);
  }
  counts(v, r, id, hi, deep, countsH);
}

const formulaOf = (s: SubstanceId): string => ({ co2: 'CO₂', h2o: 'H₂O', glc: 'C₆H₁₂O₆', o2: 'O₂' })[s];

function counts(v: View, r: Rect, id: ReactionId, hi: Element | null, deep: boolean, h: number): void {
  const rx = REACTION[id];
  const y = r.y + r.h - h / 2 - 4;
  const items = ELEMENTS_SHOWN.map((el) => {
    const a = atomCount(rx.left, el);
    const b = atomCount(rx.right, el);
    return { el, text: `${el}: ${a} = ${b}`, a, b };
  });
  const narrow = r.w < 560;
  let x = r.x + 16;
  items.forEach((it, i) => {
    const w = measure(v, it.text, 14, 700) + 34;
    const cx = narrow ? r.x + 16 + (i % 3) * ((r.w - 32) / 3) : x;
    const cy = narrow ? y - 14 : y;
    const on = !hi || hi === it.el;
    v.g.save();
    v.g.globalAlpha = on ? 1 : 0.4;
    roundRect(v.g, cx, cy - 15, narrow ? (r.w - 40) / 3 : w, 30, 15);
    v.g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
    v.g.fill();
    v.g.strokeStyle = hi === it.el ? v.th.text : withAlpha(v.th.text, 0.2);
    v.g.lineWidth = hi === it.el ? 2 : 1;
    v.g.stroke();
    v.g.restore();
    drawParticleDot(v, cx + 15, cy, it.el, on);
    label(v, it.text, cx + 28, cy, { size: narrow ? 13 : 14, weight: 700 });
    x += w + 10;
  });
  const total = T(v, `${particleCount(rx.left)} Teilchen → ${particleCount(rx.right)} Teilchen`, `${particleCount(rx.left)} particles → ${particleCount(rx.right)} particles`);
  const note = T(v, 'Atome bleiben erhalten, nur die Teilchen ändern sich.', 'Atoms are conserved, only the particles change.');
  if (narrow) {
    label(v, `${total}. ${note}`.length < 70 ? `${total}. ${note}` : total, r.x + 16, y + 20, { size: 12, color: v.th.muted });
  } else {
    const room = r.x + r.w - 16 - (x + 6);
    const txt = [deep ? `${total} · ${note}` : note, note, total].find((t) => measure(v, t, 12.5, 400) <= room);
    if (txt) label(v, txt, r.x + r.w - 16, y, { size: 12.5, color: v.th.muted, align: 'right' });
  }
}

function drawParticleDot(v: View, x: number, y: number, el: Element, on: boolean): void {
  v.g.save();
  v.g.globalAlpha = on ? 1 : 0.4;
  v.g.beginPath();
  v.g.arc(x, y, 7, 0, Math.PI * 2);
  v.g.fillStyle = el === 'C' ? v.colors.c : el === 'H' ? v.colors.h : v.colors.o;
  v.g.fill();
  v.g.strokeStyle = withAlpha(v.th.text, 0.45);
  v.g.lineWidth = 1;
  v.g.stroke();
  v.g.restore();
}

export function drawCycleView(v: View, r: Rect, s: CycleState): void {
  const L = layout(r);
  organism(v, L.plant, 'plant', s);
  air(v, L, s);
  organism(v, L.animal, 'animal', s);
  if (s.particles) particleCard(v, L.bottom, s.reaction, s.hi, s.deep);
  else if (L.vertical) {
    const h = Math.floor((L.bottom.h - 10) / 2);
    equationCard(v, { x: L.bottom.x, y: L.bottom.y, w: L.bottom.w, h }, 'foto', s.light, s.deep);
    equationCard(v, { x: L.bottom.x, y: L.bottom.y + h + 10, w: L.bottom.w, h }, 'atmung', true, s.deep);
  } else {
    const w = Math.floor((L.bottom.w - 12) / 2);
    equationCard(v, { x: L.bottom.x, y: L.bottom.y, w, h: L.bottom.h }, 'foto', s.light, s.deep);
    equationCard(v, { x: L.bottom.x + w + 12, y: L.bottom.y, w, h: L.bottom.h }, 'atmung', true, s.deep);
  }
}
