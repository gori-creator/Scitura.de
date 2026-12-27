/**
 * Schaltbild des RS-Flipflops mit sichtbarer Rückkopplung. Entworfen auf
 * 340 × 232 Einheiten und in das Rechteck eingepasst.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGate, drawLamp, drawSwitch, signalColor, strokeSignal } from '../../../sim-core/info';
import { QN, RN, SN, text, type View } from './common';
import { delaysOf, lowerInput, upperInput, type Bit, type GateKind, type Pair, type Speed } from './model';

export interface LatchDrawing {
  kind: GateKind;
  s: Bit;
  r: Bit;
  /** Ausgänge; `null` = unbestimmt. */
  out: Pair | null;
  /** Gatter, deren Ausgang sich in dieser Zeiteinheit geändert hat. */
  active?: { upper: boolean; lower: boolean };
  speed?: Speed;
  /** Eingänge antippbar. */
  tappable?: boolean;
  /** Strom aus: alle Signale 0 und ausgegraut. */
  off?: boolean;
}

export const LATCH_W = 340;
export const LATCH_H = 232;

/** Namen der Eingänge oben und unten. */
export function inputNames(kind: GateKind): { upper: string; lower: string } {
  return kind === 'nor' ? { upper: 'R', lower: 'S' } : { upper: SN, lower: RN };
}

export function drawLatch(v: View, r: Rect, d: LatchDrawing): void {
  const g = v.g;
  const th = v.th;
  const u = Math.min(r.w / LATCH_W, r.h / LATCH_H);
  const ox = r.x + (r.w - LATCH_W * u) / 2;
  const oy = r.y + (r.h - LATCH_H * u) / 2;
  const P = (x: number, y: number) => ({ x: ox + x * u, y: oy + y * u });
  const R = (x: number, y: number, w: number, h: number): Rect => ({ x: ox + x * u, y: oy + y * u, w: w * u, h: h * u });
  const veil = v.hidden;
  const sig = (x: Bit | null): Bit | null => (veil ? 0 : d.off ? 0 : x);
  const up = upperInput(d.kind, d.s, d.r);
  const low = lowerInput(d.kind, d.s, d.r);
  const q = sig(d.out ? d.out.q : null);
  const n = sig(d.out ? d.out.n : null);
  const names = inputNames(d.kind);
  const wire = (pts: [number, number][], s: Bit | null) => strokeSignal(g, th, pts.map(([x, y]) => P(x, y)), s, 17 * u);
  const dot = (x: number, y: number, s: Bit | null) => {
    const p = P(x, y);
    g.beginPath();
    g.arc(p.x, p.y, Math.max(3, 3.6 * u), 0, Math.PI * 2);
    g.fillStyle = signalColor(th, s);
    g.fill();
  };

  g.save();
  if (d.off) g.globalAlpha = 0.45;
  // Eingänge
  wire(
    [
      [56, 50],
      [142, 50],
    ],
    d.off ? 0 : up,
  );
  wire(
    [
      [56, 180],
      [142, 180],
    ],
    d.off ? 0 : low,
  );
  // Ausgänge
  wire(
    [
      [202, 68],
      [292, 68],
    ],
    q,
  );
  wire(
    [
      [202, 162],
      [292, 162],
    ],
    n,
  );
  // Rückkopplung: Q zum unteren, Q̄ zum oberen Gatter (die Leitungen kreuzen ohne Kontakt)
  wire(
    [
      [232, 68],
      [232, 96],
      [112, 133],
      [112, 144],
      [142, 144],
    ],
    q,
  );
  wire(
    [
      [254, 162],
      [254, 134],
      [112, 97],
      [112, 86],
      [142, 86],
    ],
    n,
  );
  dot(232, 68, q);
  dot(254, 162, n);

  const type = d.kind;
  drawGate(g, th, R(142, 34, 60, 68), type, { style: v.style, active: !veil && d.active?.upper });
  drawGate(g, th, R(142, 128, 60, 68), type, { style: v.style, active: !veil && d.active?.lower });
  drawSwitch(g, th, R(2, 32, 54, 36), names.upper, d.off ? null : up === 1);
  drawSwitch(g, th, R(2, 162, 54, 36), names.lower, d.off ? null : low === 1);
  drawLamp(g, th, R(290, 45, 46, 46), 'Q', q, false, veil || !!d.off);
  drawLamp(g, th, R(290, 139, 46, 46), QN, n, false, veil || !!d.off);
  g.restore();

  // Beschriftungen abseits der Leitungen
  const word = (name: string) => v.tr(name === 'S' || name === SN ? 'wordSet' : 'wordReset');
  // Verdeckt ohne Wirkung: Oft ist gerade danach gefragt
  if (!veil) {
    text(v, word(names.upper), P(2, 26).x, P(2, 26).y, { size: 12, color: th.muted });
    text(v, word(names.lower), P(2, 214).x, P(2, 214).y, { size: 12, color: th.muted });
  }
  const [du, dl] = delaysOf(d.speed ?? 'gleich');
  const delay = (k: number) => v.tr(k === 1 ? 'delayOne' : 'delayTwo');
  text(v, delay(du), P(172, 26).x, P(172, 26).y, { size: 11.5, color: th.muted, align: 'center', weight: du === 2 ? 700 : 400 });
  text(v, delay(dl), P(172, 214).x, P(172, 214).y, { size: 11.5, color: th.muted, align: 'center', weight: dl === 2 ? 700 : 400 });

  if (d.tappable) {
    const label = (name: string, x: Bit) => v.tr('kInput', { n: name, v: x });
    v.hit(d.kind === 'nor' ? 'sw-r' : 'sw-s', R(0, 28, 62, 44), label(names.upper, up));
    v.hit(d.kind === 'nor' ? 'sw-s' : 'sw-r', R(0, 158, 62, 44), label(names.lower, low));
  }
}

