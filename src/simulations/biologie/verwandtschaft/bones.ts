/**
 * Vordergliedmaßen als Knochenzeichnung mit angedeutetem Körperumriss. Die Farbe
 * jeder Knochenart ist bei allen Tieren gleich. Alle Zeichnungen laufen von der
 * Schulter (oben) zu den Fingern (unten), Mensch mit dem Daumen nach links.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import type { PanelView } from '../../../sim-core/bio';
import type { Bone } from './model';
import type { Point } from './tree';

export type LimbId = 'mensch' | 'hund' | 'wal' | 'fledermaus' | 'vogel';
const BONE_SERIES: Record<Bone, number> = { oberarm: 0, elle: 4, speiche: 2, wurzel: 3, mittel: 1, finger: 5 };
export const boneColor = (v: PanelView, b: Bone): string => v.th.series[BONE_SERIES[b]]!;

/** Langer Knochen (mit verdickten Enden) oder kleiner Knochen (rx = ry) */
type Seg = readonly [Bone, number, number, number, number, number];

interface Limb {
  w: number;
  h: number;
  /** Körperumriss */
  outline: string;
  bones: readonly Seg[];
  /** Krallen: x, y, Richtung (Grad) */
  claws?: readonly (readonly [number, number, number])[];
  /** Schmuck unter den Knochen (Federn, Flughaut) */
  under?: (v: PanelView) => void;
}

const stones = (list: readonly (readonly [number, number, number])[]): Seg[] => list.map(([x, y, r]) => ['wurzel', x, y, x, y, r * 2] as const);

/** Fingerglieder entlang einer Punktfolge, mit kleinem Spalt an jedem Gelenk */
function chainSegs(bone: Bone, pts: readonly (readonly [number, number])[], w: number, taper = 0.86): Seg[] {
  const out: Seg[] = [];
  let width = w;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i]!;
    const [bx, by] = pts[i + 1]!;
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const gap = Math.min(1.6, len * 0.14);
    const ux = ((bx - ax) / len) * gap;
    const uy = ((by - ay) / len) * gap;
    out.push([bone, ax + ux, ay + uy, bx - ux, by - uy, width]);
    width *= taper;
  }
  return out;
}

/** gleich lange Glieder von (x, y) in Richtung Winkel (Grad, 90 = nach unten), leicht gebogen */
function rays(x: number, y: number, n: number, len: number, angle: number, bend: number): (readonly [number, number])[] {
  const pts: [number, number][] = [[x, y]];
  let a = angle;
  for (let i = 0; i < n; i++) {
    const last = pts[pts.length - 1]!;
    pts.push([last[0] + Math.cos((a * Math.PI) / 180) * len, last[1] + Math.sin((a * Math.PI) / 180) * len]);
    a += bend;
  }
  return pts;
}

const MENSCH: Limb = {
  w: 100,
  h: 194,
  outline:
    'M42 2C60 -2 78 8 76 26C74 44 68 58 67 72C70 86 68 100 66 116C66 126 70 134 71 142L78 154C80 158 82 170 78 174C74 176 72 168 70 164L68 160L66 184C66 190 59 190 58 184L55 168L54 189C54 195 45 195 45 189L44 168L41 183C40 189 32 188 32 182L33 160L31 150L24 168C20 174 12 171 15 164L22 148C26 138 30 132 31 124C31 108 32 92 34 76C34 62 34 48 34 36C28 18 30 6 42 2Z',
  bones: [
    ['oberarm', 56, 14, 50, 70, 8.4],
    ['oberarm', 53, 12.5, 57, 14, 10],
    ['speiche', 44, 77, 39, 121, 5.6],
    ['elle', 57, 71, 58, 121, 5],
    ...stones([
      [39, 127, 3],
      [45, 128.5, 3.2],
      [51.5, 128.5, 3.2],
      [58, 127.5, 3],
      [40.5, 133.5, 2.7],
      [46.5, 134.5, 2.8],
      [52.5, 134.5, 2.8],
      [58, 133.5, 2.6],
    ]),
    ...chainSegs('mittel', [[39, 134], [27.5, 149]], 4.6),
    ...chainSegs('finger', [[27.5, 149], [22.5, 158], [19.5, 166]], 4),
    ...chainSegs('mittel', [[43, 138], [39, 158]], 4.2),
    ...chainSegs('finger', [[39, 158], [37.6, 169], [37, 176], [36.6, 182]], 3.6),
    ...chainSegs('mittel', [[49.5, 138], [49.5, 159]], 4.2),
    ...chainSegs('finger', [[49.5, 159], [49.5, 172], [49.5, 181], [49.5, 188]], 3.6),
    ...chainSegs('mittel', [[55.5, 138], [59, 157]], 4),
    ...chainSegs('finger', [[59, 157], [60.6, 169], [61.4, 177], [62, 183]], 3.4),
    ...chainSegs('mittel', [[60.5, 135], [68.5, 152]], 3.8),
    ...chainSegs('finger', [[68.5, 152], [72, 161], [73.8, 167], [75, 172]], 3.1),
  ],
};

