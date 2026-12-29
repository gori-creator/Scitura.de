/**
 * Gezeichnete Körper der Abwehr: Zellen mit Kern, Erreger mit Antigenen, Antikörper (Y).
 * Jede Zellart hat überall dieselbe Form und Farbe. Farben und Größen sind Modell.
 */
import { mixColor, withAlpha } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import type { CellId, Shape } from './model';

const TAU = Math.PI * 2;

export function cellColor(v: PanelView, id: CellId): string {
  const [blue, red, green, orange, violet, teal] = v.th.series as [string, string, string, string, string, string];
  return {
    haut: mixColor(orange, red, 0.45),
    virus: red,
    koerper: mixColor(red, orange, 0.6),
    fress: orange,
    helfer: teal,
    killer: violet,
    bzelle: blue,
    plasma: mixColor(blue, violet, 0.35),
    antikoerper: blue,
    memory: green,
  }[id];
}

const paper = (v: PanelView): string => (v.th.dark ? '#141b26' : '#ffffff');
const shade = (v: PanelView, c: string, t: number): string => mixColor(paper(v), c, t);

/** weicher, leicht welliger Umriss */
function blob(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, wob: number, lobes: number, phase: number): void {
  g.beginPath();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU;
    const k = 1 + wob * (Math.sin(a * lobes + phase) + 0.45 * Math.sin(a * (lobes + 2) - phase * 1.4));
    const px = x + Math.cos(a) * rx * k;
    const py = y + Math.sin(a) * ry * k;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.closePath();
}

/** plastische Füllung: hell oben links, dunkler am Rand, feine Kontur und Glanz */
function body(v: PanelView, c: string, x: number, y: number, rx: number, ry: number, path: () => void): void {
  const g = v.g;
  g.save();
  g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(16,24,40,0.18)';
  g.shadowBlur = Math.min(14, rx * 0.35);
  g.shadowOffsetY = Math.min(5, rx * 0.12);
  path();
  const gr = g.createRadialGradient(x - rx * 0.4, y - ry * 0.45, rx * 0.08, x, y, Math.max(rx, ry) * 1.15);
  gr.addColorStop(0, shade(v, c, v.th.dark ? 0.3 : 0.12));
  gr.addColorStop(0.65, shade(v, c, v.th.dark ? 0.45 : 0.32));
  gr.addColorStop(1, shade(v, c, v.th.dark ? 0.72 : 0.62));
  g.fillStyle = gr;
  g.fill();
  g.restore();
  path();
  g.strokeStyle = shade(v, c, 0.92);
  g.lineWidth = Math.max(1.2, rx * 0.045);
  g.stroke();
  g.beginPath();
  g.ellipse(x - rx * 0.42, y - ry * 0.5, rx * 0.28, ry * 0.15, -0.6, 0, TAU);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.16 : 0.65);
  g.fill();
}

function nucleus(v: PanelView, c: string, x: number, y: number, rx: number, ry: number, rot = 0, bite = false): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const gr = g.createRadialGradient(-rx * 0.35, -ry * 0.4, rx * 0.05, 0, 0, Math.max(rx, ry) * 1.1);
  gr.addColorStop(0, shade(v, c, v.th.dark ? 0.7 : 0.55));
  gr.addColorStop(1, shade(v, c, v.th.dark ? 1 : 0.95));
  g.fillStyle = gr;
  g.beginPath();
  if (bite) {
    // nierenförmiger Kern der Fresszelle
    g.moveTo(-rx, 0);
    g.bezierCurveTo(-rx, -ry * 1.35, rx, -ry * 1.35, rx, 0);
    g.bezierCurveTo(rx, ry * 1.1, rx * 0.35, ry * 0.95, 0, ry * 0.3);
    g.bezierCurveTo(-rx * 0.35, ry * 0.95, -rx, ry * 1.1, -rx, 0);
  } else g.ellipse(0, 0, rx, ry, 0, 0, TAU);
  g.fill();
  g.restore();
}

function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string): void {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = fill;
  g.fill();
}