export type BlockKind = 'latch' | 'ff';

/**
 * Blocksymbol eines D-Speichers: Latch mit Takteingang, Flipflop mit
 * Dreieck (dynamischer Eingang, nur die Flanke zählt).
 */
export function drawBlock(v: View, r: Rect, kind: BlockKind, o: { d?: string; c?: string; q?: number | string | null; clockNow?: Bit } = {}): void {
  const g = v.g;
  const th = v.th;
  const bw = Math.min(r.w * 0.5, r.h * 0.95);
  const bh = Math.min(r.h, bw * 1.15);
  const x = r.x + (r.w - bw) / 2;
  const y = r.y + (r.h - bh) / 2;
  const yd = y + bh * 0.27;
  const yc = y + bh * 0.73;
  const stub = Math.min(26, (r.w - bw) / 2);
  g.save();
  roundRect(g, x, y, bw, bh, 3);
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.2 : 0.09);
  g.fill();
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.moveTo(x - stub, yd);
  g.lineTo(x, yd);
  g.moveTo(x - stub, yc);
  g.lineTo(x, yc);
  g.moveTo(x + bw, yd);
  g.lineTo(x + bw + stub, yd);
  g.stroke();
  if (kind === 'ff') {
    g.beginPath();
    g.moveTo(x, yc - 7);
    g.lineTo(x + 11, yc);
    g.lineTo(x, yc + 7);
    g.stroke();
  }
  g.restore();
  const size = Math.max(11.5, Math.min(14, bh * 0.19));
  text(v, '1D', x + 6, yd + 1, { size, weight: 700, base: 'middle', mono: true });
  text(v, 'C1', x + (kind === 'ff' ? 16 : 6), yc + 1, { size, weight: 700, base: 'middle', mono: true });
  text(v, o.d ?? 'D', x - stub - 6, yd + 1, { size: 13, weight: 700, base: 'middle', align: 'right' });
  text(v, o.c ?? 'C', x - stub - 6, yc + 1, { size: 13, weight: 700, base: 'middle', align: 'right' });
  const q = o.q === undefined || o.q === null ? 'Q' : `Q = ${o.q}`;
  // über der Ausgangsleitung, damit nichts in das Nachbarsymbol ragt
  text(v, q, x + bw + 3, yd - 6, { size: 12.5, weight: 700 });
}
