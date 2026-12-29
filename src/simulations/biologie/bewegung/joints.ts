/** Die vier Gelenkarten: je ein Modell aus Knochen und eines aus der Technik. */
import { mixColor } from '../../../sim-core/chem';
import type { PanelView } from '../../../sim-core/bio';
import { bodyColors } from './bones';
import { AXES, type JointId } from './model';
import { add3, rotate, type Axis, type Scene3, type V3 } from './three';

const rad = (d: number) => (d * Math.PI) / 180;

/** Größte Auslenkung je Gelenk und Richtung in Grad */
export const RANGE: Record<JointId, readonly number[]> = { kugel: [55, 50, 85], scharnier: [60], sattel: [32, 32], dreh: [70] };
export const axisOf = (j: JointId, a: number): number => Math.max(0, Math.min(AXES[j] - 1, Math.round(a) - 1));

const AXIS_NAMES: Record<JointId, readonly Axis[]> = { kugel: ['x', 'z', 'y'], scharnier: ['z'], sattel: ['z', 'x'], dreh: ['y'] };

/** Drehung des beweglichen Teils: Richtung `a` (ab 1), Auslenkung −1 … 1 */
function mover(j: JointId, a: number, f: number, about: V3 = [0, 0, 0]): (p: V3) => V3 {
  const i = axisOf(j, a);
  const angle = rad(f * RANGE[j][i]!);
  return (p) => rotate(p, AXIS_NAMES[j][i]!, angle, about);
}

export interface JointPose {
  joint: JointId;
  dir: number;
  /** Auslenkung −1 … 1 */
  f: number;
}

export function bodyModel(v: PanelView, sc: Scene3, p: JointPose): void {
  const c = bodyColors(v);
  const blue = v.th.series[0]!;
  const bone = c.bone;
  if (p.joint === 'kugel') {
    // Schulterblatt mit Gelenkpfanne und Oberarmknochen
    const m = mover('kugel', p.dir, p.f);
    sc.face([[-3.6, 3.1, -1.6], [-0.3, 1.5, -1.5], [-0.8, -0.4, -1.5], [-2.6, -2.2, -1.7]], bone, { line: true, bias: -2 });
    sc.rod([-1.6, 1.4, -1.2], [-0.4, 0.9, -0.5], 0.55, 0.6, bone, -1);
    socket(sc, bone, c.cartilage);
    sc.ball(m([0, 0, 0]), 1.02, c.boneLight);
    sc.rod(m([0, -0.7, 0]), m([0, -4.4, 0]), 0.62, 0.45, bone);
    sc.ball(m([0, -4.5, 0]), 0.62, bone);
    // Unterarm zeigt, ob der Arm gedreht ist
    sc.rod(m([0, -4.55, 0.2]), m([0, -4.55, 2.6]), 0.4, 0.3, bone);
    sc.ball(m([0, -4.55, 3]), 0.45, c.skin);
  } else if (p.joint === 'scharnier') {
    const about: V3 = [0, 0, 0];
    const angle = rad(70 + p.f * RANGE.scharnier[0]!);
    const m = (q: V3) => rotate(q, 'z', angle, about);
    sc.rod([0, 4.6, 0], [0, 0.55, 0], 0.55, 0.78, bone, -0.4);
    sc.ball([0, 4.7, 0], 0.7, bone, -0.4);
    sc.rod([0, 0, -0.95], [0, 0, 0.95], 0.78, 0.78, c.cartilage, -0.2);
    // Elle: Haken um die Rolle und Schaft in einem Umriss
    const ulna: V3[] = [];
    const arc = (r: number, from: number, to: number) => {
      for (let k = 0; k <= 8; k++) {
        const a = rad(from + ((to - from) * k) / 8);
        ulna.push(m([Math.sin(a) * r, -Math.cos(a) * r, 0.9]));
      }
    };
    arc(1.45, 75, 215);
    arc(0.8, 215, 75);
    sc.rod(m([0, -1.25, 0.6]), m([0, -5, 0.6]), 0.6, 0.36, bone, 0.6);
    sc.face(ulna, bone, { line: true, bias: 0.5 });
    sc.ball(m([0, -5.1, 0.6]), 0.45, bone, 0.6);
  } else if (p.joint === 'sattel') {
    const m = mover('sattel', p.dir, p.f);
    // Handwurzelknochen (unten) und erster Mittelhandknochen (Daumen) als zwei Sattelflächen
    const f = (x: number, z: number) => 0.19 * x * x - 0.24 * z * z;
    sc.rod([0, -2.5, 0], [0, -0.9, 0], 1.15, 0.95, bone, -2.5);
    sc.sheet(2.25, 1.9, (x, z) => f(x, z) - 0.2, c.cartilage, undefined, { bias: -1 });
    sc.sheet(1.9, 1.6, (x, z) => f(x, z) + 0.3, bone, m, { bias: 0.4 });
    sc.rod(m([0, 0.6, 0]), m([0, 2.9, 0]), 0.72, 0.48, bone, 0.8);
    sc.ball(m([0, 3, 0]), 0.62, bone, 0.8);
    sc.rod(m([0, 3.2, 0]), m([0.15, 4.6, 0]), 0.42, 0.34, bone, 0.8);
  } else {
    const m = mover('dreh', p.dir, p.f);
    // zweiter Halswirbel (Axis) mit Zapfen
    sc.rod([0, -2.6, 0], [0, -1.7, 0], 1.45, 1.45, bone, -3);
    sc.rod([-1.3, -2.2, -0.4], [-2.7, -2.6, -1], 0.45, 0.3, bone, -3.2);
    sc.rod([1.3, -2.2, -0.4], [2.7, -2.6, -1], 0.45, 0.3, bone, -2.8);
    sc.rod([0, -1.7, 0.45], [0, 0.55, 0.45], 0.55, 0.42, mixColor(bone, blue, 0.25), 0.1);
    // erster Halswirbel (Atlas) als Ring um den Zapfen
    const ring = Array.from({ length: 25 }, (_, k) => {
      const a = (k / 24) * Math.PI * 2 + Math.PI / 2;
      return m([Math.sin(a) * 1.7, -0.75, Math.cos(a) * 1.25 - 0.1]);
    });
    sc.tube(ring.slice(0, 13), 0.36, bone, -0.2);
    sc.tube(ring.slice(12), 0.36, bone, 0.2);
    for (const x of [-1, 1]) sc.rod(m([x * 1.7, -0.75, 0]), m([x * 2.75, -0.75, -0.1]), 0.34, 0.24, bone);
    // Kopf darüber mit Nase als Zeiger
    sc.ball(m([0, 2.6, 0]), 1.65, c.skin, 0.2);
    sc.rod(m([0, 2.4, 1.45]), m([0, 2.2, 2.25]), 0.3, 0.18, c.skin, 0.9);
    for (const x of [-0.55, 0.55]) sc.ball(m([x, 2.9, 1.5]), 0.16, mixColor(c.boneDark, '#000000', 0.5), 1.2);
  }
}

