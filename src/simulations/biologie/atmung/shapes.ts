/**
 * Gezeichnete Körperteile: Brustkorb im Schnitt (eigene Koordinaten 300 × 320,
 * die rechte Körperseite liegt im Bild links), Glockenmodell, Ballons,
 * Blutkörperchen und Lungenbläschen.
 */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export interface Pt {
  x: number;
  y: number;
}
export interface Place {
  x: number;
  y: number;
  s: number;
}
export const at = (p: Place, x: number, y: number): Pt => ({ x: p.x + x * p.s, y: p.y + y * p.s });

/** Fläche einpassen: Entwurf w × h mittig in r */
export function fitBox(r: Rect, w: number, h: number): Place {
  const s = Math.min(r.w / w, r.h / h);
  return { x: r.x + (r.w - w * s) / 2, y: r.y + (r.h - h * s) / 2, s };
}

export interface Colors {
  lung: string;
  lungDark: string;
  heart: string;
  muscle: string;
  muscleDark: string;
  bone: string;
  tube: string;
  tubeDark: string;
  skin: string;
  skinLine: string;
  cavity: string;
  rich: string;
  poor: string;
  o2: string;
  co2: string;
}

export function colors(v: PanelView): Colors {
  const d = v.th.dark;
  return {
    lung: d ? '#c9808a' : '#f2aab2',
    lungDark: d ? '#a45a68' : '#d77a89',
    heart: d ? '#a8454c' : '#c9545a',
    muscle: d ? '#b8564f' : '#d9645a',
    muscleDark: d ? '#8c3b37' : '#a83f3a',
    bone: d ? '#d9d2bd' : '#f4eddc',
    tube: d ? '#8fb6cf' : '#bcdcef',
    tubeDark: d ? '#54809c' : '#5b93b8',
    skin: d ? '#2a3546' : '#dde7f4',
    skinLine: d ? '#6d7f9c' : '#8ea3c2',
    cavity: d ? '#182130' : '#f6f8fd',
    rich: d ? '#ef5b57' : '#d6322f',
    poor: d ? '#8b3550' : '#8c2b45',
    o2: v.th.series[0]!,
    co2: v.th.series[4]!,
  };
}

/* ---------- Brustkorb ---------- */

export const CHEST = { w: 300, h: 320 } as const;

export interface ChestState {
  /** Zwerchfell zusammengezogen 0…1 */
  diaphragm: number;
  /** Rippen angehoben 0…1 */
  ribs: number;
  /** Füllung der Lunge 0…1 */
  fill: number;
  /** abgeschaltete Muskeln blass zeichnen */
  zf: boolean;
  zr: boolean;
}

/** Halbe Innenweite des Brustkorbs (ohne Atembewegung) */
const WALL: readonly (readonly [number, number])[] = [[34, 34], [52, 66], [80, 88], [120, 105], [170, 116], [220, 121], [272, 124], [296, 124]];
function halfWidth(y: number): number {
  for (let i = 1; i < WALL.length; i++) {
    const [y0, w0] = WALL[i - 1]!;
    const [y1, w1] = WALL[i]!;
    if (y <= y1) return w0 + ((w1 - w0) * Math.max(0, y - y0)) / (y1 - y0);
  }
  return WALL[WALL.length - 1]![1];
}
/** Punkt der Brustwand; side −1 = Bild links (rechte Körperseite) */
export function wallPoint(side: -1 | 1, y: number, ribs: number, inset = 0): Pt {
  const k = Math.min(1, Math.max(0, (y - 34) / 90));
  return { x: 150 + side * (halfWidth(y) * (1 + 0.09 * ribs * k) - inset), y: y - 9 * ribs * k };
}

/** Kuppeln des Zwerchfells: Höhe unter der rechten (Bild links) und linken Lunge und in der Mitte */
export function dome(d: number): { right: number; mid: number; left: number } {
  return { right: 206 + 52 * d, mid: 232 + 40 * d, left: 217 + 50 * d };
}

/** Verlauf des Zwerchfells als Kurve von Wand zu Wand */
export function diaphragmPath(s: ChestState): Path2D {
  const h = dome(s.diaphragm);
  const a = wallPoint(-1, 288, s.ribs, 2);
  const b = wallPoint(1, 288, s.ribs, 2);
  const p = new Path2D();
  p.moveTo(a.x, a.y);
  p.bezierCurveTo(a.x + 6, h.right + 26 - 10 * s.diaphragm, 62, h.right, 94, h.right);
  p.bezierCurveTo(122, h.right, 132, h.mid, 150, h.mid);
  p.bezierCurveTo(168, h.mid, 178, h.left, 206, h.left);
  p.bezierCurveTo(238, h.left, b.x - 6, h.left + 24 - 10 * s.diaphragm, b.x, b.y);
  return p;
}

