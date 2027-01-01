/** Gezeichnete Pflanzen und Tiere: Kirschblüte, Biene, Pollen, Kirsche, Keimling. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import type { PartId } from './model';

type G = CanvasRenderingContext2D;

/** Szenenfarben mit Dunkelvariante; Modellfarben, nicht maßstäblich */
export function colors(v: PanelView) {
  const d = v.th.dark;
  const m = (light: string, dark: string) => (d ? dark : light);
  return {
    petal: m('#fff6f8', '#efe6ee'),
    petalShade: m('#f4c9d7', '#c99bb0'),
    petalEdge: m('#c4879e', '#f3d3df'),
    sepal: m('#8da54e', '#9bb45e'),
    sepalDark: m('#58702c', '#64803a'),
    cup: m('#a9c46a', '#9cbc63'),
    cupDark: m('#63802f', '#5f7b33'),
    cupIn: m('#7c9a3f', '#57732c'),
    flesh: m('#dcebb0', '#c2d68f'),
    ovary: m('#b5d169', '#a9c961'),
    ovule: m('#fff3cf', '#f4e3b1'),
    ovuleEdge: m('#a8842c', '#d6b35c'),
    style: m('#c9dc7c', '#bcd170'),
    stigma: m('#d9c94c', '#e2d355'),
    filament: m('#d8d4bf', '#e8e4ce'),
    filamentEdge: m('#8d8a6c', '#6d6a52'),
    anther: m('#eab526', '#f0c140'),
    antherEdge: m('#9c6c07', '#8a6410'),
    pollen: m('#f2a900', '#ffc22e'),
    stem: m('#6f8f35', '#86a646'),
    leaf: m('#4f8a32', '#5f9c40'),
    leafDark: m('#2f5e1d', '#3d7029'),
    wood: m('#7a5a3c', '#9a785a'),
    woodDark: m('#4c3622', '#64492f'),
    soil: m('#7a5233', '#56391f'),
    soilDark: m('#53361f', '#35230f'),
    cherry: m('#b00f2b', '#c81a38'),
    cherryGreen: m('#8fae3a', '#8fae3a'),
    cherryYellow: m('#e0b030', '#e0b030'),
    stone: m('#c8a56a', '#b9965c'),
    stoneDark: m('#8a6a37', '#7b5c2c'),
    ink: m('#2a2a28', '#10100f'),
  };
}
export type Colors = ReturnType<typeof colors>;

/** Ellipse gefüllt, optional mit Rand */
export function oval(g: G, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, stroke?: string, lw = 1.2, rot = 0): void {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
}
/** Verlauf quer zu einer Form für plastisches Licht */
export function shade(g: G, x0: number, y0: number, x1: number, y1: number, light: string, dark: string): CanvasGradient {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, light);
  gr.addColorStop(1, dark);
  return gr;
}
export function stroke(g: G, pts: () => void, color: string, width: number): void {
  g.beginPath();
  pts();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke();
}

/** Kronblatt der Kirsche (verkehrt eiförmig, vorn eingekerbt), Ansatz bei (0,0), Richtung +x */
function petalPath(g: G, len: number, wid: number): void {
  g.beginPath();
  g.moveTo(0, -1.5);
  g.bezierCurveTo(len * 0.22, -wid * 0.14, len * 0.45, -wid * 0.66, len * 0.76, -wid * 0.56);
  g.bezierCurveTo(len * 0.98, -wid * 0.48, len * 1.05, -wid * 0.18, len * 0.94, -wid * 0.05);
  g.lineTo(len * 0.88, 0);
  g.lineTo(len * 0.94, wid * 0.05);
  g.bezierCurveTo(len * 1.05, wid * 0.18, len * 0.98, wid * 0.48, len * 0.76, wid * 0.56);
  g.bezierCurveTo(len * 0.45, wid * 0.66, len * 0.22, wid * 0.14, 0, 1.5);
  g.closePath();
}
export function petal(v: PanelView, c: Colors, x: number, y: number, angle: number, len: number, wid: number, o: { back?: boolean; mark?: boolean; alpha?: number } = {}): void {
  const g = v.g;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.translate(x, y);
  g.rotate(angle);
  petalPath(g, len, wid);
  const gr = g.createLinearGradient(0, 0, len, 0);
  gr.addColorStop(0, o.back ? mixColor(c.petalShade, '#888888', 0.12) : c.petalShade);
  gr.addColorStop(0.55, o.back ? mixColor(c.petal, c.petalShade, 0.5) : c.petal);
  gr.addColorStop(1, o.back ? mixColor(c.petal, c.petalShade, 0.35) : c.petal);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = o.mark ? v.th.series[0]! : withAlpha(c.petalEdge, 0.85);
  g.lineWidth = o.mark ? 3 : 1;
  g.stroke();
  // Adern
  g.beginPath();
  for (const k of [-0.22, 0, 0.22]) {
    g.moveTo(len * 0.1, 0);
    g.quadraticCurveTo(len * 0.5, k * wid * 0.55, len * 0.8, k * wid * 1.35);
  }
  g.strokeStyle = withAlpha(c.petalEdge, 0.35);
  g.lineWidth = 0.7;
  g.stroke();
  g.restore();
}

