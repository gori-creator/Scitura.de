/** Ansicht „Verbundene Gefäße und Wasserturm“. */
import { scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { bottomPressure, outflowSpeed, RHO_FRESH, tapPressure, vessels } from './model';
import { arrow, banner, box, chips, fx, layout, nf, say, segment, tag, text, values, type View } from './common';
import { axes, curve, point, ticks } from './graph';
import { photos, picture } from './tiles';

export interface VesselState {
  version: 'form' | 'turm';
  fh: number;
  th: number;
  t: number;
}

/** Höhen der Hähne im Hochhaus (m). */
export const TAPS = [0, 8, 16, 24, 32];

const NAMES = [
  ['Röhre', 'tube'],
  ['Eimer', 'bucket'],
  ['Schüssel', 'bowl'],
] as const;

const barText = (v: View, pa: number): string => `${v.hidden ? '?' : fx(v, pa / 1e5, 2)}\u00a0bar`;

function shapes(v: View, r: Rect, s: VesselState): void {
  const g = v.g;
  const th = v.th;
  const list = vessels(s.fh);
  const base = r.y + r.h - 58;
  const maxH = Math.max(30, base - r.y - 30);
  const level = base - (maxH * s.fh) / 50;
  const wall = base - maxH - 4;
  const slot = r.w / 3;
  const forms = [
    (x: number) => [[x - 8, wall], [x - 8, base], [x + 8, base], [x + 8, wall]] as const,
    (x: number) => [[x - slot * 0.24, wall], [x - slot * 0.24, base], [x + slot * 0.24, base], [x + slot * 0.24, wall]] as const,
    (x: number) => [[x - slot * 0.45, wall], [x - slot * 0.24, base], [x + slot * 0.24, base], [x + slot * 0.45, wall]] as const,
  ];
  forms.forEach((form, i) => {
    const x = r.x + slot * (i + 0.5);
    const pts = form(x);
    const at = (a: readonly [number, number], b: readonly [number, number], y: number) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
    g.save();
    g.fillStyle = withAlpha(th.series[0]!, 0.4);
    g.beginPath();
    g.moveTo(at(pts[0], pts[1], level), level);
    g.lineTo(pts[1][0], pts[1][1]);
    g.lineTo(pts[2][0], pts[2][1]);
    g.lineTo(at(pts[3], pts[2], level), level);
    g.closePath();
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 3;
    g.beginPath();
    pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.stroke();
    g.restore();
    arrow(v, x, base + 22, x, base + 3, th.series[1]!, 3);
    text(v, `${v.hidden ? '?' : nf(v, bottomPressure(RHO_FRESH, s.fh / 100, 1).p)}\u00a0Pa`, x, base + 37, { size: 12.5, weight: 700, color: th.series[1]!, align: 'center' });
    text(v, `${NAMES[i]![v.lang === 'de' ? 0 : 1]}: ${nf(v, list[i]!.litres, 1)}\u00a0l`, x, base + 53, { size: 12, color: th.muted, align: 'center' });
  });
  segment(v, r.x + 4, level, r.x + r.w - 4, level, withAlpha(th.series[0]!, 0.9), 1.5, [6, 5]);
  tag(v, `h = ${nf(v, s.fh)}\u00a0cm`, r.x + 4, r.y + 14, r.x + 2, r.x + r.w - 2, th.series[0]!);
}

function tower(v: View, r: Rect, s: VesselState): void {
  const g = v.g;
  const th = v.th;
  const base = r.y + r.h - 8;
  const top = r.y + 22;
  const Y = (m: number) => base - ((base - top) * m) / 62;
  const tx = r.x + 8;
  const tw = Math.min(54, r.w * 0.16);
  const img = v.image('tower');
  if (img) {
    // Foto 384×768: Behälter y 17–255 (Wasserspiegel bei y 80), Schaft x 162–221 bis y 725, Sockel bis 750
    const k = (tw * 1.4) / 300;
    const cx = tx + tw / 2;
    const Yp = (py: number) => Y(s.th) + (py - 80) * k;
    const part = (sx: number, sy: number, sw: number, sh: number, dy: number, dh: number) => {
      if (dh > 0.5) g.drawImage(scaledSprite(img, sw * k, dh, v.dpr, { crop: { x: sx, y: sy, w: sw, h: sh } }), cx + (sx - 191.5) * k, dy, sw * k, dh);
    };
    const foot = base - 25 * k;
    part(162, 255, 60, 470, Yp(255), foot - Yp(255));
    part(140, 725, 104, 25, foot, 25 * k);
    part(36, 12, 312, 243, Yp(12), 243 * k);
  } else picture(v, { x: tx, y: Y(s.th) - 14, w: tw, h: base - Y(s.th) + 14 }, 'tower');
  segment(v, tx, Y(s.th), r.x + r.w - 6, Y(s.th), withAlpha(th.series[0]!, 0.8), 1.5, [6, 5]);
  tag(v, say(v, `Wasserspiegel ${nf(v, s.th)}\u00a0m`, `water level ${nf(v, s.th)}\u00a0m`), r.x + r.w * 0.45, Math.max(r.y + 12, Math.min(Y(s.th) - 14, Y(TAPS[4]! + 6) - 12)), r.x + tw + 16, r.x + r.w - 4, th.series[0]!);
  const hx = r.x + r.w * 0.42;
  const hw = r.w * 0.3;
  segment(v, tx + tw / 2, base - 2, hx + 6, base - 2, th.series[0]!, 4);
  segment(v, hx + 6, base - 2, hx + 6, Y(TAPS[4]!) - 4, th.series[0]!, 4);
  g.save();
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.strokeRect(hx, Y(TAPS[4]! + 6), hw, base - Y(TAPS[4]! + 6));
  g.restore();
  for (const z of TAPS) {
    const y = Y(z + 1.5);
    const dp = tapPressure(s.th, z + 1);
    segment(v, hx, Y(z), hx + hw, Y(z), withAlpha(th.muted, 0.5), 1);
    const len = Math.min(hw - 24, outflowSpeed(s.th - z - 1) * 3);
    if (len > 2) {
      g.save();
      g.strokeStyle = withAlpha(th.series[0]!, 0.75);
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(hx + 9, y);
      g.quadraticCurveTo(hx + 9 + len * 0.7, y - 1, hx + 9 + len, y + 8);
      g.stroke();
      g.restore();
      for (let k = 0; k < 3; k++) {
        const f = (s.t * 1.4 + k / 3) % 1;
        g.fillStyle = th.series[0]!;
        g.beginPath();
        g.arc(hx + 9 + len * f, y + 8 * f * f, 2.2, 0, Math.PI * 2);
        g.fill();
      }
    }
    const label = dp > 0 ? `${v.hidden ? '?' : fx(v, tapPressure(s.th, z) / 1e5, 2)}\u00a0bar` : say(v, 'kein Wasser', 'no water');
    text(v, label, hx + hw + 6, Y(z + 2.6) + 4, { size: 12, weight: 700, color: dp > 0 ? th.text : th.series[1]! });
  }
  segment(v, r.x + 4, base, r.x + r.w - 4, base, th.text, 2);
}

function chart(v: View, r: Rect, s: VesselState): void {
  const th = v.th;
  box(v, r);
  const inner: Rect = { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 8 };
  const form = s.version === 'form';
  const a = form
    ? axes(v, inner, { xMax: 50, yMax: 5000, xTicks: ticks(50, 5), yTicks: ticks(5000, 4), xLabel: say(v, 'h in cm', 'h in cm'), yLabel: say(v, 'Druck am Boden in Pa', 'pressure at the bottom in Pa') })
    : axes(v, inner, { xMax: 40, yMax: 6, xTicks: ticks(40, 4), yTicks: ticks(6, 3), xLabel: say(v, 'Höhe des Hahns in m', 'height of the tap in m'), yLabel: say(v, 'Überdruck in bar', 'gauge pressure in bar') });
  if (v.hidden) return;
  if (form) {
    curve(v, a, (h) => bottomPressure(RHO_FRESH, h / 100, 1).p, 0, 50, th.series[0]!);
    point(v, a, s.fh, bottomPressure(RHO_FRESH, s.fh / 100, 1).p, th.series[1]!);
  } else {
    curve(v, a, (z) => tapPressure(s.th, z) / 1e5, 0, 40, th.series[0]!);
    for (const z of TAPS) point(v, a, z, tapPressure(s.th, z) / 1e5, th.series[1]!);
  }
}

export function drawVessels(v: View, rect: Rect, s: VesselState): void {
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, [
    { id: 'gv-form', label: say(v, 'Gefäßformen', 'vessel shapes'), active: s.version === 'form' },
    { id: 'gv-turm', label: say(v, 'Wasserturm', 'water tower'), active: s.version === 'turm' },
  ]);
  const l = layout(v, rect, 38, { a: 0.31, b: 0.26, t: 0.18 });
  const th = v.th;
  const q = (x: string) => (v.hidden ? '?' : x);
  if (s.version === 'form') {
    shapes(v, l.a, s);
    chart(v, l.b, s);
    const p = bottomPressure(RHO_FRESH, s.fh / 100, 1).p;
    const list = vessels(s.fh);
    values(v, l.t, [
      { label: say(v, 'Druck am Boden (alle drei)', 'pressure at the bottom (all three)'), value: `${q(nf(v, p))}\u00a0Pa`, strong: true, color: th.series[1] },
      ...list.map((x, i) => ({ label: say(v, `Kraft auf den Boden: ${NAMES[i]![0]}`, `force on the bottom: ${NAMES[i]![1]}`), value: `${q(fx(v, p * x.bottom, 1))}\u00a0N` })),
    ]);
  } else {
    tower(v, l.a, s);
    chart(v, l.b, s);
    values(v, l.t, [
      { label: say(v, 'Wasserspiegel über dem Boden', 'water level above ground'), value: `${nf(v, s.th)}\u00a0m` },
      { label: say(v, 'Hahn im Erdgeschoss', 'tap on the ground floor'), value: barText(v, tapPressure(s.th, 0)), strong: true },
      { label: say(v, 'Hahn in 16\u00a0m Höhe', 'tap at 16\u00a0m'), value: barText(v, tapPressure(s.th, 16)) },
      { label: say(v, 'Hahn in 32\u00a0m Höhe', 'tap at 32\u00a0m'), value: v.hidden || tapPressure(s.th, 32) > 0 ? barText(v, tapPressure(s.th, 32)) : say(v, 'kein Wasser', 'no water') },
    ]);
  }
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text:
      s.version === 'form'
        ? say(
            v,
            'Nicht die Wassermenge und nicht die Form zählen, nur die Höhe: p = ρ · g · h. In der Schüssel tragen die schrägen Wände das übrige Wasser.',
            'Neither the amount of water nor the shape counts, only the height: p = ρ · g · h. In the bowl the sloping walls carry the extra water.',
          )
        : say(v, 'Der Wasserspiegel im Turm bestimmt den Druck in allen Leitungen. Höher als der Spiegel kommt ohne Pumpe kein Wasser (Werte ohne Luftdruck).', 'The water level in the tower sets the pressure in all pipes. Above that level no water arrives without a pump (values without air pressure).'),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, s.version === 'form' ? ['beaker', 'cylinder', 'dam'] : ['dam', 'pump']);
}
