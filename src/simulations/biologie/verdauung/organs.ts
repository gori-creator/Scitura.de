/**
 * Oberkörper mit Verdauungsorganen (Ansicht von vorn, ohne Person). Gezeichnet in
 * einem Entwurfsraum von 200 × 352; links im Bild ist rechts aus Sicht der Person.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import type { StationId } from './model';

export const BODY = { w: 200, h: 352 };

export type OrganId = StationId | 'leber' | 'galle' | 'pankreas' | 'blind';

export interface Placed {
  x: number;
  y: number;
  s: number;
}
export const fitBody = (r: Rect): Placed => {
  const s = Math.min(r.w / BODY.w, r.h / BODY.h);
  return { x: r.x + (r.w - BODY.w * s) / 2, y: r.y + (r.h - BODY.h * s) / 2, s };
};
export const at = (p: Placed, x: number, y: number): { x: number; y: number } => ({ x: p.x + x * p.s, y: p.y + y * p.s });

type Pt = readonly [number, number];
/** Bezierstücke: Start, zwei Stützpunkte, Ende */
type Seg = readonly [Pt, Pt, Pt, Pt];

/** Weg des Bissens je Station */
const WAY: Record<StationId, readonly Seg[]> = {
  mund: [[[91, 48], [96, 47], [100, 50], [100, 58]]],
  speiseroehre: [[[100, 58], [101, 92], [99, 128], [105, 152]], [[105, 152], [107, 158], [110, 160], [114, 164]]],
  magen: [[[114, 164], [130, 152], [152, 166], [146, 186]], [[146, 186], [140, 208], [118, 214], [97, 211]]],
  zwoelf: [[[97, 211], [82, 206], [73, 214], [74, 226]], [[74, 226], [74, 242], [86, 246], [100, 243]], [[100, 243], [108, 241], [112, 242], [116, 248]]],
  duenndarm: [
    [[116, 248], [134, 250], [138, 264], [122, 266]],
    [[122, 266], [104, 268], [88, 260], [74, 265]],
    [[74, 265], [64, 270], [68, 280], [84, 278]],
    [[84, 278], [102, 275], [128, 274], [134, 280]],
    [[134, 280], [142, 290], [126, 294], [110, 290]],
    [[110, 290], [92, 286], [72, 285], [74, 294]],
    [[74, 294], [76, 304], [104, 296], [112, 298]],
    [[112, 298], [124, 300], [92, 308], [64, 299]],
  ],
  dickdarm: [
    [[57, 300], [55, 285], [54, 270], [54, 258]],
    [[54, 258], [54, 238], [70, 252], [100, 256]],
    [[100, 256], [128, 260], [134, 236], [146, 240]],
    [[146, 240], [156, 246], [150, 264], [150, 282]],
    [[150, 282], [150, 308], [138, 310], [124, 310]],
    [[124, 310], [110, 310], [100, 312], [100, 322]],
  ],
  enddarm: [[[100, 322], [100, 330], [100, 336], [100, 345]]],
};

const bez = (s: Seg, t: number): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0]! * s[0][0] + k[1]! * s[1][0] + k[2]! * s[2][0] + k[3]! * s[3][0], k[0]! * s[0][1] + k[1]! * s[1][1] + k[2]! * s[2][1] + k[3]! * s[3][1]];
};

/** Punkt auf dem Weg einer Station, f = 0 … 1 nach Bogenlänge (Entwurfsraum) */
export function wayPoint(id: StationId, f: number): { x: number; y: number } {
  const pts: Pt[] = [];
  for (const s of WAY[id]) for (let i = 0; i <= 24; i++) pts.push(bez(s, i / 24));
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const want = Math.max(0, Math.min(1, f)) * len[len.length - 1]!;
  let i = 1;
  while (i < pts.length - 1 && len[i]! < want) i++;
  const d = len[i]! - len[i - 1]!;
  const t = d > 0 ? (want - len[i - 1]!) / d : 0;
  return { x: pts[i - 1]![0] + (pts[i]![0] - pts[i - 1]![0]) * t, y: pts[i - 1]![1] + (pts[i]![1] - pts[i - 1]![1]) * t };
}

