/** Ansicht „Schraubenbahn und Polarlicht“: schräg zum Feld; der Betrag der Geschwindigkeit bleibt gleich. */
import { scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, chips, foot, layout, magColor, minusColor, num, particle, path, plusColor, scaled, sci, tag, text, title, values, type Message, type Tv, type View } from './common';
import { helix, particleOf, type ParticleId } from './model';

/** Geschwindigkeit des Teilchens (m/s). */
export const V0 = 1e7;

export interface HelixState {
  B: number;
  /** Winkel zwischen Geschwindigkeit und Feld (Grad) */
  al: number;
  part: ParticleId;
  t: number;
  hidden: boolean;
}

export const helixOf = (s: Pick<HelixState, 'B' | 'al' | 'part'>) => {
  const p = particleOf(s.part);
  return helix(V0, s.al, s.B, Math.abs(p.q), p.m);
};

export function helixMessage(tv: Tv, s: HelixState): Message {
  if (s.al === 90) return { tone: 'info', text: tv.tr('xCircle') };
  if (s.al === 0) return { tone: 'info', text: tv.tr('xLine') };
  return { tone: 'info', text: tv.tr('xInfo') };
}

export function helixSummary(tv: Tv, s: HelixState): string {
  const h = helixOf(s);
  return tv.tr('xSum', { r: scaled(tv, h.r, 'm', s.hidden), h: scaled(tv, h.pitch, 'm', s.hidden) });
}

/**
 * Punkt der Bahn: Phase φ, Feld nach rechts (x). Elektron: (y, z) = R·(cos φ, sin φ),
 * positive Teilchen laufen andersherum. z > 0 zeigt zum Betrachter.
 */
export function helixPoint(phi: number, R: number, pitch: number, negative: boolean): [number, number, number] {
  return [(pitch * phi) / (2 * Math.PI), R * Math.cos(phi), (negative ? 1 : -1) * R * Math.sin(phi)];
}

function path3d(v: View, r: Rect, s: HelixState): void {
  const p = particleOf(s.part);
  const col = p.q < 0 ? minusColor(v) : plusColor(v);
  const h = helixOf(s);
  const cy = r.y + r.h * 0.5;
  const x0 = r.x + 28;
  const x1 = r.x + r.w - 20;
  for (let k = -2; k <= 2; k++) arrow(v, r.x, cy + k * r.h * 0.19, x1 + 16, cy + k * r.h * 0.19, withAlpha(magColor(v), 0.4), 1);
  tag(v, `B = ${num(v, s.B, 2)} T`, r.x + r.w - 2, r.y + 12, magColor(v), 'right');
  const turns = 4;
  const sin = Math.sin((s.al * Math.PI) / 180);
  let R = Math.min(r.h * 0.33, 64) * (s.al === 0 ? 0 : Math.max(0.2, sin));
  const ratio = h.r > 0 ? h.pitch / h.r : 0;
  const pitch = s.al === 0 ? (x1 - x0) / turns : Math.min((x1 - x0) / turns, ratio * R);
  if (ratio > 0 && pitch < ratio * R - 1e-9) R = pitch / ratio;
  const total = s.al === 90 ? 2 * Math.PI : turns * 2 * Math.PI;
  const pos = (ph: number): [number, number, number] => {
    const [x, y, z] = helixPoint(ph, R, pitch, p.q < 0);
    return [x0 + x + 0.3 * z, cy - y, z];
  };
  const now = (s.t * 2.5) % (total + 1.5);
  for (let ph = 0; ph < total; ph += 0.08) {
    const [xa, ya, za] = pos(ph);
    const [xb, yb] = pos(Math.min(total, ph + 0.08));
    const done = ph <= now;
    const front = za >= 0;
    path(v, [[xa, ya], [xb, yb]], withAlpha(col, (done ? 1 : 0.35) * (front ? 1 : 0.5)), front ? 2.8 : 1.6);
  }
  const [ex, ey] = pos(Math.min(now, total));
  particle(v, ex, ey, 8, col, p.q < 0 ? '-' : '+');
  if (s.al === 90) text(v, v.tr('seen'), r.x + r.w / 2, r.y + r.h - 6, { size: 12, color: v.th.muted, align: 'center' });
}

