/**
 * Chiffrierscheibe: außen das Klartextalphabet, innen das drehbare
 * Geheimtextalphabet. Zeichnen, Treffer bestimmen und Drehen in Schlüssel umrechnen.
 */
import { roundRect, withAlpha } from '../../draw';
import type { Theme } from '../../theme';
import { ALPHABET, LETTERS, mod } from './letters';

export const DISC_STEP = (2 * Math.PI) / LETTERS;

export interface DiscGeometry {
  cx: number;
  cy: number;
  /** Außenradius des äußeren Rings. */
  r: number;
}

/** Ringgrenzen als Anteil des Außenradius. */
const RING = { outer: 1, middle: 0.8, inner: 0.6 };

/** Mitte eines Buchstabenfelds; `turn` = Drehung der inneren Scheibe in Schritten. */
export function discPoint(d: DiscGeometry, ring: 'outer' | 'inner', index: number, turn = 0): { x: number; y: number } {
  const a = (ring === 'outer' ? index : index - turn) * DISC_STEP - Math.PI / 2;
  const rad = d.r * (ring === 'outer' ? (RING.outer + RING.middle) / 2 : (RING.middle + RING.inner) / 2);
  return { x: d.cx + rad * Math.cos(a), y: d.cy + rad * Math.sin(a) };
}

/** Winkel eines Punkts in Schritten (0 = oben, im Uhrzeigersinn). */
export function discAngle(d: DiscGeometry, x: number, y: number): number {
  return (Math.atan2(y - d.cy, x - d.cx) + Math.PI / 2) / DISC_STEP;
}

/** Buchstabe unter dem Punkt, „knob“ in der Mitte oder `null`. */
export function discHit(d: DiscGeometry, x: number, y: number, turn: number): { ring: 'outer' | 'inner'; index: number } | 'knob' | null {
  const dist = Math.hypot(x - d.cx, y - d.cy) / d.r;
  if (dist > RING.outer) return null;
  if (dist < RING.inner) return 'knob';
  const a = discAngle(d, x, y);
  return dist >= RING.middle ? { ring: 'outer', index: mod(Math.round(a)) } : { ring: 'inner', index: mod(Math.round(a + turn)) };
}

/** Neue Drehung, wenn die innere Scheibe von Winkel `from` nach `to` gezogen wird (in Schritten, 0 ≤ … < 26). */
export function discTurn(start: number, from: number, to: number): number {
  return mod(start - (to - from));
}

export interface DiscOptions extends DiscGeometry {
  /** Drehung der inneren Scheibe (= Schlüssel; Zwischenwerte beim Ziehen erlaubt). */
  turn: number;
  /** Hervorgehobener Klartextbuchstabe (Nummer) mit dem Partner darunter. */
  selected?: number | null;
  outerLabel: string;
  innerLabel: string;
  /** Text in der Mitte. */
  center: string;
  centerSub?: string;
  /** Schriftgröße der Buchstaben. */
  size?: number;
  /** Schriftgröße der Ringbeschriftung (Vorgabe: passend zum Radius, mindestens 11). */
  legendSize?: number;
  /** Ringbeschriftung in der Mitte zeigen (Vorgabe: ja). */
  legend?: boolean;
}