/** Kelchblatt: spitz, leicht zurückgeschlagen */
export function sepal(v: PanelView, c: Colors, x: number, y: number, tx: number, ty: number, o: { back?: boolean; mark?: boolean; width?: number } = {}): void {
  const g = v.g;
  const dx = tx - x;
  const dy = ty - y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * (o.width ?? 9);
  const ny = (dx / len) * (o.width ?? 9);
  g.beginPath();
  g.moveTo(x - nx * 0.6, y - ny * 0.6);
  g.quadraticCurveTo(x + dx * 0.55 - nx, y + dy * 0.55 - ny, tx, ty);
  g.quadraticCurveTo(x + dx * 0.55 + nx, y + dy * 0.55 + ny, x + nx * 0.6, y + ny * 0.6);
  g.closePath();
  g.fillStyle = shade(g, x, y, tx, ty, o.back ? c.sepalDark : c.sepal, o.back ? c.sepalDark : c.sepalDark);
  g.fill();
  g.strokeStyle = o.mark ? v.th.series[0]! : c.sepalDark;
  g.lineWidth = o.mark ? 3 : 1;
  g.stroke();
  stroke(g, () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(x + dx * 0.5, y + dy * 0.5, x + dx * 0.9, y + dy * 0.9);
  }, withAlpha(c.cup, 0.8), 0.8);
}

/** Staubblatt: Faden mit zweiteiligem Beutel */
export function stamen(v: PanelView, c: Colors, x0: number, y0: number, x1: number, y1: number, o: { bend?: number; size?: number; markFaden?: boolean; markBeutel?: boolean } = {}): void {
  const g = v.g;
  const bend = o.bend ?? (x1 - x0) * 0.2;
  const size = o.size ?? 1;
  const mx = x0 + bend;
  const my = (y0 + y1) / 2 - Math.abs(y1 - y0) * 0.14;
  const path = () => {
    g.moveTo(x0, y0);
    g.quadraticCurveTo(mx, my, x1, y1);
  };
  if (o.markFaden) stroke(g, path, v.th.series[0]!, 5.5 * size);
  stroke(g, path, c.filamentEdge, 2.6 * size);
  stroke(g, path, c.filament, 1.5 * size);
  const a = Math.atan2(y1 - my, x1 - mx);
  g.save();
  g.translate(x1, y1);
  g.rotate(a);
  for (const side of [-1, 1]) oval(g, 1.6 * size, side * 2.4 * size, 5 * size, 2.9 * size, shade(g, 0, -4, 0, 4, mixColor(c.anther, '#ffffff', 0.35), c.anther), o.markBeutel ? v.th.series[0]! : c.antherEdge, o.markBeutel ? 2.2 : 0.8);
  g.restore();
}

