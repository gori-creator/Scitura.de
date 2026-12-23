/**
 * Bausteine der Bilder: Pfeil auf dem Einheitskreis, Wahrscheinlichkeitsbalken,
 * Amplitudenbalken mit Vorzeichen, Messergebnisse und Schaltbilder.
 * Beschriftungen stehen immer neben Linien und Formen, nie darauf.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, line, measure, mainColor, oneColor, pct, text, zeroColor, type View } from './common';
import { mirrorAngle, type Gate, type Qubit } from './model';

export interface CircleOptions {
  /** Früherer Zustand, gestrichelt. */
  ghost?: Qubit | null;
  /** Spiegelachse eines Gatters, gestrichelt. */
  mirror?: Gate | null;
  /** Nur |0⟩ und |1⟩ beschriften (kleine Kreise). */
  small?: boolean;
  /** Projektionen a und b einzeichnen. */
  parts?: boolean;
  /** Pfeil verbergen (verdeckte Lösung). */
  veiled?: boolean;
}

/** Platz, den `circle` mit Radius R belegt. */
export const circleSize = (R: number, small = false): { w: number; h: number } => (small ? { w: 2 * R + 30, h: 2 * R + 22 } : { w: 2 * R + 76, h: 2 * R + 40 });

function arrow(v: View, x0: number, y0: number, x1: number, y1: number, color: string, width: number, dash: number[] = []): void {
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = Math.min(11, Math.hypot(x1 - x0, y1 - y0) / 3);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1 - head * 0.6 * Math.cos(a), y1 - head * 0.6 * Math.sin(a));
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - head * Math.cos(a - 0.45), y1 - head * Math.sin(a - 0.45));
  g.lineTo(x1 - head * Math.cos(a + 0.45), y1 - head * Math.sin(a + 0.45));
  g.closePath();
  g.fill();
  g.restore();
}

/** Einheitskreis mit |0⟩ nach rechts und |1⟩ nach oben. */
export function circle(v: View, cx: number, cy: number, R: number, state: Qubit, o: CircleOptions = {}): void {
  const g = v.g;
  const th = v.th;
  const at = (s: Qubit): [number, number] => [cx + s[0] * R, cy - s[1] * R];
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = withAlpha(mainColor(v), th.dark ? 0.08 : 0.05);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 1.4;
  g.stroke();
  g.beginPath();
  g.strokeStyle = withAlpha(th.text, 0.22);
  g.moveTo(cx - R, cy);
  g.lineTo(cx + R, cy);
  g.moveTo(cx, cy - R);
  g.lineTo(cx, cy + R);
  g.stroke();
  if (o.mirror) {
    const a = (mirrorAngle(o.mirror) * Math.PI) / 180;
    g.beginPath();
    g.setLineDash([3, 4]);
    g.strokeStyle = th.series[4]!;
    g.lineWidth = 2;
    g.moveTo(cx - R * Math.cos(a), cy + R * Math.sin(a));
    g.lineTo(cx + R * Math.cos(a), cy - R * Math.sin(a));
    g.stroke();
  }
  g.restore();
  const size = o.small ? 12 : 13.5;
  text(v, '|0⟩', cx + R + 5, cy + 4, { size, weight: 700, color: zeroColor(v) });
  text(v, '|1⟩', cx, cy - R - 6, { size, weight: 700, color: oneColor(v), align: 'center' });
  if (!o.small) {
    text(v, '−|0⟩', cx - R - 5, cy + 4, { size: 12, color: th.muted, align: 'right' });
    text(v, '−|1⟩', cx, cy + R + 15, { size: 12, color: th.muted, align: 'center' });
  }
  if (o.veiled) {
    text(v, '?', cx + R * 0.45, cy - R * 0.3, { size: Math.max(18, R * 0.45), weight: 700, color: th.muted, align: 'center' });
    return;
  }
  if (o.ghost) {
    const [gx, gy] = at(o.ghost);
    arrow(v, cx, cy, gx, gy, withAlpha(th.text, 0.45), 2, [5, 4]);
  }
  const [x, y] = at(state);
  if (o.parts) {
    g.save();
    g.lineCap = 'butt';
    g.lineWidth = 4;
    g.strokeStyle = zeroColor(v);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(x, cy);
    g.stroke();
    g.strokeStyle = oneColor(v);
    g.beginPath();
    g.moveTo(x, cy);
    g.lineTo(x, y);
    g.stroke();
    g.restore();
  }
  arrow(v, cx, cy, x, y, th.text, 3);
  g.save();
  g.beginPath();
  g.arc(cx, cy, 3, 0, Math.PI * 2);
  g.fillStyle = th.text;
  g.fill();
  g.restore();
}

/**
 * Ein Balken von 100 %, geteilt in „Ergebnis 0“ und „Ergebnis 1“; die Zahlen stehen darüber.
 * Höhe 42.
 */