/** Gelenkpfanne: Kappe über dem Kopf, zum Schulterblatt hin geneigt, mit Knorpelrand */
function socket(sc: Scene3, color: string, inner: string): void {
  const R = 1.2;
  const d: V3 = [-0.55, 0.82, -0.15];
  const len = Math.hypot(...d);
  const n: V3 = [d[0] / len, d[1] / len, d[2] / len];
  const h = Math.hypot(n[0], n[1]);
  const e1: V3 = [-n[1] / h, n[0] / h, 0];
  const e2: V3 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const pt = (t: number, phi: number): V3 => {
    const a = Math.cos(t) * R;
    const b = Math.sin(t) * Math.cos(phi) * R;
    const c = Math.sin(t) * Math.sin(phi) * R;
    return [n[0] * a + e1[0] * b + e2[0] * c, n[1] * a + e1[1] * b + e2[1] * c, n[2] * a + e1[2] * b + e2[2] * c];
  };
  const rim = rad(72);
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 20; k++) {
      const [t0, t1] = [(rim * i) / 4, (rim * (i + 1)) / 4];
      const [p0, p1] = [(k / 20) * Math.PI * 2, ((k + 1) / 20) * Math.PI * 2];
      sc.face([pt(t0, p0), pt(t0, p1), pt(t1, p1), pt(t1, p0)], color, { bias: 0.15 });
    }
  const edge = Array.from({ length: 21 }, (_, k) => pt(rim, (k / 20) * Math.PI * 2));
  sc.tube(edge.slice(0, 11), 0.13, inner, 0.2);
  sc.tube(edge.slice(10), 0.13, inner, 0.2);
}