/** Teile und Beschriftungspunkte im Entwurfsmaß 200 × 220 */
export const FLOWER_BOX = { w: 200, h: 222 };
export const ANCHORS: Record<PartId, [number, number]> = {
  krone: [28, 86],
  kelch: [46, 160],
  beutel: [161, 62],
  faden: [52, 92],
  narbe: [104, 58],
  griffel: [101, 104],
  knoten: [113, 152],
  anlage: [101, 164],
  becher: [76, 172],
};

export interface Placement {
  x: number;
  y: number;
  s: number;
}
export function fitFlower(r: Rect): Placement {
  const s = Math.min(r.w / FLOWER_BOX.w, r.h / FLOWER_BOX.h);
  return { x: r.x + (r.w - FLOWER_BOX.w * s) / 2, y: r.y + (r.h - FLOWER_BOX.h * s) / 2, s };
}
export const at = (p: Placement, x: number, y: number) => ({ x: p.x + x * p.s, y: p.y + y * p.s });

/** hintere und vordere Staubblätter: Ansatz, Beutel */
const STAMENS_BACK: readonly [number, number, number, number][] = [
  [82, 140, 50, 84], [86, 138, 64, 70], [90, 137, 78, 44], [95, 137, 87, 66], [98, 137, 94, 36],
  [103, 137, 109, 34], [105, 137, 117, 62], [110, 137, 124, 44], [114, 138, 135, 68], [118, 140, 148, 88],
  [88, 140, 62, 108], [112, 140, 140, 108],
];
const STAMENS_FRONT: readonly [number, number, number, number][] = [
  [75, 141, 35, 62], [77, 143, 52, 50], [80, 147, 48, 100], [84, 149, 74, 82], [83, 146, 66, 56],
  [125, 141, 161, 62], [123, 143, 148, 48], [120, 147, 154, 100], [116, 149, 128, 80], [117, 146, 134, 52],
];

