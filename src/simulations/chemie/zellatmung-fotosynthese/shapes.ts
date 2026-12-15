/**
 * Gezeichnete Gegenstände (Ersatz für spätere Fotos): Blatt, Maus, Sonne und
 * Mond, Zellen, Wasserpest, Flamme, Fließpfeile und die Kugelmodelle der
 * vier Stoffe (CO₂, H₂O, O₂, Traubenzucker mit Ring).
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { atomColor, drawSphere, mixColor } from '../../../sim-core/chem';
import { label, measure, type View } from './common';
import type { Element, SubstanceId } from './model';

/* ------------------------------------------------------------------ */
/* Kugelmodelle                                                        */
/* ------------------------------------------------------------------ */

interface Ball {
  el: Element;
  x: number;
  y: number;
  r: number;
}

interface Shape {
  balls: Ball[];
  bonds: [number, number][];
}

const R_C = 0.5;
const R_O = 0.46;
const R_H = 0.3;
const R_SMALL = 0.3;

function buildGlucose(): Shape {
  // Sechseck: Ringsauerstoff oben, dann C1 bis C5 im Uhrzeigersinn; H-Atome weggelassen
  const balls: Ball[] = [];
  const bonds: [number, number][] = [];
  for (let k = 0; k < 6; k++) {
    const a = ((-90 + 60 * k) * Math.PI) / 180;
    balls.push({ el: k === 0 ? 'O' : 'C', x: Math.cos(a), y: Math.sin(a), r: 0.36 });
    bonds.push([k, (k + 1) % 6]);
  }
  for (let k = 1; k <= 5; k++) {
    const a = ((-90 + 60 * k) * Math.PI) / 180;
    const bx = Math.cos(a);
    const by = Math.sin(a);
    if (k < 5) {
      balls.push({ el: 'O', x: bx * 1.65, y: by * 1.65, r: R_SMALL });
      bonds.push([k, balls.length - 1]);
    } else {
      // CH₂OH an C5
      balls.push({ el: 'C', x: bx * 1.65, y: by * 1.65, r: R_SMALL });
      bonds.push([k, balls.length - 1]);
      balls.push({ el: 'O', x: bx * 2.3 - 0.35, y: by * 2.3 - 0.5, r: R_SMALL });
      bonds.push([balls.length - 2, balls.length - 1]);
    }
  }
  return { balls, bonds };
}

const SHAPES: Record<SubstanceId, Shape> = {
  co2: {
    balls: [
      { el: 'O', x: -1, y: 0, r: R_O },
      { el: 'C', x: 0, y: 0, r: R_C },
      { el: 'O', x: 1, y: 0, r: R_O },
    ],
    bonds: [
      [0, 1],
      [1, 2],
    ],
  },
  h2o: {
    balls: [
      { el: 'O', x: 0, y: -0.2, r: R_O },
      { el: 'H', x: -0.8, y: 0.5, r: R_H },
      { el: 'H', x: 0.8, y: 0.5, r: R_H },
    ],
    bonds: [
      [0, 1],
      [0, 2],
    ],
  },
  o2: {
    balls: [
      { el: 'O', x: -0.5, y: 0, r: R_O },
      { el: 'O', x: 0.5, y: 0, r: R_O },
    ],
    bonds: [[0, 1]],
  },
  glc: buildGlucose(),
};

/** Größe des Kugelmodells in Einheiten (Breite, Höhe) */
export function particleSize(id: SubstanceId): { w: number; h: number } {
  const b = bounds(id);
  return { w: b.maxX - b.minX, h: b.maxY - b.minY };
}

function bounds(id: SubstanceId): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of SHAPES[id].balls) {
    minX = Math.min(minX, b.x - b.r);
    maxX = Math.max(maxX, b.x + b.r);
    minY = Math.min(minY, b.y - b.r);
    maxY = Math.max(maxY, b.y + b.r);
  }
  return { minX, maxX, minY, maxY };
}

/**
 * Kugelmodell zeichnen: `s` Pixel je Einheit, Mitte (cx, cy) der Umrandung.
 * `hi`: nur dieses Element hervorheben, die anderen verblassen.
 */
export function drawParticle(v: View, id: SubstanceId, cx: number, cy: number, s: number, o: { hi?: Element | null; alpha?: number; dx?: number; dy?: number } = {}): void {
  const g = v.g;
  const shape = SHAPES[id];
  const b = bounds(id);
  const ox = cx - ((b.minX + b.maxX) / 2) * s + (o.dx ?? 0);
  const oy = cy - ((b.minY + b.maxY) / 2) * s + (o.dy ?? 0);
  const dim = (el: Element) => (o.hi && o.hi !== el ? 0.16 : 1) * (o.alpha ?? 1);
  g.save();
  g.lineCap = 'round';
  g.lineWidth = Math.max(1.5, s * 0.16);
  for (const [i, j] of shape.bonds) {
    const a = shape.balls[i]!;
    const c = shape.balls[j]!;
    g.globalAlpha = Math.min(dim(a.el), dim(c.el));
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.beginPath();
    g.moveTo(ox + a.x * s, oy + a.y * s);
    g.lineTo(ox + c.x * s, oy + c.y * s);
    g.stroke();
  }
  g.restore();
  for (const ball of shape.balls) {
    drawSphere(v.g, ox + ball.x * s, oy + ball.y * s, ball.r * s, atomColor(v.colors, ball.el), { dark: v.th.dark, alpha: dim(ball.el) });
  }
}

