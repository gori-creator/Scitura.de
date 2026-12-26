/** Wärmeleitung: ein Stab, alle Stäbe im Vergleich und „Anfassen“ (Berührtemperatur). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, foot, layout, legend, nf, q, table, tag, tempColor, text, coldColor, hotColor, type Chart, type Params, type View } from './common';
import { conductionPower, contactTemperature, diffusivity, effusivity, MATERIALS, SKIN_B, SKIN_T, type MaterialId } from './model';
import { drawTile, type ImageKey } from './tiles';

export const ROD_LEN = 0.2;
export const N = 41;
export const AREA = 1e-4;
export const T_COLD = 20;
/** Stäbe im Vergleich, in dieser Reihenfolge. */
export const RODS: readonly MaterialId[] = ['copper', 'aluminium', 'iron', 'glass', 'wood'];
/** Gegenstände zum Anfassen. */
export const TOUCH: readonly { m: MaterialId; key: ImageKey; name: string }[] = [
  { m: 'iron', key: 'cubeIron', name: 'touch_metal' },
  { m: 'glass', key: 'ice', name: 'touch_glass' },
  { m: 'wood', key: 'cubeWood', name: 'touch_wood' },
  { m: 'polystyrene', key: 'cubeFoam', name: 'touch_foam' },
];

export interface RodState {
  rods: Record<string, number[]>;
  /** simulierte Zeit in Sekunden */
  time: number;
}

/** Temperatur an der Stelle x (m) aus den Stützstellen. */
export function at(T: readonly number[], x: number): number {
  const i = (x / ROD_LEN) * (N - 1);
  const k = Math.max(0, Math.min(N - 2, Math.floor(i)));
  return T[k]! + (i - k) * (T[k + 1]! - T[k]!);
}

export const contact = (m: MaterialId, room: number): number => contactTemperature(SKIN_B, SKIN_T, effusivity(m), room);

