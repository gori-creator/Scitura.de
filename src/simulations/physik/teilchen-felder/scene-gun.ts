/** Ansicht „Beschleunigung im Längsfeld“: Elektronenkanone, v(U) klassisch und relativistisch. */
import { withAlpha, type Rect } from '../../../sim-core';
import { curve, axes, dot } from './chart';
import { arrow, fieldColor, foot, layout, minusColor, num, particle, path, plate, plusColor, q, sci, tag, text, title, values, type Message, type Tv, type View } from './common';
import { C, classicalError, E, speedAfter, speedRelativistic, voltageForError } from './model';

export interface GunState {
  /** Beschleunigungsspannung in V */
  U: number;
  /** Zeit für die Bewegung der Elektronen */
  t: number;
  hidden: boolean;
}

const UMAX = 1e6;

export function gunMessage(tv: Tv, s: GunState): Message {
  const err = classicalError(s.U);
  if (err > 0.01) return { tone: 'no', text: tv.tr('gunFast', { p: num(tv, 100 * err, 2) }) };
  const from = num(tv, voltageForError(0.01) / 1000, 2);
  return { tone: 'info', text: tv.tr('gunInfo', { u: from }) };
}

export function gunSummary(tv: Tv, s: GunState): string {
  const v = speedAfter(s.U);
  return tv.tr('gunSum', { v: s.hidden ? '?' : sci(tv, v), c: s.hidden ? '?' : num(tv, (100 * v) / C, 2) });
}

/** Glühkathode, Anode mit Loch, Strahl und Beschleunigungsfeld. */
function tube(v: View, r: Rect, s: GunState): void {
  const cy = r.y + r.h * 0.52;
  const h = Math.min(r.h - 30, v.compact ? 120 : 140);
  const g = v.g;
  g.save();
  g.beginPath();
  const x0 = r.x + 6;
  const w = r.w - 12;
  g.roundRect?.(x0, cy - h / 2, w, h, h / 2);
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.1 : 0.06);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  const xc = x0 + h * 0.34;
  const xa = x0 + w * 0.46;
  // Feld zeigt von der Anode (+) zur Kathode (−), Kraft auf Elektronen nach rechts
  for (const dy of [-h * 0.2, h * 0.2]) arrow(v, xa - 6, cy + dy, xc + 16, cy + dy, withAlpha(fieldColor(v), 0.75), 1.5);
  text(v, 'E', (xa + xc) / 2, cy - h * 0.2 - 5, { size: 13, weight: 700, color: fieldColor(v), align: 'center' });
  plate(v, { x: xc, y: cy - h * 0.24, w: 9, h: h * 0.48 }, minusColor(v));
  plate(v, { x: xa, y: cy - h * 0.38, w: 8, h: h * 0.3 }, plusColor(v));
  plate(v, { x: xa, y: cy + h * 0.08, w: 8, h: h * 0.3 }, plusColor(v));
  text(v, '−', xc + 4, cy - h * 0.24 - 4, { size: 16, weight: 800, color: minusColor(v), align: 'center' });
  text(v, '+', xa + 4, cy - h * 0.38 - 4, { size: 16, weight: 800, color: plusColor(v), align: 'center' });
  text(v, v.tr('cathode'), xc + 4, cy + h / 2 + 15, { size: 12, color: v.th.muted, align: 'center' });
  text(v, v.tr('anode'), xa + 4, cy + h / 2 + 15, { size: 12, color: v.th.muted, align: 'center' });
  tag(v, `U_B = ${num(v, s.U, 4)} V`, (xc + xa) / 2, cy - h / 2 - 12, fieldColor(v));
  // Elektronen: in der Kanone beschleunigt, danach gleichförmig
  const xs = xc + 10;
  const xe = x0 + w - h * 0.25;
  path(v, [[xs, cy], [xe, cy]], minusColor(v), 2.5, true);
  const n = 7;
  const acc = xa - xs;
  const coast = xe - xa;
  // Zeit in Einheiten: Flugzeit in der Kanone = 2 · acc / v_ende
  const speed = 0.35 + (0.65 * Math.log10(s.U / 100)) / Math.log10(50);
  const total = 2 * acc + coast;
  for (let k = 0; k < n; k++) {
    const u = ((k / n + s.t * 0.25 * speed) % 1) * total;
    const x = u < 2 * acc ? xs + (u * u) / (4 * acc) : xa + (u - 2 * acc);
    particle(v, x, cy, 7, minusColor(v), '-');
  }
  text(v, v.tr('beam'), (xa + xe) / 2 + 10, cy - 14, { size: 12, color: v.th.muted, align: 'center' });
}

export function drawGun(v: View, r: Rect, s: GunState): void {
  title(v, v.tr('gunTitle'), r.w);
  const L = layout(v, r, 0, { a: 0.3, b: 0.3 });
  tube(v, L.a, s);
  const c = v.th.series[3]!;
  const a = axes(
    v,
    L.b,
    { min: 100, max: UMAX, label: v.tr('axisUlog'), log: true, ticks: [100, 1e3, 1e4, 1e5, 1e6], format: (u) => (u >= 1e6 ? '1 MV' : u >= 1e3 ? `${u / 1e3} kV` : `${u} V`) },
    { min: 0, max: 1.5, label: v.tr('axisVc'), ticks: [0, 0.5, 1, 1.5] },
    [
      { label: v.tr('relativistic'), color: minusColor(v) },
      { label: v.tr('classical'), color: c, dash: true },
    ],
  );
  curve(v, a, () => 1, 100, UMAX, withAlpha(v.th.text, 0.45), 1.2, [2, 3], true);
  text(v, 'c', a.plot.x + 8, a.Y(1) - 4, { size: 12, weight: 700, color: v.th.muted });
  // Verdeckt: keine Kurven, sonst ließe sich das Ergebnis ablesen
  if (!s.hidden) {
    curve(v, a, (u) => speedAfter(u) / C, 100, UMAX, c, 2.4, [6, 4], true);
    curve(v, a, (u) => speedRelativistic(u) / C, 100, UMAX, minusColor(v), 2.8, [], true);
    dot(v, a.X(s.U), a.Y(speedAfter(s.U) / C), minusColor(v));
  }
  const vv = speedAfter(s.U);
  const h = s.hidden;
  values(v, L.t, [
    { label: v.tr('ekin'), value: q(v, s.U / 1000, 'keV', h) },
    { label: v.tr('ekinJ'), value: h ? '?' : `${sci(v, E * s.U)}\u00A0J` },
    { label: v.tr('speed'), value: h ? '?' : `${sci(v, vv)}\u00A0m/s`, strong: true },
    { label: v.tr('ofC'), value: q(v, (100 * vv) / C, '%', h, 2) },
    { label: v.tr('relErr'), value: q(v, 100 * classicalError(s.U), '%', h, 2) },
  ]);
  foot(v, L.foot, gunMessage(v, s), ['strahlrohr', 'netzgeraet', 'roehrentv']);
}