export function probabilityBar(v: View, x: number, y: number, w: number, p0: number, p1: number, veiled = false): number {
  const g = v.g;
  line(v, veiled ? `${v.tr('outcome0')}: ?` : `${v.tr('outcome0')}: ${pct(v, p0)}`, x, y + 12, w / 2 - 4, { size: 13, weight: 700, color: zeroColor(v) });
  line(v, veiled ? `${v.tr('outcome1')}: ?` : `${v.tr('outcome1')}: ${pct(v, p1)}`, x + w, y + 12, w / 2 - 4, { size: 13, weight: 700, color: oneColor(v), align: 'right' });
  const by = y + 19;
  box(v, { x, y: by, w, h: 20 });
  if (!veiled) {
    g.save();
    g.fillStyle = withAlpha(zeroColor(v), 0.75);
    g.fillRect(x + 1, by + 1, Math.max(0, (w - 2) * p0), 18);
    // Schraffur: auch ohne Farbe von „0“ zu unterscheiden
    const from = x + 1 + (w - 2) * p0;
    const width = (w - 2) * p1;
    g.fillStyle = withAlpha(oneColor(v), 0.75);
    g.fillRect(from, by + 1, width, 18);
    g.beginPath();
    g.rect(from, by + 1, width, 18);
    g.clip();
    g.strokeStyle = withAlpha(v.th.bg, 0.8);
    g.lineWidth = 2;
    for (let sx = from - 20; sx < from + width; sx += 9) {
      g.beginPath();
      g.moveTo(sx, by + 19);
      g.lineTo(sx + 18, by + 1);
      g.stroke();
    }
    g.restore();
  }
  return 42;
}

/** Amplituden als Balken nach oben (positiv) und unten (negativ) mit Nulllinie. */
export function signedBars(v: View, r: Rect, values: readonly number[], labels: readonly string[], veiled = false, under: readonly string[] = []): void {
  const g = v.g;
  const n = values.length;
  const cw = r.w / n;
  const top = r.y + 18;
  const extra = under.length ? 17 : 0;
  const bottom = r.y + r.h - 38 - extra;
  const zero = (top + bottom) / 2;
  const half = (bottom - top) / 2;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(r.x, zero);
  g.lineTo(r.x + r.w, zero);
  g.stroke();
  g.restore();
  values.forEach((value, i) => {
    const mid = r.x + (i + 0.5) * cw;
    const bw = Math.min(46, cw * 0.55);
    const h = veiled ? 0 : Math.abs(value) * half;
    if (h > 0) {
      g.save();
      g.fillStyle = withAlpha(value < 0 ? v.th.series[1]! : mainColor(v), 0.78);
      g.fillRect(mid - bw / 2, value < 0 ? zero + 1 : zero - h, bw, Math.max(0, h - 1));
      g.restore();
    }
    const s = veiled ? '?' : v.fmt.num(value, 3);
    const ty = !veiled && value < 0 ? zero + h + 15 : zero - h - 6;
    text(v, s, mid, ty, { size: 12.5, weight: 700, align: 'center' });
    text(v, `|${labels[i]}⟩`, mid, r.y + r.h - 4 - extra, { size: 13.5, weight: 700, align: 'center' });
    if (under[i]) text(v, under[i]!, mid, r.y + r.h - 4, { size: 12.5, color: v.th.muted, align: 'center' });
  });
}

/** Ergebnisfeld einer Messung: 0, 1 oder ?. */
export function bitBox(v: View, r: Rect, bit: 0 | 1 | null): void {
  const col = bit === null ? v.th.muted : bit ? oneColor(v) : zeroColor(v);
  box(v, r, { fill: withAlpha(col, v.th.dark ? 0.25 : 0.13), stroke: col, width: 2, dash: bit === null ? [4, 3] : [] });
  text(v, bit === null ? '?' : String(bit), r.x + r.w / 2, r.y + r.h / 2 + 1, { size: Math.min(26, r.h * 0.6), weight: 800, align: 'center', base: 'middle' });
}

export function gateBox(v: View, r: Rect, label: string, active = false): void {
  const col = active ? v.th.series[4]! : mainColor(v);
  box(v, r, { fill: withAlpha(col, v.th.dark ? 0.3 : 0.16), stroke: col, width: active ? 2.8 : 1.6 });
  text(v, label, r.x + r.w / 2, r.y + r.h / 2 + 1, { size: 15, weight: 800, align: 'center', base: 'middle' });
}

/** Eine Leitung mit Gattern; `active` = Nummer des hervorgehobenen Gatters (1 bis n). */
export function wire(v: View, r: Rect, input: string, gates: readonly string[], active: number, slots: number): void {
  const g = v.g;
  const y = r.y + r.h / 2;
  const inW = Math.max(34, measure(v, input, 14, 700) + 8);
  text(v, input, r.x, y + 5, { size: 14, weight: 700 });
  const x0 = r.x + inW;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(r.x + r.w, y);
  g.stroke();
  g.restore();
  const step = (r.w - inW) / Math.max(1, slots);
  const bw = Math.min(40, step - 8);
  gates.forEach((label, i) => gateBox(v, { x: x0 + (i + 0.5) * step - bw / 2, y: y - 16, w: bw, h: 32 }, label, i + 1 === active));
}
