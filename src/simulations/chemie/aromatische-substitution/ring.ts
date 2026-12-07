/**
 * Zeichnen von Ringen als Skelettformel: Sechsring mit Kekulé-Doppelbindungen
 * oder Kreis, Substituenten an den Ecken, gemittelte (gestrichelte) Bindungen,
 * dazu allgemeine n-Ringe für die Aromatizitätsprüfung.
 */
import { withAlpha } from '../../../sim-core';
import { label, type View } from './common';
import { bondAtoms } from './model';

export interface Pt {
  x: number;
  y: number;
}

/** Ecke k eines n-Rings (Ecke 0 oben, im Uhrzeigersinn). */
export function ringPoint(cx: number, cy: number, r: number, k: number, n = 6): Pt {
  const a = ((-90 + (360 * k) / n) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

export interface RingOptions {
  /** Doppelbindungen (Bindung i zwischen Ecke i und i + 1) */
  doubles?: readonly number[];
  /** Kreis statt Doppelbindungen (delokalisierte Elektronen) */
  circle?: boolean;
  /** gestrichelte zweite Linie an allen Bindungen (Bindungsordnung 1,5) */
  partial?: boolean;
  /** Substituent je Ecke (null = H, nicht gezeichnet) */
  subs?: readonly (string | null)[];
  color?: string;
  lineWidth?: number;
  /** hervorgehobene Bindungen (Farbe) */
  highlight?: readonly number[];
  highlightColor?: string;
  /** Tippflächen für die Ecken: Präfix der id (z. B. „pos-“) */
  hitPrefix?: string;
  hitLabel?: (k: number) => string;
  /** Ecken hervorheben (Ring um die Ecke) */
  marks?: readonly number[];
  markColor?: string;
  /** Schriftgröße der Substituenten */
  subSize?: number;
  n?: number;
}

/** Ring als Skelettformel. Gibt die Ecken zurück. */
export function drawRing(v: View, cx: number, cy: number, r: number, o: RingOptions = {}): Pt[] {
  const g = v.g;
  const n = o.n ?? 6;
  const color = o.color ?? v.th.text;
  const lw = o.lineWidth ?? Math.max(1.4, r * 0.045);
  const pts = Array.from({ length: n }, (_, k) => ringPoint(cx, cy, r, k, n));
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % n]!;
    const hl = o.highlight?.includes(i);
    g.strokeStyle = hl ? (o.highlightColor ?? v.th.series[1]!) : color;
    g.lineWidth = hl ? lw * 1.6 : lw;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    const inner = o.doubles?.includes(i) || o.partial;
    if (inner) {
      // innere Linie: zur Mitte versetzt, an den Enden gekürzt
      const f = 0.8;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const ix = cx + (mx - cx) * f;
      const iy = cy + (my - cy) * f;
      const hx = (b.x - a.x) * 0.34;
      const hy = (b.y - a.y) * 0.34;
      if (o.partial && !o.doubles?.includes(i)) g.setLineDash([lw * 2.2, lw * 2.2]);
      g.beginPath();
      g.moveTo(ix - hx, iy - hy);
      g.lineTo(ix + hx, iy + hy);
      g.stroke();
      g.setLineDash([]);
    }
  }
  if (o.circle) {
    g.strokeStyle = color;
    g.lineWidth = lw;
    g.beginPath();
    g.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
    g.stroke();
  }
  // Substituenten
  const size = o.subSize ?? Math.max(11, Math.min(22, r * 0.34));
  pts.forEach((p, k) => {
    const s = o.subs?.[k];
    const dx = (p.x - cx) / r;
    const dy = (p.y - cy) / r;
    if (o.marks?.includes(k)) {
      g.strokeStyle = o.markColor ?? v.th.series[0]!;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, Math.max(7, r * 0.16), 0, Math.PI * 2);
      g.stroke();
    }
    if (s) {
      const len = Math.max(r * 0.42, size * 1.05);
      const ex = p.x + dx * len;
      const ey = p.y + dy * len;
      g.strokeStyle = color;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x + dx * (len - size * 0.55), p.y + dy * (len - size * 0.55));
      g.stroke();
      label(v, s, ex + dx * size * 0.25, ey + dy * size * 0.2, { size, align: 'center', weight: 600, color: v.th.series[1] });
    }
    if (o.hitPrefix) {
      const hr = Math.max(16, r * 0.3);
      v.hit(`${o.hitPrefix}${k}`, { x: p.x + dx * r * 0.25 - hr, y: p.y + dy * r * 0.25 - hr, w: 2 * hr, h: 2 * hr }, o.hitLabel?.(k));
    }
  });
  g.restore();
  return pts;
}

/** Stellungsnummer an einer Ecke (klein, außen). */
export function ringNumbers(v: View, cx: number, cy: number, r: number, numbers: readonly (number | null)[], n = 6): void {
  numbers.forEach((num, k) => {
    if (num === null) return;
    const p = ringPoint(cx, cy, r * 0.4, k, n);
    label(v, String(num), p.x, p.y, { size: Math.max(9, r * 0.17), align: 'center', color: v.th.muted });
  });
}

/** Mittelpunkt einer Ringbindung (für Beschriftungen). */
export function bondMid(cx: number, cy: number, r: number, bond: number): Pt {
  const [a, b] = bondAtoms(bond);
  const p = ringPoint(cx, cy, r, a);
  const q = ringPoint(cx, cy, r, b);
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
}

/** Naphthalin als zwei verbundene Sechsringe (Kreise in beiden Ringen); gibt die zehn äußeren Ecken zurück. */
export function drawNaphthalene(v: View, cx: number, cy: number, r: number, o: { circle?: boolean; color?: string } = {}): Pt[] {
  const w = r * Math.sqrt(3) * 0.5;
  const left = drawRing(v, cx - w, cy, r, { circle: o.circle, color: o.color, n: 6 });
  const right = drawRing(v, cx + w, cy, r, { circle: o.circle, color: o.color, n: 6 });
  // Ecken in Umlaufreihenfolge (ohne die beiden gemeinsamen)
  return [left[0]!, right[0]!, right[1]!, right[2]!, right[3]!, left[3]!, left[4]!, left[5]!, left[1]!, left[2]!];
}

/** Halbtransparente Fläche im Ring (z. B. delokalisierte Elektronen). */
export function ringGlow(v: View, cx: number, cy: number, r: number, color: string, alpha = 0.18): void {
  const g = v.g;
  g.save();
  const grad = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.05);
  grad.addColorStop(0, withAlpha(color, 0));
  grad.addColorStop(0.7, withAlpha(color, alpha));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, r * 1.05, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