export function drawFlowerSection(v: PanelView, p: Placement, o: { mark?: PartId | null } = {}): void {
  const g = v.g;
  const c = colors(v);
  const m = o.mark ?? null;
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  oval(g, 100, 216, 46, 5, 'rgba(0,0,0,0.12)');
  // Blütenstiel
  stroke(g, () => {
    g.moveTo(100, 188);
    g.quadraticCurveTo(98, 206, 104, 220);
  }, c.cupDark, 9);
  stroke(g, () => {
    g.moveTo(100, 188);
    g.quadraticCurveTo(98, 206, 104, 220);
  }, c.stem, 5.5);
  // hintere Kron- und Kelchblätter (im Schnitt nur angedeutet)
  petal(v, c, 100, 138, -Math.PI / 2, 108, 72, { back: true, mark: m === 'krone' });
  petal(v, c, 86, 140, -Math.PI * 0.73, 96, 64, { back: true, mark: m === 'krone' });
  petal(v, c, 114, 140, -Math.PI * 0.27, 96, 64, { back: true, mark: m === 'krone' });
  sepal(v, c, 90, 142, 62, 182, { back: true, mark: m === 'kelch', width: 7 });
  sepal(v, c, 110, 142, 138, 182, { back: true, mark: m === 'kelch', width: 7 });
  sepal(v, c, 92, 140, 76, 188, { back: true, mark: m === 'kelch', width: 5 });
  for (const [x0, y0, x1, y1] of STAMENS_BACK) stamen(v, c, x0, y0, x1, y1, { size: 0.82, markFaden: m === 'faden', markBeutel: m === 'beutel' });
  // Innenraum des Blütenbechers
  g.beginPath();
  g.moveTo(74, 140);
  g.bezierCurveTo(76, 176, 86, 190, 100, 190);
  g.bezierCurveTo(114, 190, 124, 176, 126, 140);
  g.quadraticCurveTo(100, 132, 74, 140);
  g.fillStyle = shade(g, 0, 132, 0, 190, c.cupIn, c.cupDark);
  g.fill();
  // Fruchtknoten mit Höhle und Samenanlage
  const ovary = () => {
    g.beginPath();
    g.moveTo(100, 128);
    g.bezierCurveTo(116, 132, 121, 146, 119, 160);
    g.bezierCurveTo(117, 176, 108, 184, 100, 184);
    g.bezierCurveTo(92, 184, 83, 176, 81, 160);
    g.bezierCurveTo(79, 146, 84, 132, 100, 128);
    g.closePath();
  };
  ovary();
  g.fillStyle = shade(g, 82, 130, 120, 184, mixColor(c.ovary, '#ffffff', 0.25), mixColor(c.ovary, '#000000', 0.18));
  g.fill();
  g.strokeStyle = m === 'knoten' ? v.th.series[0]! : c.cupDark;
  g.lineWidth = m === 'knoten' ? 3.5 : 1.4;
  g.stroke();
  oval(g, 100, 162, 11.5, 17, mixColor(c.flesh, '#000000', 0.08), c.cupDark, 1);
  // Stielchen und Samenanlage
  stroke(g, () => {
    g.moveTo(92, 174);
    g.quadraticCurveTo(95, 172, 98, 170);
  }, c.cupDark, 3);
  oval(g, 101, 163, 7.2, 10.5, shade(g, 94, 154, 108, 174, mixColor(c.ovule, '#ffffff', 0.4), c.ovule), m === 'anlage' ? v.th.series[0]! : c.ovuleEdge, m === 'anlage' ? 3 : 1.3);
  // Eizelle und Öffnung der Samenanlage
  oval(g, 101, 157.5, 2.2, 2.6, v.th.series[4]!);
  // Griffel und Narbe
  const styleBody = () => {
    g.moveTo(97, 132);
    g.bezierCurveTo(97, 110, 98, 88, 97.5, 66);
    g.lineTo(102.5, 66);
    g.bezierCurveTo(102, 88, 103, 110, 103, 132);
    g.closePath();
  };
  g.beginPath();
  styleBody();
  g.fillStyle = shade(g, 96, 0, 104, 0, mixColor(c.style, '#ffffff', 0.3), mixColor(c.style, '#000000', 0.15));
  g.fill();
  g.strokeStyle = m === 'griffel' ? v.th.series[0]! : c.cupDark;
  g.lineWidth = m === 'griffel' ? 3 : 1;
  g.stroke();
  g.beginPath();
  g.moveTo(94, 66);
  g.bezierCurveTo(88, 62, 90, 53, 96, 55);
  g.bezierCurveTo(98, 49, 104, 49, 105, 55);
  g.bezierCurveTo(112, 53, 112, 63, 106, 66);
  g.closePath();
  g.fillStyle = shade(g, 0, 50, 0, 68, mixColor(c.stigma, '#ffffff', 0.3), mixColor(c.stigma, '#000000', 0.12));
  g.fill();
  g.strokeStyle = m === 'narbe' ? v.th.series[0]! : c.antherEdge;
  g.lineWidth = m === 'narbe' ? 3 : 1.1;
  g.stroke();
  for (const [dx, dy] of [[-5, -1], [0, -4], [5, -1], [-1, 3], [4, 3]] as const) oval(g, 100 + dx, 59 + dy, 1, 1, c.antherEdge);
  // Schnittflächen des Bechers
  for (const s of [-1, 1]) {
    const X = (x: number) => 100 + s * (x - 100);
    g.beginPath();
    g.moveTo(X(68), 137);
    g.bezierCurveTo(X(68), 176, X(82), 196, X(100.6), 197);
    g.lineTo(X(100.6), 189);
    g.bezierCurveTo(X(88), 189, X(78), 172, X(77), 139);
    g.quadraticCurveTo(X(72), 134, X(68), 137);
    g.closePath();
    g.fillStyle = shade(g, X(66), 0, X(100), 0, c.cup, c.flesh);
    g.fill();
    g.strokeStyle = m === 'becher' ? v.th.series[0]! : c.cupDark;
    g.lineWidth = m === 'becher' ? 3.2 : 1.4;
    g.stroke();
  }
  for (const [x0, y0, x1, y1] of STAMENS_FRONT) stamen(v, c, x0, y0, x1, y1, { markFaden: m === 'faden', markBeutel: m === 'beutel' });
  // vordere Kron- und Kelchblätter (angeschnitten)
  petal(v, c, 72, 139, -Math.PI * 0.79, 76, 50, { mark: m === 'krone' });
  petal(v, c, 128, 139, -Math.PI * 0.21, 76, 50, { mark: m === 'krone' });
  sepal(v, c, 71, 143, 30, 166, { mark: m === 'kelch' });
  sepal(v, c, 129, 143, 170, 166, { mark: m === 'kelch' });
  g.restore();
}

