/** Wärmedämmung: Hauswand mit Schichten und Fenster, Wärmestrom immer von innen nach außen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, coldColor, cover, foot, hotColor, layout, nf, q, table, tag, type Chart, type Params, type View } from './common';
import { heatLoss, MATERIALS, R_SE, R_SI, uValue, wallTemperatures, WINDOWS, type WindowId } from './model';

export const WALL_AREA = 10;
export const WINS: readonly WindowId[] = ['einfach', 'doppel', 'waerme', 'dreifach'];
const T_IN = 20;

export function layers(p: Pick<Params, 'dw' | 'di'>): { lambda: number; d: number }[] {
  return [
    { lambda: MATERIALS.brick.lambda, d: p.dw / 100 },
    { lambda: MATERIALS.polystyrene.lambda, d: p.di / 100 },
  ];
}

export interface LayerRow {
  key: string;
  /** Wärmewiderstand in m²K/W */
  R: number;
  /** Temperaturunterschied über der Schicht in K */
  dT: number;
}

/**
 * Widerstände und Temperaturunterschiede je Schicht. Die ΔT werden aus den auf eine Stelle
 * gerundeten Grenztemperaturen gebildet, damit die angezeigten Zahlen zusammen 20 °C − ϑ_außen ergeben.
 */
export function layerRows(p: Pick<Params, 'dw' | 'di' | 'ta'>): LayerRow[] {
  const ls = layers(p);
  const ts = wallTemperatures(ls, T_IN, p.ta);
  const r1 = (x: number) => Math.round(x * 10) / 10;
  const marks = [T_IN, ...ts.map(r1), p.ta];
  const Rs = [R_SI, ls[0]!.d / ls[0]!.lambda, ls[1]!.d > 0 ? ls[1]!.d / ls[1]!.lambda : 0, R_SE];
  const keys = ['lay_in', 'brick', 'insul', 'lay_out'];
  return keys.map((key, i) => ({ key, R: Rs[i]!, dT: r1(marks[i]! - marks[i + 1]!) }));
}

function sides(v: View, inside: Rect, outside: Rect): void {
  const g = v.g;
  if (!cover(v, 'room', inside)) {
    g.fillStyle = withAlpha(hotColor(v), 0.12);
    g.fillRect(inside.x, inside.y, inside.w, inside.h);
  }
  if (!cover(v, 'winter', outside)) {
    g.fillStyle = withAlpha(coldColor(v), 0.12);
    g.fillRect(outside.x, outside.y, outside.w, outside.h);
  }
}

/** Pfeile von innen nach außen; Anzahl nach Verlust (1 bis 6), sie wandern nach rechts. */
function heatArrows(v: View, x0: number, x1: number, top: number, bottom: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const y = top + ((i + 0.5) * (bottom - top)) / count;
    const shift = ((v.t * 0.35 + i * 0.29) % 1) * 24;
    arrow(v, x0 + shift, y, x1 - 24 + shift, y, hotColor(v), 4);
  }
}

function wallScene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const total = p.dw + p.di;
  const scale = Math.min((r.w - 150) / Math.max(40, total), 6);
  const w = total * scale;
  const wx = r.x + (r.w - w) / 2;
  const top = r.y + 30;
  const bot = r.y + r.h - 4;
  sides(v, { x: r.x, y: top, w: wx - r.x, h: bot - top }, { x: wx + w, y: top, w: r.x + r.w - wx - w, h: bot - top });
  const bw = p.dw * scale;
  g.save();
  g.beginPath();
  g.rect(wx, top, bw, bot - top);
  g.clip();
  const img = v.image('brickwall');
  if (img && img.naturalWidth) {
    for (let y = top; y < bot; y += 120) g.drawImage(img, wx, y, Math.max(bw, 120), 120);
  } else {
    g.fillStyle = withAlpha(v.th.series[3]!, 0.85);
    g.fillRect(wx, top, bw, bot - top);
    g.strokeStyle = withAlpha(v.th.bg, 0.45);
    for (let y = top; y < bot; y += 14) {
      g.beginPath();
      g.moveTo(wx, y);
      g.lineTo(wx + bw, y);
      g.stroke();
    }
  }
  g.restore();
  if (p.di > 0) {
    const iw = p.di * scale;
    g.save();
    g.fillStyle = v.th.dark ? '#9aa1ad' : '#eceff3';
    g.fillRect(wx + bw, top, iw, bot - top);
    g.fillStyle = withAlpha('#555b66', 0.35);
    for (let y = top + 4; y < bot; y += 9) for (let x = wx + bw + 4; x < wx + bw + iw - 2; x += 9) g.fillRect(x, y, 3, 3);
    g.restore();
    if (iw > 30) tag(v, v.tr('insul'), wx + bw + iw / 2, bot - 16, v.th.text, r);
  }
  tag(v, v.tr('brick'), wx + bw / 2, top + 16, v.th.text, r);
  const U = uValue(layers(p));
  heatArrows(v, wx - 40, wx + w + 40, top + 30, bot - 30, v.veiled ? 3 : Math.max(1, Math.round(Math.min(1, U / 2.2) * 5)));
  tag(v, `${v.tr('inside')} ${T_IN}\u00a0°C`, r.x + 4, r.y + 14, hotColor(v), r, 'left');
  tag(v, `${v.tr('outside')} ${nf(v, p.ta)}\u00a0°C`, r.x + r.w - 4, r.y + 14, coldColor(v), r, 'right');
}

