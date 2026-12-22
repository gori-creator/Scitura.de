/**
 * Zeichnen für das Orbitalmodell: 3D-Szenen aus Flächennetzen (Orbitalformen),
 * Punktwolken, Atomkugeln und Bindungsstrichen mit Tiefensortierung;
 * Kästchen mit Spin-Pfeilen; Energieniveau- und MO-Schema.
 */
import { withAlpha } from '../../../sim-core';
import { drawSphere, labelColorOn, mixColor, type ChemTheme } from '../../../sim-core/chem';
import { dot, unit, type CloudPoint, type MeshQuad, type V3 } from './model';

export interface View {
  cx: number;
  cy: number;
  /** Pixel je Modelleinheit */
  u: number;
  yaw: number;
  pitch: number;
}

/** Drehung: erst um die senkrechte z-Achse (yaw), dann Kippen um die waagrechte Bildachse (pitch) */
export function rotate(p: V3, yaw: number, pitch: number): V3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p[0] * cy - p[1] * sy;
  const y1 = p[0] * sy + p[1] * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  // y1 zeigt in die Tiefe (vom Betrachter weg), z nach oben
  const y2 = y1 * cp - p[2] * sp;
  const z2 = y1 * sp + p[2] * cp;
  return [x1, y2, z2];
}

export interface Projected {
  x: number;
  y: number;
  /** Tiefe: größer = weiter hinten */
  d: number;
}

export function project(p: V3, v: View): Projected {
  const r = rotate(p, v.yaw, v.pitch);
  return { x: v.cx + r[0] * v.u, y: v.cy - r[2] * v.u, d: r[1] };
}

/** Licht von vorn oben links (im gedrehten Raum) */
const LIGHT: V3 = unit([-0.45, -0.75, 0.5]);

export interface MeshStyle {
  /** Farbe für positives bzw. negatives Vorzeichen */
  pos: string;
  neg: string;
  alpha?: number;
  /** dünne Gitterlinien zeichnen (wirkt plastischer) */
  edges?: boolean;
}

type Item = { d: number; draw: () => void };

export class Scene {
  private items: Item[] = [];
  constructor(
    private g: CanvasRenderingContext2D,
    private v: View,
    private t: ChemTheme,
  ) {}

  /** Flächennetz hinzufügen (Rückseiten werden weggelassen) */
  mesh(quads: MeshQuad[], s: MeshStyle): void {
    const g = this.g;
    const v = this.v;
    const shadeBase = this.t.dark ? this.t.bg : this.t.text;
    const lightBase = this.t.dark ? this.t.text : this.t.bg;
    for (const q of quads) {
      const n = rotate(q.nrm, v.yaw, v.pitch);
      if (n[1] > 0.02) continue; // zeigt vom Betrachter weg
      const pts = q.v.map((p) => project(p, v));
      const d = (pts[0]!.d + pts[1]!.d + pts[2]!.d + pts[3]!.d) / 4;
      const light = Math.max(0, dot(n, LIGHT));
      const base = q.sign >= 0 ? s.pos : s.neg;
      const fill = light > 0.55 ? mixColor(base, lightBase, (light - 0.55) * 0.75) : mixColor(base, shadeBase, (0.55 - light) * 0.55);
      this.items.push({
        d,
        draw: () => {
          g.save();
          g.globalAlpha = s.alpha ?? 1;
          g.fillStyle = fill;
          g.strokeStyle = s.edges ? withAlpha(this.t.text, 0.08) : fill;
          g.lineWidth = s.edges ? 0.6 : 0.8;
          g.beginPath();
          g.moveTo(pts[0]!.x, pts[0]!.y);
          for (let i = 1; i < 4; i++) g.lineTo(pts[i]!.x, pts[i]!.y);
          g.closePath();
          g.fill();
          g.stroke();
          g.restore();
        },
      });
    }
  }