/** Erde mit Feldlinien und Polarlicht-Ovalen (schematisch). */
function earth(v: View, r: Rect, s: HelixState): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.52;
  const R = Math.min(r.w * 0.16, r.h * 0.26);
  g.save();
  g.strokeStyle = withAlpha(magColor(v), 0.45);
  g.lineWidth = 1.2;
  for (const k of [1.5, 2.1, 2.7]) {
    for (const side of [-1, 1]) {
      g.beginPath();
      g.ellipse(cx + (side * R * k) / 2, cy, (R * k) / 2, R * k * 0.55, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.restore();
  const img = v.image('earth');
  if (img) g.drawImage(scaledSprite(img, 2 * R, 2 * R, v.dpr), cx - R, cy - R, 2 * R, 2 * R);
  else {
    particle(v, cx, cy, R, v.th.series[0]!);
  }
  for (const d of [-1, 1]) {
    g.save();
    g.beginPath();
    g.ellipse(cx, cy + d * R * 0.9, R * 0.46, R * 0.13, 0, 0, Math.PI * 2);
    g.strokeStyle = withAlpha(v.th.series[2]!, 0.7 + 0.3 * Math.sin(s.t * 3));
    g.lineWidth = 4;
    g.stroke();
    g.restore();
  }
  text(v, v.tr('aurora'), cx, r.y + 14, { size: 13, weight: 700, color: v.th.series[2]!, align: 'center' });
}

export function drawHelix(v: View, r: Rect, s: HelixState): void {
  title(v, v.tr('xTitle'), r.w);
  const L = layout(v, r, 36, { a: 0.29, b: 0.27 });
  chips(v, 8, 30, r.w - 16, (['e', 'p', 'a'] as const).map((id) => ({ id: `teil-${id}`, label: v.tr(`part_${id}`), active: s.part === id })));
  const wide = !v.compact;
  path3d(v, wide ? { ...L.a, w: L.a.w * 0.68 } : L.a, s);
  if (wide) earth(v, { x: L.a.x + L.a.w * 0.7, y: L.a.y, w: L.a.w * 0.3, h: L.a.h }, s);
  // Geschwindigkeitskomponenten über der Zeit: nur die Richtung quer zum Feld ändert sich
  const al = (s.al * Math.PI) / 180;
  const vPar = s.al === 90 ? 0 : V0 * Math.cos(al);
  const vPerp = V0 * Math.sin(al);
  const u = 1e6;
  const a = axes(v, L.b, { min: 0, max: 2, label: v.tr('axisT'), ticks: [0, 0.5, 1, 1.5, 2] }, { min: -11, max: 15, label: v.tr('axisV'), ticks: [-10, 0, 10] }, [
    { label: v.tr('vAbs'), color: v.th.text },
    { label: v.tr('vPar'), color: magColor(v), dash: true },
    { label: v.tr('vPerp'), color: minusColor(v) },
  ]);
  curve(v, a, () => V0 / u, 0, 2, v.th.text, 2.6);
  curve(v, a, () => vPar / u, 0, 2, magColor(v), 2.4, [7, 4]);
  curve(v, a, (t) => (vPerp * Math.sin(2 * Math.PI * t)) / u, 0, 2, minusColor(v), 2.4);
  dot(v, a.X(((s.t * 2.5) / (2 * Math.PI)) % 2), a.Y((vPerp * Math.sin(s.t * 2.5)) / u), minusColor(v));
  const h = helixOf(s);
  values(v, L.t, [
    { label: v.tr('speed'), value: `${sci(v, V0)}\u00A0m/s` },
    { label: v.tr('vPar'), value: s.hidden ? '?' : `${sci(v, vPar)}\u00A0m/s` },
    { label: v.tr('radius'), value: scaled(v, h.r, 'm', s.hidden), strong: true },
    { label: v.tr('pitch'), value: scaled(v, h.pitch, 'm', s.hidden), strong: true },
    { label: v.tr('period'), value: scaled(v, h.T, 's', s.hidden) },
  ]);
  foot(v, L.foot, helixMessage(v, s), ['polarlicht', 'sonne', 'earth']);
}
