/** Ansicht „Wasser“: Temperaturschichtung eines Sees und die Dichte zwischen 0 und 10 °C. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { chips, fx, layout, nf, say, segment, text, values, type Row, type View } from './common';
import { axes, curve, point } from './graph';
import { ICE_DENSITY, lakeProfile, waterDensity, waterVolumePerKg } from './physics';
import { footer, picture } from './tiles';

export type WaterView = 'see' | 'dichte';
export interface WaterState {
  view: WaterView;
  luft: number;
  wt: number;
}

export function drawWater(v: View, r: Rect, s: WaterState): void {
  chips(v, r.x + 8, r.y + 6, r.w - 16, [
    { id: 'wv-see', label: say(v, 'See im Jahreslauf', 'Lake through the year'), active: s.view === 'see' },
    { id: 'wv-dichte', label: say(v, 'Dichte von 0 bis 10 °C', 'Density from 0 to 10 °C'), active: s.view === 'dichte' },
  ], 36);
  if (s.view === 'dichte') drawDensity(v, r, s.wt);
  else drawLake(v, r, s.luft);
}

/** Dichte-Diagramm 0 bis 10 °C mit Maximum bei 3,98 °C. */
function densityChart(v: View, b: Rect, at: number): void {
  const ax = axes(v, b, { xMin: 0, xMax: 10, yMin: 999.6, yMax: 1000.05, xLabel: 'ϑ in °C', yLabel: say(v, 'ρ in kg/m³', 'ρ in kg/m³'), yDigits: 1, yTicks: [999.6, 999.7, 999.8, 999.9, 1000] });
  segment(v, ax.X(3.98), ax.plot.y, ax.X(3.98), ax.plot.y + ax.plot.h, withAlpha(v.th.muted, 0.8), 1.2, [5, 4]);
  curve(v, ax, waterDensity, 0, 10, v.th.series[0]!, 3.5);
  point(v, ax, at, waterDensity(at), v.th.series[1]!);
  if (!v.hidden) text(v, say(v, '4 °C', '4 °C'), ax.X(3.98), ax.plot.y + ax.plot.h - 6, { size: 12, color: v.th.muted, align: 'center' });
}

function drawLake(v: View, r: Rect, luft: number): void {
  const L = layout(v, r, 44, { a: 0.33, b: 0.28, t: 0.15 });
  const a = L.a;
  const g = v.g;
  const x0 = a.x + 6;
  const w = a.w - 12;
  const top = a.y + 24;
  const bot = a.y + a.h - 2;
  const ice = luft < 0 ? Math.min(30, 16 + -luft * 1.4) : 0;
  text(v, say(v, `Luft ${nf(v, luft)} °C`, `air ${nf(v, luft)} °C`), a.x + a.w / 2, a.y + 16, { size: 14, weight: 700, align: 'center' });
  g.save();
  roundRect(g, x0, top, w, bot - top, 10);
  g.clip();
  const n = 40;
  for (let i = 0; i < n; i++) {
    const z = i / n;
    const t = lakeProfile(luft, z);
    const k = Math.max(0, Math.min(1, t / 12));
    g.fillStyle = withAlpha(k > 0.5 ? v.th.series[1]! : v.th.series[0]!, 0.18 + 0.5 * Math.abs(k - 0.5));
    g.fillRect(x0, top + ice + (bot - top - ice) * z, w, (bot - top - ice) / n + 1);
  }
  if (ice > 0) {
    g.fillStyle = withAlpha(v.th.series[0]!, 0.1);
    g.fillRect(x0, top, w, ice);
    segment(v, x0, top + ice, x0 + w, top + ice, v.th.series[0]!, 2);
    text(v, say(v, 'Eis, 0 °C', 'ice, 0 °C'), x0 + w / 2, top + ice / 2 + 5, { size: 13, weight: 700, align: 'center' });
  }
  g.restore();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  roundRect(g, x0, top, w, bot - top, 10);
  g.stroke();
  for (const z of [0.08, 0.5, 0.9]) {
    const y = top + ice + (bot - top - ice) * z;
    text(v, `${fx(v, lakeProfile(luft, z), 1)}\u00a0°C`, x0 + 10, y + 5, { size: 13, weight: 700 });
  }
  g.save();
  softShadow(g, v.th.dark, 6, 2);
  const fh = Math.min(50, (bot - top) * 0.3);
  picture(v, { x: x0 + w - fh * 2.4 - 10, y: bot - fh - 8, w: fh * 2.4, h: fh }, 'fish');
  g.restore();

  densityChart(v, L.b, Math.max(0, Math.min(10, lakeProfile(luft, 0.08))));
  values(v, L.t, ([
    [say(v, 'an der Oberfläche', 'at the surface'), 0.08],
    [say(v, 'in der Mitte', 'in the middle'), 0.5],
    [say(v, 'am Grund', 'at the bottom'), 0.9],
  ] as const).map(([label, z]): Row => ({ label: `${label}: ${fx(v, lakeProfile(luft, z), 1)}\u00a0°C`, value: `${fx(v, waterDensity(lakeProfile(luft, z)), 2)}\u00a0kg/m³` })));
  const msg =
    luft >= 6
      ? say(v, 'Sommer: Oben warmes, leichteres Wasser, unten kühleres. Die Schichten bleiben liegen.', 'Summer: warm, lighter water on top, cooler below. The layers stay where they are.')
      : luft >= 4
        ? say(v, 'Herbst: Das Oberflächenwasser kühlt ab, wird dichter und sinkt. So wird der ganze See 4 °C kalt.', 'Autumn: the surface water cools, gets denser and sinks. So the whole lake reaches 4 °C.')
        : luft > 0
          ? say(v, 'Unter 4 °C wird Wasser wieder leichter und bleibt oben.', 'Below 4 °C water gets lighter again and stays on top.')
          : say(v, 'Winter: Eis schwimmt oben und isoliert. Am Grund bleibt 4 °C warmes Wasser, dort überleben Fische.', 'Winter: the ice floats on top and insulates. At the bottom 4 °C water remains, where fish survive.');
  footer(v, L.foot, { text: msg, tone: 'info' }, [luft >= 6 ? 'summer' : 'winter', 'fish', 'cube']);
}

