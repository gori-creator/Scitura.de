/** Ansicht „Fadenstrahlrohr“: Kreisbahn zwischen Helmholtzspulen, e/m aus der Geraden r² über U. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, fieldColor, fieldMarks, foot, layout, magColor, minusColor, num, particle, path, plate, q, tag, text, title, values, type Message, type Tv, type View } from './common';
import { fadenRadius, fadenSlope, HELMHOLTZ_K, ME, specificCharge } from './model';

/** Radius des Glaskolbens (m). */
export const TUBE_R = 0.075;

export interface FadenState {
  U: number;
  I: number;
  t: number;
  hidden: boolean;
}

const field = (s: Pick<FadenState, 'I'>) => HELMHOLTZ_K * s.I;
export const hitsGlass = (s: Pick<FadenState, 'U' | 'I'>): boolean => fadenRadius(s.U, field(s)) > TUBE_R * 0.92;

export function fadenMessage(tv: Tv, s: FadenState): Message {
  return hitsGlass(s) ? { tone: 'no', text: tv.tr('fGlass') } : { tone: 'info', text: tv.tr('fInfo') };
}

export function fadenSummary(tv: Tv, s: FadenState): string {
  const B = field(s);
  const r = fadenRadius(s.U, B);
  if (hitsGlass(s)) return tv.tr('fGlass');
  return tv.tr('fSum', { r: s.hidden ? '?' : num(tv, r * 100, 3), em: s.hidden ? '?' : num(tv, specificCharge(s.U, B, r) / 1e11, 3) });
}

/** Ansicht entlang der Spulenachse: B kommt auf den Betrachter zu, die Spulen erscheinen als Ringe. */
function scene(v: View, r: Rect, s: FadenState): void {
  const g = v.g;
  const B = field(s);
  const rad = fadenRadius(s.U, B);
  const R = Math.min(r.h / 2 - 8, r.w / 2 - 8);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const inner = R * 0.84;
  const px = inner / TUBE_R;
  g.save();
  g.strokeStyle = '#b8682a';
  g.lineWidth = Math.max(6, R * 0.09);
  g.beginPath();
  g.arc(cx, cy, R - 2, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, inner, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.12 : 0.07);
  g.fill();
  g.stroke();
  g.clip();
  fieldMarks(v, { x: cx - inner * 0.75, y: cy - inner * 0.75, w: inner * 1.5, h: inner * 1.5 }, false, Math.max(30, inner / 2.6), 0.25);
  const gy = cy + inner * 0.82;
  const rp = rad * px;
  const ccy = gy - rp;
  const pts: [number, number][] = Array.from({ length: 81 }, (_, k) => {
    const a = Math.PI / 2 - (k / 80) * 2 * Math.PI;
    return [cx + rp * Math.cos(a), ccy + rp * Math.sin(a)];
  });
  path(v, pts, v.th.series[2]!, 3, true);
  // Elektron: startet nach rechts und läuft nach oben (gegen den Uhrzeigersinn)
  const a = Math.PI / 2 - ((s.t * 0.5) % 1) * 2 * Math.PI;
  particle(v, cx + rp * Math.cos(a), ccy + rp * Math.sin(a), 7, minusColor(v), '-');
  g.restore();
  plate(v, { x: cx - 26, y: gy - 5, w: 24, h: 10 }, v.th.muted);
  if (2 * rp < inner * 2) {
    arrow(v, cx, gy, cx, gy - 2 * rp, v.th.text, 1);
    tag(v, `2r ≈ ${s.hidden ? '?' : num(v, rad * 200, 2)} cm`, cx, ccy, v.th.text);
  }
  tag(v, `B = ${num(v, B * 1000, 3)} mT, ⊙`, r.x + 2, r.y + r.h - 12, magColor(v), 'left');
  if (r.w > 2 * R + 200) {
    text(v, v.tr('coil'), cx + R + 10, cy - 8, { size: 12, color: v.th.muted });
    text(v, v.tr('bOut'), cx + R + 10, cy + 10, { size: 12, color: magColor(v), weight: 700 });
  }
}

export function drawFaden(v: View, r: Rect, s: FadenState): void {
  title(v, v.tr('fTitle'), r.w);
  const L = layout(v, r, 0, { a: 0.34, b: 0.24 });
  scene(v, L.a, s);
  const B = field(s);
  const rad = fadenRadius(s.U, B);
  const slope = fadenSlope(B) * 1e4;
  const a = axes(v, L.b, { min: 0, max: 300, label: v.tr('axisUf') }, { min: 0, max: Math.ceil((slope * 300) / 10) * 10, label: v.tr('axisR2') });
  if (!s.hidden) curve(v, a, (u) => slope * u, 0, 300, fieldColor(v), 2.4);
  for (const u of [100, 150, 200, 250, 300]) if (!s.hidden) dot(v, a.X(u), a.Y((fadenRadius(u, B) * 100) ** 2), withAlpha(v.th.text, 0.4), 3);
  if (!s.hidden) dot(v, a.X(s.U), a.Y((rad * 100) ** 2), v.th.series[2]!, 6);
  const h = s.hidden;
  values(v, L.t, [
    { label: v.tr('fU'), value: `${num(v, s.U, 3)}\u00A0V` },
    { label: v.tr('fB'), value: `${num(v, B * 1000, 3)}\u00A0mT` },
    { label: v.tr('radius'), value: q(v, rad * 100, 'cm', h), strong: true },
    { label: 'e/m', value: hitsGlass(s) ? '–' : h ? '?' : `${num(v, specificCharge(s.U, B, rad) / 1e11, 3)}·10¹¹\u00A0C/kg`, strong: true },
    { label: v.tr('mE'), value: hitsGlass(s) ? '–' : h ? '?' : `${num(v, ME / 1e-31, 3)}·10⁻³¹\u00A0kg` },
  ]);
  foot(v, L.foot, fadenMessage(v, s), ['fadenrohr', 'kupferspule', 'netzgeraet']);
}
