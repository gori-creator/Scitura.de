/**
 * Kleine räumliche Darstellung: Körper werden gedreht, schräg projiziert und von hinten
 * nach vorn gezeichnet. y zeigt nach oben, z zum Betrachter.
 */
import { withAlpha } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';

export type V3 = readonly [number, number, number];
export type Axis = 'x' | 'y' | 'z';

export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export function rotate(p: V3, axis: Axis, angle: number, about: V3 = [0, 0, 0]): V3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const x = p[0] - about[0];
  const y = p[1] - about[1];
  const z = p[2] - about[2];
  const r: V3 = axis === 'x' ? [x, y * c - z * s, y * s + z * c] : axis === 'y' ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z];
  return add3(r, about);
}

interface Item {
  depth: number;
  draw: () => void;
}

export class Scene3 {
  private items: Item[] = [];
  constructor(
    private g: CanvasRenderingContext2D,
    private cx: number,
    private cy: number,
    readonly s: number,
    private yaw = -0.45,
    private pitch = 0.3,
  ) {}

  project(p: V3): { x: number; y: number; z: number } {
    const [a, b, c] = rotate(rotate(p, 'y', this.yaw), 'x', this.pitch);
    return { x: this.cx + a * this.s, y: this.cy - b * this.s, z: c };
  }

  ball(p: V3, r: number, color: string, bias = 0): void {
    const q = this.project(p);
    const g = this.g;
    const R = r * this.s;
    this.items.push({
      depth: q.z + bias,
      draw: () => {
        const gr = g.createRadialGradient(q.x - R * 0.35, q.y - R * 0.4, R * 0.08, q.x, q.y, R);
        gr.addColorStop(0, mixColor(color, '#ffffff', 0.55));
        gr.addColorStop(0.55, color);
        gr.addColorStop(1, mixColor(color, '#000000', 0.3));
        g.beginPath();
        g.arc(q.x, q.y, R, 0, Math.PI * 2);
        g.fillStyle = gr;
        g.fill();
        g.strokeStyle = mixColor(color, '#000000', 0.45);
        g.lineWidth = 1;
        g.stroke();
      },
    });
  }

  /** runder Stab von a nach b mit Radien ra, rb (in Stücken, damit die Tiefe stimmt) */
  rod(a: V3, b: V3, ra: number, rb: number, color: string, bias = 0): void {
    const pa = this.project(a);
    const pb = this.project(b);
    const g = this.g;
    const A = ra * this.s;
    const B = rb * this.s;
    const ang = Math.atan2(pb.y - pa.y, pb.x - pa.x);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    this.items.push({
      depth: (pa.z + pb.z) / 2 + bias,
      draw: () => {
        const mx = (pa.x + pb.x) / 2;
        const my = (pa.y + pb.y) / 2;
        const m = Math.max(A, B);
        const flip = ny + nx > 0 ? -1 : 1;
        const gr = g.createLinearGradient(mx + nx * m * flip, my + ny * m * flip, mx - nx * m * flip, my - ny * m * flip);
        gr.addColorStop(0, mixColor(color, '#000000', 0.25));
        gr.addColorStop(0.35, mixColor(color, '#ffffff', 0.4));
        gr.addColorStop(0.65, color);
        gr.addColorStop(1, mixColor(color, '#000000', 0.32));
        g.beginPath();
        g.arc(pa.x, pa.y, A, ang + Math.PI / 2, ang - Math.PI / 2);
        g.arc(pb.x, pb.y, B, ang - Math.PI / 2, ang + Math.PI / 2);
        g.closePath();
        g.fillStyle = gr;
        g.fill();
        g.strokeStyle = mixColor(color, '#000000', 0.45);
        g.lineWidth = 1;
        g.stroke();
      },
    });
  }

  /** durchgehender Schlauch entlang von Punkten (Ring, Rand): ein Zug ohne Nähte */
  tube(pts: readonly V3[], r: number, color: string, bias = 0): void {
    const q = pts.map((p) => this.project(p));
    const g = this.g;
    const R = r * this.s;
    this.items.push({
      depth: q.reduce((s, p) => s + p.z, 0) / q.length + bias,
      draw: () => {
        g.lineCap = 'round';
        g.lineJoin = 'round';
        for (const [col, w] of [[mixColor(color, '#000000', 0.45), 2 * R + 1.6], [color, 2 * R], [mixColor(color, '#ffffff', 0.45), R * 0.6]] as const) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
          g.stroke();
        }
      },
    });
  }

  /** ebene Fläche, nach Neigung schattiert */
  face(pts: readonly V3[], color: string, o: { alpha?: number; line?: boolean; bias?: number } = {}): void {
    const q = pts.map((p) => this.project(p));
    const g = this.g;
    const [a, b, c] = [q[0]!, q[1]!, q[2]!];
    let nx = (b.y - a.y) * (c.z - a.z) * -1 - (b.z - a.z) * (c.y - a.y) * -1;
    let ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
    let nz = (b.x - a.x) * -(c.y - a.y) - -(b.y - a.y) * (c.x - a.x);
    const len = Math.hypot(nx, ny, nz / this.s) || 1;
    nx /= len;
    ny /= len;
    nz = nz / this.s / len;
    const sign = nz < 0 ? -1 : 1;
    const light = Math.max(-1, Math.min(1, sign * (-nx * 0.4 + ny * 0.6 + nz * 0.35)));
    const fill = light > 0.4 ? mixColor(color, '#ffffff', (light - 0.4) * 0.6) : mixColor(color, '#000000', (0.4 - light) * 0.28);
    this.items.push({
      depth: q.reduce((s, p) => s + p.z, 0) / q.length + (o.bias ?? 0),
      draw: () => {
        g.beginPath();
        q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
        g.closePath();
        g.fillStyle = withAlpha(fill, o.alpha ?? 1);
        g.fill();
        g.strokeStyle = o.line ? mixColor(color, '#000000', 0.45) : withAlpha(fill, o.alpha ?? 1);
        g.lineWidth = o.line ? 1 : 0.8;
        g.stroke();
      },
    });
  }

  /** Quader um `c` mit halben Kanten `h`, mit Abbildung der Eckpunkte */
  box(c: V3, h: V3, color: string, map: (p: V3) => V3 = (p) => p, bias = 0): void {
    const v = (i: number, j: number, k: number): V3 => map([c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k]);
    const sides: V3[][] = [
      [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)],
      [v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), v(1, -1, -1)],
      [v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), v(1, -1, 1)],
      [v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1)],
      [v(-1, 1, -1), v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1)],
      [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1)],
    ];
    for (const s of sides) this.face(s, color, { line: true, bias });
  }

  /** gewölbte Fläche y = f(x, z) über [−rx, rx] × [−rz, rz] */
  sheet(rx: number, rz: number, f: (x: number, z: number) => number, color: string, map: (p: V3) => V3 = (p) => p, o: { alpha?: number; bias?: number } = {}): void {
    const n = 8;
    const pt = (i: number, k: number): V3 => {
      const u = -1 + (2 * i) / n;
      const w = -1 + (2 * k) / n;
      // Ecken rund
      const x = u * rx * Math.sqrt(1 - 0.3 * w * w);
      const z = w * rz * Math.sqrt(1 - 0.3 * u * u);
      return map([x, f(x, z), z]);
    };
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) this.face([pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1)], color, o);
  }

  flush(): void {
    this.items.sort((a, b) => a.depth - b.depth);
    for (const it of this.items) it.draw();
    this.items = [];
  }
}
