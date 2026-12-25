/** Ansicht „Druck messen“: Flüssigkeitsbarometer und Magdeburger Halbkugeln. */
import { drawImageFit, withAlpha, type Rect } from '../../../sim-core';
import { barometerHeight, G, hemisphereForce, P0, RHO_HG } from './model';
import { arrow, banner, box, chips, fx, layout, nf, say, segment, tag, text, values, type View } from './common';
import { axes, curve, point, ticks } from './graph';
import { photos, picture } from './tiles';

export interface MeasureState {
  version: 'baro' | 'magde';
  pa: number;
  r: number;
  pin: number;
  t: number;
}

function baro(v: View, r: Rect, s: MeasureState): void {
  const th = v.th;
  const g = v.g;
  const base = r.y + r.h - 40;
  const top = r.y + 30;
  const h = base - top;
  const columns = [
    { x: r.x + r.w * 0.27, max: 800, value: barometerHeight(s.pa, RHO_HG) * 1000, name: say(v, 'Quecksilber', 'mercury'), col: th.muted, ticks: [0, 200, 400, 600, 800], u: 'mm', label: `${nf(v, barometerHeight(s.pa, RHO_HG) * 1000)}\u00a0mm` },
    { x: r.x + r.w * 0.73, max: 11, value: barometerHeight(s.pa, 1000), name: say(v, 'Wasser', 'water'), col: th.series[0]!, ticks: [0, 3, 6, 9], u: 'm', label: `${fx(v, barometerHeight(s.pa, 1000), 2)}\u00a0m` },
  ];
  for (const c of columns) {
    const tube = 16;
    g.save();
    g.fillStyle = withAlpha(c.col, 0.6);
    g.fillRect(c.x - 30, base, 60, 12);
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.strokeRect(c.x - 32, base - 6, 64, 20);
    g.strokeRect(c.x - tube / 2, top, tube, h);
    g.fillStyle = withAlpha(c.col, 0.9);
    const hh = v.hidden ? 0 : (h * c.value) / c.max;
    g.fillRect(c.x - tube / 2 + 1, base - hh, tube - 2, hh);
    g.restore();
    for (const t of c.ticks) {
      const y = base - (h * t) / c.max;
      segment(v, c.x - tube / 2 - 5, y, c.x - tube / 2, y, th.muted, 1);
      text(v, t === 0 ? '0' : `${t}\u00a0${c.u}`, c.x - tube / 2 - 8, y, { size: 12, color: th.muted, align: 'right', base: 'middle' });
    }
    arrow(v, c.x + 22, base - 36, c.x + 22, base - 7, th.series[1]!, 2.5);
    text(v, `${c.name}: ${v.hidden ? '?' : c.label}`, c.x, base + 33, { size: 12.5, weight: 700, align: 'center' });
    if (!v.hidden) text(v, say(v, 'Vakuum', 'vacuum'), c.x + tube / 2 + 4, Math.max(top + 12, base - (h * c.value) / c.max - 6), { size: 12, color: th.muted });
  }
  tag(v, say(v, `Luftdruck ${nf(v, s.pa)}\u00a0hPa (Maßstäbe verschieden!)`, `air ${nf(v, s.pa)}\u00a0hPa (scales differ!)`), r.x + r.w / 2, r.y + 12, r.x + 2, r.x + r.w - 2, th.series[1]!);
}

function magde(v: View, r: Rect, s: MeasureState): void {
  const th = v.th;
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.53;
  const R = Math.min(r.w * 0.16, r.h * 0.26) * (0.6 + s.r / 100);
  const F = hemisphereForce(s.r / 100, s.pin);
  const photo = F >= 50 ? v.image('hemispheres') : null;
  const gap = F < 50 ? 10 * Math.sin(s.t * 2) ** 2 : 0;
  if (photo) drawImageFit(g, photo, { x: cx - R * 1.75, y: cy - R * 1.2, w: R * 3.5, h: R * 2.4 });
  else {
    for (const side of [-1, 1]) {
      g.fillStyle = withAlpha(th.series[3]!, 0.75);
      g.beginPath();
      g.arc(cx + side * gap, cy, R, -Math.PI / 2, Math.PI / 2, side < 0);
      g.closePath();
      g.fill();
    }
  }
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k / 10) * Math.PI * 2 + Math.PI / 10;
    if (Math.abs(Math.sin(a)) < 0.45) continue;
    arrow(v, cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30), cx + Math.cos(a) * (R + 9), cy + Math.sin(a) * (R + 9), th.series[1]!, 2.5);
  }
  const lf = Math.max(12, Math.min(r.w / 2 - R * 1.75 - 6, 10 + 8 * Math.log2(1 + F / 100)));
  arrow(v, cx - R * 1.75, cy, cx - R * 1.75 - lf, cy, th.series[2]!, 5);
  arrow(v, cx + R * 1.75, cy, cx + R * 1.75 + lf, cy, th.series[2]!, 5);
  text(v, `F ≈ ${v.hidden ? '?' : fx(v, F / 1000, 1)}\u00a0kN`, cx, r.y + r.h - 6, { size: 14, weight: 800, color: th.series[2]!, align: 'center' });
  tag(v, say(v, `innen ${nf(v, s.pin)}\u00a0hPa, außen ${nf(v, P0)}\u00a0hPa`, `inside ${nf(v, s.pin)}\u00a0hPa, outside ${nf(v, P0)}\u00a0hPa`), cx, r.y + 12, r.x + 2, r.x + r.w - 2);
}