const HUND: Limb = {
  w: 110,
  h: 190,
  outline:
    'M66 0C86 6 92 24 82 38C72 52 62 58 60 70C62 90 64 110 66 130C66 142 66 152 72 162C82 168 92 172 92 178C92 183 80 183 68 182C56 183 50 176 50 168C48 156 44 146 42 134C40 118 38 96 34 74C26 62 26 52 34 46C40 36 46 6 66 0Z',
  bones: [
    ['oberarm', 68, 16, 46, 61, 9.5],
    ['oberarm', 68, 15, 72, 13, 10.5],
    ['elle', 34, 57, 41, 68, 9],
    ['elle', 40, 66, 48, 130, 5],
    ['speiche', 49, 68, 57, 128, 6.6],
    ...stones([
      [49.5, 135, 3.6],
      [56.5, 134, 3.8],
      [53, 140.5, 3.2],
      [60, 139.5, 3.2],
    ]),
    ...chainSegs('mittel', [[48, 140], [43, 154]], 3.2),
    ...chainSegs('finger', [[43, 154], [44, 160]], 2.8),
    ...chainSegs('mittel', [[53, 143], [58, 164]], 4),
    ...chainSegs('mittel', [[60, 142], [68, 162]], 4),
    ...chainSegs('finger', [[58, 164], [64, 174], [71, 176], [75, 179]], 3.8),
    ...chainSegs('finger', [[68, 162], [77, 170], [83, 173], [87, 177]], 3.8),
  ],
  claws: [
    [76, 179.5, 25],
    [88, 177.5, 30],
  ],
};

const WAL: Limb = {
  w: 112,
  h: 196,
  outline:
    'M40 0C62 -4 76 8 76 24C76 42 72 52 78 70C86 92 90 108 86 122C80 134 68 146 58 164C48 184 34 198 22 194C14 190 20 172 22 152C24 132 16 118 17 100C18 80 30 66 32 48C32 30 24 8 40 0Z',
  bones: [
    ['oberarm', 54, 17, 52, 45, 14],
    ['oberarm', 53.5, 14, 55.5, 15, 16],
    ['speiche', 44, 54, 37, 84, 12],
    ['elle', 62, 54, 66.5, 83, 10],
    ...stones([
      [33, 94, 4.6],
      [44, 95, 5],
      [55.5, 94.5, 5],
      [66.5, 93, 4.6],
      [39, 104, 4],
      [50, 105, 4.2],
      [61, 103.5, 4],
    ]),
    ...chainSegs('mittel', [[31, 101], [24, 111]], 5.6),
    ...chainSegs('finger', [[24, 111], [21, 119]], 4.6),
    ...chainSegs('mittel', [[39, 110], [36, 123]], 6),
    ...chainSegs('finger', rays(36, 123, 7, 8.8, 97, -1.6), 5.6, 0.91),
    ...chainSegs('mittel', [[50, 111], [50, 126]], 6),
    ...chainSegs('finger', rays(50, 126, 6, 8, 94, 4), 5.6, 0.89),
    ...chainSegs('mittel', [[61, 109], [66, 121]], 5.4),
    ...chainSegs('finger', rays(66, 121, 3, 7.6, 80, 13), 4.8, 0.88),
    ...chainSegs('mittel', [[69, 100], [76, 109]], 4.8),
    ...chainSegs('finger', rays(76, 109, 2, 6.4, 62, 10), 4, 0.88),
  ],
};