/** Blüte schräg von vorn: fünf Kronblätter, viele Staubblätter, Narbe in der Mitte */
export function drawBlossom(v: PanelView, x: number, y: number, R: number, o: { pollen?: number; rot?: number; squash?: number } = {}): void {
  const g = v.g;
  const c = colors(v);
  g.save();
  g.translate(x, y);
  g.scale(1, o.squash ?? 0.82);
  const rot = o.rot ?? 0;
  for (let i = 0; i < 5; i++) sepal(v, c, 0, 0, Math.cos(rot + i * 1.2566 + 0.63) * R * 0.95, Math.sin(rot + i * 1.2566 + 0.63) * R * 0.95, { width: R * 0.12 });
  for (let i = 0; i < 5; i++) petal(v, c, 0, 0, rot + i * 1.2566 - Math.PI / 2, R, R * 0.9);
  oval(g, 0, 0, R * 0.19, R * 0.19, c.cup, c.cupDark, 1);
  for (let i = 0; i < 20; i++) {
    const a = rot + i * 2.399;
    const d = R * (0.34 + 0.24 * ((i * 7) % 5) / 5);
    stroke(g, () => {
      g.moveTo(Math.cos(a) * R * 0.1, Math.sin(a) * R * 0.1);
      g.quadraticCurveTo(Math.cos(a) * d * 0.5, Math.sin(a) * d * 0.5 - R * 0.06, Math.cos(a) * d, Math.sin(a) * d);
    }, c.filament, Math.max(0.8, R * 0.018));
    oval(g, Math.cos(a) * d, Math.sin(a) * d, R * 0.046, R * 0.036, c.anther, c.antherEdge, 0.6, a);
  }
  oval(g, 0, 0, R * 0.085, R * 0.085, c.stigma, c.antherEdge, 1);
  for (let i = 0; i < (o.pollen ?? 0); i++) oval(g, Math.cos(i * 2.4) * R * 0.05 * (1 + (i % 3) * 0.3), Math.sin(i * 2.4) * R * 0.05 * (1 + (i % 2) * 0.4), R * 0.025, R * 0.025, c.pollen, c.antherEdge, 0.6);
  g.restore();
}

/** Pollenkorn mit Poren */
export function pollenGrain(v: PanelView, x: number, y: number, r: number): void {
  const c = colors(v);
  drawSphere(v.g, x, y, r, c.pollen, { dark: v.th.dark });
  for (let i = 0; i < 3; i++) oval(v.g, x + Math.cos(i * 2.1 + 0.4) * r * 0.55, y + Math.sin(i * 2.1 + 0.4) * r * 0.55, r * 0.14, r * 0.14, c.antherEdge);
}

/**
 * Honigbiene von der Seite, Kopf nach rechts, Mitte bei (x, y), Länge ≈ 100 · s:
 * Haarkleid, sechs Beine, zwei Flügelpaare.
 */