function chart(v: View, r: Rect, s: MeasureState): void {
  const th = v.th;
  box(v, r);
  const inner: Rect = { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 8 };
  if (s.version === 'baro') {
    const a = axes(v, inner, { xMax: 1100, yMax: 850, xTicks: [0, 250, 500, 750, 1000], yTicks: [0, 200, 400, 600, 800], xLabel: say(v, 'Luftdruck in hPa', 'air pressure in hPa'), yLabel: say(v, 'Quecksilbersäule in mm', 'mercury column in mm') });
    if (v.hidden) return;
    curve(v, a, (p) => barometerHeight(p, RHO_HG) * 1000, 0, 1100, th.muted);
    point(v, a, s.pa, barometerHeight(s.pa, RHO_HG) * 1000, th.series[1]!);
  } else {
    const max = Math.max(0.5, Math.ceil(hemisphereForce(s.r / 100, 0) / 1000));
    const a = axes(v, inner, { xMax: 1013, yMax: max, xTicks: [0, 250, 500, 750, 1000], yTicks: ticks(max, 4), xLabel: say(v, 'Druck innen in hPa', 'pressure inside in hPa'), yLabel: say(v, 'Kraft in kN', 'force in kN') });
    if (v.hidden) return;
    curve(v, a, (p) => hemisphereForce(s.r / 100, p) / 1000, 0, 1013, th.series[2]!);
    point(v, a, s.pin, hemisphereForce(s.r / 100, s.pin) / 1000, th.series[1]!);
  }
}

export function drawMeasure(v: View, rect: Rect, s: MeasureState): void {
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, [
    { id: 'mv-baro', label: say(v, 'Barometer', 'barometer'), active: s.version === 'baro' },
    { id: 'mv-magde', label: say(v, 'Magdeburger Halbkugeln', 'Magdeburg hemispheres'), active: s.version === 'magde' },
  ]);
  const l = layout(v, rect, 38, { a: 0.3, b: 0.26, t: 0.18 });
  const q = (x: string) => (v.hidden ? '?' : x);
  if (s.version === 'baro') {
    baro(v, l.a, s);
    values(v, l.t, [
      { label: say(v, 'Luftdruck', 'air pressure'), value: `${nf(v, s.pa)}\u00a0hPa`, strong: true },
      { label: say(v, 'in Pascal', 'in pascal'), value: `${nf(v, s.pa * 100)}\u00a0Pa` },
      { label: say(v, 'in bar', 'in bar'), value: `${fx(v, s.pa / 1000, 3)}\u00a0bar` },
      { label: say(v, 'Reifen mit 2,4\u00a0bar Überdruck: absolut', 'tyre at 2.4\u00a0bar gauge: absolute'), value: `${q(fx(v, 2.4 + s.pa / 1000, 2))}\u00a0bar` },
    ]);
  } else {
    magde(v, l.a, s);
    const F = hemisphereForce(s.r / 100, s.pin);
    values(v, l.t, [
      { label: say(v, 'Kreisfläche π · r²', 'circle area π · r²'), value: `${fx(v, Math.PI * (s.r / 100) ** 2, 3)}\u00a0m²` },
      { label: say(v, 'Druckunterschied', 'pressure difference'), value: `${q(nf(v, P0 - s.pin))}\u00a0hPa` },
      { label: say(v, 'Kraft F = Δp · A', 'force F = Δp · A'), value: `${q(nf(v, F))}\u00a0N`, strong: true },
      { label: say(v, 'Gewichtskraft einer Masse von', 'weight of a mass of'), value: `${q(nf(v, F / G))}\u00a0kg` },
    ]);
  }
  chart(v, l.b, s);
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text:
      s.version === 'baro'
        ? say(
            v,
            'Nicht das Vakuum zieht die Säule hoch: Der Luftdruck drückt auf die Schale. Ein Reifenmanometer zeigt nur den Überdruck gegenüber der Luft.',
            'The vacuum does not pull the column up: air pressure pushes on the dish. A tyre gauge only shows the pressure above the surrounding air.',
          )
        : say(v, 'Innen fehlt die Luft, außen drückt sie mit voller Kraft. Die Halbkugeln werden zusammengedrückt, nicht zusammengesaugt.', 'Inside there is no air, outside the air pushes with full force. The hemispheres are pushed together, not sucked together.'),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, s.version === 'baro' ? ['aneroid', 'gauge', 'tyre'] : ['suction', 'can', 'airpump']);
}