const MEMBRANE = 'M42 8L78 62C104 54 136 52 164 62Q138 86 158 126Q128 124 121 154Q98 134 58 160Q48 128 26 106C24 86 14 68 16 50C22 36 32 18 42 8Z';
const FLEDERMAUS: Limb = {
  w: 172,
  h: 168,
  outline: MEMBRANE,
  bones: [
    ['oberarm', 41, 14, 21, 49, 6.4],
    ['oberarm', 41, 13, 43, 11, 9],
    ['elle', 19, 52, 45, 62, 2.4],
    ['speiche', 23, 49, 73, 65, 4.8],
    ...stones([
      [77.5, 65.5, 2.6],
      [80, 70.5, 2.6],
      [75.5, 71.5, 2.3],
    ]),
    ...chainSegs('mittel', [[79, 63], [85, 54]], 2.8),
    ...chainSegs('finger', [[85, 54], [87, 47], [91, 42]], 2.4),
    ...chainSegs('mittel', [[82, 66], [130, 56]], 3),
    ...chainSegs('finger', [[130, 56], [149, 57.5], [164, 62]], 2.3),
    ...chainSegs('mittel', [[83, 69], [122, 91]], 3),
    ...chainSegs('finger', [[122, 91], [143, 108], [158, 126]], 2.4),
    ...chainSegs('mittel', [[81, 72], [107, 107]], 3),
    ...chainSegs('finger', [[107, 107], [118, 134], [121, 154]], 2.4),
    ...chainSegs('mittel', [[77, 73], [76, 112]], 3),
    ...chainSegs('finger', [[76, 112], [69, 140], [58, 160]], 2.4),
  ],
  claws: [[91, 42, -55]],
};

/** Federn des Vogelflügels, hinter den Knochen */
function feathers(v: PanelView): void {
  const g = v.g;
  const feather = (x: number, y: number, len: number, angle: number, wide: number, tone: string): void => {
    g.save();
    g.translate(x, y);
    g.rotate((angle * Math.PI) / 180);
    g.beginPath();
    g.moveTo(0, -wide * 0.5);
    g.bezierCurveTo(len * 0.5, -wide, len * 0.92, -wide * 0.5, len, 0);
    g.bezierCurveTo(len * 0.86, wide * 0.8, len * 0.4, wide * 0.8, 0, wide * 0.5);
    g.closePath();
    g.fillStyle = tone;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.28);
    g.lineWidth = 0.7;
    g.stroke();
    g.beginPath();
    g.moveTo(2, 0);
    g.lineTo(len * 0.88, 0);
    g.stroke();
    g.restore();
  };
  const a = v.th.dark ? '#3a4556' : '#c9cfda';
  const b = v.th.dark ? '#46536a' : '#dde1e9';
  // Armschwingen an der Elle, Handschwingen an der Hand
  for (let i = 0; i < 8; i++) feather(62 + i * 6, 60 - i * 2.3, 54 - i * 0.6, 100 - i * 4.4, 6.5, i % 2 ? a : b);
  for (let i = 0; i < 8; i++) feather(108 + i * 6.6, 41 - i * 1.4, 56 + i * 1.6, 72 - i * 8, 5.6, i % 2 ? a : b);
}

const VOGEL: Limb = {
  w: 212,
  h: 140,
  outline: 'M12 28C20 16 40 24 52 30C70 36 86 30 104 24C124 16 150 14 172 22C164 32 146 44 122 50C100 58 78 68 60 74C40 74 8 46 12 28Z',
  under: feathers,
  bones: [
    ['oberarm', 22, 33, 57, 57, 8],
    ['oberarm', 22, 31, 19, 29, 11],
    ['speiche', 61, 51, 103, 33, 4],
    ['elle', 63, 61, 106, 42, 6.4],
    ...stones([
      [109, 34.5, 3],
      [112, 41, 2.8],
    ]),
    ...chainSegs('mittel', [[113, 32], [142, 27]], 4.6),
    ...chainSegs('mittel', [[115, 40], [142, 32]], 2.6),
    ...chainSegs('finger', [[113, 29], [120, 20], [126, 16]], 2.8),
    ...chainSegs('finger', [[143, 27], [157, 25], [168, 24]], 3.8),
    ...chainSegs('finger', [[143, 32], [152, 30]], 2.6),
  ],
};

export const LIMBS: Record<LimbId, Limb> = { mensch: MENSCH, hund: HUND, wal: WAL, fledermaus: FLEDERMAUS, vogel: VOGEL };