  /** Punktwolke (Momentaufnahmen des Elektrons) */
  cloud(points: CloudPoint[], s: { pos: string; neg: string; size: number; alpha: number; scale: number }): void {
    const g = this.g;
    for (const c of points) {
      const p = project([c.p[0] * s.scale, c.p[1] * s.scale, c.p[2] * s.scale], this.v);
      this.items.push({
        d: p.d,
        draw: () => {
          g.globalAlpha = s.alpha;
          g.fillStyle = c.sign >= 0 ? s.pos : s.neg;
          g.fillRect(p.x - s.size / 2, p.y - s.size / 2, s.size, s.size);
          g.globalAlpha = 1;
        },
      });
    }
  }

  /** Atomkugel mit Symbol */
  atom(p: V3, r: number, color: string, symbol?: string, alpha = 1): void {
    const g = this.g;
    const q = project(p, this.v);
    const t = this.t;
    this.items.push({
      d: q.d,
      draw: () => {
        drawSphere(g, q.x, q.y, r, color, { dark: t.dark, alpha });
        if (symbol && r >= 8) {
          g.save();
          g.globalAlpha = alpha;
          g.font = `700 ${Math.max(9, Math.min(r * (symbol.length > 1 ? 0.75 : 0.95), 20))}px ${t.font}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillStyle = labelColorOn(color, t);
          g.fillText(symbol, q.x, q.y + 0.5);
          g.restore();
        }
      },
    });
  }

  /** Linie (Bindungsstrich, Achse); dash optional */
  line(a: V3, b: V3, color: string, width: number, dash?: number[], bias = 0): void {
    const g = this.g;
    const pa = project(a, this.v);
    const pb = project(b, this.v);
    this.items.push({
      d: (pa.d + pb.d) / 2 + bias,
      draw: () => {
        g.save();
        g.strokeStyle = color;
        g.lineWidth = width;
        g.lineCap = 'round';
        if (dash) g.setLineDash(dash);
        g.beginPath();
        g.moveTo(pa.x, pa.y);
        g.lineTo(pb.x, pb.y);
        g.stroke();
        g.restore();
      },
    });
  }

  /** Beschriftung an einem Raumpunkt (immer obenauf) */
  text(p: V3, s: string, color: string, size = 12, weight = 700): void {
    const g = this.g;
    const q = project(p, this.v);
    this.items.push({
      d: -1e9,
      draw: () => {
        g.save();
        g.font = `${weight} ${size}px ${this.t.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = color;
        g.fillText(s, q.x, q.y);
        g.restore();
      },
    });
  }

  /** Halbdurchsichtige Ebene (z. B. Knotenebene), gegeben durch Mittelpunkt und zwei Spannvektoren */
  plane(center: V3, a: V3, b: V3, color: string, alpha: number): void {
    const g = this.g;
    const corners: V3[] = [
      [center[0] - a[0] - b[0], center[1] - a[1] - b[1], center[2] - a[2] - b[2]],
      [center[0] + a[0] - b[0], center[1] + a[1] - b[1], center[2] + a[2] - b[2]],
      [center[0] + a[0] + b[0], center[1] + a[1] + b[1], center[2] + a[2] + b[2]],
      [center[0] - a[0] + b[0], center[1] - a[1] + b[1], center[2] - a[2] + b[2]],
    ];
    const pts = corners.map((c) => project(c, this.v));
    const d = project(center, this.v).d + 1e-3;
    this.items.push({
      d,
      draw: () => {
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = color;
        g.strokeStyle = color;
        g.beginPath();
        g.moveTo(pts[0]!.x, pts[0]!.y);
        for (let i = 1; i < 4; i++) g.lineTo(pts[i]!.x, pts[i]!.y);
        g.closePath();
        g.fill();
        g.globalAlpha = Math.min(1, alpha * 3);
        g.stroke();
        g.restore();
      },
    });
  }

  /** Alles von hinten nach vorn zeichnen */
  flush(): void {
    this.items.sort((a, b) => b.d - a.d);
    for (const it of this.items) it.draw();
    this.items = [];
  }
}

/** Achsenkreuz mit Beschriftung x, y, z */
export function axes(s: Scene, len: number, color: string): void {
  const dirs: [V3, string][] = [
    [[1, 0, 0], 'x'],
    [[0, 1, 0], 'y'],
    [[0, 0, 1], 'z'],
  ];
  for (const [d, name] of dirs) {
    s.line([-d[0] * len, -d[1] * len, -d[2] * len], [d[0] * len, d[1] * len, d[2] * len], color, 1.2, [4, 4], 0.5);
    s.text([d[0] * len * 1.08, d[1] * len * 1.08, d[2] * len * 1.08], name, color, 13);
  }
}

/* ------------------------------------------------------------------ */
/* Kästchen mit Spin-Pfeilen                                           */
/* ------------------------------------------------------------------ */

export interface BoxStyle {
  size: number;
  theme: ChemTheme;
  arrow: string;
  /** Kästchen hervorheben (Index innerhalb der Gruppe) */
  highlight?: number;
  highlightColor?: string;
  /** Rahmenfarbe abweichend */
  frame?: string;
  fill?: string;
}

/** Ein Spin-Pfeil (nach oben oder unten) */
export function spinArrow(g: CanvasRenderingContext2D, x: number, y: number, h: number, up: boolean, color: string): void {
  const top = y - h / 2;
  const bot = y + h / 2;
  const head = Math.max(4, h * 0.28);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = Math.max(1.6, h * 0.1);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, up ? bot : top);
  g.lineTo(x, up ? top + head * 0.6 : bot - head * 0.6);
  g.stroke();
  g.beginPath();
  if (up) {
    g.moveTo(x, top);
    g.lineTo(x - head * 0.6, top + head);
    g.lineTo(x + head * 0.6, top + head);
  } else {
    g.moveTo(x, bot);
    g.lineTo(x - head * 0.6, bot - head);
    g.lineTo(x + head * 0.6, bot - head);
  }
  g.closePath();
  g.fill();
  g.restore();
}

/**
 * Reihe von Kästchen zeichnen. Zustände: 0 leer, 1 ↑, 2 ↑↓, 3 ↓.
 * Gibt die Rechtecke der Kästchen zurück (zum Antippen).
 */
export function drawBoxes(g: CanvasRenderingContext2D, x: number, y: number, states: number[], s: BoxStyle): { x: number; y: number; w: number; h: number }[] {
  const t = s.theme;
  const out: { x: number; y: number; w: number; h: number }[] = [];
  states.forEach((b, i) => {
    const bx = x + i * s.size;
    const r = { x: bx, y, w: s.size, h: s.size };
    out.push(r);
    g.save();
    g.fillStyle = s.fill ?? (t.dark ? withAlpha(t.text, 0.05) : t.bg);
    g.fillRect(bx, y, s.size, s.size);
    if (s.highlight === i) {
      g.fillStyle = withAlpha(s.highlightColor ?? t.series[3]!, t.dark ? 0.35 : 0.22);
      g.fillRect(bx, y, s.size, s.size);
    }
    g.strokeStyle = s.frame ?? withAlpha(t.text, 0.7);
    g.lineWidth = 1.3;
    g.strokeRect(bx + 0.5, y + 0.5, s.size - 1, s.size - 1);
    g.restore();
    const h = s.size * 0.72;
    const cy = y + s.size / 2;
    if (b === 1) spinArrow(g, bx + s.size / 2, cy, h, true, s.arrow);
    else if (b === 3) spinArrow(g, bx + s.size / 2, cy, h, false, s.arrow);
    else if (b === 2) {
      spinArrow(g, bx + s.size * 0.33, cy, h, true, s.arrow);
      spinArrow(g, bx + s.size * 0.67, cy, h, false, s.arrow);
    }
  });
  return out;
}