export function organColors(v: PanelView) {
  const [, red, green, orange, violet] = v.th.series as unknown as [string, string, string, string, string];
  const dark = v.th.dark;
  const soft = (c: string, k: number) => mixColor(c, dark ? '#10161f' : '#ffffff', dark ? k * 0.45 : k);
  return {
    skin: mixColor(orange, dark ? '#10161f' : '#ffffff', dark ? 0.82 : 0.86),
    skinEdge: withAlpha(mixColor(orange, dark ? '#ffffff' : '#000000', 0.35), 0.55),
    liver: mixColor(red, '#3a1c10', dark ? 0.52 : 0.42),
    gall: soft(green, 0.05),
    stomach: soft(red, 0.42),
    pancreas: soft(orange, 0.3),
    gullet: soft(red, 0.55),
    small: soft(mixColor(red, orange, 0.55), 0.38),
    large: soft(mixColor(violet, red, 0.6), 0.45),
    mouth: mixColor(red, '#2a0b0b', 0.45),
    edge: dark ? 'rgba(255,255,255,0.55)' : 'rgba(40,20,10,0.55)',
    duct: green,
    food: mixColor(orange, '#5a3300', 0.15),
  };
}

function tube(g: CanvasRenderingContext2D, segs: readonly Seg[], width: number, fill: string, edge: string): void {
  g.beginPath();
  g.moveTo(segs[0]![0][0], segs[0]![0][1]);
  for (const s of segs) g.bezierCurveTo(s[1][0], s[1][1], s[2][0], s[2][1], s[3][0], s[3][1]);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = edge;
  g.lineWidth = width + 2;
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = width;
  g.stroke();
}

function shape(g: CanvasRenderingContext2D, d: () => void, fill: string, edge: string): void {
  g.beginPath();
  d();
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 1.2;
  g.stroke();
}

export interface BodyOptions {
  /** hervorgehobenes Organ */
  mark?: OrganId;
}