export interface CellOptions {
  /** Form der Rezeptoren (B-Zelle, Gedächtniszelle) */
  receptor?: Shape;
  /** nur drei große Rezeptoren, damit ihre Form erkennbar ist (B-Zelle) */
  few?: boolean;
  alpha?: number;
  phase?: number;
  /** Antigen-Stücke auf der Oberfläche (Fresszelle) */
  shows?: Shape;
  /** Körperzelle ist befallen */
  infected?: Shape;
  /** 0…1: Zelle zerfällt */
  burst?: number;
}

/** Zeichnet eine Zelle mit Radius r (Plasmazelle: breiter als hoch) */
export function drawCell(v: PanelView, id: CellId, x: number, y: number, r: number, o: CellOptions = {}): void {
  if (r < 2 || (o.alpha ?? 1) <= 0.01) return;
  const g = v.g;
  const c = cellColor(v, id);
  const t = v.still ? 0 : v.time;
  const ph = (o.phase ?? 0) + t * 0.9;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  if (id === 'fress') {
    const path = () => blob(g, x, y, r, r * 0.92, 0.11, 4, ph);
    body(v, c, x, y, r, r * 0.92, path);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      dot(g, x + Math.cos(a) * r * (0.42 + 0.03 * (i % 5) * 2), y + Math.sin(a) * r * (0.4 + 0.05 * (i % 4)), r * 0.055, shade(v, c, 0.75));
    }
    nucleus(v, c, x - r * 0.08, y + r * 0.02, r * 0.36, r * 0.27, -0.4, true);
    if (o.shows) for (const a of [-2.35, -1.57, -0.8]) drawAntigen(v, x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.78, a, r * 0.15, o.shows);
  } else if (id === 'plasma') {
    const rx = r * 1.2;
    const ry = r * 0.86;
    body(v, c, x, y, rx, ry, () => blob(g, x, y, rx, ry, 0.012, 5, ph));
    g.strokeStyle = withAlpha(shade(v, c, 0.95), 0.6);
    g.lineWidth = Math.max(1, r * 0.05);
    for (const k of [0.34, 0.54, 0.74]) {
      g.beginPath();
      g.ellipse(x - r * 0.52, y + r * 0.04, rx * k, ry * k, 0, -0.95, 0.95);
      g.stroke();
    }
    nucleus(v, c, x - r * 0.55, y + r * 0.04, r * 0.36, r * 0.36);
  } else if (id === 'koerper') {
    const path = () => blob(g, x, y, r * 1.15, r * 0.9, 0.05, 4, o.phase ?? 1);
    const b = o.burst ?? 0;
    if (b > 0.5) {
      const k = (b - 0.5) * 2;
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9;
        const d = r * (0.35 + 0.75 * k);
        g.globalAlpha = (o.alpha ?? 1) * (1 - k * 0.55);
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d * 0.75;
        body(v, c, px, py, r * 0.3, r * 0.26, () => blob(g, px, py, r * 0.3, r * 0.26, 0.14, 3, i));
      }
    } else {
      body(v, c, x, y, r * 1.15, r * 0.9, path);
      nucleus(v, c, x + r * 0.25, y + r * 0.1, r * 0.34, r * 0.3);
      if (o.infected) for (const [a, k] of [[-0.55, -0.15], [-0.25, 0.38], [0.42, -0.42]] as const) drawVirus(v, x + a * r, y + k * r, r * 0.17, o.infected, { rot: a * 5 });
    }
  } else {
    // Lymphozyten: rund mit großem Kern
    body(v, c, x, y, r, r, () => blob(g, x, y, r, r, 0.015, 6, ph));
    nucleus(v, c, x - r * 0.08, y + r * 0.08, r * 0.56, r * 0.53);
    if (id === 'killer')
      for (let i = 0; i < 9; i++) {
        const a = -2.6 + i * 0.52;
        dot(g, x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.72, r * 0.085, shade(v, c, 0.95));
      }
    if (id === 'memory') {
      g.beginPath();
      g.arc(x, y, r * 0.83, 0, TAU);
      g.strokeStyle = shade(v, c, 0.95);
      g.lineWidth = Math.max(1, r * 0.06);
      g.setLineDash([r * 0.18, r * 0.14]);
      g.stroke();
      g.setLineDash([]);
    }
    if (id === 'bzelle' || id === 'memory')
      for (let i = 0; i < (o.few ? 3 : 7); i++) {
        const a = -Math.PI / 2 + (o.few ? (i - 1) * 0.95 : (i * TAU) / 7);
        const s = r * (o.few ? 1.6 : 0.62);
        drawAntibody(v, x + Math.cos(a) * (r + s * 0.34), y + Math.sin(a) * (r + s * 0.34), s, a + Math.PI / 2, o.receptor ?? 'dreieck', { color: c });
      }
    else
      for (let i = 0; i < 7; i++) {
        // T-Zellen: kurze Stielchen als Rezeptoren
        const a = -Math.PI / 2 + 0.25 + (i * TAU) / 7;
        g.strokeStyle = shade(v, c, 0.92);
        g.lineWidth = Math.max(1.5, r * 0.1);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        g.lineTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2);
        g.stroke();
        if (id === 'helfer') dot(g, x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22, r * 0.07, shade(v, c, 0.92));
      }
  }
  g.restore();
}