export function techModel(v: PanelView, sc: Scene3, p: JointPose): void {
  const dark = v.th.dark;
  const metal = dark ? '#8f9aab' : '#a9b4c4';
  const steel = mixColor(metal, '#000000', 0.25);
  const blue = v.th.series[0]!;
  const [, red, , orange] = v.th.series as unknown as [string, string, string, string];
  const leather = mixColor(orange, '#6b3a14', 0.62);
  if (p.joint === 'kugel') {
    const m = mover('kugel', p.dir, p.f);
    sc.box([0, 3.2, -0.3], [1.9, 0.35, 1.4], steel, undefined, -1.5);
    sc.rod([0, 2.9, -0.3], [-0.2, 1.3, -0.2], 0.5, 0.6, metal, -1);
    socket(sc, metal, mixColor(metal, '#ffffff', 0.3));
    sc.ball(m([0, 0, 0]), 1.02, mixColor(metal, '#ffffff', 0.25));
    sc.rod(m([0, -0.8, 0]), m([0, -4, 0]), 0.38, 0.38, metal);
    sc.box([0, -4.45, 0], [0.75, 0.45, 0.75], steel, m);
    sc.face([m([0, -4.8, 0.75]), m([0, -4.8, 3]), m([0, -3.7, 3]), m([0, -4.1, 0.75])], red, { line: true });
  } else if (p.joint === 'scharnier') {
    const angle = rad(-40 + p.f * RANGE.scharnier[0]!);
    const m = (q: V3) => rotate(q, 'y', angle);
    // Türscharnier: zwei Blätter und ein Stift
    sc.box([-1.85, 0, 0], [1.6, 3, 0.16], metal);
    sc.box([1.85, 0, 0], [1.6, 3, 0.16], mixColor(metal, blue, 0.35), m);
    for (let k = 0; k < 5; k++) sc.rod([0, -2.9 + k * 1.2, 0], [0, -2.0 + k * 1.2, 0], 0.42, 0.42, k % 2 ? mixColor(metal, blue, 0.35) : steel, 0.3);
    sc.ball([0, 3.25, 0], 0.3, steel, 0.6);
    for (const y of [-2, 0, 2]) {
      sc.ball([-2.3, y, 0.2], 0.22, steel, 0.5);
      sc.ball(m([2.3, y, 0.2]), 0.22, steel, 0.5);
    }
  } else if (p.joint === 'sattel') {
    const m = mover('sattel', p.dir, p.f);
    // Pferderücken als Walze mit Decke, darauf der Reitsattel
    const back = mixColor(leather, dark ? '#3a3f48' : '#8b8f98', 0.55);
    sc.rod([-3.2, -2.5, 0], [3.2, -2.5, 0], 1.9, 1.9, back, -4);
    sc.sheet(2.1, 2.3, (_x, z) => -0.6 - 0.22 * z * z, blue, undefined, { bias: -1.2 });
    const f = (x: number, z: number) => 0.24 * x * x - 0.2 * z * z;
    sc.sheet(2.4, 1.9, (x, z) => f(x, z) - 0.05, leather, m, { bias: 0.2 });
    sc.ball(m([2.15, f(2.15, 0) + 0.25, 0]), 0.42, mixColor(leather, '#000000', 0.2), 1);
    sc.rod(m([-2.2, f(2.2, 0) + 0.05, -1]), m([-2.2, f(2.2, 0) + 0.05, 1]), 0.28, 0.28, mixColor(leather, '#000000', 0.2), 1);
    for (const z of [-1.8, 1.8]) {
      sc.rod(m([0.2, f(0, z), z]), m([0.2, -2.9, z * 1.12]), 0.09, 0.09, steel, z > 0 ? 1.5 : -0.5);
      sc.box([0.2, -3.05, z * 1.12], [0.42, 0.16, 0.2], steel, m, z > 0 ? 1.6 : -0.4);
    }
  } else {
    const m = mover('dreh', p.dir, p.f);
    // Drehzapfen: Sockel, Zapfen und drehbare Scheibe mit Zeiger
    sc.box([0, -2.6, 0], [2.6, 0.45, 2], steel, undefined, -4);
    sc.rod([0, -2.2, 0], [0, 1.3, 0], 0.55, 0.55, metal, 0.1);
    const disc: V3[] = [];
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      disc.push(m([Math.sin(a) * 2.2, -0.5, Math.cos(a) * 2.2]));
    }
    sc.face(disc, mixColor(metal, blue, 0.3), { line: true, bias: -0.3 });
    for (let k = 0; k < 24; k++) {
      const a = disc[k]!;
      const b = disc[(k + 1) % 24]!;
      sc.face([a, b, add3(b, [0, -0.45, 0]), add3(a, [0, -0.45, 0])], steel, { bias: -0.35 });
    }
    sc.rod(m([0, -0.35, 0.8]), m([0, -0.35, 2.9]), 0.22, 0.22, red, 0.5);
    sc.ball(m([0, -0.35, 3]), 0.42, red, 0.6);
  }
}
