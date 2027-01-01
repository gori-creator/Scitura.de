/** Zeichnungen „Insekten“: Bauplan von oben, Körper im Längsschnitt, Mundwerkzeuge. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, type PanelView } from '../../../sim-core/bio';
import type { Eater, System } from './model';

const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
type Pt = readonly [number, number];

export const ell = (g: G, x: number, y: number, a: number, b: number, rot = 0): void => {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), rot, 0, TAU);
};
export const clip = (g: G, r: Rect, rad: number, draw: () => void): void => {
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, rad);
  g.clip();
  draw();
  g.restore();
};
const grad = (g: G, y0: number, y1: number, a: string, b: string): CanvasGradient => {
  const c = g.createLinearGradient(0, y0, 0, y1);
  c.addColorStop(0, a);
  c.addColorStop(1, b);
  return c;
};
export const line = (g: G, pts: readonly Pt[], color: string, width: number): void => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
/** Punkt auf einem Streckenzug, q von 0 bis 1 */
const along = (pts: readonly Pt[], q: number): Pt => {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  let d = q * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i]! || i === len.length - 1) {
      const k = len[i] ? Math.min(1, d / len[i]!) : 0;
      return [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * k, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * k];
    }
    d -= len[i]!;
  }
  return pts[0]!;
};
export const dot = (g: G, x: number, y: number, r: number, color: string): void => {
  ell(g, x, y, r, r);
  g.fillStyle = color;
  g.fill();
};

/** Beschriftung mit Linie zum Punkt */
export function pointer(v: PanelView, r: Rect, text: string, x0: number, y: number, tx: number, ty: number, on = false): Rect {
  const g = v.g;
  const w = measure(v, text, 13.5, 650) + 16;
  const x = Math.max(r.x + w / 2 + 4, Math.min(r.x + r.w - w / 2 - 4, x0));
  line(g, [[x, y], [tx, ty]], v.th.dark ? '#10161f' : '#ffffff', 4);
  line(g, [[x, y], [tx, ty]], on ? v.th.series[1]! : v.th.text, on ? 2.4 : 1.6);
  dot(g, tx, ty, on ? 5 : 3.5, on ? v.th.series[1]! : v.th.text);
  const q: Rect = { x: x - w / 2, y: y - 13, w, h: 26 };
  roundRect(g, q.x, q.y, q.w, q.h, 8);
  g.fillStyle = v.th.dark ? '#18202c' : '#ffffff';
  g.fill();
  g.strokeStyle = on ? v.th.series[1]! : withAlpha(v.th.text, 0.25);
  g.lineWidth = on ? 2.2 : 1;
  g.stroke();
  label(v, text, x, y, { size: 13.5, weight: 650, align: 'center' });
  return q;
}

/* ---------- Bauplan von oben ---------- */
const CHITIN = '#3a2a17';
/**
 * Biene von oben, Kopf rechts. `pull` zieht die drei Abschnitte auseinander,
 * `s` ist die Länge des Tiers. Gibt die Mitten der drei Abschnitte zurück.
 */