/* ------------------------------------------------------------------ */
/* Lebewesen und Zellen                                                */
/* ------------------------------------------------------------------ */

/** Blatt: Mitte (cx, cy), Breite w, Höhe h, um `tilt` (Bogenmaß) gedreht */
export function drawLeaf(v: View, cx: number, cy: number, w: number, h: number, tilt = 0.35): void {
  const g = v.g;
  const green = v.th.series[2]!;
  g.save();
  g.translate(cx, cy);
  g.rotate(tilt);
  // Stiel
  g.strokeStyle = mixColor(green, '#000000', 0.35);
  g.lineWidth = Math.max(2.5, w * 0.06);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, h / 2 + h * 0.16);
  g.lineTo(0, h / 2 - 2);
  g.stroke();
  // Spreite
  const path = new Path2D();
  path.moveTo(0, h / 2);
  path.bezierCurveTo(-w * 0.95, h * 0.28, -w * 0.62, -h * 0.34, 0, -h / 2);
  path.bezierCurveTo(w * 0.62, -h * 0.34, w * 0.95, h * 0.28, 0, h / 2);
  path.closePath();
  const grad = g.createLinearGradient(-w / 2, 0, w / 2, 0);
  grad.addColorStop(0, mixColor(green, '#ffffff', v.th.dark ? 0.05 : 0.2));
  grad.addColorStop(1, mixColor(green, '#000000', v.th.dark ? 0.35 : 0.22));
  g.fillStyle = grad;
  g.fill(path);
  g.strokeStyle = mixColor(green, '#000000', 0.45);
  g.lineWidth = 1.4;
  g.stroke(path);
  // Adern
  g.strokeStyle = withAlpha(mixColor(green, '#ffffff', 0.55), 0.75);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, h / 2 - 2);
  g.lineTo(0, -h / 2 + 4);
  for (const t of [0.3, 0.05, -0.2]) {
    const y = (h / 2) * t * 2;
    g.moveTo(0, y);
    g.lineTo(-w * 0.34, y - h * 0.15);
    g.moveTo(0, y);
    g.lineTo(w * 0.34, y - h * 0.15);
  }
  g.stroke();
  g.restore();
}

