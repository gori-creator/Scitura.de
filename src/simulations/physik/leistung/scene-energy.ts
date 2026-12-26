/** Ansicht „Energie im Haushalt“: Gerät mit Werten, Leistung-Zeit-Diagramm und Gerätetabelle. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, foot, layout, line, nf, paragraph, table, text, type Chart, type Params, type View } from './common';
import { DEVICES, energyJ, energyKWh, floorsFor, FLOOR_H, minutesFor, PRICE_KWH, referenceDevice, type DeviceId } from './physics';
import { drawTile, type ImageKey } from './tiles';

const PHOTO: Record<DeviceId, ImageKey> = { led: 'ledlamp', handy: 'phone', laptop: 'laptop', tv: 'tv', staub: 'vacuum', kocher: 'kettle', wasch: 'washer' };

const name = (v: View, id: DeviceId): string => (v.lang === 'de' ? DEVICES[id].de : DEVICES[id].en);
/** Laufzeit lesbar: unter 3 h in Minuten, sonst in Stunden. */
export const duration = (v: View, min: number): string => (min < 180 ? `${nf(v, min, min < 10 && min % 1 ? 1 : 0)}\u00a0min` : `${nf(v, min / 60, 1)}\u00a0h`);
/** Energie in kWh mit so vielen Stellen, dass kleine Werte nicht zu 0 werden. */
export const kwh = (v: View, E: number): string => (v.veiled ? '?\u00a0kWh' : `${nf(v, E, E < 0.01 ? 4 : E < 1 ? 3 : 2)}\u00a0kWh`);

/** Kleine Treppen als Symbole für die Zahl der Stockwerke; höchstens so viele, wie Platz ist. */
function floorIcons(v: View, r: Rect, floors: number): void {
  if (r.h < 14 || r.w < 60 || v.veiled) return;
  const size = 12;
  const cols = Math.floor(r.w / (size + 4));
  const rows = Math.floor(r.h / (size + 4));
  const n = Math.round(floors);
  const per = n > cols * rows ? Math.ceil(n / (cols * rows)) : 1;
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[2]!;
  g.lineWidth = 1.4;
  for (let i = 0; i < Math.ceil(n / per); i++) {
    const x = r.x + (i % cols) * (size + 4);
    const y = r.y + Math.floor(i / cols) * (size + 4);
    g.beginPath();
    g.moveTo(x, y + size);
    for (let k = 1; k <= 3; k++) {
      g.lineTo(x + ((k - 0.0) * size) / 3, y + size - ((k - 1) * size) / 3);
      g.lineTo(x + (k * size) / 3, y + size - (k * size) / 3);
    }
    g.stroke();
  }
  g.restore();
}

function devicePanel(v: View, r: Rect, p: Params): void {
  const id = p.dv as DeviceId;
  const d = DEVICES[id];
  const E = energyKWh(d.P, p.dur);
  const floors = floorsFor(energyJ(d.P, p.dur), p.m);
  box(v, r);
  const pw = Math.round(Math.min(r.w * (v.compact ? 0.34 : 0.3), r.h * 1.1));
  drawTile(v, { x: r.x + 6, y: r.y + 6, w: pw, h: r.h - 12 }, PHOTO[id], name(v, id));
  const x = r.x + pw + 16;
  const w = r.w - pw - 24;
  let y = r.y + 4;
  const size = v.compact ? 13 : 15;
  const put = (s: string, color: string, weight: number, fs = size) => {
    y += paragraph(v, s, x, y, w, { size: fs, weight, color }) + 3;
  };
  put(`${nf(v, d.P)}\u00a0W · ${duration(v, p.dur)}`, v.th.series[0]!, 800, size + 2);
  put(v.tr('eE', { kWh: kwh(v, E), kJ: v.veiled ? '?' : nf(v, E * 3600, 0) }), v.th.text, 600);
  put(v.tr('eCost', { c: v.veiled ? '?' : v.fmt.fixed(E * PRICE_KWH, 2) }), v.th.text, 600);
  if (r.y + r.h - y > 36) put(v.tr('eFloors', { fh: FLOOR_H, n: v.veiled ? '?' : nf(v, floors, floors < 10 ? 1 : 0), m: p.m }), v.th.series[2]!, 700, size - 1);
  floorIcons(v, { x, y: y + 2, w, h: r.y + r.h - y - 8 }, floors);
}