/** Umriss eines Lungenflügels; side −1 = rechte Lunge (drei Lappen) */
export function lungPath(side: -1 | 1, s: ChestState): Path2D {
  const h = dome(s.diaphragm);
  const top = 46 - 3 * s.ribs;
  const low = side < 0 ? h.right : h.left;
  const W = (y: number) => wallPoint(side, y, s.ribs, 8);
  const corner = W(Math.min(262, low + 30));
  const inner = 150 + side * (9 + 2 * s.fill);
  const p = new Path2D();
  p.moveTo(150 + side * 30, top);
  p.bezierCurveTo(150 + side * 62, top + 2, W(92).x, 70, W(120).x, 120);
  p.bezierCurveTo(W(160).x + side * 4, 160, corner.x, corner.y - 50, corner.x, corner.y);
  // Unterkante folgt der Kuppel
  p.bezierCurveTo(corner.x - side * 8, low - 4, 150 + side * 74, low - 7, 150 + side * 52, low - 7);
  p.bezierCurveTo(150 + side * 34, low - 7, inner + side * 6, low - 2, inner, low + 2);
  if (side > 0) {
    // Herzbucht der linken Lunge
    p.bezierCurveTo(inner + 4, low - 14, 196 + 3 * s.fill, 205, 192 + 3 * s.fill, 180);
    p.bezierCurveTo(188 + 3 * s.fill, 158, inner, 160, inner, 138);
  }
  p.lineTo(inner, 92);
  p.bezierCurveTo(inner, 60, 150 + side * 16, top, 150 + side * 30, top);
  p.closePath();
  return p;
}

function tube(g: CanvasRenderingContext2D, pts: readonly Pt[], width: number, fill: string, edge: string): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [w, c] of [
    [width + 2.4, edge],
    [width, fill],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
    g.stroke();
  }
}

/** Bronchialbaum: rekursiv verzweigt, Länge und Breite nehmen ab */
export function branch(g: CanvasRenderingContext2D, x: number, y: number, angle: number, len: number, width: number, depth: number, color: string): void {
  const x1 = x + Math.cos(angle) * len;
  const y1 = y + Math.sin(angle) * len;
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x1, y1);
  g.stroke();
  if (depth <= 0) return;
  branch(g, x1, y1, angle - 0.55, len * 0.76, width * 0.66, depth - 1, color);
  branch(g, x1, y1, angle + 0.5, len * 0.8, width * 0.66, depth - 1, color);
}

