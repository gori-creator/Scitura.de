/** Ansicht „Hall-Effekt“: Ladungsträger werden zur Seite gedrückt; Vorzeichen je nach Trägerart. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, chips, fieldColor, fieldMarks, foot, layout, magColor, minusColor, num, particle, plate, plusColor, scaled, sci, tag, text, title, values, type Message, type Tv, type View } from './common';
import { driftSpeed, E, hallSign, hallVoltage } from './model';

export type Material = 'cu' | 'hl';
export type Carrier = 'n' | 'p';

export interface HallState {
  B: number;
  I: number;
  material: Material;
  carrier: Carrier;
  t: number;
  hidden: boolean;
}

/** Ladungsträger je m³, Dicke in Feldrichtung und Breite des Plättchens (Modellwerte). */
export const MATERIALS: Record<Material, { n: number; d: number }> = { cu: { n: 8.5e28, d: 1e-4 }, hl: { n: 1e22, d: 1e-3 } };
export const WIDTH = 0.01;

export const carrierOf = (s: Pick<HallState, 'material' | 'carrier'>): Carrier => (s.material === 'cu' ? 'n' : s.carrier);

export const hallValue = (s: Pick<HallState, 'B' | 'I' | 'material' | 'carrier'>): number => {
  const m = MATERIALS[s.material];
  return hallSign(carrierOf(s)) * hallVoltage(s.B, s.I, m.n, m.d);
};

export function hallMessage(tv: Tv, s: HallState): Message {
  if (s.material === 'cu') return { tone: 'info', text: tv.tr('hCu') };
  return { tone: 'info', text: tv.tr(carrierOf(s) === 'n' ? 'hN' : 'hP') };
}

export function hallSummary(tv: Tv, s: HallState): string {
  return tv.tr('hSum', { u: scaled(tv, Math.abs(hallValue(s)), 'V', s.hidden), side: tv.tr(carrierOf(s) === 'n' ? 'topMinus' : 'topPlus') });
}