/** P-t-Diagramm: gewähltes Gerät und ein zweites mit gleich großer Fläche (gleiche Energie). */
function areaChart(v: View, r: Rect, p: Params, chart: Chart): void {
  const id = p.dv as DeviceId;
  const ref = referenceDevice(id);
  const E = energyKWh(DEVICES[id].P, p.dur);
  const refMin = minutesFor(E, DEVICES[ref].P);
  const longest = Math.max(p.dur, refMin);
  const hours = longest > 180;
  const scale = hours ? 1 / 60 : 1;
  const xMax = longest * scale * 1.3;
  const yMax = Math.max(DEVICES[id].P, DEVICES[ref].P) * 1.25;
  chart(r, { x: [0, xMax], y: [0, yMax], xLabel: v.tr(hours ? 'ax_th' : 'ax_tmin'), yLabel: v.tr('ax_P') }, (plot) => {
    const rect = (w: number, P: number, color: string, dash: number[]) =>
      plot.polygon(
        [
          [0, 0],
          [w * scale, 0],
          [w * scale, P],
          [0, P],
        ],
        { fill: withAlpha(color, 0.2), stroke: color, width: 2.5, dash },
      );
    rect(p.dur, DEVICES[id].P, v.th.series[0]!, []);
    if (!v.veiled) rect(refMin, DEVICES[ref].P, v.th.series[1]!, [6, 4]);
  });
  // Legende über dem Diagramm
  text(v, name(v, id), r.x + r.w - 8, r.y + 14, { size: 12, weight: 700, color: v.th.series[0]!, align: 'right' });
  if (!v.veiled) line(v, `${name(v, ref)}: ${duration(v, refMin)}`, r.x + r.w - 8, r.y + 29, r.w * 0.8, { size: 12, weight: 700, color: v.th.series[1]!, align: 'right' });
}

export function drawEnergie(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, v.compact ? { a: 0.27, b: 0.24 } : { a: 0.42 });
  devicePanel(v, lay.a, p);
  areaChart(v, lay.b, p, chart);
  // gleiche Stellenzahl in der Spalte, klein genug für die LED-Lampe bei kurzer Laufzeit
  const digits = energyKWh(DEVICES.led.P, p.dur) < 0.01 ? 4 : 3;
  table(v, lay.t, {
    head: [v.tr('col_device'), 'P', v.tr('col_kwh'), v.tr('col_onekwh')],
    rows: (Object.keys(DEVICES) as DeviceId[]).map((id) => ({
      cells: [v.tr(`dev_${id}`), `${nf(v, DEVICES[id].P)}\u00a0W`, v.veiled ? '?' : nf(v, energyKWh(DEVICES[id].P, p.dur), digits), v.veiled ? '?' : duration(v, minutesFor(1, DEVICES[id].P))],
      active: id === p.dv,
    })),
  });
  const ref = referenceDevice(p.dv as DeviceId);
  const msg = v.veiled
    ? v.tr('msg_energy_hidden')
    : v.tr('msg_energy', { a: name(v, p.dv as DeviceId), ta: duration(v, p.dur), b: name(v, ref), tb: duration(v, minutesFor(energyKWh(DEVICES[p.dv as DeviceId].P, p.dur), DEVICES[ref].P)) });
  foot(v, lay.foot, msg, ['meter', 'socket', p.dv === 'wasch' ? 'fridge' : 'washer']);
}