/* ---------- Antigen und Antikörper ---------- */

/**
 * Umriss einer Form, von oben nach unten durchlaufen (quer: −n … n, Tiefe 0 … n nach
 * außen). Antigen (Erhebung) und Antikörper (Kerbe) benutzen denselben Umriss.
 */
function profile(g: CanvasRenderingContext2D, shape: Shape, u0: number, n: number, dir: 1 | -1): void {
  const p = (u: number, w: number) => g.lineTo(u0 + dir * u * n, w * n);
  if (shape === 'dreieck') [[0, -1], [1.15, 0], [0, 1]].forEach(([u, w]) => p(u!, w!));
  else if (shape === 'kreis') for (let i = 0; i <= 14; i++) p(Math.sin((i / 14) * Math.PI), -Math.cos((i / 14) * Math.PI));
  else if (shape === 'quadrat') [[0, -0.9], [1, -0.9], [1, 0.9], [0, 0.9]].forEach(([u, w]) => p(u!, w!));
  else if (shape === 'gabel') [[0, -1.05], [1.15, -1.05], [1.15, -0.4], [0, -0.4], [0, 0.4], [1.15, 0.4], [1.15, 1.05], [0, 1.05]].forEach(([u, w]) => p(u!, w!));
  else if (shape === 'zacke') [[0, -1.05], [1, -0.55], [0.2, 0], [1, 0.55], [0, 1.05]].forEach(([u, w]) => p(u!, w!));
  else if (shape === 'stern') [[0, -1.1], [0.35, -0.35], [1.25, 0], [0.35, 0.35], [0, 1.1]].forEach(([u, w]) => p(u!, w!));
  else if (shape === 'fuenfeck') [[0, -0.7], [0.55, -1.05], [1.15, 0], [0.55, 1.05], [0, 0.7]].forEach(([u, w]) => p(u!, w!));
  else [[0, -0.32], [1.35, -0.32], [1.35, 0.32], [0, 0.32]].forEach(([u, w]) => p(u!, w!));
}

/** Länge des Stiels eines Antigens in halben Breiten */
const STEM = 0.9;

/** Antigen: kurzer Stiel mit Kopf in der Form, `angle` zeigt nach außen; n = halbe Breite */
export function drawAntigen(v: PanelView, x: number, y: number, angle: number, n: number, shape: Shape, color = cellColor(v, 'virus')): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.fillStyle = color;
  g.strokeStyle = shade(v, color, 0.9);
  g.lineWidth = Math.max(0.8, n * 0.14);
  g.lineJoin = 'round';
  g.fillRect(0, -n * 0.45, n * STEM, n * 0.9);
  g.beginPath();
  profile(g, shape, n * STEM, n, 1);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

export interface VirusOptions {
  rot?: number;
  alpha?: number;
  spikes?: number;
}