/** Maus von der Seite (Blick nach rechts): Mitte (cx, cy), Breite w ≈ 2 Einheiten · s */
export function drawMouse(v: View, cx: number, cy: number, s: number): void {
  const g = v.g;
  const photo = v.image('maus');
  if (photo) {
    const w = 3 * s;
    g.drawImage(photo, cx - 0.15 * s - w / 2, cy + 0.05 * s - (w * 0.75) / 2, w, w * 0.75);
    return;
  }
  const fur = v.th.dark ? mixColor(v.th.muted, '#d9cfc4', 0.45) : mixColor(v.th.muted, '#8d7f72', 0.55);
  const dark = mixColor(fur, '#000000', 0.35);
  const pink = v.th.dark ? '#d9a3ad' : '#e7a5b0';
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.lineJoin = 'round';
  // Schwanz
  g.strokeStyle = pink;
  g.lineWidth = 0.07;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-0.85, 0.25);
  g.quadraticCurveTo(-1.35, 0.55, -1.5, -0.2);
  g.stroke();
  // Körper und Kopf
  g.fillStyle = fur;
  g.strokeStyle = dark;
  g.lineWidth = 0.035;
  g.beginPath();
  g.ellipse(-0.1, 0.12, 0.85, 0.46, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(0.55, -0.05);
  g.quadraticCurveTo(0.75, -0.2, 1.2, 0.14);
  g.quadraticCurveTo(0.8, 0.46, 0.5, 0.32);
  g.closePath();
  g.fill();
  g.stroke();
  // Ohr, Auge, Nase, Füße
  g.fillStyle = pink;
  g.beginPath();
  g.arc(0.55, -0.12, 0.17, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = dark;
  g.beginPath();
  g.arc(0.88, 0.04, 0.045, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = pink;
  g.beginPath();
  g.arc(1.2, 0.14, 0.05, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = mixColor(fur, '#000000', 0.12);
  for (const x of [-0.45, 0.35]) {
    g.beginPath();
    g.ellipse(x, 0.55, 0.16, 0.08, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Sonne mit Strahlen (an) oder Mondsichel (aus) */
export function drawSun(v: View, cx: number, cy: number, r: number, on: boolean, time: number): void {
  const g = v.g;
  g.save();
  if (on) {
    const col = v.th.series[3]!;
    g.strokeStyle = withAlpha(col, 0.9);
    g.lineWidth = Math.max(2, r * 0.14);
    g.lineCap = 'round';
    const turn = v.still ? 0 : time * 0.25;
    for (let k = 0; k < 10; k++) {
      const a = turn + (k * Math.PI) / 5;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 1.35);
      g.lineTo(cx + Math.cos(a) * r * 1.75, cy + Math.sin(a) * r * 1.75);
      g.stroke();
    }
    const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    grad.addColorStop(0, mixColor(col, '#ffffff', 0.55));
    grad.addColorStop(1, col);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillStyle = v.th.dark ? mixColor(v.th.bg, '#c9d3e6', 0.7) : mixColor(v.th.muted, '#ffffff', 0.35);
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(cx + r * 0.55, cy - r * 0.25, r * 0.85, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Zelle im Zoom-Kreis: Pflanzenzelle (Chloroplasten) oder Tierzelle; vertieft mit Mitochondrien */
export function drawCell(v: View, box: { x: number; y: number; w: number; h: number }, kind: 'plant' | 'animal', deep: boolean): void {
  const g = v.g;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const k = box.w / 100;
  const green = v.th.series[2]!;
  const orange = v.th.series[3]!;
  g.save();
  g.translate(cx, cy);
  g.scale(k, k);
  g.lineWidth = 2.4 / k;
  if (kind === 'plant') {
    g.fillStyle = withAlpha(green, 0.12);
    g.strokeStyle = mixColor(green, '#000000', 0.25);
    g.lineWidth = 3.2;
    roundRect(g, -44, -34, 88, 68, 9);
    g.fill();
    g.stroke();
    // Vakuole
    g.fillStyle = withAlpha(v.th.series[0]!, 0.18);
    g.beginPath();
    g.ellipse(2, 2, 22, 16, 0, 0, Math.PI * 2);
    g.fill();
    // Chloroplasten
    for (const [x, y, a] of [
      [-30, -18, 0.3],
      [26, -22, -0.4],
      [-32, 14, -0.2],
      [30, 22, 0.5],
      [-4, -26, 0.1],
    ] as const) {
      g.fillStyle = green;
      g.strokeStyle = mixColor(green, '#000000', 0.4);
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(x, y, 10, 5.5, a, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = mixColor(green, '#000000', 0.35);
      for (const d of [-4, 0, 4]) {
        g.beginPath();
        g.arc(x + d * Math.cos(a), y + d * Math.sin(a), 1.2, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Zellkern
    g.fillStyle = withAlpha(v.th.series[4]!, 0.45);
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(-6, 24, 8, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else {
    g.fillStyle = withAlpha(v.th.series[1]!, 0.1);
    g.strokeStyle = withAlpha(v.th.series[1]!, 0.8);
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 0, 46, 36, 0.12, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = withAlpha(v.th.series[4]!, 0.45);
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(-8, -4, 11, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  if (deep) {
    for (const [x, y, a] of kind === 'plant' ? ([[14, 24, 0.3], [-20, -2, -0.5]] as const) : ([[18, 10, 0.4], [-22, 16, -0.3], [20, -16, -0.6]] as const)) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = withAlpha(orange, 0.85);
      g.strokeStyle = mixColor(orange, '#000000', 0.4);
      g.lineWidth = 1.3;
      g.beginPath();
      g.ellipse(0, 0, 10, 5.5, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-6, 0);
      g.lineTo(-3, -3);
      g.lineTo(0, 3);
      g.lineTo(3, -3);
      g.lineTo(6, 0);
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}

/** Wasserpest: Sprosse vom Boden (x, y) nach oben, Höhe h, mit Blattquirlen */
export function drawWaterweed(v: View, x: number, y: number, h: number, spread: number, time: number): void {
  const g = v.g;
  const photo = v.image('wasserpest');
  if (photo) {
    // Foto eines Sprosses, dreimal gestellt wie die gezeichneten Sprosse (Spitzen bleiben Ausgangspunkte der Bläschen)
    for (const [dx, hh, ph, flip] of [
      [-spread, 0.78, 0.4, -1],
      [0, 1, 1.3, 1],
      [spread, 0.86, 2.2, 1],
    ] as const) {
      const sway = v.still ? 0 : Math.sin(time * 0.9 + ph) * 2.2;
      const ih = (h * hh * 640) / 576;
      const iw = (ih * 384) / 640;
      g.save();
      g.translate(x + dx, y);
      g.transform(1, 0, -sway / Math.max(1, h), 1, 0, 0);
      g.scale(flip, 1);
      g.drawImage(photo, -iw / 2, -ih * (608 / 640), iw, ih);
      g.restore();
    }
    return;
  }
  const green = v.th.series[2]!;
  g.save();
  g.lineCap = 'round';
  for (const [dx, hh, ph] of [
    [-spread, 0.78, 0.4],
    [0, 1, 1.3],
    [spread, 0.86, 2.2],
  ] as const) {
    const sway = v.still ? 0 : Math.sin(time * 0.9 + ph) * 2.2;
    const top = y - h * hh;
    g.strokeStyle = mixColor(green, '#000000', 0.25);
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x + dx, y);
    g.quadraticCurveTo(x + dx + sway * 0.5, (y + top) / 2, x + dx + sway, top);
    g.stroke();
    const n = Math.floor((h * hh) / 11);
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      const yy = y - (y - top) * f;
      const xx = x + dx + sway * f * f;
      const len = 11 - f * 4;
      g.strokeStyle = i % 2 ? green : mixColor(green, '#ffffff', 0.18);
      g.lineWidth = 2.6;
      for (const sgn of [-1, 1]) {
        g.beginPath();
        g.moveTo(xx, yy);
        g.lineTo(xx + sgn * len, yy - 4 - f * 2);
        g.stroke();
      }
    }
  }
  g.restore();
}

/** Flamme (Glimmspan flammt auf), flackert mit der Zeit */
export function drawFlame(v: View, x: number, y: number, w: number, h: number, time: number): void {
  const g = v.g;
  const f = v.still ? 1 : 1 + Math.sin(time * 14) * 0.06;
  const hh = h * f;
  g.save();
  g.beginPath();
  g.moveTo(x, y - hh);
  g.bezierCurveTo(x + w * 0.6, y - hh * 0.45, x + w * 0.55, y, x, y);
  g.bezierCurveTo(x - w * 0.55, y, x - w * 0.6, y - hh * 0.45, x, y - hh);
  const grad = g.createLinearGradient(x, y, x, y - hh);
  grad.addColorStop(0, v.th.series[3]!);
  grad.addColorStop(1, '#ffd45a');
  g.fillStyle = grad;
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Pfeile und Bausteine                                                */
/* ------------------------------------------------------------------ */

/** Pfeil von (x1, y1) nach (x2, y2); mit `flow` wandern Punkte entlang des Pfeils. */
export function arrow(v: View, x1: number, y1: number, x2: number, y2: number, color: string, width: number, flow = false): void {
  const g = v.g;
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 4) return;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const head = Math.min(len * 0.5, 7 + width * 1.8);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - ux * head * 0.8, y2 - uy * head * 0.8);
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - ux * head - uy * head * 0.55, y2 - uy * head + ux * head * 0.55);
  g.lineTo(x2 - ux * head + uy * head * 0.55, y2 - uy * head - ux * head * 0.55);
  g.closePath();
  g.fill();
  if (flow) {
    const n = Math.max(2, Math.floor(len / 34));
    const phase = v.still ? 0.4 : (v.time * 0.5) % 1;
    g.fillStyle = '#ffffff';
    g.globalAlpha = 0.9;
    for (let i = 0; i < n; i++) {
      const t = ((i + phase) / n) * 0.9;
      g.beginPath();
      g.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, Math.max(1.6, width * 0.32), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Beschriftungs-Etikett (Pille) mit optionalem Kugelmodell; liefert die Breite */
export function chip(v: View, x: number, y: number, text: string, o: { color: string; icon?: SubstanceId; size?: number; align?: 'left' | 'center'; active?: boolean; draw?: boolean }): number {
  const size = o.size ?? 13;
  const iconW = o.icon ? 38 : 0;
  const tw = measure(v, text, size, 650);
  const w = tw + iconW + 18;
  const h = Math.max(26, size + 12);
  const x0 = o.align === 'center' ? x - w / 2 : x;
  if (o.draw === false) return w;
  const g = v.g;
  const on = o.active !== false;
  g.save();
  g.globalAlpha = on ? 1 : 0.45;
  roundRect(g, x0, y - h / 2, w, h, h / 2);
  g.fillStyle = withAlpha(o.color, v.th.dark ? 0.26 : 0.13);
  g.fill();
  g.strokeStyle = withAlpha(o.color, v.th.dark ? 0.9 : 0.8);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  if (o.icon) {
    g.save();
    g.globalAlpha = on ? 1 : 0.45;
    drawParticle(v, o.icon, x0 + 8 + 15, y, o.icon === 'glc' ? 6.4 : 8.2);
    g.restore();
  }
  g.save();
  g.globalAlpha = on ? 1 : 0.55;
  label(v, text, x0 + 9 + iconW, y, { size, weight: 650 });
  g.restore();
  return w;
}
