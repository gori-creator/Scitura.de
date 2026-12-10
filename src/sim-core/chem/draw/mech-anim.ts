/**
 * Bewegung in Reaktionsmechanismen: Elektronenpfeile, die entlang ihrer Kurve
 * wachsen, Elektronen, die sichtbar am Pfeil entlangfließen, ein Aufblitzen am
 * Ziel, ein pulsierender Schein für Übergangszustände, eine Zeitleiste unter den
 * Schritt-Schaltflächen und ein Ablauf „Alles abspielen“, der ohne Sprung durch
 * alle Schritte läuft.
 *
 * Zeitlich gilt in allen Mechanismen dieselbe Einteilung eines Schritts
 * (`progress` 0 … 1): erst wachsen die Pfeile, dann fließen die Elektronen,
 * während sich die Teilchen umordnen. `mechTiming(progress)` liefert die Anteile.
 */
import { drawArrowHead, withAlpha } from '../../draw';
import { electronArrowControl, type ElectronArrowOptions, type Point } from './mechanism';

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Weiches Ein- und Auslaufen (kubisch). */
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** Leichtes Überschwingen am Ende (für aufploppende Ladungen). */
export const easeOutBack = (t: number) => {
  const x = clamp01(t);
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
/** Anteil von `t` zwischen a und b, auf 0 … 1 abgebildet. */
export const span01 = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** Gemeinsame Zeiteinteilung eines Mechanismus-Schritts. */
export interface MechTiming {
  /** Hereingleiten des neuen Bildes (0 … 1) */
  enter: number;
  /** Wachsen der Pfeile (0 … 1) */
  grow: number;
  /** Elektronenfluss entlang der Pfeile (0 … 1) */
  flow: number;
  /** Umordnung zum Ergebnis (0 … 1, weich) */
  move: number;
}

export function mechTiming(progress: number): MechTiming {
  const p = clamp01(progress);
  return {
    enter: easeInOut(span01(p, 0, 0.14)),
    grow: easeInOut(span01(p, 0.12, 0.4)),
    flow: span01(p, 0.36, 0.86),
    move: easeInOut(span01(p, 0.44, 0.92)),
  };
}

function quadPoint(a: Point, c: Point, b: Point, t: number): Point {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

export interface GrowingArrowOptions extends ElectronArrowOptions {
  /** gezeichneter Anteil der Kurve (0 … 1) */
  grow: number;
  /** Elektronenfluss 0 … 1 (Punkte wandern vom Start zur Spitze); undefined = keine Punkte */
  flow?: number;
  /** Leuchten um den Pfeil (0 … 1) */
  glow?: number;
  /** Gesamtdeckkraft */
  alpha?: number;
  /** heller Rand um Linie und Spitze (gut sichtbar auf Kugeln, z. B. im Kalottenmodell) */
  halo?: string;
}

/**
 * Elektronenpfeil, der entlang seiner eigenen Kurve wächst (die Form bleibt
 * gleich, nur das Ende rückt vor), mit Leuchten und fließenden Elektronen.
 */
export function drawGrowingArrow(g: CanvasRenderingContext2D, o: GrowingArrowOptions): void {
  const grow = clamp01(o.grow);
  const alpha = o.alpha ?? 1;
  if (grow <= 0.001 || alpha <= 0.001) return;
  const bend = o.bend ?? 0.35;
  const head = o.head ?? 10;
  const c = electronArrowControl(o.from, o.to, bend);
  // Teilkurve 0 … grow (de Casteljau): neuer Kontrollpunkt und Endpunkt
  const c1 = { x: o.from.x + (c.x - o.from.x) * grow, y: o.from.y + (c.y - o.from.y) * grow };
  const end = quadPoint(o.from, c, o.to, grow);
  const angle = Math.atan2(end.y - c1.y, end.x - c1.x);
  const headLen = head * Math.min(1, grow * 4);
  const ex = end.x - Math.cos(angle) * headLen * 0.7;
  const ey = end.y - Math.sin(angle) * headLen * 0.7;
  const lw = o.lineWidth ?? 1.8;
  g.save();
  g.globalAlpha *= alpha;
  g.lineCap = 'round';
  if (o.halo) {
    g.strokeStyle = o.halo;
    g.lineWidth = lw + 4;
    g.beginPath();
    g.moveTo(o.from.x, o.from.y);
    g.quadraticCurveTo(c1.x, c1.y, ex, ey);
    g.stroke();
    if (headLen > 1) {
      g.save();
      g.lineJoin = 'round';
      g.lineWidth = 4;
      g.translate(end.x, end.y);
      g.rotate(angle);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-headLen, -headLen * 0.45);
      g.lineTo(-headLen * 0.78, 0);
      g.lineTo(-headLen, headLen * 0.45);
      g.closePath();
      g.stroke();
      g.restore();
    }
  }
  const glow = clamp01(o.glow ?? 0);
  if (glow > 0) {
    g.strokeStyle = withAlpha(o.color, 0.22 * glow);
    g.lineWidth = lw * 4.5;
    g.beginPath();
    g.moveTo(o.from.x, o.from.y);
    g.quadraticCurveTo(c1.x, c1.y, ex, ey);
    g.stroke();
  }
  g.strokeStyle = o.color;
  g.fillStyle = o.color;
  g.lineWidth = lw;
  g.beginPath();
  g.moveTo(o.from.x, o.from.y);
  g.quadraticCurveTo(c1.x, c1.y, ex, ey);
  g.stroke();
  if (headLen > 1) {
    if ((o.kind ?? 'pair') === 'pair') drawArrowHead(g, end.x, end.y, angle, headLen, o.color);
    else {
      const side = bend >= 0 ? -1 : 1;
      g.translate(end.x, end.y);
      g.rotate(angle);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-headLen, side * headLen * 0.5);
      g.lineTo(-headLen * 0.78, 0);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
  if (o.flow !== undefined && o.flow > 0 && o.flow < 1 && grow >= 0.999) {
    drawElectronFlow(g, o.from, o.to, bend, o.flow, o.kind === 'single' ? 1 : 2, o.color, Math.max(2.6, lw * 1.6), alpha);
  }
}

/**
 * Elektronen (Punkte mit Schein), die entlang eines Elektronenpfeils wandern.
 * `t` 0 … 1; am Ende blitzt am Ziel ein Ring auf.
 */
export function drawElectronFlow(
  g: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  bend: number,
  t: number,
  count: 1 | 2,
  color: string,
  radius = 3,
  alpha = 1,
): void {
  const c = electronArrowControl(from, to, bend);
  const s = easeInOut(t);
  const fade = Math.min(1, t / 0.12) * (1 - span01(t, 0.86, 1));
  g.save();
  g.globalAlpha *= alpha;
  for (let i = 0; i < count; i++) {
    const tt = clamp01(s - i * 0.07);
    const p = quadPoint(from, c, to, tt);
    // Schweif
    for (let k = 1; k <= 4; k++) {
      const q = quadPoint(from, c, to, clamp01(tt - k * 0.035));
      g.fillStyle = withAlpha(color, 0.16 * fade * (1 - k / 5));
      g.beginPath();
      g.arc(q.x, q.y, radius * (1 - k * 0.12), 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = withAlpha(color, 0.28 * fade);
    g.beginPath();
    g.arc(p.x, p.y, radius * 2.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = withAlpha(color, fade);
    g.beginPath();
    g.arc(p.x, p.y, radius, 0, Math.PI * 2);
    g.fill();
  }
  // Aufblitzen am Ziel
  const hit = span01(t, 0.78, 1);
  if (hit > 0 && hit < 1) {
    g.strokeStyle = withAlpha(color, 0.7 * (1 - hit));
    g.lineWidth = 2;
    g.beginPath();
    g.arc(to.x, to.y, radius * (1.5 + hit * 4), 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/** Weicher, pulsierender Schein (Übergangszustand, angegriffenes Atom). */
export function drawGlow(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, strength = 1, time = 0): void {
  if (strength <= 0.001 || r <= 0) return;
  const pulse = 0.8 + 0.2 * Math.sin(time * 4);
  const grad = g.createRadialGradient(x, y, 0, x, y, r * pulse);
  grad.addColorStop(0, withAlpha(color, 0.32 * strength));
  grad.addColorStop(0.55, withAlpha(color, 0.14 * strength));
  grad.addColorStop(1, withAlpha(color, 0));
  g.save();
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r * pulse, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/**
 * Zeitleiste unter den Schritt-Schaltflächen: ein dünner Balken über die ganze
 * Breite, gefüllt bis zum aktuellen Schritt plus Fortschritt im Schritt.
 */
export function drawStepTimeline(
  g: CanvasRenderingContext2D,
  rects: readonly { x: number; y: number; w: number; h: number }[],
  index: number,
  progress: number,
  color: string,
  track: string,
): void {
  if (!rects.length) return;
  const first = rects[0]!;
  const last = rects[rects.length - 1]!;
  const y = Math.max(...rects.map((r) => r.y + r.h)) + 4;
  const x0 = first.x + 6;
  const x1 = last.x + last.w - 6;
  g.save();
  g.lineCap = 'round';
  g.lineWidth = 3;
  g.strokeStyle = track;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
  const i = Math.max(0, Math.min(rects.length - 1, index));
  const r = rects[i]!;
  const fx = r.x + 6 + (r.w - 12) * clamp01(progress);
  g.strokeStyle = color;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(Math.max(x0 + 0.5, fx), y);
  g.stroke();
  g.fillStyle = color;
  g.beginPath();
  g.arc(fx, y, 4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/**
 * Ablauf „Alles abspielen“: nach jedem fertig gespielten Schritt eine kurze
 * Pause, dann der nächste Schritt – bis zum letzten. Die Simulation ruft
 * `next(dt, progress, isLast)` in `tick` auf und wechselt den Schritt, wenn
 * `true` zurückkommt.
 */
export class MechAutoplay {
  active = false;
  private hold = 0;
  constructor(private readonly pause = 0.35) {}
  start(): void {
    this.active = true;
    this.hold = 0;
  }
  stop(): void {
    this.active = false;
    this.hold = 0;
  }
  next(dt: number, progress: number, isLast: boolean): boolean {
    if (!this.active || progress < 1) return false;
    if (isLast) {
      this.stop();
      return false;
    }
    this.hold += dt;
    if (this.hold < this.pause) return false;
    this.hold = 0;
    return true;
  }
}

/**
 * Senkrechter Fortschrittsfaden neben einer Schrittliste: verbindet alle
 * Schritte und füllt sich bis zum aktuellen Schritt plus Fortschritt darin
 * (Reihen gleicher Höhe ab `y0`, Mitte der ersten Reihe bei y0 + rowH / 2).
 */
export function drawProcessThread(
  g: CanvasRenderingContext2D,
  x: number,
  y0: number,
  rowH: number,
  count: number,
  index: number,
  progress: number,
  color: string,
  track: string,
): void {
  if (count < 2) return;
  const yc = (k: number) => y0 + rowH * (k + 0.5);
  const head = yc(Math.max(0, Math.min(count - 1, index))) + (index < count - 1 ? rowH * clamp01(progress) : 0);
  g.save();
  g.lineCap = 'round';
  g.lineWidth = 3;
  g.strokeStyle = track;
  g.beginPath();
  g.moveTo(x, yc(0));
  g.lineTo(x, yc(count - 1));
  g.stroke();
  g.strokeStyle = color;
  g.beginPath();
  g.moveTo(x, yc(0));
  g.lineTo(x, head);
  g.stroke();
  for (let k = 0; k < count; k++) {
    g.fillStyle = yc(k) <= head + 0.5 ? color : track;
    g.beginPath();
    g.arc(x, yc(k), 3.2, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = withAlpha(color, 0.3);
  g.beginPath();
  g.arc(x, head, 8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, head, 4.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