function windowScene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const id = p.fen as WindowId;
  const panes = id === 'einfach' ? 1 : id === 'dreifach' ? 3 : 2;
  const gap = 22;
  const pw = 12;
  const total = panes * pw + (panes - 1) * gap;
  const x0 = r.x + (r.w - total) / 2;
  const top = r.y + 30;
  const bot = r.y + r.h - 4;
  sides(v, { x: r.x, y: top, w: x0 - r.x, h: bot - top }, { x: x0 + total, y: top, w: r.x + r.w - x0 - total, h: bot - top });
  g.save();
  for (let i = 0; i < panes; i++) {
    const x = x0 + i * (pw + gap);
    g.fillStyle = withAlpha(coldColor(v), 0.45);
    g.fillRect(x, top, pw, bot - top);
    if (id === 'waerme' || id === 'dreifach') {
      g.fillStyle = v.th.series[3]!;
      g.fillRect(x - 1, top, 2.5, bot - top);
    }
    if (i < panes - 1) {
      g.fillStyle = withAlpha(v.th.muted, id === 'doppel' ? 0.14 : 0.28);
      g.fillRect(x + pw, top, gap, bot - top);
    }
  }
  roundRect(g, x0 - 4, top - 2, total + 8, 6, 3);
  g.fillStyle = v.th.text;
  g.fill();
  g.restore();
  const share = v.veiled ? 0.5 : WINDOWS[id] / WINDOWS.einfach;
  heatArrows(v, x0 - 56, x0 + total + 56, top + 16, bot - 16, Math.max(1, Math.round(share * 6)));
  tag(v, `${v.tr('inside')} ${T_IN}\u00a0°C`, r.x + 4, r.y + 14, hotColor(v), r, 'left');
  tag(v, `${v.tr('outside')} ${nf(v, p.ta)}\u00a0°C`, r.x + r.w - 4, r.y + 14, coldColor(v), r, 'right');
}

export function drawDaemmung(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.3 : 0.45 });
  const dT = T_IN - p.ta;
  if (p.bau === 'fenster') {
    windowScene(v, lay.a, p);
    const max = heatLoss(WINDOWS.einfach, p.fa, dT);
    chart(lay.b, { x: [0, 4.2], y: [0, max * 1.3], xLabel: '', yLabel: v.tr('ax_P'), xNumbers: false }, (plot) => {
      WINS.forEach((w, i) => {
        const P = heatLoss(WINDOWS[w], p.fa, dT);
        const x = i + 0.6;
        if (!v.veiled) {
          plot.polygon(
            [
              [x - 0.3, 0],
              [x + 0.3, 0],
              [x + 0.3, P],
              [x - 0.3, P],
            ],
            { fill: w === p.fen ? hotColor(v) : withAlpha(v.th.muted, 0.45) },
          );
          plot.text(x, P, nf(v, P), { color: v.th.text, size: 12, weight: 'bold', align: 'center', offset: [0, -8] });
        }
        plot.text(x, 0, v.tr(`win_${w}`), { color: v.th.muted, size: 11, align: 'center', offset: [0, 13] });
      });
    });
    table(v, lay.t, {
      head: [v.tr('col_glazing'), 'U', v.tr('col_flow')],
      rows: WINS.map((w) => ({ cells: [v.tr(`win_${w}`), nf(v, WINDOWS[w], 1), q(v, heatLoss(WINDOWS[w], p.fa, dT), 'W')], active: w === p.fen })),
    });
    foot(v, lay.foot, v.tr('msg_window'), ['window', 'winter', 'thermohouse'], hotColor(v));
    return;
  }
  wallScene(v, lay.a, p);
  const ls = layers(p);
  const ts = wallTemperatures(ls, T_IN, p.ta);
  const xs = [0, p.dw, p.dw + p.di];
  chart(lay.b, { x: [-6, p.dw + p.di + 6], y: [Math.min(-6, p.ta - 4), 24], xLabel: v.tr('ax_x'), yLabel: v.tr('ax_T') }, (plot) => {
    const pts: [number, number][] = [
      [-6, T_IN],
      [0, ts[0]!],
    ];
    for (let i = 1; i < ts.length; i++) pts.push([xs[i]!, ts[i]!]);
    pts.push([p.dw + p.di + 6, p.ta]);
    plot.vline(0, { color: withAlpha(v.th.muted, 0.6), width: 1 });
    plot.vline(p.dw, { color: withAlpha(v.th.muted, 0.6), width: 1 });
    if (p.di > 0) plot.vline(p.dw + p.di, { color: withAlpha(v.th.muted, 0.6), width: 1 });
    if (!v.veiled) plot.polyline(pts, { color: hotColor(v), width: 3 });
  });
  const rows = layerRows(p);
  const sumR = rows.reduce((s, x) => s + Math.round(x.R * 100) / 100, 0);
  table(v, lay.t, {
    head: [v.tr('col_layer'), 'R', 'ΔT'],
    rows: [
      ...rows.map((x) => ({ cells: [v.tr(x.key), v.veiled ? '?' : nf(v, x.R, 2), q(v, x.dT, 'K', 1)] })),
      { cells: [v.tr('sum'), v.veiled ? '?' : nf(v, sumR, 2), q(v, dT, 'K', 1)], active: true },
    ],
  });
  const U = uValue(ls);
  foot(v, lay.foot, v.tr(p.di === 0 ? 'msg_wall_old' : 'msg_wall', { U: v.veiled ? '?' : nf(v, U, 2), P: v.veiled ? '?' : nf(v, U * WALL_AREA * dT) }), ['insulation', 'thermohouse', 'house'], hotColor(v));
}