function scene(v: View, r: Rect, s: HallState): void {
  const c = carrierOf(s);
  const cx = r.x + r.w / 2 - (v.compact ? 14 : 20);
  const cy = r.y + r.h / 2 + 4;
  const w = Math.min(r.w * 0.62, 380);
  const h = Math.min(r.h - 76, 150);
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(s.material === 'cu' ? v.th.series[3]! : magColor(v), 0.14);
  g.fillRect(cx - w / 2, cy - h / 2, w, h);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  g.strokeRect(cx - w / 2, cy - h / 2, w, h);
  g.restore();
  fieldMarks(v, { x: cx - w / 2, y: cy - h * 0.3, w, h: h * 0.6 }, true, 36, 0.4);
  // Strom (technische Richtung) nach rechts
  arrow(v, cx - w * 0.3, cy - h / 2 - 22, cx + w * 0.3, cy - h / 2 - 22, v.th.text, 2);
  text(v, `I = ${num(v, s.I, 2)} A`, cx, cy - h / 2 - 28, { size: 13, weight: 700, align: 'center' });
  plate(v, { x: cx - w / 2 - 8, y: cy - h * 0.3, w: 8, h: h * 0.6 }, v.th.muted);
  plate(v, { x: cx + w / 2, y: cy - h * 0.3, w: 8, h: h * 0.6 }, v.th.muted);
  // Ladungsträger: Elektronen nach links, Löcher nach rechts; beide nach oben gedrückt
  const col = c === 'n' ? minusColor(v) : plusColor(v);
  const dir = c === 'n' ? -1 : 1;
  const push = Math.min(1, s.B / 2) * h * 0.22;
  const count = 12;
  const vis = 0.06 + 0.06 * s.I;
  for (let k = 0; k < count; k++) {
    const f = (k / count + s.t * vis) % 1;
    const x = dir > 0 ? cx - w / 2 + 10 + f * (w - 20) : cx + w / 2 - 10 - f * (w - 20);
    const y = cy + ((k % 3) - 1) * h * 0.2 + h * 0.12 - push * Math.min(1, f * 2.5);
    particle(v, x, y, 7, col, c === 'n' ? '-' : '+');
  }
  // angesammelte Ladungen an den Rändern
  const nq = Math.max(1, Math.round(Math.min(1, s.B / 2) * 8));
  const top = c === 'n' ? '−' : '+';
  const bottom = c === 'n' ? '+' : '−';
  for (let k = 0; k < nq; k++) {
    const x = cx - w / 2 + ((k + 0.5) * w) / nq;
    text(v, top, x, cy - h / 2 + 14, { size: 17, weight: 800, color: col, align: 'center' });
    text(v, bottom, x, cy + h / 2 - 4, { size: 17, weight: 800, color: c === 'n' ? plusColor(v) : minusColor(v), align: 'center' });
  }
  // Voltmeter zwischen oberem und unterem Rand
  const xm = cx + w / 2 + (v.compact ? 34 : 60);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(cx + w / 2 - 6, cy - h / 2);
  g.lineTo(cx + w / 2 - 6, cy - h / 2 - 10);
  g.lineTo(xm, cy - h / 2 - 10);
  g.lineTo(xm, cy + h / 2 + 10);
  g.lineTo(cx + w / 2 - 6, cy + h / 2 + 10);
  g.lineTo(cx + w / 2 - 6, cy + h / 2);
  g.stroke();
  g.beginPath();
  g.arc(xm, cy, 16, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.stroke();
  g.restore();
  text(v, 'V', xm, cy + 1, { size: 15, weight: 800, align: 'center', base: 'middle' });
  tag(v, `|U_H| ≈ ${scaled(v, Math.abs(hallValue(s)), 'V', s.hidden)}`, r.x + r.w - 2, r.y + r.h - 12, v.th.series[2]!, 'right');
  tag(v, `B = ${num(v, s.B, 2)} T, ⊗`, r.x + 2, r.y + r.h - 12, magColor(v), 'left');
}

export function drawHall(v: View, r: Rect, s: HallState): void {
  title(v, v.tr('hTitle'), r.w);
  const L = layout(v, r, 36, { a: 0.3, b: 0.24 });
  chips(v, 8, 30, r.w - 16, [
    { id: 'stoff-cu', label: v.tr('matCu'), active: s.material === 'cu' },
    { id: 'stoff-hl', label: v.tr('matHl'), active: s.material === 'hl' },
    { id: 'tr-n', label: v.tr('carN'), active: carrierOf(s) === 'n' },
    { id: 'tr-p', label: v.tr('carP'), active: carrierOf(s) === 'p' },
  ]);
  scene(v, L.a, s);
  const m = MATERIALS[s.material];
  const unit = s.material === 'cu' ? 1e6 : 1e3;
  const top = hallVoltage(2, s.I, m.n, m.d) * unit;
  const a = axes(v, L.b, { min: 0, max: 2, label: 'B in T' }, { min: -top * 1.1, max: top * 1.1, label: v.tr(s.material === 'cu' ? 'axisUHu' : 'axisUHm') });
  if (!s.hidden) curve(v, a, (b) => hallSign(carrierOf(s)) * hallVoltage(b, s.I, m.n, m.d) * unit, 0, 2, v.th.series[2]!, 2.8);
  if (!s.hidden) dot(v, a.X(s.B), a.Y(hallValue(s) * unit), v.th.series[2]!);
  const h = s.hidden;
  const vd = driftSpeed(s.I, m.n, WIDTH, m.d);
  values(v, L.t, [
    { label: v.tr('density'), value: `${sci(v, m.n, 2)} 1/m³` },
    { label: v.tr('thick'), value: `${num(v, m.d * 1000, 2)}\u00A0mm` },
    { label: v.tr('drift'), value: h ? '?' : scaled(v, vd, 'm/s') },
    { label: v.tr('lorentz'), value: h ? '?' : `${sci(v, E * vd * s.B)}\u00A0N` },
    { label: v.tr('hallU'), value: scaled(v, hallValue(s) || 0, 'V', h).replace('-', '−'), strong: true, color: fieldColor(v) },
  ]);
  foot(v, L.foot, hallMessage(v, s), s.material === 'cu' ? ['kupfer', 'teslameter', 'drehzahl'] : ['wafer', 'teslameter', 'drehzahl']);
}