/** Erreger: runde Hülle mit Antigenen; R = Radius der Hülle */
export function drawVirus(v: PanelView, x: number, y: number, R: number, ag: Shape, o: VirusOptions = {}): void {
  if (R < 1) return;
  const g = v.g;
  const c = cellColor(v, 'virus');
  const rot = o.rot ?? 0;
  const count = o.spikes ?? 8;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  for (let i = 0; i < count; i++) {
    const a = rot + (i * TAU) / count;
    drawAntigen(v, x + Math.cos(a) * R * 0.96, y + Math.sin(a) * R * 0.96, a, R * 0.2, ag);
  }
  body(v, c, x, y, R, R, () => {
    g.beginPath();
    g.arc(x, y, R, 0, TAU);
  });
  if (R > 9) {
    // Erbgut im Inneren
    g.strokeStyle = shade(v, c, 0.95);
    g.lineWidth = Math.max(1, R * 0.07);
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU * 2 + rot;
      const rr = R * (0.18 + 0.26 * (i / 40));
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.stroke();
  }
  g.restore();
}

/** Länge eines Arms und Tiefe des Endstücks als Anteil der Größe s */
const ARM = 0.4;
const TIP = 0.17;
export const notchOf = (s: number): number => s * 0.09;

export interface AntibodyOptions {
  color?: string;
  alpha?: number;
  /** Winkel der Arme gegen die Senkrechte */
  spread?: number;
  glow?: boolean;
}

/** Antikörper in Y-Form mit zwei gleichen Bindungsstellen; (x, y) = Gabelung, `rot` dreht */
export function drawAntibody(v: PanelView, x: number, y: number, s: number, rot: number, shape: Shape, o: AntibodyOptions = {}): void {
  if (s < 3) return;
  const g = v.g;
  const c = o.color ?? cellColor(v, 'antikoerper');
  const spread = o.spread ?? Math.PI / 4;
  const n = notchOf(s);
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.translate(x, y);
  g.rotate(rot);
  g.lineCap = 'round';
  if (o.glow) {
    g.shadowColor = c;
    g.shadowBlur = 12;
  }
  const arms = [-Math.PI / 2 - spread, -Math.PI / 2 + spread];
  const line = (w: number, col: string) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(0, s * 0.42);
    g.lineTo(0, 0);
    for (const a of arms) {
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * s * ARM, Math.sin(a) * s * ARM);
    }
    g.stroke();
  };
  line(Math.max(1.6, s * 0.14), shade(v, c, 0.95));
  line(Math.max(0.8, s * 0.085), shade(v, c, v.th.dark ? 0.7 : 0.6));
  g.shadowBlur = 0;
  for (const a of arms) {
    g.save();
    g.rotate(a);
    g.translate(s * (ARM - 0.02), 0);
    const h = n * 1.55;
    const d = s * TIP;
    g.fillStyle = c;
    g.strokeStyle = shade(v, c, 0.95);
    g.lineWidth = Math.max(0.6, s * 0.012);
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, -h);
    g.lineTo(d, -h);
    // Kerbe: derselbe Umriss wie beim Antigen, nach innen
    profile(g, shape, d, n, -1);
    g.lineTo(d, h);
    g.lineTo(0, h);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
  g.restore();
}

/**
 * Lage eines Antikörpers, dessen Arm `arm` (0 links, 1 rechts) auf einem Antigen sitzt:
 * (px, py) = Fuß des Antigen-Kopfs, `angle` = Richtung des Antigens nach außen.
 */
export function bindPose(px: number, py: number, angle: number, s: number, arm: 0 | 1, spread = Math.PI / 4): { x: number; y: number; rot: number } {
  const local = -Math.PI / 2 + (arm ? spread : -spread);
  const rot = angle + Math.PI - local;
  const len = s * (ARM - 0.02 + TIP);
  return { x: px + Math.cos(angle) * len, y: py + Math.sin(angle) * len, rot };
}
/** Abstand Mitte des Erregers → Fuß des Antigen-Kopfs */
export const headAt = (R: number): number => R * 0.96 + R * 0.2 * STEM;