export function beeTop(g: G, cx: number, cy: number, s: number, pull: number, o: { drone?: boolean; on?: string } = {}): { kopf: Pt; brust: Pt; hinterleib: Pt } {
  const hx = cx + s * (0.36 + 0.13 * pull);
  const tx = cx + s * 0.13;
  const ax = cx - s * (0.23 + 0.13 * pull);
  const glow = (part: string, draw: () => void) => {
    g.save();
    if (o.on === part) {
      g.shadowColor = '#ffb300';
      g.shadowBlur = s * 0.07;
    }
    draw();
    g.restore();
  };
  // Beine: drei Paare, alle an der Brust
  glow('beine', () => {
    for (const side of [-1, 1])
      for (const [dx, ex, ey] of [
        [0.08, 0.2, 0.25],
        [0, 0.02, 0.31],
        [-0.07, -0.2, 0.29],
      ] as const) {
        const a: Pt = [tx + s * dx, cy + side * s * 0.09];
        const b: Pt = [tx + s * (dx + ex * 0.45), cy + side * s * ey * 0.66];
        const c: Pt = [tx + s * (dx + ex), cy + side * s * ey];
        line(g, [a, b, c], CHITIN, s * 0.018);
        line(g, [c, [c[0] + s * 0.035 * Math.sign(ex), c[1] + side * s * 0.02]], CHITIN, s * 0.011);
      }
  });
  // Hinterleib mit Ringen
  glow('hinterleib', () => {
    g.save();
    ell(g, ax, cy, s * (o.drone ? 0.2 : 0.235), s * (o.drone ? 0.14 : 0.118));
    g.fillStyle = grad(g, cy - s * 0.13, cy + s * 0.13, '#e9b04a', '#a96f1c');
    g.fill();
    g.clip();
    g.fillStyle = o.drone ? '#4a3a28' : '#3b2a16';
    for (let i = 0; i < 6; i++) g.fillRect(ax - s * 0.25 + i * s * 0.083, cy - s * 0.2, s * 0.038, s * 0.4);
    g.restore();
    g.strokeStyle = CHITIN;
    g.lineWidth = 1.5;
    ell(g, ax, cy, s * (o.drone ? 0.2 : 0.235), s * (o.drone ? 0.14 : 0.118));
    g.stroke();
  });
  // Brust mit Pelz
  const fur = (x: number, r: number) => {
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      line(g, [[x + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85], [x + Math.cos(a + 0.1) * r * 1.12, cy + Math.sin(a + 0.1) * r * 1.12]], '#b98a3c', s * 0.008);
    }
  };
  glow('brust', () => {
    fur(tx, s * 0.12);
    ell(g, tx, cy, s * 0.118, s * 0.118);
    g.fillStyle = grad(g, cy - s * 0.12, cy + s * 0.12, '#d9a552', '#8a5f22');
    g.fill();
    g.strokeStyle = withAlpha(CHITIN, 0.5);
    g.lineWidth = 1.2;
    for (const d of [-0.04, 0.045]) {
      g.beginPath();
      g.moveTo(tx + s * d, cy - s * 0.11);
      g.quadraticCurveTo(tx + s * (d - 0.02), cy, tx + s * d, cy + s * 0.11);
      g.stroke();
    }
  });
  // vier Flügel, ebenfalls an der Brust
  glow('fluegel', () => {
    for (const side of [-1, 1])
      for (const [len, wd, rot, dx] of [
        [0.17, 0.05, 2.42, -0.03],
        [0.25, 0.07, 2.02, 0.03],
      ] as const) {
        const a = side * rot;
        const bx = tx + s * dx;
        const by = cy + side * s * 0.085;
        const mx = bx + Math.cos(a) * s * len;
        const my = by + Math.sin(a) * s * len;
        ell(g, mx, my, s * len, s * wd, a);
        g.fillStyle = 'rgba(214,232,245,0.72)';
        g.fill();
        g.strokeStyle = 'rgba(90,80,60,0.8)';
        g.lineWidth = 1.2;
        g.stroke();
        for (const k of [-0.35, 0.3]) line(g, [[bx, by], [mx + Math.cos(a) * s * len * 0.75 - Math.sin(a) * s * wd * k, my + Math.sin(a) * s * len * 0.75 + Math.cos(a) * s * wd * k]], 'rgba(90,80,60,0.55)', 0.9);
      }
  });
  // Kopf mit Augen und Fühlern
  glow('fuehler', () => {
    for (const side of [-1, 1]) line(g, [[hx + s * 0.05, cy + side * s * 0.03], [hx + s * 0.1, cy + side * s * 0.07], [hx + s * 0.18, cy + side * s * 0.13]], CHITIN, s * 0.015);
  });
  glow('kopf', () => {
    ell(g, hx, cy, s * 0.062, s * 0.09);
    g.fillStyle = grad(g, cy - s * 0.09, cy + s * 0.09, '#7b5a2a', '#4a3417');
    g.fill();
    for (const side of [-1, 1]) {
      ell(g, hx + s * (o.drone ? 0.005 : 0.01), cy + side * s * (o.drone ? 0.045 : 0.068), s * (o.drone ? 0.05 : 0.034), s * (o.drone ? 0.05 : 0.036));
      g.fillStyle = '#1d1712';
      g.fill();
      dot(g, hx + s * 0.02, cy + side * s * (o.drone ? 0.055 : 0.073), s * 0.008, 'rgba(255,255,255,0.7)');
    }
  });
  return { kopf: [hx, cy], brust: [tx, cy], hinterleib: [ax, cy] };
}

