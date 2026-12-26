/** Ansicht „Luftdruck in der Höhe“: Höhenmaßstab am Gebirge, Kurve, Werte. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { airPressure, boilingPoint, P0, PLACES } from './model';
import { arrow, banner, box, chips, fx, layout, nf, say, segment, tag, text, values, type View } from './common';
import { axes, curve, point, ticks } from './graph';
import { photos, picture } from './tiles';

export interface AirState {
  h: number;
}

const NAMES = {
  sea: ['Meer', 'sea level'],
  zug: ['Zug\u00adspitze', 'Zugspitze'],
  blanc: ['Mont Blanc', 'Mont Blanc'],
  everest: ['Everest', 'Everest'],
} as const;

function scene(v: View, r: Rect, s: AirState): void {
  const g = v.g;
  const th = v.th;
  const img = v.image('mountain');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  if (img) drawImageFit(g, img, r, 'cover');
  else picture(v, r, 'mountain');
  if (th.dark) {
    g.fillStyle = withAlpha(th.bg, 0.35);
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  // Höhenmaßstab links auf hellem Streifen
  g.fillStyle = withAlpha(th.bg, 0.86);
  g.fillRect(r.x, r.y, 64, r.h);
  g.restore();
  const bot = r.y + r.h - 12;
  const Y = (h: number) => bot - ((bot - r.y - 24) * h) / 9000;
  for (let h = 0; h <= 9000; h += 3000) {
    segment(v, r.x + 48, Y(h), r.x + 58, Y(h), th.muted, 1);
    text(v, `${nf(v, h / 1000)}\u00a0km`, r.x + 45, Y(h), { size: 12, color: th.muted, align: 'right', base: 'middle' });
  }
  segment(v, r.x + 58, Y(0), r.x + 58, Y(9000), th.muted, 1.5);
  const y = Y(s.h);
  segment(v, r.x + 58, y, r.x + r.w * 0.5, y, th.series[1]!, 2, [6, 4]);
  arrow(v, r.x + 78, y, r.x + 58, y, th.series[1]!, 4);
  tag(v, `${nf(v, s.h)}\u00a0m: ${v.hidden ? '?' : nf(v, airPressure(s.h))}\u00a0hPa`, r.x + r.w * 0.66, Math.max(r.y + 14, Math.min(bot - 10, y)), r.x + 66, r.x + r.w - 4);
}

function chart(v: View, r: Rect, s: AirState): void {
  const th = v.th;
  box(v, r);
  const a = axes(v, { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 8 }, { xMax: 9000, yMax: 1100, xTicks: ticks(9000, 3), yTicks: [0, 250, 500, 750, 1000], xLabel: say(v, 'h in m', 'h in m'), yLabel: say(v, 'Luftdruck in hPa', 'air pressure in hPa') });
  if (v.hidden) return;
  curve(v, a, (h) => airPressure(h), 0, 9000, th.series[0]!);
  // halber Luftdruck bei etwa 5,8 km
  const half = 8400 * Math.LN2;
  segment(v, a.X(half), a.plot.y + a.plot.h, a.X(half), a.Y(P0 / 2), th.series[2]!, 1.5, [3, 3]);
  segment(v, a.plot.x, a.Y(P0 / 2), a.X(half), a.Y(P0 / 2), th.series[2]!, 1.5, [3, 3]);
  text(v, say(v, 'halb', 'half'), a.X(half) + 4, a.Y(P0 / 2) - 5, { size: 12, color: th.series[2]!, weight: 700 });
  point(v, a, s.h, airPressure(s.h), th.series[1]!);
}

export function drawAir(v: View, rect: Rect, s: AirState): void {
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, PLACES.map((pl) => ({ id: `hoehe-${pl.h}`, label: NAMES[pl.id][v.lang === 'de' ? 0 : 1], active: s.h === pl.h })));
  const l = layout(v, rect, 38, { a: 0.26, b: 0.28, t: 0.2 });
  scene(v, l.a, s);
  chart(v, l.b, s);
  const p = airPressure(s.h);
  const q = (x: string) => (v.hidden ? '?' : x);
  values(v, l.t, [
    { label: say(v, 'Luftdruck', 'air pressure'), value: `≈\u00a0${q(nf(v, p))}\u00a0hPa`, strong: true },
    { label: say(v, 'Anteil vom Meeresniveau', 'share of sea level value'), value: `${q(nf(v, (100 * p) / P0))}\u00a0%` },
    { label: say(v, 'Kraft auf 1\u00a0cm²', 'force on 1\u00a0cm²'), value: `${q(fx(v, p / 100, 1))}\u00a0N` },
    { label: say(v, 'Wasser siedet bei etwa', 'water boils at about'), value: `${q(nf(v, boilingPoint(p)))}\u00a0°C` },
  ]);
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text: say(
      v,
      'Näherung: gleiche Temperatur in allen Höhen. Wetter und Temperatur ändern den wirklichen Wert um einige Prozent.',
      'Approximation: the same temperature at all heights. Weather and temperature change the real value by a few per cent.',
    ),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, ['plane', 'balloon', 'aneroid']);
}