function bone(v: PanelView, s: Seg, color: string, edge: string, grow: number): void {
  const g = v.g;
  const [, ax, ay, bx, by, w] = s;
  const stone = ax === bx && ay === by;
  const path = (extra: number): void => {
    if (stone) {
      g.beginPath();
      g.arc(ax, ay, w / 2 + extra, 0, Math.PI * 2);
      g.fill();
      return;
    }
    // Schaft mit Gelenkköpfen
    g.lineWidth = w * 0.82 + extra * 2;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
    for (const [x, y] of [[ax, ay], [bx, by]] as const) {
      g.beginPath();
      g.arc(x, y, w * 0.56 + extra, 0, Math.PI * 2);
      g.fill();
    }
  };
  g.lineCap = 'round';
  g.fillStyle = edge;
  g.strokeStyle = edge;
  path(0.9 + grow);
  g.fillStyle = color;
  g.strokeStyle = color;
  path(grow);
  if (w < 3) return;
  g.strokeStyle = 'rgba(255,255,255,0.42)';
  g.lineWidth = w * 0.22;
  g.beginPath();
  if (stone) g.arc(ax, ay, w * 0.26, Math.PI * 0.95, Math.PI * 1.6);
  else {
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = ((by - ay) / len) * w * 0.17;
    const ny = (-(bx - ax) / len) * w * 0.17;
    g.moveTo(ax + nx, ay + ny);
    g.lineTo(bx + nx, by + ny);
  }
  g.stroke();
}

/**
 * Gliedmaße in `r` einpassen. `focus` hebt eine Knochenart hervor. Gibt je
 * Knochenart einen Punkt in Bildkoordinaten zurück (für Verbindungslinien).
 */
export function drawLimb(v: PanelView, r: Rect, id: LimbId, focus: Bone | null = null, scale?: number): Map<Bone, Point> {
  const g = v.g;
  const l = LIMBS[id];
  const k = scale ?? Math.min(r.w / l.w, r.h / l.h);
  const ox = r.x + (r.w - l.w * k) / 2;
  const oy = r.y + (r.h - l.h * k) / 2;
  g.save();
  g.translate(ox, oy);
  g.scale(k, k);
  l.under?.(v);
  const body = new Path2D(l.outline);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.11 : 0.075);
  g.fill(body);
  g.strokeStyle = withAlpha(v.th.text, v.th.dark ? 0.42 : 0.34);
  g.lineWidth = 1.1 / Math.max(0.6, k);
  g.lineJoin = 'round';
  g.stroke(body);
  const edge = v.th.dark ? '#05080d' : '#2a3140';
  for (const s of l.bones) {
    const on = focus === s[0];
    const col = boneColor(v, s[0]);
    g.save();
    if (focus && !on) g.globalAlpha = 0.62;
    if (on) {
      g.shadowColor = col;
      g.shadowBlur = 14;
    }
    bone(v, s, on ? mixColor(col, '#ffffff', 0.18) : col, edge, on ? 0.6 : 0);
    g.restore();
  }
  for (const [x, y, a] of l.claws ?? []) {
    g.save();
    g.translate(x, y);
    g.rotate((a * Math.PI) / 180);
    g.beginPath();
    g.moveTo(0, -1.7);
    g.quadraticCurveTo(5, -1.4, 6.5, 2.6);
    g.quadraticCurveTo(3, 1.4, 0, 1.7);
    g.closePath();
    g.fillStyle = v.th.dark ? '#d8d2c4' : '#4b4338';
    g.fill();
    g.restore();
  }
  g.restore();
  const out = new Map<Bone, Point>();
  for (const b of ['oberarm', 'elle', 'speiche', 'wurzel', 'mittel', 'finger'] as const) {
    const list = l.bones.filter((s) => s[0] === b);
    // Mitte eines typischen Vertreters (beim Unterarm der längste, sonst das mittlere Stück)
    const s = b === 'oberarm' ? list[0]! : b === 'elle' ? list[list.length - 1]! : list[Math.floor(list.length / 2)]!;
    out.set(b, { x: ox + ((s[1] + s[3]) / 2) * k, y: oy + ((s[2] + s[4]) / 2) * k });
  }
  return out;
}

/* ---------- Grabbeine ---------- */