/** Ein Stab zwischen Heizblock und Eisblock; Farbe = Temperatur. */
function rod(v: View, r: Rect, p: Params, T: readonly number[], m: MaterialId, big: boolean): void {
  const g = v.g;
  const x0 = r.x + (big ? (v.compact ? 56 : 76) : v.compact ? 76 : 100);
  const x1 = r.x + r.w - (big ? (v.compact ? 52 : 70) : 46);
  const cy = r.y + r.h / 2;
  const hh = Math.max(8, Math.min(big ? 44 : 20, r.h * (big ? 0.2 : 0.55)));
  if (big) {
    const block = (x: number, t: number, label: string) => {
      roundRect(g, x, cy - hh * 1.5, x0 - r.x - 16, hh * 3, 9);
      g.fillStyle = tempColor(v, t, T_COLD, 100);
      g.fill();
      text(v, `${nf(v, t)}\u00a0°C`, x + (x0 - r.x - 16) / 2, cy + 5, { size: 13, weight: 700, color: '#ffffff', align: 'center' });
      text(v, label, x + (x0 - r.x - 16) / 2, cy - hh * 1.5 - 8, { size: 12.5, weight: 700, align: 'center' });
    };
    block(r.x + 8, p.th, v.tr('hot'));
    roundRect(g, x1 + 8, cy - hh * 1.5, r.x + r.w - 8 - x1 - 8, hh * 3, 9);
    g.fillStyle = tempColor(v, T_COLD, T_COLD, 100);
    g.fill();
    const mx = (x1 + 8 + r.x + r.w - 8) / 2;
    text(v, `${T_COLD}\u00a0°C`, mx, cy + 5, { size: 13, weight: 700, color: '#ffffff', align: 'center' });
    text(v, v.tr('cold'), mx, cy - hh * 1.5 - 8, { size: 12.5, weight: 700, align: 'center' });
  }
  const seg = (x1 - x0) / (N - 1);
  const img = m === 'copper' ? v.image('copperRod') : null;
  if (img && img.naturalWidth) {
    const tw = (img.naturalWidth * hh) / 88;
    g.save();
    g.beginPath();
    g.rect(x0, cy - hh / 2, x1 - x0, hh);
    g.clip();
    for (let x = x0; x < x1; x += tw - 0.5) g.drawImage(img, 0, 20, img.naturalWidth, 88, x, cy - hh / 2, tw, hh);
    g.restore();
  }
  g.save();
  for (let i = 0; i < N - 1; i++) {
    const Ti = (T[i]! + T[i + 1]!) / 2;
    g.fillStyle = tempColor(v, Ti, T_COLD, 100);
    const xa = Math.floor(x0 + i * seg);
    g.globalAlpha = img && img.naturalWidth ? 0.12 + 0.6 * Math.max(0, Math.min(1, (Ti - T_COLD) / (100 - T_COLD))) : 1;
    g.fillRect(xa, cy - hh / 2, Math.ceil(x0 + (i + 1) * seg) - xa, hh);
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.2;
  roundRect(g, x0, cy - hh / 2, x1 - x0, hh, 4);
  g.stroke();
  g.restore();
  if (big) {
    // Teilchen schwingen umso stärker, je wärmer
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.75);
    for (let i = 1; i < N - 1; i += 2) {
      const amp = 1 + (3.5 * (T[i]! - T_COLD)) / 80;
      for (const row of [-0.25, 0.25]) {
        const ph = v.t * (9 + i * 0.37) + row * 7 + i;
        g.beginPath();
        g.arc(x0 + i * seg + amp * Math.sin(ph), cy + row * hh + amp * Math.cos(ph * 1.3), 2.4, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    // Richtung des Wärmestroms: immer vom heißen zum kalten Ende
    arrow(v, x0 + (x1 - x0) * 0.3, cy - hh / 2 - 16, x0 + (x1 - x0) * 0.7, cy - hh / 2 - 16, hotColor(v), 4);
    text(v, v.tr('heatflow'), (x0 + x1) / 2, cy - hh / 2 - 26, { size: 12.5, weight: 700, color: hotColor(v), align: 'center' });
    text(v, v.tr(`m_${m}`), (x0 + x1) / 2, cy + hh / 2 + 22, { size: 14, weight: 700, align: 'center' });
  } else {
    text(v, v.tr(`m_${m}`), r.x + 8, cy + 4, { size: 13, weight: 700 });
    text(v, `${nf(v, at(T, 0.05))}\u00a0°C`, r.x + r.w - 8, cy + 4, { size: 12.5, color: v.th.muted, align: 'right' });
    // Marke bei 5 cm
    const mx = x0 + (x1 - x0) * 0.25;
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(mx, cy - hh / 2 - 3);
    g.lineTo(mx, cy + hh / 2 + 3);
    g.stroke();
    g.restore();
  }
}

const ROD_COLOR = [1, 3, 0, 2, 4];

function lineChart(v: View, chart: Chart, r: Rect, p: Params, s: RodState): void {
  const all = p.vers === 'alle';
  const items = all
    ? RODS.map((m, i) => ({ label: v.tr(`m_${m}`), color: v.th.series[ROD_COLOR[i]!]!, m }))
    : [{ label: v.tr(`m_${p.mat}`), color: hotColor(v), m: p.mat as MaterialId }];
  const lh = all ? legend(v, r.x + 4, r.y, r.w - 8, items) : 0;
  chart({ x: r.x, y: r.y + lh, w: r.w, h: r.h - lh }, { x: [0, 20], y: [0, 110], xLabel: v.tr('ax_x'), yLabel: v.tr('ax_T') }, (plot) => {
    // Endzustand (gerade Linie) gestrichelt
    plot.polyline(
      [
        [0, p.th],
        [20, T_COLD],
      ],
      { color: withAlpha(v.th.muted, 0.7), width: 1.5, dash: [6, 5] },
    );
    for (const it of items) {
      const T = s.rods[it.m]!;
      plot.polyline(
        T.map((t, i) => [(i / (N - 1)) * 20, t] as [number, number]),
        { color: it.color, width: all ? 2.2 : 3 },
      );
    }
  });
}

export function timeText(v: View, s: number): string {
  if (s < 60) return v.tr('sec', { s: nf(v, s) });
  if (s < 3600) return v.tr('min', { m: Math.floor(s / 60), s: Math.floor(s % 60) });
  return v.tr('h', { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60) });
}

export function lambdaText(v: View, m: MaterialId): string {
  const l = MATERIALS[m].lambda;
  return nf(v, l, l < 0.1 ? 3 : l < 1 ? 2 : 0);
}

export function steadyPower(p: Params, m: MaterialId): number {
  return conductionPower(MATERIALS[m].lambda, AREA, p.th - T_COLD, ROD_LEN);
}

function touchScene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const cw = r.w / TOUCH.length;
  const s = Math.min(cw - 8, r.h - 66);
  TOUCH.forEach((o, i) => {
    const cx = r.x + cw * (i + 0.5);
    const top = r.y + 4;
    if (o.m === 'glass') {
      // Glasklotz: durchsichtiger Würfel
      const k = s * 0.62;
      const x = cx - k / 2;
      const y = top + (s - k) / 2;
      g.save();
      g.fillStyle = withAlpha(coldColor(v), 0.16);
      g.strokeStyle = withAlpha(v.th.text, 0.55);
      g.lineWidth = 1.6;
      roundRect(g, x, y, k, k, 6);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(x + 8, y + k - 14);
      g.lineTo(x + k - 14, y + 8);
      g.stroke();
      g.restore();
    } else drawTile(v, { x: cx - s / 2, y: top, w: s, h: s }, o.key);
    text(v, v.tr(o.name), cx, top + s + 16, { size: 13, weight: 700, align: 'center' });
    tag(v, `${nf(v, p.rt)}\u00a0°C`, cx, top + s + 36, v.th.text, r);
  });
}

export function drawLeitung(v: View, r: Rect, p: Params, s: RodState, chart: Chart): void {
  const lay = layout(v, r);
  if (p.vers === 'anfassen') {
    touchScene(v, lay.a, p);
    const vals = TOUCH.map((o) => contact(o.m, p.rt));
    chart(lay.b, { x: [0, TOUCH.length], y: [0, Math.max(40, p.rt + 10)], xLabel: '', yLabel: v.tr('ax_contact'), xNumbers: false }, (plot) => {
      plot.hline(SKIN_T, { color: withAlpha(v.th.muted, 0.8), dash: [5, 4], width: 1.5 });
      if (v.veiled) return;
      TOUCH.forEach((o, i) => {
        const h = vals[i]!;
        const x = i + 0.5;
        plot.polygon(
          [
            [x - 0.3, 0],
            [x + 0.3, 0],
            [x + 0.3, h],
            [x - 0.3, h],
          ],
          { fill: tempColor(v, h, p.rt, SKIN_T) },
        );
        plot.text(x, h, `${nf(v, h, 0)}\u00a0°C`, { color: v.th.text, size: 12, weight: 'bold', align: 'center', offset: [0, -9] });
        plot.text(x, 0, v.tr(o.name), { color: v.th.muted, size: 11, align: 'center', offset: [0, 13] });
      });
    });
    table(v, lay.t, {
      head: [v.tr('col_stoff'), v.tr('col_room'), v.tr('col_contact')],
      rows: TOUCH.map((o, i) => ({ cells: [v.tr(o.name), `${nf(v, p.rt)}\u00a0°C`, q(v, vals[i]!, '°C', 0)] })),
    });
    const msg = v.tr(p.rt > SKIN_T ? 'msg_touch_hot' : p.rt < SKIN_T ? 'msg_touch_cold' : 'msg_touch_same', { r: nf(v, p.rt) });
    foot(v, lay.foot, msg, ['spoon', 'woodspoon', 'room']);
    return;
  }
  const all = p.vers === 'alle';
  if (all) {
    const rh = (lay.a.h - 22) / RODS.length;
    RODS.forEach((m, i) => rod(v, { x: lay.a.x, y: lay.a.y + 22 + i * rh, w: lay.a.w, h: rh }, p, s.rods[m]!, m, false));
  } else rod(v, lay.a, p, s.rods[p.mat]!, p.mat as MaterialId, true);
  lineChart(v, chart, lay.b, p, s);
  // Laufende Zeit rechts oben in der Szene
  tag(v, timeText(v, s.time), lay.a.x + lay.a.w - 2, lay.a.y + 10, v.th.text, lay.a, 'right');
  table(v, lay.t, {
    head: [v.tr('col_stoff'), v.compact ? 'λ' : v.tr('col_lambda'), v.tr('col_p')],
    rows: RODS.map((m) => ({
      cells: [v.tr(`m_${m}`), lambdaText(v, m), q(v, steadyPower(p, m), 'W', steadyPower(p, m) < 0.1 ? 3 : steadyPower(p, m) < 1 ? 2 : 1)],
      active: !all && m === p.mat,
    })),
  });
  const slow = diffusivity(p.mat as MaterialId) < 1e-6;
  const msg = all ? v.tr('msg_alle') : v.tr(slow ? 'msg_stab_bad' : 'msg_stab_good', { m: v.tr(`m_${p.mat}`) });
  foot(v, lay.foot, msg, p.mat === 'wood' && !all ? ['woodspoon', 'pan'] : ['spoon', 'pan', 'iron']);
}