export function drawBody(v: PanelView, p: Placed, o: BodyOptions = {}): void {
  const g = v.g;
  const c = organColors(v);
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  const alpha = (id: OrganId) => (o.mark && o.mark !== id ? 0.42 : 1);
  const paint = (id: OrganId, draw: () => void) => {
    g.save();
    g.globalAlpha = alpha(id);
    if (o.mark === id) {
      g.shadowColor = v.th.series[0]!;
      g.shadowBlur = 16 * p.s;
    }
    draw();
    g.restore();
  };

  // Umriss: Kopf, Hals, Schultern, Rumpf
  const body = () => {
    g.moveTo(84, 62);
    g.bezierCurveTo(84, 76, 82, 80, 64, 86);
    g.bezierCurveTo(30, 94, 18, 108, 18, 150);
    g.bezierCurveTo(18, 196, 38, 220, 40, 248);
    g.bezierCurveTo(40, 274, 30, 302, 30, 350);
    g.lineTo(170, 350);
    g.bezierCurveTo(170, 302, 160, 274, 160, 248);
    g.bezierCurveTo(162, 220, 182, 196, 182, 150);
    g.bezierCurveTo(182, 108, 170, 94, 136, 86);
    g.bezierCurveTo(118, 80, 116, 76, 116, 62);
  };
  g.save();
  g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(30,20,10,0.16)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 4;
  shape(g, body, c.skin, c.skinEdge);
  g.restore();
  g.beginPath();
  g.ellipse(100, 34, 29, 32, 0, 0, Math.PI * 2);
  g.fillStyle = c.skin;
  g.fill();
  g.strokeStyle = c.skinEdge;
  g.lineWidth = 1.2;
  g.stroke();
  // Zwerchfell als zarte Kuppel
  g.save();
  g.setLineDash([3, 3]);
  g.strokeStyle = withAlpha(c.edge.startsWith('rgba') ? v.th.muted : c.edge, 0.6);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(30, 178);
  g.bezierCurveTo(50, 138, 90, 140, 100, 154);
  g.bezierCurveTo(112, 142, 150, 138, 170, 176);
  g.stroke();
  g.restore();

  // Mundhöhle mit Zähnen und Zunge
  paint('mund', () => {
    shape(g, () => g.ellipse(97, 48, 14, 8, 0, 0, Math.PI * 2), c.mouth, c.edge);
    g.fillStyle = v.th.dark ? '#dfe4ec' : '#ffffff';
    for (let i = 0; i < 5; i++) {
      g.fillRect(86.5 + i * 4.4, 41.6, 3.4, 3.4);
      g.fillRect(86.5 + i * 4.4, 51.2, 3.4, 3.4);
    }
    g.fillStyle = mixColor(c.stomach, c.mouth, 0.35);
    g.beginPath();
    g.ellipse(95, 51, 8, 2.6, 0, 0, Math.PI * 2);
    g.fill();
  });
  paint('speiseroehre', () => tube(g, WAY.speiseroehre, 8, c.gullet, c.edge));

  // Bauchspeicheldrüse liegt hinter dem Magen
  const pancreas = () => {
    g.moveTo(82, 228);
    g.bezierCurveTo(90, 212, 106, 222, 122, 214);
    g.bezierCurveTo(140, 206, 152, 192, 166, 196);
    g.bezierCurveTo(172, 204, 160, 208, 150, 214);
    g.bezierCurveTo(132, 228, 112, 236, 94, 238);
    g.bezierCurveTo(84, 240, 80, 234, 82, 228);
  };
  paint('pankreas', () => {
    shape(g, pancreas, c.pancreas, c.edge);
    g.fillStyle = withAlpha('#000000', 0.12);
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.arc(92 + i * 4.6, 232 - i * 2.1 - (i % 2) * 4, 2, 0, Math.PI * 2);
      g.fill();
    }
  });

  // Dünndarm (Schlingen), davor der Dickdarm
  paint('duenndarm', () => tube(g, WAY.duenndarm, 10, c.small, c.edge));
  paint('zwoelf', () => tube(g, WAY.zwoelf, 10, c.small, c.edge));

  paint('dickdarm', () => {
    tube(g, WAY.dickdarm, 17, c.large, c.edge);
    // Haustren: kleine Einschnürungen
    g.strokeStyle = withAlpha('#000000', 0.18);
    g.lineWidth = 1.4;
    for (let i = 1; i < 26; i++) {
      const q = wayPoint('dickdarm', i / 26);
      const q2 = wayPoint('dickdarm', i / 26 + 0.004);
      const n = Math.atan2(q2.y - q.y, q2.x - q.x) + Math.PI / 2;
      g.beginPath();
      g.moveTo(q.x - Math.cos(n) * 8, q.y - Math.sin(n) * 8);
      g.quadraticCurveTo(q.x, q.y, q.x - Math.cos(n) * 3, q.y - Math.sin(n) * 3);
      g.moveTo(q.x + Math.cos(n) * 8, q.y + Math.sin(n) * 8);
      g.lineTo(q.x + Math.cos(n) * 3.5, q.y + Math.sin(n) * 3.5);
      g.stroke();
    }
  });
  // Blinddarm mit Wurmfortsatz
  paint('blind', () => {
    shape(g, () => g.ellipse(57, 303, 10.5, 11, 0, 0, Math.PI * 2), c.large, c.edge);
    tube(g, [[[59, 312], [60, 322], [70, 320], [68, 330]]], 3.6, c.large, c.edge);
  });
  paint('enddarm', () => tube(g, WAY.enddarm, 13, c.large, c.edge));

  paint('magen', () => {
    shape(
      g,
      () => {
        g.moveTo(111, 158);
        g.bezierCurveTo(118, 156, 122, 150, 134, 150);
        g.bezierCurveTo(156, 152, 164, 174, 155, 194);
        g.bezierCurveTo(146, 216, 120, 224, 96, 217);
        g.lineTo(96, 205);
        g.bezierCurveTo(110, 206, 122, 200, 124, 188);
        g.bezierCurveTo(126, 176, 118, 170, 108, 167);
      },
      c.stomach,
      c.edge,
    );
    g.strokeStyle = withAlpha('#000000', 0.14);
    g.lineWidth = 1.3;
    for (const k of [0, 1, 2]) {
      g.beginPath();
      g.moveTo(132 + k * 6, 164 + k * 3);
      g.bezierCurveTo(150 + k * 2, 186, 138, 204 - k * 3, 108 + k * 4, 213 - k * 2);
      g.stroke();
    }
  });
  // Umriss der Bauchspeicheldrüse, wo der Magen sie verdeckt
  g.save();
  g.globalAlpha = alpha('pankreas');
  g.setLineDash([3, 2.5]);
  g.strokeStyle = c.edge;
  g.lineWidth = 1.1;
  g.beginPath();
  pancreas();
  g.stroke();
  g.restore();

  // Leber (im Bild links) und Gallenblase
  paint('leber', () => {
    shape(
      g,
      () => {
        g.moveTo(42, 180);
        g.bezierCurveTo(40, 156, 66, 148, 90, 154);
        g.bezierCurveTo(108, 158, 126, 158, 134, 168);
        g.bezierCurveTo(120, 176, 108, 178, 98, 188);
        g.bezierCurveTo(84, 202, 60, 208, 48, 198);
        g.bezierCurveTo(44, 194, 42, 188, 42, 180);
      },
      c.liver,
      c.edge,
    );
    g.strokeStyle = withAlpha('#ffffff', 0.22);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(50, 172);
    g.bezierCurveTo(60, 160, 78, 158, 92, 163);
    g.stroke();
  });
  paint('galle', () => {
    g.strokeStyle = c.duct;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(70, 182);
    g.quadraticCurveTo(84, 196, 80, 206);
    g.quadraticCurveTo(76, 214, 74, 228);
    g.moveTo(82, 196);
    g.lineTo(80, 207);
    g.stroke();
    shape(g, () => g.ellipse(84, 199, 6.5, 11, 0.55, 0, Math.PI * 2), c.gall, c.edge);
  });
  // Gang der Bauchspeicheldrüse in den Zwölffingerdarm
  g.save();
  g.globalAlpha = alpha('pankreas');
  g.strokeStyle = mixColor(c.pancreas, '#000000', 0.3);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(150, 202);
  g.bezierCurveTo(125, 222, 100, 236, 76, 230);
  g.stroke();
  g.restore();
  g.restore();
}

