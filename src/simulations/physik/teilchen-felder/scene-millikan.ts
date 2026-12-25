/** Ansicht „Millikan-Versuch“: schwebendes Öltröpfchen und eine Messreihe vieler Ladungen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, dot } from './chart';
import { arrow, fieldColor, foot, layout, minusColor, num, particle, path, plate, plusColor, q, segment, sci, tag, text, title, values, type Message, type Tv, type View } from './common';
import { dropletSeries, E, floatVoltage, G } from './model';

/** Tröpfchenradius 0,8 µm, Öl 875 kg/m³, Plattenabstand 5 mm. */
export const DROP_R = 0.8e-6;
export const RHO = 875;
export const PLATE_GAP = 0.005;
export const DROP_MASS = (4 / 3) * Math.PI * DROP_R ** 3 * RHO;

export interface MillikanState {
  n: number;
  U: number;
  /** Höhe des Tröpfchens: 0 oben, 1 unten */
  y: number;
  hidden: boolean;
}

const floatU = (n: number) => floatVoltage(DROP_R, RHO, n, PLATE_GAP);

export type Motion = 'hover' | 'up' | 'down';
export function motion(s: Pick<MillikanState, 'n' | 'U'>): Motion {
  const uf = floatU(s.n);
  if (Math.abs(s.U - uf) < 2) return 'hover';
  return s.U > uf ? 'up' : 'down';
}

export function millikanMessage(tv: Tv, s: MillikanState): Message {
  const m = motion(s);
  if (m === 'hover') return { tone: 'ok', text: s.hidden ? tv.tr('mHoverHidden') : tv.tr('mHover', { q: num(tv, (s.n * E) / 1e-19, 3), n: s.n }) };
  return { tone: 'info', text: tv.tr(m === 'up' ? 'mUp' : 'mDown') };
}

export function millikanSummary(tv: Tv, s: MillikanState): string {
  return s.hidden ? tv.tr('mHoverHidden') : tv.tr('mSum', { u: num(tv, floatU(s.n), 3), n: s.n });
}

function scene(v: View, r: Rect, s: MillikanState): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const w = Math.min(r.w - 60, 380);
  const top = r.y + 22;
  const bot = r.y + r.h - 34;
  g.save();
  g.fillStyle = withAlpha(fieldColor(v), Math.min(0.1, s.U / 6000));
  g.fillRect(cx - w / 2, top, w, bot - top);
  g.restore();
  if (s.U > 0)
    for (let k = 0; k < 6; k++) {
      const x = cx - w / 2 + ((k + 0.5) * w) / 6;
      arrow(v, x, top + 4, x, bot - 4, withAlpha(fieldColor(v), 0.4), 1);
    }
  plate(v, { x: cx - w / 2, y: top - 10, w, h: 10 }, plusColor(v));
  plate(v, { x: cx - w / 2, y: bot, w, h: 10 }, minusColor(v));
  text(v, '+', cx - w / 2 - 12, top, { size: 18, weight: 800, color: plusColor(v), align: 'center' });
  text(v, '−', cx - w / 2 - 12, bot + 10, { size: 18, weight: 800, color: minusColor(v), align: 'center' });
  tag(v, `U = ${num(v, s.U, 3)} V`, cx, bot + 24, v.th.text);
  const y = top + 20 + s.y * (bot - top - 40);
  // Lichtkegel des Mikroskops
  g.save();
  g.fillStyle = withAlpha(fieldColor(v), 0.2);
  g.beginPath();
  g.arc(cx, y, 34, 0, Math.PI * 2);
  g.fill();
  g.restore();
  particle(v, cx, y, 10, fieldColor(v));
  text(v, '−', cx, y + 1, { size: 13, weight: 800, color: v.th.bg, align: 'center', base: 'middle' });
  // Kräfte: Gewichtskraft nach unten, elektrische Kraft nach oben (negatives Tröpfchen)
  const room = (bot - top) * 0.34;
  const ratio = s.U / floatU(s.n);
  const base = Math.min(room / Math.max(1, ratio), room * 0.72);
  arrow(v, cx + 18, y, cx + 18, y + base, plusColor(v), 3.5);
  text(v, 'F_G', cx + 26, y + base * 0.7, { size: 14, weight: 800, color: plusColor(v) });
  if (s.U > 4) {
    const fe = base * ratio;
    arrow(v, cx - 18, y, cx - 18, y - fe, v.th.series[2]!, 3.5);
    text(v, 'F_el', cx - 26, y - fe * 0.6, { size: 14, weight: 800, color: v.th.series[2]!, align: 'right' });
  }
  // Bewegungsrichtung
  const m = motion(s);
  const state = v.tr(m === 'hover' ? 'mStateHover' : m === 'up' ? 'mStateUp' : 'mStateDown');
  tag(v, state, r.x + r.w - 2, r.y + r.h - 12, m === 'hover' ? v.th.series[2]! : v.th.text, 'right');
}

function series(v: View, r: Rect, s: MillikanState): void {
  const drops = dropletSeries(36);
  const a = axes(v, r, { min: 0, max: 7, label: v.tr('axisQ'), ticks: [0, 1, 2, 3, 4, 5, 6, 7], format: (x) => (x === 0 ? '0' : `${x}e`) }, { min: 0, max: 1, label: v.tr('seriesTitle'), ticks: [] });
  for (let k = 1; k <= 6; k++) segment(v, a.X(k), a.plot.y, a.X(k), a.plot.y + a.plot.h, withAlpha(v.th.series[2]!, 0.6), 1.2, [3, 3]);
  drops.forEach((d, i) => dot(v, a.X(d.q / E), a.plot.y + a.plot.h * (0.12 + 0.76 * ((i * 7) % 36) / 35), minusColor(v), v.compact ? 3.5 : 4));
  if (!s.hidden) {
    const x = a.X(s.n);
    path(v, [[x, a.plot.y], [x, a.plot.y + a.plot.h]], v.th.series[3]!, 3);
    tag(v, v.tr('thisDrop'), Math.min(Math.max(x, a.plot.x + 50), a.plot.x + a.plot.w - 50), a.plot.y + 10, v.th.series[3]!);
  }
}

export function drawMillikan(v: View, r: Rect, s: MillikanState): void {
  title(v, v.tr('mTitle'), r.w);
  const L = layout(v, r, 0, { a: 0.32, b: 0.24 });
  scene(v, L.a, s);
  series(v, L.b, s);
  const h = s.hidden;
  const uf = floatU(s.n);
  values(v, L.t, [
    { label: v.tr('mass'), value: `${sci(v, DROP_MASS)}\u00A0kg` },
    { label: v.tr('weight'), value: `${sci(v, DROP_MASS * G)}\u00A0N` },
    { label: v.tr('elForce'), value: h ? '?' : `${sci(v, (s.n * E * s.U) / PLATE_GAP)}\u00A0N` },
    { label: v.tr('floatU'), value: q(v, uf, 'V', h), strong: true },
    { label: v.tr('charge'), value: h ? '?' : `${s.n} e = ${sci(v, s.n * E)}\u00A0C`, strong: true },
  ]);
  foot(v, L.foot, millikanMessage(v, s), ['millikan', 'zerstaeuber', 'netzgeraet']);
}
