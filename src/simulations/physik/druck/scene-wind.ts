/** Ansicht „Wind durch Druckunterschiede“: Land-See-Wind an der Küste. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { breeze, COAST } from './model';
import { arrow, banner, box, chips, layout, nf, say, segment, tag, text, values, type View } from './common';
import { axes, ticks } from './graph';
import { photos, picture } from './tiles';

export interface WindState {
  day: boolean;
  t: number;
}

function scene(v: View, r: Rect, s: WindState): void {
  const g = v.g;
  const th = v.th;
  const img = v.image('coast');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  if (img) drawImageFit(g, img, r, 'cover');
  else picture(v, r, 'coast');
  g.fillStyle = withAlpha(th.bg, s.day ? (th.dark ? 0.4 : 0.05) : 0.6);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
  const land = r.x + r.w * 0.22;
  const sea = r.x + r.w * 0.78;
  const t = s.day ? COAST.day : COAST.night;
  const b = breeze(t.land, t.sea);
  const low = b === 'land' ? land : sea;
  const high = b === 'land' ? sea : land;
  const yLow = r.y + r.h * 0.68;
  const yHigh = r.y + r.h * 0.2;
  const path: [number, number][] = [
    [high, yLow],
    [low, yLow],
    [low, yHigh],
    [high, yHigh],
  ];
  for (let i = 0; i < 4; i++) {
    const a = path[i]!;
    const c = path[(i + 1) % 4]!;
    segment(v, a[0], a[1], c[0], c[1], withAlpha(th.text, 0.45), 2, [6, 5]);
  }
  arrow(v, high + (low - high) * 0.12, yLow, high + (low - high) * 0.88, yLow, th.series[1]!, 6);
  const lens = path.map((a, i) => Math.hypot(path[(i + 1) % 4]![0] - a[0], path[(i + 1) % 4]![1] - a[1]));
  const total = lens.reduce((x, y) => x + y, 0);
  for (let k = 0; k < 14; k++) {
    let d = ((k / 14) * total + s.t * 50) % total;
    let i = 0;
    while (d > lens[i]!) d -= lens[i++]!;
    const a = path[i]!;
    const c = path[(i + 1) % 4]!;
    const f = d / lens[i]!;
    g.fillStyle = th.series[1]!;
    g.beginPath();
    g.arc(a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, 4, 0, Math.PI * 2);
    g.fill();
  }
  tag(v, say(v, 'T (tief)', 'L (low)'), low, yLow - 24, r.x + 4, r.x + r.w - 4);
  tag(v, say(v, 'H (hoch)', 'H (high)'), high, yLow - 24, r.x + 4, r.x + r.w - 4);
  tag(v, `${say(v, 'Land', 'land')} ${t.land}\u00a0°C`, land, r.y + r.h - 18, r.x + 4, r.x + r.w / 2 - 2);
  tag(v, `${say(v, 'Meer', 'sea')} ${t.sea}\u00a0°C`, sea, r.y + r.h - 18, r.x + r.w / 2 + 2, r.x + r.w - 4);
  tag(v, s.day ? say(v, 'Tag', 'day') : say(v, 'Nacht', 'night'), r.x + r.w / 2, r.y + 14, r.x, r.x + r.w);
}

/** Temperaturen von Land und Meer am Tag und in der Nacht. */
function chart(v: View, r: Rect, s: WindState): void {
  const th = v.th;
  box(v, r);
  const a = axes(v, { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 8 }, { xMax: 4, yMax: 30, xTicks: [], yTicks: ticks(30, 3), xLabel: '', yLabel: say(v, 'Temperatur in °C (Beispiel)', 'temperature in °C (example)') });
  const groups = [
    { name: say(v, 'Tag', 'day'), x: 1, t: COAST.day, active: s.day },
    { name: say(v, 'Nacht', 'night'), x: 3, t: COAST.night, active: !s.day },
  ];
  for (const gr of groups) {
    for (const [dx, value, col] of [
      [-0.38, gr.t.land, th.series[3]!],
      [0.38, gr.t.sea, th.series[0]!],
    ] as const) {
      const x = a.X(gr.x + dx);
      const w = (a.X(1) - a.X(0)) * 0.62;
      v.g.fillStyle = withAlpha(col, gr.active ? 0.9 : 0.35);
      v.g.fillRect(x - w / 2, a.Y(value), w, a.plot.y + a.plot.h - a.Y(value));
      text(v, `${nf(v, value)}°`, x, a.Y(value) - 5, { size: 12, weight: 700, align: 'center' });
    }
    text(v, gr.name, a.X(gr.x), a.plot.y + a.plot.h + 15, { size: 12.5, weight: gr.active ? 800 : 400, align: 'center' });
  }
  text(v, say(v, 'braun/orange: Land, blau: Meer', 'orange: land, blue: sea'), a.plot.x + a.plot.w, a.plot.y + a.plot.h + 31, { size: 12, color: th.muted, align: 'right' });
}

export function drawWind(v: View, rect: Rect, s: WindState): void {
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, [
    { id: 'tag-1', label: say(v, 'Tag: Sonne scheint', 'day: sun shining'), active: s.day },
    { id: 'tag-0', label: say(v, 'Nacht', 'night'), active: !s.day },
  ]);
  const l = layout(v, rect, 38, { a: 0.36, b: 0.24, t: 0.17 });
  scene(v, l.a, s);
  chart(v, l.b, s);
  const land = say(v, 'Land', 'land');
  const sea = say(v, 'Meer', 'sea');
  values(v, l.t, [
    { label: say(v, 'wärmer ist', 'warmer'), value: s.day ? land : sea },
    { label: say(v, 'am Boden tiefer Druck über', 'lower ground pressure over'), value: s.day ? land : sea, strong: true },
    { label: say(v, 'Bodenwind', 'ground wind'), value: s.day ? say(v, 'Meer → Land', 'sea → land') : say(v, 'Land → Meer', 'land → sea'), strong: true },
    { label: say(v, 'Name', 'name'), value: s.day ? say(v, 'Seewind', 'sea breeze') : say(v, 'Landwind', 'land breeze') },
  ]);
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text: say(
      v,
      'Vereinfacht: Über der wärmeren Fläche steigt Luft auf, am Boden strömt Luft vom Hoch zum Tief nach. Die Druckunterschiede sind nur wenige Hektopascal.',
      'Simplified: air rises over the warmer surface and at the ground air flows from high to low pressure. The differences are only a few hectopascals.',
    ),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, ['windmill', 'kite', 'balloon']);
}