export function drawDisc(g: CanvasRenderingContext2D, th: Theme, o: DiscOptions): void {
  const { cx, cy, r } = o;
  const plain = th.series[0]!;
  const cipher = th.series[3]!;
  const key = Math.round(o.turn);
  const size = o.size ?? Math.max(11, r * 0.095);
  const ring = (outer: number, inner: number, fill: string) => {
    g.beginPath();
    g.arc(cx, cy, r * outer, 0, Math.PI * 2);
    g.arc(cx, cy, r * inner, 0, Math.PI * 2, true);
    g.fillStyle = fill;
    g.fill();
  };
  g.save();
  g.lineJoin = 'round';
  ring(RING.outer, RING.middle, withAlpha(plain, th.dark ? 0.2 : 0.1));
  ring(RING.middle, RING.inner, withAlpha(cipher, th.dark ? 0.26 : 0.15));
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.lineWidth = 1.5;
  for (const k of [RING.outer, RING.middle, RING.inner]) {
    g.beginPath();
    g.arc(cx, cy, r * k, 0, Math.PI * 2);
    g.stroke();
  }
  // Trennstriche: außen fest, innen gedreht
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(th.text, 0.25);
  const ticks = (from: number, to: number, turn: number) => {
    for (let i = 0; i < LETTERS; i++) {
      const a = (i + 0.5 - turn) * DISC_STEP - Math.PI / 2;
      g.beginPath();
      g.moveTo(cx + r * from * Math.cos(a), cy + r * from * Math.sin(a));
      g.lineTo(cx + r * to * Math.cos(a), cy + r * to * Math.sin(a));
      g.stroke();
    }
  };
  ticks(RING.middle, RING.outer, 0);
  ticks(RING.inner, RING.middle, o.turn);

  // Ausgewähltes Paar: ein Fenster über beide Ringe
  const sel = o.selected ?? null;
  if (sel !== null) {
    const a = sel * DISC_STEP - Math.PI / 2;
    g.beginPath();
    g.arc(cx, cy, r * 1.015, a - DISC_STEP / 2, a + DISC_STEP / 2);
    g.arc(cx, cy, r * (RING.inner - 0.015), a + DISC_STEP / 2, a - DISC_STEP / 2, true);
    g.closePath();
    g.fillStyle = withAlpha(cipher, th.dark ? 0.35 : 0.25);
    g.fill();
    g.strokeStyle = cipher;
    g.lineWidth = 3;
    g.stroke();
  }

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < LETTERS; i++) {
    const p = discPoint(o, 'outer', i);
    g.fillStyle = th.text;
    g.font = `${i === sel ? 800 : 600} ${size * (i === sel ? 1.2 : 1)}px ${th.font}`;
    g.fillText(ALPHABET[i]!, p.x, p.y + 1);
    const q = discPoint(o, 'inner', i, o.turn);
    const mine = sel !== null && i === mod(sel + key);
    g.font = `${mine ? 800 : 600} ${size * (mine ? 1.2 : 1)}px ${th.font}`;
    g.fillText(ALPHABET[i]!, q.x, q.y + 1);
  }

  // Mitte: Griff mit Schlüssel
  g.beginPath();
  g.arc(cx, cy, r * RING.inner, 0, Math.PI * 2);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.025);
  g.fill();
  g.fillStyle = th.text;
  g.font = `700 ${Math.max(15, r * 0.13)}px ${th.font}`;
  g.fillText(o.center, cx, cy - (o.centerSub ? r * 0.06 : 0));
  if (o.centerSub) {
    g.fillStyle = th.muted;
    g.font = `400 ${Math.max(11.5, r * 0.07)}px ${th.font}`;
    g.fillText(o.centerSub, cx, cy + r * 0.09);
  }
  // Legende der Ringe: über und unter der Mitte, mit Farbfeld
  const legend = (label: string, color: string, y: number) => {
    g.font = `600 ${o.legendSize ?? Math.max(11, r * 0.06)}px ${th.font}`;
    const w = g.measureText(label).width;
    roundRect(g, cx - w / 2 - 18, y - 6, 12, 12, 3);
    g.fillStyle = withAlpha(color, 0.35);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = th.muted;
    g.fillText(label, cx + 3, y + 1);
  };
  if (o.legend !== false) {
    // Auf kleinen Scheiben rückt die Legende zur Mitte, damit sie den Ring nicht berührt
    const room = (label: string) => {
      g.font = `600 ${o.legendSize ?? Math.max(11, r * 0.06)}px ${th.font}`;
      const half = g.measureText(label).width / 2 + 21;
      return Math.max(15, Math.sqrt(Math.max(0, (r * RING.inner) ** 2 - half * half)) - 7);
    };
    legend(o.outerLabel, plain, cy - Math.min(r * 0.36, room(o.outerLabel)));
    legend(o.innerLabel, cipher, cy + Math.min(r * 0.32, room(o.innerLabel)));
  }
  g.restore();
}
