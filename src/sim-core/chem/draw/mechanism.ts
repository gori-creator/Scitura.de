/**
 * Bausteine für Reaktionsmechanismen: gebogene Elektronenpfeile (volle Spitze
 * für ein Elektronenpaar, halbe Spitze für ein einzelnes Elektron), Reaktionspfeile,
 * Übergangszustand in eckigen Klammern mit ‡, angedeutete (teilweise) Bindungen.
 * δ+/δ− und Formalladungen: `drawDelta`, `drawCircledCharge` (molecule-draw.ts).
 */
import { drawArrowHead, subText } from '../../draw';
import type { ChemTheme } from './atoms';

export interface Point {
  x: number;
  y: number;
}

export interface ElectronArrowOptions {
  from: Point;
  to: Point;
  /** Elektronenpaar (volle Spitze) oder einzelnes Elektron (halbe Spitze, „Angelhaken“) */
  kind?: 'pair' | 'single';
  /** Krümmung als Anteil der Länge, Vorzeichen = Seite (Standard 0,35) */
  bend?: number;
  color: string;
  lineWidth?: number;
  /** Länge der Pfeilspitze in px (Standard 10) */
  head?: number;
}

/** Kontrollpunkt der quadratischen Bézierkurve eines Elektronenpfeils. */
export function electronArrowControl(from: Point, to: Point, bend = 0.35): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // Normale (nach links bei Blick in Pfeilrichtung, y nach unten)
  return { x: (from.x + to.x) / 2 + dy * bend, y: (from.y + to.y) / 2 - dx * bend };
}

/** Punkt auf der Kurve bei t ∈ [0, 1]. */
export function electronArrowPoint(from: Point, to: Point, t: number, bend = 0.35): Point {
  const c = electronArrowControl(from, to, bend);
  const u = 1 - t;
  return { x: u * u * from.x + 2 * u * t * c.x + t * t * to.x, y: u * u * from.y + 2 * u * t * c.y + t * t * to.y };
}

/** Gebogener Elektronenpfeil. */
export function drawElectronArrow(g: CanvasRenderingContext2D, o: ElectronArrowOptions): void {
  const bend = o.bend ?? 0.35;
  const head = o.head ?? 10;
  const c = electronArrowControl(o.from, o.to, bend);
  const angle = Math.atan2(o.to.y - c.y, o.to.x - c.x);
  // Linie endet etwas vor der Spitze, damit sie nicht durch die Spitze ragt
  const ex = o.to.x - Math.cos(angle) * head * 0.7;
  const ey = o.to.y - Math.sin(angle) * head * 0.7;
  g.save();
  g.strokeStyle = o.color;
  g.fillStyle = o.color;
  g.lineWidth = o.lineWidth ?? 1.8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(o.from.x, o.from.y);
  g.quadraticCurveTo(c.x, c.y, ex, ey);
  g.stroke();
  if ((o.kind ?? 'pair') === 'pair') {
    drawArrowHead(g, o.to.x, o.to.y, angle, head, o.color);
  } else {
    // Halbe Spitze auf der Außenseite der Krümmung
    const side = bend >= 0 ? -1 : 1;
    g.translate(o.to.x, o.to.y);
    g.rotate(angle);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-head, side * head * 0.5);
    g.lineTo(-head * 0.78, 0);
    g.closePath();
    g.fill();
  }
  g.restore();
}

export type ReactionArrowKind = 'forward' | 'equilibrium' | 'resonance';

/** Reaktionspfeil (→), Gleichgewichtspfeil (⇌) oder Mesomeriepfeil (↔), optional beschriftet. */
export function drawReactionArrow(
  g: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  o: { kind?: ReactionArrowKind; color: string; lineWidth?: number; head?: number; above?: string; below?: string; theme?: ChemTheme },
): void {
  const kind = o.kind ?? 'forward';
  const head = o.head ?? 10;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  g.save();
  g.translate(x1, y1);
  g.rotate(angle);
  g.strokeStyle = o.color;
  g.fillStyle = o.color;
  g.lineWidth = o.lineWidth ?? 1.6;
  g.lineCap = 'butt';
  const line = (ya: number, from: number, to: number) => {
    g.beginPath();
    g.moveTo(from, ya);
    g.lineTo(to, ya);
    g.stroke();
  };
  if (kind === 'forward') {
    line(0, 0, len - head * 0.7);
    drawArrowHead(g, len, 0, 0, head, o.color);
  } else if (kind === 'resonance') {
    line(0, head * 0.7, len - head * 0.7);
    drawArrowHead(g, len, 0, 0, head, o.color);
    drawArrowHead(g, 0, 0, Math.PI, head, o.color);
  } else {
    // Gleichgewicht: zwei Linien mit halben Spitzen
    const d = Math.max(3, head * 0.35);
    line(-d, 0, len);
    line(d, 0, len);
    halfHead(g, len, -d, 0, head, -1);
    halfHead(g, 0, d, Math.PI, head, -1);
  }
  g.restore();
  if (o.theme && (o.above || o.below)) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const size = 13;
    if (o.above) subText(g, o.above, mx, my - size, { size, family: o.theme.font, color: o.theme.text });
    if (o.below) subText(g, o.below, mx, my + size, { size, family: o.theme.font, color: o.theme.text });
  }
}

/** Halbe Pfeilspitze (eine Seite), `side` −1 = nach oben (in Pfeilrichtung links). */
function halfHead(g: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, side: -1 | 1): void {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-length, side * length * 0.45);
  g.lineTo(-length * 0.78, 0);
  g.closePath();
  g.fill();
  g.restore();
}

/** Teilweise gebildete oder gelöste Bindung im Übergangszustand (gestrichelt). */
export function drawPartialBond(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, lineWidth = 1.6): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lineWidth;
  g.setLineDash([lineWidth * 2.2, lineWidth * 2]);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.restore();
}

/**
 * Eckige Klammern um einen Bereich; mit `dagger` das Zeichen ‡ oben rechts
 * (Übergangszustand). Optional eine Ladung hinter der Klammer.
 */
export function drawTransitionBrackets(
  g: CanvasRenderingContext2D,
  rect: { x: number; y: number; w: number; h: number },
  o: { theme: ChemTheme; dagger?: boolean; charge?: string; lineWidth?: number },
): void {
  const t = o.theme;
  const arm = Math.min(10, rect.w * 0.12);
  g.save();
  g.strokeStyle = t.text;
  g.lineWidth = o.lineWidth ?? 1.6;
  g.lineJoin = 'miter';
  g.beginPath();
  g.moveTo(rect.x + arm, rect.y);
  g.lineTo(rect.x, rect.y);
  g.lineTo(rect.x, rect.y + rect.h);
  g.lineTo(rect.x + arm, rect.y + rect.h);
  g.moveTo(rect.x + rect.w - arm, rect.y);
  g.lineTo(rect.x + rect.w, rect.y);
  g.lineTo(rect.x + rect.w, rect.y + rect.h);
  g.lineTo(rect.x + rect.w - arm, rect.y + rect.h);
  g.stroke();
  const size = 16;
  const parts = [o.dagger !== false ? '‡' : '', o.charge ?? ''].filter(Boolean).join(' ');
  if (parts) {
    g.font = `600 ${size}px ${t.font}`;
    g.fillStyle = t.text;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillText(parts, rect.x + rect.w + 3, rect.y - size * 0.35);
  }
  g.restore();
}
