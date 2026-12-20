/**
 * Bewegungssystem für Reaktionsanimationen (Vorbild: ruhige Erklärvideos wie Manim).
 * Regeln und Begründung: `docs/BEWEGUNG.md`.
 *
 * - Drei feste Kurven: `move` (jeder Ortswechsel), `enter` (Einblenden, Zeichnen),
 *   `pop` (Zahlen und Schilder, kleines Überschwingen).
 * - Genau drei Effekte: Hervorheben (`highlightDisc`), Weg zeigen (`showPath`,
 *   `FLIGHT`), Aufploppen (`popScale`).
 * - Ablauf: `createTrack` baut mit anime.js eine Zeitleiste aus Teilvorgängen
 *   (`Segment`) und liest sie per `seek` an einer beliebigen Zeit ab. Die Zeit liefert
 *   unsere Uhr; anime.js läuft nie von selbst. Dadurch bleiben Abspielen, Pause,
 *   Springen zum Ende und reduzierte Bewegung unverändert.
 * Farben kommen immer aus dem Theme der Simulation.
 */
import { createTimeline } from 'animejs/timeline';
import { withAlpha } from './draw';

/* ---------- Kurven ---------- */

const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);

/** Ortswechsel: weiches inOutCubic. */
export const move = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** Einblenden und Zeichnen: outCubic. */
export const enter = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);
/** Zahlen und Schilder: outBack mit kleinem Überschwingen (etwa 6 %). */
export const pop = (t: number): number => {
  const x = clamp01(t);
  const c1 = 1.1;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const linear = (t: number): number => clamp01(t);

export const CURVES = { move, enter, pop, linear } as const;
export type Curve = keyof typeof CURVES;

/** Anteil von `t` zwischen `a` und `b` (0 … 1, begrenzt). */
export const span = (t: number, a: number, b: number): number => clamp01((t - a) / (b - a));

/** Maßstab eines aufploppenden Schildes: 0,9 → 1,06 → 1 (`k` 0 … 1). */
export function popScale(k: number): number {
  const x = clamp01(k);
  if (x < 0.55) return 0.9 + (1.06 - 0.9) * enter(x / 0.55);
  return 1.06 - 0.06 * move((x - 0.55) / 0.45);
}

/* ---------- Feste Werte ---------- */

/** Strichstärken (px) und Strichelung: wenige feste Werte statt vieler Einzelfälle. */
export const STROKE = { thin: 1.4, normal: 2, thick: 3 } as const;
export const DASH: readonly [number, number] = [5, 6];
/** Deckkraft der flachen Scheibe hinter hervorgehobenen Atomen. */
export const HIGHLIGHT_ALPHA = 0.16;
/** Versatz (px), um den Untertitel beim Ein- und Ausblenden gleiten. */
export const SUBTITLE_SHIFT = 7;

/**
 * Aufbau eines Flugs (Anteile 0 … 1 des Zeitfensters): erst zeichnet sich der Pfad
 * (`draw`), dann gleitet das Teilchen darauf (`glide`), zuletzt kommt es an: der Pfad
 * blendet aus und eine neue Bindung zeichnet sich (`settle`).
 */
export const FLIGHT = { draw: [0, 0.2], glide: [0.2, 0.82], settle: [0.82, 1] } as const;

/* ---------- Zeitleiste ---------- */

/** Ein Teilvorgang: `key` läuft von `from` bis `to` (Sekunden) von 0 nach 1 mit der gewählten Kurve. */
export interface Segment {
  key: string;
  from: number;
  to: number;
  curve: Curve;
}

/** Die drei Teile eines Flugs aus einem Zeitfenster (Schlüssel `key.draw`, `key.glide`, `key.settle`; Ankunft linear, damit Verbraucher selbst weich machen). */
export function flightSegments(key: string, win: readonly [number, number]): Segment[] {
  const len = win[1] - win[0];
  const at = (r: readonly [number, number]) => ({ from: win[0] + len * r[0], to: win[0] + len * r[1] });
  return [
    { key: `${key}.draw`, ...at(FLIGHT.draw), curve: 'enter' },
    { key: `${key}.glide`, ...at(FLIGHT.glide), curve: 'move' },
    { key: `${key}.settle`, ...at(FLIGHT.settle), curve: 'linear' },
  ];
}

export interface Track {
  /** Stellt die Zeitleiste auf `seconds` und gibt den Wert von `key` zurück (0 vor, 1 nach dem Teilvorgang; unbekannter Schlüssel: 1). */
  at(seconds: number, key: string): number;
}

/**
 * Baut aus den Teilvorgängen eine anime.js-Zeitleiste (ohne Autoplay) und liest sie
 * über `seek` ab. Rückwärts springen funktioniert; der Wert hängt nur von der Zeit ab.
 */
export function createTrack(segments: readonly Segment[]): Track {
  const state: Record<string, number> = {};
  const tl = createTimeline({ autoplay: false });
  for (const s of segments) {
    state[s.key] = 0;
    tl.add(state, { [s.key]: [0, 1], duration: Math.max(1, (s.to - s.from) * 1000), ease: CURVES[s.curve] }, s.from * 1000);
  }
  let last = -1;
  return {
    at(seconds, key) {
      const ms = Math.max(0, seconds * 1000);
      if (ms !== last) {
        tl.seek(ms);
        last = ms;
      }
      return state[key] ?? 1;
    },
  };
}

/* ---------- Effekte ---------- */

/** Effekt 1, Hervorheben: flache, halbtransparente Scheibe hinter einem Atom. */
export function highlightDisc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number): void {
  if (alpha <= 0.002) return;
  g.save();
  g.fillStyle = withAlpha(color, HIGHLIGHT_ALPHA * alpha);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export interface P2 {
  x: number;
  y: number;
}

/** Punkt auf einer quadratischen Kurve (Start `a`, Kontrollpunkt `c`, Ziel `b`). */
export function curvePoint(a: P2, c: P2, b: P2, k: number): P2 {
  const u = 1 - k;
  return { x: u * u * a.x + 2 * u * k * c.x + k * k * b.x, y: u * u * a.y + 2 * u * k * c.y + k * k * b.y };
}

/** Kontrollpunkt eines flachen Bogens, der nach rechts (bzw. mit negativem `bulge` nach links) ausbeult. */
export function arcControl(a: P2, b: P2, bulge: number): P2 {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (nx < 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: (a.x + b.x) / 2 + nx * len * bulge, y: (a.y + b.y) / 2 + ny * len * bulge };
}

/**
 * Effekt 2, Weg zeigen: dünner, gestrichelter, gebogener Pfad vom Start `a` zum Ziel
 * `b`. `drawn` (0 … 1) ist der schon gezeichnete Anteil, `alpha` das Ausblenden danach.
 */
export function showPath(g: CanvasRenderingContext2D, a: P2, c: P2, b: P2, drawn: number, color: string, alpha = 1, width: number = STROKE.thin): void {
  if (drawn <= 0.001 || alpha <= 0.002) return;
  g.save();
  g.strokeStyle = withAlpha(color, 0.75 * alpha);
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash([DASH[0], DASH[1]]);
  g.beginPath();
  g.moveTo(a.x, a.y);
  const n = 48;
  for (let i = 1; i <= n; i++) {
    const p = curvePoint(a, c, b, (i / n) * Math.min(1, drawn));
    g.lineTo(p.x, p.y);
  }
  g.stroke();
  g.restore();
}