/* ---------- Körper im Längsschnitt ---------- */
/** zeichnet den Schnitt mit einem Organsystem; gibt zwei Zeigepunkte zurück */
export function section(v: PanelView, r: Rect, s: System): readonly [Pt, Pt] {
  const g = v.g;
  const t = v.still ? 0.35 : v.time;
  // Zeichnung behält ihr Seitenverhältnis
  const w = Math.min(r.w, r.h * 2.1);
  const h = w / 2.1;
  const P = (a: number, b: number): Pt => [r.x + (r.w - w) / 2 + w * a, r.y + (r.h - h) / 2 + h * b];
  const outline = () => {
    g.beginPath();
    const go = (a: number, b: number) => g.moveTo(...P(a, b));
    const c = (a: number, b: number, d: number, e: number, f: number, k: number) => g.bezierCurveTo(...P(a, b), ...P(d, e), ...P(f, k));
    go(0.02, 0.56);
    c(0.04, 0.3, 0.2, 0.2, 0.34, 0.25);
    c(0.43, 0.28, 0.47, 0.36, 0.5, 0.41);
    c(0.54, 0.2, 0.7, 0.2, 0.755, 0.4);
    c(0.78, 0.3, 0.9, 0.28, 0.93, 0.48);
    c(0.95, 0.62, 0.88, 0.72, 0.84, 0.7);
    c(0.8, 0.68, 0.78, 0.62, 0.755, 0.6);
    c(0.7, 0.78, 0.55, 0.78, 0.5, 0.58);
    c(0.46, 0.7, 0.4, 0.78, 0.3, 0.79);
    c(0.15, 0.8, 0.05, 0.72, 0.02, 0.56);
    g.closePath();
  };
  // Beine, Fühler
  for (const [a, b, d] of [
    [0.56, 0.5, 0.48],
    [0.62, 0.62, 0.64],
    [0.69, 0.74, 0.78],
  ] as const)
    line(g, [P(a, 0.7), P(b, 0.84), P(d, 0.98)], CHITIN, h * 0.022);
  line(g, [P(0.88, 0.32), P(0.92, 0.18), P(0.985, 0.13)], CHITIN, h * 0.02);
  outline();
  g.fillStyle = grad(g, P(0, 0.2)[1], P(0, 0.8)[1], '#fbf0d6', '#ecd6a4');
  g.fill();
  g.save();
  outline();
  g.clip();
  // Ringe des Hinterleibs
  for (let i = 0; i < 6; i++) {
    const x = 0.1 + i * 0.065;
    g.strokeStyle = 'rgba(120,80,30,0.28)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(...P(x, 0.2));
    g.quadraticCurveTo(...P(x - 0.02, 0.5), ...P(x, 0.82));
    g.stroke();
  }
  // Flugmuskeln blass
  for (let i = 0; i < 4; i++) {
    ell(g, ...P(0.57 + i * 0.045, 0.47), w * 0.017, h * 0.16, 0.2);
    g.fillStyle = 'rgba(196,92,72,0.2)';
    g.fill();
  }
  let a: Pt;
  let b: Pt;
  if (s === 'tracheen') {
    const holes = [0.12, 0.19, 0.26, 0.33, 0.4, 0.57, 0.68];
    const tube = '#8ea3b5';
    line(g, [P(0.07, 0.56), P(0.3, 0.52), P(0.5, 0.5), P(0.64, 0.5), P(0.78, 0.5), P(0.88, 0.47)], tube, h * 0.028);
    holes.forEach((x, i) => {
      const y = 0.52;
      const top = x > 0.5 ? 0.3 : 0.33;
      line(g, [P(x, 0.69), P(x, y), P(x + 0.012, top + 0.08)], tube, h * 0.02);
      for (const d of [-0.022, 0, 0.022]) line(g, [P(x + 0.01, top + 0.1), P(x + 0.01 + d, top)], tube, h * 0.008);
      for (const d of [-0.02, 0.02]) line(g, [P(x, 0.6), P(x + d, 0.69)], tube, h * 0.008);
      if (i === 5) line(g, [P(0.88, 0.47), P(0.9, 0.38)], tube, h * 0.012);
    });
  } else if (s === 'kreislauf') {
    g.fillStyle = 'rgba(160,200,90,0.28)';
    g.fillRect(...P(0, 0.18), w, h * 0.64);
    const beat = 1 + 0.16 * Math.sin(t * 5);
    line(g, [P(0.08, 0.42), P(0.2, 0.32), P(0.34, 0.31), P(0.46, 0.41)], '#7a9b2f', h * 0.065 * beat);
    line(g, [P(0.46, 0.41), P(0.56, 0.34), P(0.7, 0.36), P(0.84, 0.42)], '#7a9b2f', h * 0.03);
    for (let i = 0; i < 4; i++) dot(g, ...P(0.14 + i * 0.075, i === 0 ? 0.37 : 0.315), h * 0.012, '#eef6d2');
    const loop: Pt[] = [P(0.08, 0.42), P(0.2, 0.32), P(0.34, 0.31), P(0.46, 0.41), P(0.56, 0.34), P(0.7, 0.36), P(0.86, 0.42), P(0.87, 0.58), P(0.74, 0.56), P(0.62, 0.66), P(0.5, 0.53), P(0.36, 0.7), P(0.2, 0.7), P(0.08, 0.6), P(0.08, 0.42)];
    for (let i = 0; i < 26; i++) {
      const q = (i / 26 + t * 0.05) % 1;
      const [x, y] = along(loop, q);
      const free = q > 0.47;
      dot(g, x, y + (free ? Math.sin(i * 7 + t) * h * 0.035 : 0), h * 0.014, free ? '#5d7d1d' : '#f4fadd');
    }
  } else if (s === 'nerven') {
    const cord = '#c99a1e';
    // leicht schräg gesehen, damit beide Stränge sichtbar sind
    const path = (o: number): Pt[] => [P(0.86, 0.45 + o), P(0.82, 0.6 + o), P(0.755, 0.56 + o), P(0.64, 0.66 + o), P(0.5, 0.52 + o), P(0.38, 0.69 + o), P(0.1, 0.66 + o)];
    line(g, path(0), cord, h * 0.014);
    line(g, path(0.045), cord, h * 0.014);
    const knots: Pt[] = [[0.575, 0.6], [0.64, 0.66], [0.7, 0.61], [0.38, 0.69], [0.31, 0.684], [0.24, 0.676], [0.17, 0.668], [0.1, 0.66]];
    for (const [x, y] of knots) {
      line(g, [P(x, y), P(x, y + 0.045)], cord, h * 0.02);
      for (const d of [0, 0.045]) dot(g, ...P(x, y + d), h * 0.02, '#e9bd45');
      line(g, [P(x, y), P(x - 0.015, y - 0.1)], withAlpha(cord, 0.6), h * 0.006);
    }
    ell(g, ...P(0.86, 0.42), w * 0.034, h * 0.072);
    g.fillStyle = '#e9bd45';
    g.fill();
    g.strokeStyle = '#96700d';
    g.lineWidth = 1.5;
    g.stroke();
    for (let i = 0; i < 3; i++) dot(g, ...along(path(i % 2 ? 0.045 : 0), (t * 0.35 + i / 3) % 1), h * 0.017, '#ff5a36');
  } else {
    const wall = '#b9683f';
    const inner = '#f0b98e';
    const gut: Pt[] = [P(0.87, 0.66), P(0.84, 0.55), P(0.755, 0.5), P(0.62, 0.5), P(0.5, 0.48), P(0.42, 0.46), P(0.33, 0.52), P(0.24, 0.45), P(0.15, 0.52), P(0.06, 0.58), P(0.0, 0.58)];
    line(g, gut, wall, h * 0.05);
    line(g, gut, inner, h * 0.028);
    for (const [x, y, c, d, col] of [
      [0.42, 0.46, 0.05, 0.1, '#f2c06b'],
      [0.28, 0.49, 0.062, 0.075, inner],
    ] as const) {
      ell(g, ...P(x, y), w * c, h * d);
      g.fillStyle = col;
      g.fill();
      g.strokeStyle = wall;
      g.lineWidth = h * 0.012;
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const y = 0.34 + (i % 2) * 0.34 + (i > 2 ? 0.02 : 0);
      g.strokeStyle = '#6a8f3b';
      g.lineWidth = h * 0.009;
      g.beginPath();
      g.moveTo(...P(0.19, 0.5));
      g.bezierCurveTo(...P(0.16 + i * 0.012, y), ...P(0.22 + i * 0.01, y + 0.02), ...P(0.12 + i * 0.035, y - 0.02));
      g.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const q = (i / 7 + t * 0.04) % 1;
      dot(g, ...along(gut, q), h * 0.014 * (1.1 - q * 0.5), q < 0.55 ? '#4f9b3a' : '#7a5a2c');
    }
  }
  g.restore();
  outline();
  g.strokeStyle = CHITIN;
  g.lineWidth = Math.max(2, h * 0.016);
  g.stroke();
  // Facettenauge
  ell(g, ...P(0.9, 0.44), w * 0.022, h * 0.075, 0.15);
  g.fillStyle = withAlpha('#2b1a14', s === 'nerven' ? 0.55 : 0.95);
  g.fill();
  if (s === 'tracheen') {
    const holes = [0.12, 0.19, 0.26, 0.33, 0.4, 0.57, 0.68];
    for (const x of holes) {
      ell(g, ...P(x, 0.69), w * 0.008, h * 0.02);
      g.fillStyle = '#39516a';
      g.fill();
    }
    for (let i = 0; i < 14; i++) {
      const x = holes[i % 7]!;
      const side = (i % 3) - 1;
      const top = x > 0.5 ? 0.3 : 0.33;
      const way: Pt[] = [P(x + side * 0.03, 0.95), P(x, 0.69), P(x, 0.52), P(x + 0.01, top + 0.1), P(x + 0.01 + side * 0.022, top)];
      dot(g, ...along(way, (i * 0.37 + t * 0.16) % 1), h * 0.014, '#2f86e0');
    }
    a = P(0.33, 0.69);
    b = P(0.64, 0.5);
  } else if (s === 'kreislauf') {
    a = P(0.27, 0.31);
    b = P(0.36, 0.68);
  } else if (s === 'nerven') {
    a = P(0.86, 0.4);
    b = P(0.24, 0.7);
  } else {
    a = P(0.42, 0.42);
    b = P(0.225, 0.675);
  }
  return [a, b];
}