/** Vorderfuß des Maulwurfs: kurze kräftige Fingerknochen und ein Sichelbein */
export function drawMoleHand(v: PanelView, r: Rect): void {
  const limb: Limb = {
    w: 110,
    h: 130,
    outline: 'M42 4C62 0 72 10 70 26C92 34 106 58 100 84C98 98 90 100 88 112L80 126C64 134 44 130 30 122C10 106 8 84 16 68C24 52 42 44 42 30C38 18 34 8 42 4Z',
    bones: [
      ['speiche', 48, 10, 46, 34, 11],
      ['elle', 62, 8, 62, 34, 9],
      ...stones([
        [42, 44, 5.5],
        [54, 45, 5.8],
        [66, 44, 5.5],
        [48, 54, 4.8],
        [61, 54, 4.8],
      ]),
      // Sichelbein: zusätzlicher Knochen an der Daumenseite
      ['wurzel', 30, 52, 21, 68, 7],
      ['wurzel', 21, 68, 22, 82, 5],
      ...chainSegs('mittel', [[38, 56], [30, 74]], 8),
      ...chainSegs('finger', [[30, 74], [26, 88], [26, 98]], 7),
      ...chainSegs('mittel', [[47, 60], [42, 80]], 8),
      ...chainSegs('finger', [[42, 80], [40, 94], [40, 107]], 7),
      ...chainSegs('mittel', [[56, 60], [56, 82]], 8),
      ...chainSegs('finger', [[56, 82], [56, 98], [57, 112]], 7),
      ...chainSegs('mittel', [[64, 58], [70, 79]], 8),
      ...chainSegs('finger', [[70, 79], [72, 94], [74, 106]], 7),
      ...chainSegs('mittel', [[70, 50], [81, 66]], 8),
      ...chainSegs('finger', [[81, 66], [86, 80], [89, 92]], 7),
    ],
    claws: [
      [26, 99, 100],
      [40, 108, 92],
      [57, 113, 88],
      [74, 107, 78],
      [89, 93, 68],
    ],
  };
  drawShape(v, r, limb);
}

function drawShape(v: PanelView, r: Rect, l: Limb): void {
  const g = v.g;
  const k = Math.min(r.w / l.w, r.h / l.h);
  g.save();
  g.translate(r.x + (r.w - l.w * k) / 2, r.y + (r.h - l.h * k) / 2);
  g.scale(k, k);
  const body = new Path2D(l.outline);
  g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.16 : 0.12);
  g.fill(body);
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.1 / Math.max(0.6, k);
  g.stroke(body);
  const edge = v.th.dark ? '#05080d' : '#2a3140';
  for (const s of l.bones) bone(v, s, boneColor(v, s[0]), edge, 0);
  for (const [x, y, a] of l.claws ?? []) {
    g.save();
    g.translate(x, y);
    g.rotate((a * Math.PI) / 180);
    g.beginPath();
    g.moveTo(0, -3.4);
    g.quadraticCurveTo(10, -2.6, 14, 4);
    g.quadraticCurveTo(6, 3, 0, 3.4);
    g.closePath();
    g.fillStyle = v.th.dark ? '#d8d2c4' : '#4b4338';
    g.fill();
    g.restore();
  }
  g.restore();
}

/** Grabbein der Maulwurfsgrille: Glieder aus Chitin (Außenskelett), Schaufel mit Zähnen */
export function drawCricketLeg(v: PanelView, r: Rect): void {
  const g = v.g;
  const k = Math.min(r.w / 110, r.h / 130);
  g.save();
  g.translate(r.x + (r.w - 110 * k) / 2, r.y + (r.h - 130 * k) / 2);
  g.scale(k, k);
  const part = (d: string): void => {
    const p = new Path2D(d);
    const gr = g.createLinearGradient(10, 0, 100, 130);
    gr.addColorStop(0, '#c4925a');
    gr.addColorStop(0.5, '#96622f');
    gr.addColorStop(1, '#5c3a1c');
    g.fillStyle = gr;
    g.fill(p);
    g.strokeStyle = v.th.dark ? '#e0b98a' : '#3d2410';
    g.lineWidth = 1.4;
    g.stroke(p);
  };
  // Hüfte, Schenkelring, Schenkel, Schiene mit Grabzähnen, Fußglieder
  part('M36 4C48 0 62 4 62 16C60 26 46 28 38 22C32 16 30 8 36 4Z');
  part('M40 25C48 22 56 26 56 33C52 40 42 40 38 34Z');
  part('M36 40C52 34 70 40 72 56C72 68 60 74 46 68C32 62 26 46 36 40Z');
  part('M38 70C56 66 78 72 90 84L104 104L88 98L90 118L76 102L68 124L60 102L48 116L46 94C36 90 30 76 38 70Z');
  part('M28 80L20 92L26 96L36 88Z');
  part('M20 95L12 108L18 111L27 100Z');
  g.strokeStyle = 'rgba(255,230,190,0.5)';
  g.lineWidth = 1.6;
  g.stroke(new Path2D('M42 46C54 42 64 48 66 58M46 76C62 74 76 80 84 90'));
  g.restore();
}