/** Bissen (Speisebrei) an einer Stelle des Wegs */
export function drawBite(v: PanelView, p: Placed, id: StationId, f: number): void {
  const g = v.g;
  const q = at(p, wayPoint(id, f).x, wayPoint(id, f).y);
  const c = organColors(v);
  const soft = id === 'mund' || id === 'speiseroehre' ? 1 : 0.85;
  const rad = (id === 'dickdarm' || id === 'enddarm' ? 4.6 : 5.6) * p.s * soft;
  g.save();
  g.shadowColor = v.th.dark ? '#000000' : 'rgba(0,0,0,0.45)';
  g.shadowBlur = 8;
  g.beginPath();
  g.ellipse(q.x, q.y, rad, rad * 0.85, 0, 0, Math.PI * 2);
  g.fillStyle = id === 'dickdarm' || id === 'enddarm' ? mixColor(c.food, '#3a2000', 0.45) : c.food;
  g.fill();
  g.restore();
  g.beginPath();
  g.ellipse(q.x, q.y, rad, rad * 0.85, 0, 0, Math.PI * 2);
  g.strokeStyle = v.th.dark ? '#ffffff' : '#ffffff';
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.ellipse(q.x, q.y, rad + 5 + 2 * Math.sin(v.time * 4), rad + 5 + 2 * Math.sin(v.time * 4), 0, 0, Math.PI * 2);
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.75);
  g.lineWidth = 2;
  g.stroke();
}