/* ---------- Brust im Querschnitt ---------- */
/** Flügelschlag durch Verformen der Brust; gibt Zeigepunkte auf beide Muskelgruppen zurück */
export function thorax(v: PanelView, r: Rect, s: { wing: number; upright: number; lengthwise: number }): readonly [Pt, Pt] {
  const g = v.g;
  const k = Math.min(r.w / 2.7, r.h * 0.9);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.46;
  const P = (a: number, b: number): Pt => [cx + a * k, cy + b * k];
  // Decke sinkt, wenn sich die Flügel heben
  const roof = -0.33 + 0.07 * s.wing;
  const hinge = -0.15;
  for (const d of [-1, 1]) {
    g.save();
    g.translate(...P(d * 0.36, hinge));
    g.scale(d, 1);
    g.rotate(-s.wing * 0.62);
    g.beginPath();
    g.moveTo(0, -k * 0.016);
    g.quadraticCurveTo(k * 0.5, -k * 0.085, k * 0.93, -k * 0.02);
    g.quadraticCurveTo(k * 0.5, k * 0.05, 0, k * 0.02);
    g.closePath();
    g.fillStyle = 'rgba(190,216,236,0.9)';
    g.fill();
    g.strokeStyle = '#6b6250';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
  for (const d of [-1, 1]) line(g, [P(d * 0.22, 0.27), P(d * 0.42, 0.34), P(d * 0.5, 0.5)], CHITIN, k * 0.035);
  g.beginPath();
  g.moveTo(...P(-0.36, hinge));
  g.bezierCurveTo(...P(-0.3, roof), ...P(-0.1, roof - 0.02), ...P(0, roof - 0.02));
  g.bezierCurveTo(...P(0.1, roof - 0.02), ...P(0.3, roof), ...P(0.36, hinge));
  g.bezierCurveTo(...P(0.44, 0.14), ...P(0.28, 0.34), ...P(0, 0.35));
  g.bezierCurveTo(...P(-0.28, 0.34), ...P(-0.44, 0.14), ...P(-0.36, hinge));
  g.fillStyle = '#f7ead0';
  g.fill();
  g.strokeStyle = CHITIN;
  g.lineWidth = k * 0.03;
  g.stroke();
  // senkrechte Muskeln außen, Längsmuskeln (quer getroffen) in der Mitte
  for (const d of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = d * (0.19 + i * 0.055);
      line(g, [P(x, roof + 0.09 + i * 0.03), P(x * 0.98, 0.24 - i * 0.035)], s.upright ? '#d8402f' : '#d99a8d', k * (s.upright ? 0.046 : 0.034));
    }
  for (let i = 0; i < 3; i++)
    for (const d of [-1, 1]) {
      const h = (0.19 - roof - 0.06) / 3;
      ell(g, ...P(d * 0.058, roof + 0.09 + i * h), k * (s.lengthwise ? 0.056 : 0.047), k * h * 0.46);
      g.fillStyle = s.lengthwise ? '#d8402f' : '#d99a8d';
      g.fill();
      g.strokeStyle = 'rgba(110,40,30,0.5)';
      g.lineWidth = 1.2;
      g.stroke();
    }
  for (const d of [-1, 1]) dot(g, ...P(d * 0.36, hinge), k * 0.026, CHITIN);
  return [P(-0.245, 0.1), P(0.06, 0.08)];
}

/* ---------- Mundwerkzeuge ---------- */
/** zeichnet das Mundwerkzeug bei der Arbeit; gibt zwei Zeigepunkte zurück */
export function mouth(v: PanelView, r: Rect, k: Eater): readonly [Pt, Pt] {
  const g = v.g;
  const t = v.still ? 0.4 : v.time;
  const s = Math.min(r.w, r.h * 1.25);
  const cx = r.x + r.w / 2;
  const P = (a: number, b: number): Pt => [cx + s * a, r.y + r.h * b];
  const sky = (a: string, b: string) => {
    g.fillStyle = grad(g, r.y, r.y + r.h, a, b);
    g.fillRect(r.x, r.y, r.w, r.h);
  };
  const H = r.h;
  let out: readonly [Pt, Pt] = [P(0, 0.5), P(0, 0.8)];
  clip(g, r, 12, () => {
    if (k === 'heuschrecke') {
      sky('#e9f4e2', '#cfe6c0');
      const open = 0.5 + 0.5 * Math.sin(t * 3.2);
      // Blatt mit Bissstelle
      g.fillStyle = grad(g, r.y + H * 0.62, r.y + H, '#6dae45', '#3f7d2b');
      g.beginPath();
      g.moveTo(r.x, r.y + H);
      g.lineTo(r.x, r.y + H * 0.74);
      g.quadraticCurveTo(...P(-0.3, 0.64), ...P(-0.13, 0.7));
      for (let i = 0; i < 4; i++) g.quadraticCurveTo(...P(-0.11 + i * 0.065, 0.86), ...P(-0.065 + i * 0.065, 0.77));
      g.quadraticCurveTo(...P(0.3, 0.64), r.x + r.w, r.y + H * 0.76);
      g.lineTo(r.x + r.w, r.y + H);
      g.closePath();
      g.fill();
      for (const q of [-0.34, -0.2, 0.24, 0.38]) line(g, [P(q, 0.98), P(q * 1.25, 0.74)], 'rgba(220,240,190,0.5)', 2);
      // Kopf von vorn
      ell(g, ...P(0, 0.26), s * 0.21, H * 0.36);
      g.fillStyle = grad(g, r.y, r.y + H * 0.6, '#9fc35a', '#6c9136');
      g.fill();
      g.strokeStyle = '#3f5a1d';
      g.lineWidth = 2;
      g.stroke();
      for (const d of [-1, 1]) {
        ell(g, ...P(d * 0.165, 0.2), s * 0.05, H * 0.1, d * 0.2);
        g.fillStyle = '#4b3520';
        g.fill();
        line(g, [P(d * 0.06, 0.1), P(d * 0.14, -0.04)], '#3f5a1d', 4);
      }
      ell(g, ...P(0, 0.46), s * 0.11, H * 0.085);
      g.fillStyle = '#86aa49';
      g.fill();
      g.stroke();
      // Oberkiefer bewegen sich seitwärts
      for (const d of [-1, 1]) {
        g.save();
        g.translate(...P(d * (0.085 + 0.045 * open), 0.55));
        g.rotate(d * (-0.1 + 0.3 * open));
        g.scale(d, 1);
        g.beginPath();
        g.moveTo(s * 0.05, -H * 0.06);
        g.quadraticCurveTo(s * 0.075, H * 0.07, -s * 0.03, H * 0.17);
        g.lineTo(-s * 0.05, H * 0.12);
        g.lineTo(-s * 0.035, H * 0.1);
        g.lineTo(-s * 0.06, H * 0.07);
        g.lineTo(-s * 0.04, H * 0.05);
        g.lineTo(-s * 0.06, H * 0.015);
        g.lineTo(-s * 0.02, -H * 0.06);
        g.closePath();
        g.fillStyle = '#6b3f1c';
        g.fill();
        g.strokeStyle = '#2f1a09';
        g.stroke();
        g.restore();
      }
      out = [P(0.1, 0.57), P(-0.32, 0.8)];
    } else if (k === 'honigbiene' || k === 'tagpfauenauge') {
      sky('#eaf3fb', '#dbe9d2');
      const fl = k === 'tagpfauenauge';
      const deep = fl ? 0.94 : 0.86;
      const mouthY = fl ? 0.5 : 0.56;
      // Blüte im Schnitt
      const petal = fl ? '#b889dd' : '#f2a6c4';
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(...P(d * 0.05, deep - 0.04));
        g.quadraticCurveTo(...P(d * 0.07, mouthY + 0.06), ...P(d * 0.34, mouthY - 0.06));
        g.quadraticCurveTo(...P(d * 0.3, mouthY + 0.13), ...P(d * 0.1, mouthY + 0.2));
        g.quadraticCurveTo(...P(d * 0.085, deep - 0.04), ...P(d * 0.06, deep + 0.03));
        g.closePath();
        g.fillStyle = petal;
        g.fill();
        g.strokeStyle = withAlpha('#5b2a50', 0.5);
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.fillStyle = '#6ea54a';
      roundRect(g, ...P(-0.075, deep), s * 0.15, H * 0.2, 8);
      g.fill();
      ell(g, ...P(0, deep - 0.02), s * 0.05, H * 0.035);
      g.fillStyle = '#f7c531';
      g.fill();
      const dip = 0.02 * Math.sin(t * 5);
      const tip = P(0, deep - 0.045 + (fl ? 0 : dip));
      if (fl) {
        // Kopf von der Seite, Rüssel ausgerollt
        const a = P(-0.16, 0.24);
        g.strokeStyle = '#2c2118';
        g.lineCap = 'round';
        for (const [lw, c] of [[6.5, '#2c2118'], [2.4, '#f7c531']] as const) {
          g.strokeStyle = c;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(a[0] + s * 0.03, a[1] + H * 0.07);
          g.bezierCurveTo(...P(-0.03, 0.46), ...P(0.01, 0.42), ...tip);
          g.stroke();
        }
        ell(g, ...P(-0.28, 0.25), s * 0.12, H * 0.15);
        g.fillStyle = '#5d4128';
        g.fill();
        ell(g, a[0], a[1], s * 0.07, H * 0.1);
        g.fillStyle = '#4b3420';
        g.fill();
        ell(g, a[0] + s * 0.02, a[1] - H * 0.01, s * 0.038, H * 0.055);
        g.fillStyle = '#16110c';
        g.fill();
        for (const d of [0, 1]) {
          const e = P(0.02 + d * 0.07, 0.02 + d * 0.03);
          line(g, [[a[0] + s * 0.02, a[1] - H * 0.08], e], '#3a2a1a', 2.5);
          dot(g, e[0], e[1], 5, '#3a2a1a');
        }
        // Ruhestellung als kleines Bild
        const q = P(0.33, 0.2);
        ell(g, q[0], q[1], s * 0.11, s * 0.11);
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.fill();
        g.strokeStyle = 'rgba(60,40,30,0.4)';
        g.lineWidth = 1.5;
        g.stroke();
        g.strokeStyle = '#2c2118';
        g.lineWidth = 4;
        g.beginPath();
        for (let i = 0; i <= 90; i++) {
          const w = (i / 90) * TAU * 2.4;
          const m = s * 0.075 * (1 - i / 105);
          const x = q[0] + Math.cos(w - 1.6) * m;
          const y = q[1] + Math.sin(w - 1.6) * m;
          if (i) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.stroke();
        out = [P(-0.01, 0.56), P(0, deep - 0.02)];
      } else {
        // Zunge mit Haaren in der Röhre
        line(g, [P(0, 0.34), tip], '#9c6a2a', 7);
        for (let i = 0; i < 12; i++) {
          const y = tip[1] - i * H * 0.014;
          line(g, [[cx - 7, y + 3], [cx + 7, y + 3]], '#c99449', 1.6);
        }
        dot(g, tip[0], tip[1], 6, '#b98242');
        for (const d of [-1, 1]) {
          g.beginPath();
          g.moveTo(...P(d * 0.05, 0.38));
          g.quadraticCurveTo(...P(d * 0.055, 0.56), ...P(d * 0.012, 0.69));
          g.lineTo(...P(d * 0.008, 0.52));
          g.quadraticCurveTo(...P(d * 0.02, 0.46), ...P(d * 0.008, 0.38));
          g.closePath();
          g.fillStyle = '#5d3b18';
          g.fill();
        }
        // Kopf von vorn
        g.beginPath();
        g.moveTo(...P(-0.15, 0.08));
        g.quadraticCurveTo(...P(0, -0.04), ...P(0.15, 0.08));
        g.quadraticCurveTo(...P(0.17, 0.27), ...P(0.05, 0.4));
        g.lineTo(...P(-0.05, 0.4));
        g.quadraticCurveTo(...P(-0.17, 0.27), ...P(-0.15, 0.08));
        g.fillStyle = grad(g, r.y, r.y + H * 0.4, '#a87633', '#5f3f1a');
        g.fill();
        for (const d of [-1, 1]) {
          ell(g, ...P(d * 0.14, 0.17), s * 0.04, H * 0.12, d * -0.15);
          g.fillStyle = '#1d1712';
          g.fill();
          line(g, [P(d * 0.03, 0.16), P(d * 0.1, 0.03), P(d * 0.2, 0.06)], '#2a1c0e', 4.5);
        }
        out = [P(0.02, 0.6), P(0, deep - 0.02)];
      }
      // Nektar steigt auf
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.5 + i / 3) % 1;
        if (!fl) dot(g, cx, tip[1] - q * H * 0.34, 2.8, '#ffd94f');
      }
    } else if (k === 'stechmuecke') {
      sky('#eef3f7', '#eef3f7');
      const skin = 0.5;
      for (const [a, c] of [[skin, '#f1c6a8'], [skin + 0.07, '#e9a98c'], [skin + 0.3, '#f3cf9b']] as const) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(r.x, r.y + H * a);
        for (let i = 0; i <= 20; i++) g.lineTo(r.x + (r.w * i) / 20, r.y + H * a + Math.sin(i * 1.3) * H * 0.008);
        g.lineTo(r.x + r.w, r.y + H);
        g.lineTo(r.x, r.y + H);
        g.fill();
      }
      const vy = r.y + H * 0.78;
      line(g, [[r.x - 10, vy + H * 0.02], [cx, vy], [r.x + r.w + 10, vy - H * 0.015]], '#a82a2a', H * 0.12);
      line(g, [[r.x - 10, vy + H * 0.02], [cx, vy], [r.x + r.w + 10, vy - H * 0.015]], '#d5524b', H * 0.085);
      for (let i = 0; i < 16; i++) {
        const x = r.x + ((i / 16 + t * 0.04) % 1) * r.w;
        ell(g, x, vy + Math.sin(i * 5) * H * 0.025, 5, 3.4);
        g.fillStyle = '#8d1c1c';
        g.fill();
      }
      const a = P(0, 0.2);
      // Scheide knickt ab, Borsten gehen gerade in die Haut
      g.strokeStyle = '#6d5435';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.quadraticCurveTo(...P(-0.1, 0.36), ...P(-0.005, 0.49));
      g.stroke();
      line(g, [a, [cx, vy - H * 0.01]], '#2a1d10', 3.6);
      for (let i = 0; i < 4; i++) {
        const q = (t * 0.45 + i / 4) % 1;
        dot(g, cx, vy - (vy - a[1]) * q, 2.6, '#ff5148');
      }
      ell(g, ...P(-0.13, 0.13), s * 0.13, H * 0.09);
      g.fillStyle = '#8d7350';
      g.fill();
      ell(g, a[0], a[1] - H * 0.02, s * 0.055, H * 0.075);
      g.fillStyle = '#6d5435';
      g.fill();
      ell(g, a[0] - s * 0.005, a[1] - H * 0.03, s * 0.037, H * 0.052);
      g.fillStyle = '#1d2a1c';
      g.fill();
      for (const d of [-1, 1]) line(g, [[a[0] + s * 0.03, a[1] - H * 0.06], P(0.14 + d * 0.03, 0.05 + d * 0.03)], '#4b3a24', 2);
      for (const [x, y] of [[-0.3, 0.52], [-0.19, 0.52], [0.2, 0.52]] as const) line(g, [P(-0.1, 0.18), P(x * 1.15, 0.14), P(x, y - 0.01)], '#4b3a24', 2.6);
      out = [P(0, 0.62), [r.x + r.w * 0.8, vy]];
    } else {
      sky('#f0f2f5', '#e3e6ea');
      g.fillStyle = '#c8b79c';
      g.fillRect(r.x, r.y + H * 0.84, r.w, H * 0.16);
      const press = 0.012 * Math.sin(t * 4);
      const y = 0.78 + press;
      // Lösung und Zuckerkristalle
      ell(g, ...P(0.03, 0.845), s * 0.2, H * 0.032);
      g.fillStyle = 'rgba(190,222,245,0.95)';
      g.fill();
      for (let i = 0; i < 26; i++) {
        const x = 0.05 + ((i * 37) % 26) / 26 * 0.3;
        const k2 = Math.max(0, 1 - (x - 0.05) * 2.6);
        const [px, py] = P(x, 0.83 - k2 * 0.06 * ((i * 13) % 7) / 7);
        g.save();
        g.translate(px, py);
        g.rotate(i);
        g.fillStyle = '#ffffff';
        g.strokeStyle = '#9fb0c0';
        g.lineWidth = 1;
        g.fillRect(-4.5, -4.5, 9, 9);
        g.strokeRect(-4.5, -4.5, 9, 9);
        g.restore();
      }
      // Kopf und Rüssel
      const head = P(-0.12, 0.28);
      line(g, [[head[0] + s * 0.03, head[1] + H * 0.12], P(-0.02, 0.6), P(-0.04, y - 0.05)], '#3a332c', s * 0.055);
      line(g, [[head[0] + s * 0.03, head[1] + H * 0.12], P(-0.02, 0.6), P(-0.04, y - 0.05)], '#6a5d50', s * 0.03);
      g.beginPath();
      g.ellipse(...P(-0.04, y), s * 0.115, H * 0.05, 0, 0, TAU);
      g.fillStyle = '#8b7766';
      g.fill();
      g.strokeStyle = '#3a332c';
      g.lineWidth = 2;
      g.stroke();
      for (let i = -5; i <= 5; i++) line(g, [P(-0.04 + i * 0.008, y - 0.02), P(-0.04 + i * 0.019, y + 0.04)], 'rgba(50,40,32,0.6)', 1.4);
      ell(g, ...P(-0.33, 0.26), s * 0.14, H * 0.19);
      g.fillStyle = '#4d4740';
      g.fill();
      ell(g, head[0], head[1], s * 0.1, H * 0.15);
      g.fillStyle = '#3f3a34';
      g.fill();
      ell(g, head[0] + s * 0.02, head[1] - H * 0.02, s * 0.068, H * 0.11);
      g.fillStyle = grad(g, head[1] - H * 0.13, head[1] + H * 0.1, '#c7422f', '#7d1d14');
      g.fill();
      line(g, [[head[0] + s * 0.09, head[1] + H * 0.02], P(0.04, 0.34)], '#201c18', 3.5);
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.4 + i / 3) % 1;
        dot(g, ...along([P(-0.04, y - 0.05), P(-0.02, 0.6), [head[0] + s * 0.03, head[1] + H * 0.12]], q), 3, '#bfe0f7');
      }
      out = [P(-0.1, y), P(0.25, 0.81)];
    }
  });
  return out;
}