export function drawBee(v: PanelView, x: number, y: number, s: number, o: { flap?: number; pollen?: number; dir?: number } = {}): void {
  const g = v.g;
  const c = colors(v);
  const dir = o.dir ?? 1;
  const img = v.image('bee');
  g.save();
  g.translate(x, y);
  g.scale(s * dir, s);
  if (img) {
    const w = 110;
    const h = (w * img.height) / img.width;
    g.drawImage(img, -w / 2, -h / 2, w, h);
  } else {
    const flap = o.flap ?? 0;
    const hair = v.th.dark ? '#e2bb6c' : '#b98b36';
    const dark = '#2c2117';
    const legCol = v.th.dark ? '#4a382a' : '#241a10';
    // Beine hinten (blasser)
    const legs = (near: boolean) => {
      const roots: [number, number, number, number, number, number][] = [
        [12, 8, 22, 20, 30, 29],
        [2, 11, 0, 25, 8, 34],
        [-8, 10, -24, 22, -26, 36],
      ];
      for (const [x0, y0, x1, y1, x2, y2] of roots) {
        const off = near ? 0 : 5;
        stroke(g, () => {
          g.moveTo(x0 + off, y0);
          g.lineTo(x1 + off, y1 - off * 0.3);
          g.lineTo(x2 + off, y2 - off * 0.6);
          g.lineTo(x2 + off + 4, y2 - off * 0.6 + 1);
        }, near ? legCol : mixColor(legCol, v.th.dark ? '#000000' : '#ffffff', 0.35), near ? 3 : 2.4);
      }
    };
    legs(false);
    // Flügel hinten
    const wing = (ax: number, ay: number, len: number, wid: number, ang: number, alpha: number) => {
      g.save();
      g.translate(ax, ay);
      g.rotate(ang);
      oval(g, -len / 2, 0, len / 2, wid / 2, `rgba(205,228,255,${alpha})`, v.th.dark ? 'rgba(220,235,255,0.75)' : 'rgba(70,95,130,0.7)', 0.8);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-len * 0.5, -wid * 0.2, -len * 0.92, -wid * 0.05);
      g.moveTo(-len * 0.2, 0);
      g.quadraticCurveTo(-len * 0.5, wid * 0.2, -len * 0.75, wid * 0.22);
      g.strokeStyle = v.th.dark ? 'rgba(220,235,255,0.55)' : 'rgba(70,95,130,0.5)';
      g.lineWidth = 0.6;
      g.stroke();
      g.restore();
    };
    wing(4, -10, 56, 17, 0.55 - flap * 0.45, 0.35);
    wing(-1, -9, 36, 12, 0.2 - flap * 0.4, 0.35);
    // Hinterleib mit Bändern
    g.save();
    g.translate(-26, 4);
    g.rotate(0.16);
    oval(g, 0, 0, 25, 17, shade(g, 0, -17, 0, 17, '#d88f22', '#8a4d0c'));
    g.beginPath();
    g.ellipse(0, 0, 25, 17, 0, 0, Math.PI * 2);
    g.clip();
    for (const bx of [-18, -7, 4]) {
      g.beginPath();
      g.ellipse(bx, 0, 3.6, 19, 0, 0, Math.PI * 2);
      g.fillStyle = dark;
      g.fill();
    }
    oval(g, -4, -10, 16, 5, 'rgba(255,240,200,0.28)');
    g.restore();
    // feine Haare am Hinterleib
    for (let i = 0; i < 40; i++) {
      const a = Math.PI * (0.55 + (i / 40) * 1.9);
      const bx = -26 + Math.cos(a) * 24;
      const by = 4 + Math.sin(a) * 16.5;
      stroke(g, () => {
        g.moveTo(bx, by);
        g.lineTo(bx + Math.cos(a - 0.45) * 3.4, by + Math.sin(a - 0.45) * 3.4);
      }, hair, 0.7);
    }
    // Brust mit dichtem Pelz
    oval(g, 6, 0, 17, 15, shade(g, 0, -15, 0, 15, '#b0802c', '#59390f'));
    for (let i = 0; i < 90; i++) {
      const a = i * 2.399;
      const d = Math.sqrt(i / 90);
      const bx = 6 + Math.cos(a) * 16 * d;
      const by = Math.sin(a) * 14 * d;
      stroke(g, () => {
        g.moveTo(bx, by);
        g.lineTo(bx + Math.cos(a) * 4.6, by + Math.sin(a) * 4.6 - 1);
      }, i % 3 ? hair : '#eed493', 0.8);
    }
    // Kopf, Auge, Fühler, Rüssel
    oval(g, 26, 2, 11, 12.5, shade(g, 18, -8, 34, 14, '#4a3822', '#1d150c'), undefined, 1, 0.25);
    oval(g, 29, 0, 4.8, 8.4, shade(g, 26, -8, 34, 8, '#6a5a70', '#120c14'), undefined, 1, 0.3);
    oval(g, 27.4, -3.6, 1.4, 2.4, 'rgba(255,255,255,0.55)', undefined, 1, 0.3);
    for (const [ex, ey] of [[50, -14], [46, -20]] as const) {
      stroke(g, () => {
        g.moveTo(30, -8);
        g.lineTo(38, ey);
        g.lineTo(ex, ey + 8);
      }, legCol, 1.6);
    }
    stroke(g, () => {
      g.moveTo(31, 12);
      g.quadraticCurveTo(38, 20, 35, 30);
    }, legCol, 2);
    legs(true);
    // Flügel vorn
    wing(8, -12, 60, 19, 0.3 - flap * 0.55, 0.5);
    wing(3, -10, 40, 13, -0.02 - flap * 0.45, 0.5);
    // Pollenhöschen am Hinterbein
    if ((o.pollen ?? 0) > 0) oval(g, -20, 22, 4.5, 6.5, shade(g, -24, 16, -16, 30, '#ffd858', '#d38d00'), c.antherEdge, 0.7, 0.3);
  }
  // Pollenkörner im Haarkleid
  const spots: [number, number][] = [[2, 9], [10, 6], [-4, 3], [14, -2], [-14, 9], [7, 12], [-22, 12], [21, 9], [-2, -6], [-30, 14], [0, 14], [12, 11]];
  for (let i = 0; i < Math.min(o.pollen ?? 0, spots.length); i++) oval(g, spots[i]![0], spots[i]![1], 2.1, 2.1, c.pollen, c.antherEdge, 0.5);
  g.restore();
}