/** Zeichnet den Brustkorb in Entwurfskoordinaten (vorher nichts verschieben) */
export function drawChest(v: PanelView, p: Place, s: ChestState, o: { tree?: boolean } = {}): void {
  const g = v.g;
  const c = colors(v);
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  const R = s.ribs;

  // Körperumriss: Hals, Schultern, Rumpf
  g.beginPath();
  g.moveTo(128, -2);
  g.bezierCurveTo(128, 20, 120, 26, 96, 32);
  g.bezierCurveTo(36, 44, 6, 62, 4 - 6 * R, 130);
  g.lineTo(2 - 8 * R, 312);
  g.lineTo(298 + 8 * R, 312);
  g.lineTo(296 + 6 * R, 130);
  g.bezierCurveTo(294, 62, 264, 44, 204, 32);
  g.bezierCurveTo(180, 26, 172, 20, 172, -2);
  g.fillStyle = c.skin;
  g.fill();
  g.strokeStyle = c.skinLine;
  g.lineWidth = 1.4;
  g.stroke();

  // Brustraum
  const cav = new Path2D();
  const ys = [34, 52, 80, 120, 170, 220, 272, 288];
  cav.moveTo(150, 30);
  ys.forEach((y) => {
    const q = wallPoint(-1, y, R);
    cav.lineTo(q.x, q.y);
  });
  [...ys].reverse().forEach((y) => {
    const q = wallPoint(1, y, R);
    cav.lineTo(q.x, q.y);
  });
  cav.closePath();
  g.fillStyle = c.cavity;
  g.fill(cav);
  // Bauchraum unter dem Zwerchfell
  g.save();
  g.clip(cav);
  const belly = new Path2D(diaphragmPath(s));
  belly.lineTo(300, 320);
  belly.lineTo(0, 320);
  belly.closePath();
  g.fillStyle = mixColor(v.th.series[3]!, c.cavity, v.th.dark ? 0.7 : 0.72);
  g.fill(belly);
  g.restore();

  // Lunge
  for (const side of [-1, 1] as const) {
    const lp = lungPath(side, s);
    g.save();
    const gr = g.createRadialGradient(150 + side * 60, 110, 10, 150 + side * 60, 170, 150);
    gr.addColorStop(0, mixColor(c.lung, '#ffffff', 0.28));
    gr.addColorStop(1, c.lung);
    g.fillStyle = gr;
    softShadow(g, v.th.dark, 8, 2);
    g.fill(lp);
    g.shadowColor = 'transparent';
    g.clip(lp);
    g.globalAlpha = 0.55;
    if (o.tree !== false) {
      branch(g, 150 + side * 14, 122, Math.PI / 2 - side * 1.25, 34, 5, 3, mixColor(c.tubeDark, '#ffffff', 0.3));
      branch(g, 150 + side * 20, 134, Math.PI / 2 - side * 0.45, 36, 4.6, 3, mixColor(c.tubeDark, '#ffffff', 0.3));
    }
    g.globalAlpha = 1;
    // Lappengrenzen: rechts zwei Spalten (drei Lappen), links eine (zwei Lappen)
    const h = dome(s.diaphragm);
    g.strokeStyle = c.lungDark;
    g.lineWidth = 2.4;
    g.beginPath();
    if (side < 0) {
      g.moveTo(10, 126);
      g.quadraticCurveTo(70, 132, 145, 118);
      g.moveTo(14, 160);
      g.quadraticCurveTo(76, 172, 138, h.right + 4);
    } else {
      g.moveTo(290, 108);
      g.quadraticCurveTo(232, 146, 176, h.left + 2);
    }
    g.stroke();
    g.restore();
    g.strokeStyle = c.lungDark;
    g.lineWidth = 1.8;
    g.stroke(lp);
  }

  // Herz in der Bucht
  const hy = 188 + 26 * s.diaphragm;
  g.save();
  g.translate(164, hy);
  g.rotate(-0.55);
  const hg = g.createRadialGradient(-6, -8, 2, 0, 0, 36);
  hg.addColorStop(0, mixColor(c.heart, '#ffffff', 0.3));
  hg.addColorStop(1, c.heart);
  g.fillStyle = hg;
  g.beginPath();
  g.moveTo(0, -20);
  g.bezierCurveTo(30, -34, 36, 8, 2, 32);
  g.bezierCurveTo(-32, 12, -30, -32, 0, -20);
  g.fill();
  g.restore();

  // Luftröhre mit Knorpelspangen und Hauptbronchien
  tube(g, [{ x: 150, y: -2 }, { x: 150, y: 96 }], 15, c.tube, c.tubeDark);
  tube(g, [{ x: 150, y: 94 }, { x: 134, y: 112 }, { x: 116, y: 126 }], 9, c.tube, c.tubeDark);
  tube(g, [{ x: 150, y: 94 }, { x: 170, y: 112 }, { x: 192, y: 122 }], 9, c.tube, c.tubeDark);
  g.strokeStyle = c.tubeDark;
  g.lineWidth = 2;
  for (let y = 8; y < 92; y += 9) {
    g.beginPath();
    g.moveTo(143.5, y);
    g.quadraticCurveTo(150, y + 3, 156.5, y);
    g.stroke();
  }

  // Zwerchfell
  const dp = diaphragmPath(s);
  g.lineCap = 'round';
  g.globalAlpha = s.zf ? 1 : 0.45;
  g.strokeStyle = c.muscleDark;
  g.lineWidth = 11 + 3 * s.diaphragm;
  g.stroke(dp);
  g.strokeStyle = c.muscle;
  g.lineWidth = 7 + 3 * s.diaphragm;
  g.stroke(dp);
  g.globalAlpha = 1;

  // Rippen (quer geschnitten) und Zwischenrippenmuskeln
  for (const side of [-1, 1] as const) {
    const pts = [58, 90, 122, 154, 186, 218, 250].map((y) => wallPoint(side, y, R, -11));
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      g.globalAlpha = s.zr ? 1 : 0.4;
      for (const off of [-4.5, 0, 4.5]) {
        g.strokeStyle = off ? c.muscle : c.muscleDark;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(a.x + off, a.y + 4);
        g.lineTo(b.x + off, b.y - 4);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    for (const q of pts) {
      g.save();
      g.translate(q.x, q.y);
      g.rotate(side * 0.5);
      g.beginPath();
      g.ellipse(0, 0, 11.5, 7.5, 0, 0, Math.PI * 2);
      g.fillStyle = c.bone;
      softShadow(g, v.th.dark, 5, 2);
      g.fill();
      g.shadowColor = 'transparent';
      g.strokeStyle = mixColor(c.bone, '#6b5a35', 0.45);
      g.lineWidth = 1.4;
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}

/* ---------- Glockenmodell ---------- */

export const JAR = { w: 200, h: 240 } as const;
/** Stellen für die Ziffern 1–4: Rohr, Ballons, Glocke, Gummihaut */
export function jarSpots(d: number): readonly Pt[] {
  return [{ x: 100, y: 16 }, { x: 62, y: 128 }, { x: 172, y: 74 }, { x: 140, y: 200 + 16 * d }];
}

export function balloon(v: PanelView, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.25);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.55));
  gr.addColorStop(1, color);
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(x, y, r * 0.9, r * 1.14, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = withAlpha('#ffffff', 0.4);
  g.beginPath();
  g.ellipse(x - r * 0.36, y - r * 0.46, r * 0.14, r * 0.3, 0.6, 0, Math.PI * 2);
  g.fill();
}

/** d: Gummihaut 0 (entspannt, leicht gewölbt) … 1 (nach unten gezogen); fill: Ballons */
export function drawJar(v: PanelView, p: Place, d: number, fill: number): void {
  const g = v.g;
  const c = colors(v);
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  const glass = new Path2D();
  glass.moveTo(20, 192);
  glass.lineTo(20, 100);
  glass.bezierCurveTo(20, 46, 62, 34, 86, 32);
  glass.lineTo(114, 32);
  glass.bezierCurveTo(138, 34, 180, 46, 180, 100);
  glass.lineTo(180, 192);
  g.fillStyle = withAlpha(c.tube, v.th.dark ? 0.12 : 0.22);
  g.fill(glass);

  // Ballons am Y-Rohr
  const r = 17 + 15 * fill;
  tube(g, [{ x: 100, y: 4 }, { x: 100, y: 70 }], 9, c.tube, c.tubeDark);
  tube(g, [{ x: 100, y: 68 }, { x: 68, y: 92 }, { x: 68, y: 100 }], 8, c.tube, c.tubeDark);
  tube(g, [{ x: 100, y: 68 }, { x: 132, y: 92 }, { x: 132, y: 100 }], 8, c.tube, c.tubeDark);
  for (const x of [68, 132]) balloon(v, x, 100 + r * 1.14, r, c.lung);

  // Stopfen
  g.fillStyle = v.th.dark ? '#8a6a45' : '#b98a55';
  roundRect(g, 84, 26, 32, 14, 3);
  g.fill();
  tube(g, [{ x: 100, y: 4 }, { x: 100, y: 40 }], 9, c.tube, c.tubeDark);

  // Glas
  g.strokeStyle = c.tubeDark;
  g.lineWidth = 3;
  g.stroke(glass);
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.85);
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(31, 176);
  g.lineTo(31, 104);
  g.bezierCurveTo(32, 74, 44, 60, 58, 52);
  g.stroke();

  // Gummihaut mit Griffknopf
  const y = 192 + 44 * d - 8 * (1 - d);
  const skin = v.th.series[3]!;
  g.beginPath();
  g.moveTo(20, 192);
  g.quadraticCurveTo(100, 2 * y - 192, 180, 192);
  g.strokeStyle = skin;
  g.lineWidth = 7;
  g.stroke();
  g.fillStyle = v.th.dark ? '#c3ccd9' : '#475569';
  g.beginPath();
  g.arc(100, y + 7, 9, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = c.tubeDark;
  for (const x of [20, 180]) {
    roundRect(g, x - 6, 186, 12, 11, 3);
    g.fill();
  }
  g.restore();
}

/** Ziffernmarke mit weißem Ring */
export function badge(v: PanelView, x: number, y: number, text: string, color: string, r = 10): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#121a26' : '#ffffff';
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2.4;
  g.stroke();
  g.restore();
  label(v, text, x, y + 0.5, { size: r * 1.25, weight: 750, align: 'center' });
}

/* ---------- Blut und Teilchen ---------- */

export function bloodCell(v: PanelView, x: number, y: number, r: number, color: string, rot = 0): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = withAlpha('#000000', 0.18);
  g.beginPath();
  g.ellipse(0, 0, r * 0.45, r * 0.3, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = withAlpha('#ffffff', 0.22);
  g.beginPath();
  g.ellipse(-r * 0.3, -r * 0.34, r * 0.34, r * 0.14, -0.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** O₂ = zwei Kugeln, CO₂ = drei Kugeln */
export function molecule(v: PanelView, x: number, y: number, kind: 'o2' | 'co2', r = 4): void {
  const g = v.g;
  const c = colors(v);
  g.fillStyle = kind === 'o2' ? c.o2 : c.co2;
  const xs = kind === 'o2' ? [-0.8, 0.8] : [-1.5, 0, 1.5];
  xs.forEach((k, i) => {
    g.beginPath();
    g.arc(x + k * r, y, kind === 'co2' && i === 1 ? r * 0.85 : r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = kind === 'o2' ? c.o2 : c.co2;
  });
}