function drawDensity(v: View, r: Rect, wt: number): void {
  const L = layout(v, r, 44, { a: 0.27, b: 0.28, t: 0.22 });
  const a = L.a;
  const g = v.g;
  // 1 kg Wasser in einem schmalen Gefäß; der Unterschied zu 4 °C ist stark vergrößert
  const cw = Math.min(110, a.w * 0.28);
  const cx = a.x + a.w * 0.32;
  const floor = a.y + a.h - 6;
  const h4 = (a.h - 30) * 0.6;
  const vMin = waterVolumePerKg(3.98);
  const h = h4 + ((waterVolumePerKg(wt) - vMin) * (a.h - 30) * 0.34) / (waterVolumePerKg(10) - vMin);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.4);
  g.fillRect(cx - cw / 2, floor - h, cw, h);
  segment(v, cx - cw / 2, a.y + 18, cx - cw / 2, floor, v.th.text, 2.5);
  segment(v, cx + cw / 2, a.y + 18, cx + cw / 2, floor, v.th.text, 2.5);
  segment(v, cx - cw / 2, floor, cx + cw / 2, floor, v.th.text, 2.5);
  segment(v, cx - cw / 2 - 8, floor - h4, cx + cw / 2 + 8, floor - h4, v.th.series[1]!, 1.8, [5, 4]);
  text(v, say(v, '1 kg Wasser', '1 kg of water'), cx, floor - h4 / 2 + 5, { size: 13, weight: 700, align: 'center' });
  const tx = cx + cw / 2 + 16;
  text(v, `${fx(v, wt, 1)}\u00a0°C`, tx, a.y + 28, { size: 16, weight: 700 });
  text(v, `${v.hidden ? '?' : fx(v, waterVolumePerKg(wt), 2)}\u00a0mL`, tx, a.y + 50, { size: 15, weight: 700 });
  text(v, say(v, 'gestrichelt: bei 4 °C', 'dashed: at 4 °C'), tx, floor - h4 + 16, { size: 12, color: v.th.muted });
  text(v, say(v, 'Unterschied vergrößert', 'difference magnified'), tx, floor - h4 + 32, { size: 12, color: v.th.muted });

  densityChart(v, L.b, wt);
  values(
    v,
    L.t,
    [0, 2, 4, 6, 8, 10].map((t): Row => ({
      label: `${nf(v, t)}\u00a0°C: ${fx(v, waterVolumePerKg(t), 2)}\u00a0mL ${say(v, 'je kg', 'per kg')}`,
      value: `${v.hidden ? '?' : fx(v, waterDensity(t), 2)}\u00a0kg/m³`,
      strong: t === 4,
    })),
  );
  footer(
    v,
    L.foot,
    v.hidden
      ? { text: say(v, 'Bei welcher Temperatur braucht 1 kg Wasser am wenigsten Platz?', 'At which temperature does 1 kg of water take up the least space?'), tone: 'info' }
      : {
          text: say(v, `Falsch wäre: „Wasser ist bei 0 °C am dichtesten.“ Das Maximum liegt bei etwa 4 °C. Eis (${nf(v, ICE_DENSITY, 1)} kg/m³) liegt weit unter dem Diagramm.`, `Wrong: “water is densest at 0 °C.” The maximum is at about 4 °C. Ice (${nf(v, ICE_DENSITY, 1)} kg/m³) lies far below the chart.`),
          tone: 'no',
        },
    ['winter', 'cube'],
  );
}