/** Kirsche mit Glanz; `tone` 0 grün … 1 reif */
export function drawCherry(v: PanelView, x: number, y: number, r: number, tone: number): void {
  const g = v.g;
  const c = colors(v);
  const col = tone < 0.5 ? mixColor(c.cherryGreen, c.cherryYellow, tone * 2) : mixColor(c.cherryYellow, c.cherry, (tone - 0.5) * 2);
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.1);
  gr.addColorStop(0, mixColor(col, '#ffffff', 0.5));
  gr.addColorStop(0.35, col);
  gr.addColorStop(1, mixColor(col, '#000000', 0.45));
  g.beginPath();
  g.moveTo(x, y - r * 0.86);
  g.bezierCurveTo(x + r * 0.45, y - r * 1.12, x + r * 1.1, y - r * 0.7, x + r, y + r * 0.04);
  g.bezierCurveTo(x + r * 0.92, y + r * 0.72, x + r * 0.45, y + r, x, y + r * 0.95);
  g.bezierCurveTo(x - r * 0.45, y + r, x - r * 0.92, y + r * 0.72, x - r, y + r * 0.04);
  g.bezierCurveTo(x - r * 1.1, y - r * 0.7, x - r * 0.45, y - r * 1.12, x, y - r * 0.86);
  g.fillStyle = gr;
  g.fill();
  stroke(g, () => {
    g.moveTo(x, y - r * 0.82);
    g.quadraticCurveTo(x - r * 0.18, y, x - r * 0.02, y + r * 0.9);
  }, withAlpha(mixColor(col, '#000000', 0.5), 0.55), Math.max(0.8, r * 0.035));
  oval(g, x - r * 0.42, y - r * 0.38, r * 0.2, r * 0.12, 'rgba(255,255,255,0.6)', undefined, 1, -0.6);
}

/** Laubblatt (Kirsche) von Ansatz (x, y) in Richtung `angle` */
export function leafShape(v: PanelView, x: number, y: number, angle: number, len: number, o: { color?: string; dark?: string; width?: number } = {}): void {
  const g = v.g;
  const c = colors(v);
  const wid = len * (o.width ?? 0.46);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(len * 0.2, -wid * 0.75, len * 0.65, -wid * 0.65, len, 0);
  g.bezierCurveTo(len * 0.65, wid * 0.65, len * 0.2, wid * 0.75, 0, 0);
  g.fillStyle = shade(g, 0, -wid / 2, 0, wid / 2, o.color ?? c.leaf, o.dark ?? c.leafDark);
  g.fill();
  stroke(g, () => {
    g.moveTo(0, 0);
    g.lineTo(len * 0.92, 0);
    for (let i = 1; i < 5; i++) {
      g.moveTo(len * i * 0.18, 0);
      g.lineTo(len * (i * 0.18 + 0.14), -wid * 0.26);
      g.moveTo(len * i * 0.18, 0);
      g.lineTo(len * (i * 0.18 + 0.14), wid * 0.26);
    }
  }, 'rgba(235,250,200,0.45)', Math.max(0.6, len * 0.012));
  g.restore();
}

/** Bohnensamen (nierenförmig) mit Nabel */
export function beanSeed(v: PanelView, x: number, y: number, w: number, h: number, rot: number, o: { alpha?: number } = {}): void {
  const g = v.g;
  const dark = v.th.dark;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.beginPath();
  g.moveTo(-w / 2, 0);
  g.bezierCurveTo(-w / 2, -h * 0.72, w / 2, -h * 0.72, w / 2, 0);
  g.bezierCurveTo(w / 2, h * 0.72, w * 0.14, h * 0.34, 0, h * 0.34);
  g.bezierCurveTo(-w * 0.14, h * 0.34, -w / 2, h * 0.72, -w / 2, 0);
  g.closePath();
  g.fillStyle = shade(g, 0, -h / 2, 0, h / 2, dark ? '#c9875a' : '#b9683c', dark ? '#7b4022' : '#6e2f16');
  g.fill();
  g.strokeStyle = dark ? '#e0a67c' : '#4f1f0c';
  g.lineWidth = 1;
  g.stroke();
  oval(g, 0, h * 0.27, w * 0.17, h * 0.07, '#f3e6c4');
  oval(g, -w * 0.16, -h * 0.28, w * 0.14, h * 0.09, 'rgba(255,255,255,0.35)', undefined, 1, -0.3);
  g.restore();
}

/** Wassertropfen als Zeichen */
export function drop(g: G, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.moveTo(x, y - r * 1.4);
  g.bezierCurveTo(x + r * 0.5, y - r * 0.5, x + r, y, x + r, y + r * 0.2);
  g.arc(x, y + r * 0.2, r, 0, Math.PI);
  g.bezierCurveTo(x - r, y, x - r * 0.5, y - r * 0.5, x, y - r * 1.4);
  g.fillStyle = color;
  g.fill();
}

/** Schild mit Text (Pille) */
/**
 * Foto auf einer kleinen Karte mit Bildunterschrift. `crop` ist der Ausschnitt mit dem
 * Motiv (x0, y0, x1, y1 als Anteile). Ohne Foto erscheint nichts, die Zeichnung genügt.
 */
export function photoCard(v: PanelView, key: string, r: Rect, caption: string, crop: readonly [number, number, number, number]): void {
  const img = v.image(key);
  if (!img || r.w < 80 || r.h < 70) return;
  const g = v.g;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.dark ? '#0f1620' : '#ffffff', 0.88);
  g.fill();
  g.strokeStyle = withAlpha(v.th.muted, 0.35);
  g.lineWidth = 1.2;
  g.stroke();
  const sx = crop[0] * img.width;
  const sy = crop[1] * img.height;
  const sw = (crop[2] - crop[0]) * img.width;
  const sh = (crop[3] - crop[1]) * img.height;
  const room = r.h - 26;
  const k = Math.min((r.w - 12) / sw, room / sh);
  g.drawImage(img, sx, sy, sw, sh, r.x + (r.w - sw * k) / 2, r.y + 6 + (room - sh * k) / 2, sw * k, sh * k);
  label(v, caption, r.x + r.w / 2, r.y + r.h - 10, { size: fit(v, caption, 11.5, r.w - 8), align: 'center', color: v.th.muted });
}

export function pill(v: PanelView, r: Rect, fill: string, border?: string): void {
  roundRect(v.g, r.x, r.y, r.w, r.h, r.h / 2);
  v.g.fillStyle = fill;
  v.g.fill();
  if (border) {
    v.g.strokeStyle = border;
    v.g.lineWidth = 1.2;
    v.g.stroke();
  }
}
