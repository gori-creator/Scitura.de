/**
 * Ansicht „Haushalt“: an der Mehrfachsteckdose addieren sich die Ströme (Sicherung 16 A,
 * Wärme in der Zuleitung) – oder die Energie eines Tages, E = P · t.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { box, coldColor, foot, hotColor, layout, legend, line, nf, segment, table, text, warnColor, okColor, type Chart, type Params, type View } from './common';
import { BREAKER, cableResistance, cost, dayUse, energyKWh, heatPower, HOME_POWER, householdCurrent, MAINS, type DayDevice, type HomeDevice } from './model';
import { drawTile, type ImageKey } from './tiles';

export const HOME: readonly HomeDevice[] = ['kocher', 'foehn', 'toaster', 'heizer', 'lampe', 'laden'];
const PHOTO: Record<DayDevice, ImageKey> = { kocher: 'kettle', foehn: 'dryer', toaster: 'toaster', heizer: 'heater', lampe: 'led', laden: 'charger', kuehl: 'fridge' };

export const onList = (p: Params): HomeDevice[] => HOME.filter((d) => p[d]);
export const totalPower = (p: Params): number => onList(p).reduce((s, d) => s + HOME_POWER[d], 0);

function strip(v: View, r: Rect, p: Params, tripped: boolean): void {
  const g = v.g;
  const th = v.th;
  const barH = v.compact ? 58 : 62;
  const cols = v.compact ? 3 : 6;
  const rows = Math.ceil(HOME.length / cols);
  const head = v.compact ? 0 : 44;
  if (head) drawTile(v, { x: r.x + r.w / 2 - 110, y: r.y, w: 220, h: head - 4 }, 'strip');
  const gridH = r.h - head - barH;
  const cw = r.w / cols;
  const ch = gridH / rows;
  HOME.forEach((d, i) => {
    const on = p[d];
    const c: Rect = { x: r.x + (i % cols) * cw + 2, y: r.y + head + Math.floor(i / cols) * ch + 2, w: cw - 4, h: ch - 4 };
    const live = on && (v.veiled || !tripped);
    box(v, c, { fill: withAlpha(on ? (live ? okColor(v) : hotColor(v)) : th.text, on ? 0.13 : 0.03), stroke: on ? (live ? okColor(v) : hotColor(v)) : withAlpha(th.text, 0.2), width: on ? 2 : 1 });
    const picH = c.h - 34;
    if (picH >= 24) {
      g.save();
      g.globalAlpha = on ? 1 : 0.45;
      drawTile(v, { x: c.x + 4, y: c.y + 2, w: c.w - 8, h: picH }, PHOTO[d]);
      g.restore();
    }
    line(v, v.tr(`short_${d}`), c.x + 4, c.y + c.h - 19, c.w - 8, { size: 12, weight: 700, align: 'left' });
    line(v, `${HOME_POWER[d]}\u00a0W · ${v.tr(on ? 'on' : 'offState')}`, c.x + 4, c.y + c.h - 5, c.w - 8, { size: 12, color: th.muted });
    v.hit(`dev-${d}`, c, `${v.tr(`short_${d}`)}: ${v.tr(on ? 'on' : 'offState')}`);
  });
  // Balken Gesamtstrom mit 16-A-Grenze
  const I = householdCurrent(onList(p));
  const by = r.y + r.h - barH + 24;
  const max = 40;
  const X = (a: number) => r.x + 4 + (Math.min(a, max) / max) * (r.w - 8);
  g.save();
  roundRect(g, r.x + 4, by, r.w - 8, 20, 5);
  g.fillStyle = withAlpha(th.text, 0.08);
  g.fill();
  if (!v.veiled && I > 0) {
    roundRect(g, r.x + 4, by, X(I) - r.x - 4, 20, 5);
    g.fillStyle = withAlpha(I > BREAKER ? hotColor(v) : okColor(v), 0.8);
    g.fill();
  }
  g.restore();
  segment(v, X(BREAKER), by - 6, X(BREAKER), by + 26, th.text, 2);
  text(v, `${BREAKER}\u00a0A`, X(BREAKER), by - 10, { size: 12, weight: 700, align: 'center' });
  text(v, v.veiled ? `I = ?` : `I ≈ ${nf(v, I, 1)}\u00a0A`, r.x + 4, by - 10, { size: 13, weight: 700 });
  const state = v.veiled ? '?' : v.tr(tripped ? 'breakerTrip' : 'breakerHolds');
  text(v, state, r.x + r.w - 4, by - 10, { size: 13, weight: 700, align: 'right', color: v.veiled ? th.muted : tripped ? hotColor(v) : okColor(v) });
}

function drawStrip(v: View, r: Rect, p: Params, chart: Chart, tripped: boolean): void {
  const lay = layout(v, r, { a: v.compact ? 0.38 : 0.48 });
  strip(v, lay.a, p, tripped);
  const I = householdCurrent(onList(p));
  const R = cableResistance();
  chart(lay.b, { x: [0, 35], y: [0, 300], xLabel: 'I (A)', yLabel: v.tr('ax_Pcable') }, (plot) => {
    plot.vline(BREAKER, { color: warnColor(v), width: 1.5, dash: [6, 4] });
    plot.text(BREAKER, 300, `${BREAKER}\u00a0A`, { color: warnColor(v), size: 12, weight: 'bold', align: 'left', offset: [5, 9] });
    plot.fn((x) => heatPower(x, R), { color: hotColor(v), width: 3, from: 0, to: 35 });
    if (!v.veiled) {
      plot.point(Math.min(35, I), heatPower(Math.min(35, I), R), { color: v.th.text, radius: 5 });
      plot.text(Math.min(35, I), heatPower(Math.min(35, I), R), `${nf(v, heatPower(I, R), 0)}\u00a0W`, { color: v.th.text, size: 12, weight: 'bold', align: 'right', offset: [-8, -8] });
    }
  });
  table(v, lay.t, {
    head: [v.tr('col_device'), 'P', 'I'],
    rows: [
      ...onList(p).map((d) => ({ cells: [v.tr(`short_${d}`), `${HOME_POWER[d]}\u00a0W`, `${v.veiled ? '?' : nf(v, HOME_POWER[d] / MAINS, 2)}\u00a0A`] })),
      { cells: [v.tr('sum'), `${totalPower(p)}\u00a0W`, `${v.veiled ? '?' : nf(v, I, 2)}\u00a0A`], active: true },
    ],
  });
  const msg = v.veiled ? v.tr('msg_stripTask') : v.tr(tripped ? 'msg_over' : 'msg_strip', { I: nf(v, I, 1), P: nf(v, heatPower(I, R), 0) });
  foot(v, lay.foot, msg, ['fusebox', 'breaker', 'cable', 'meter'], tripped && !v.veiled ? hotColor(v) : coldColor(v));
}

/* ---------------- Energie eines Tages ---------------- */

function bars(v: View, r: Rect, p: Params): void {
  const list = dayUse(p.kmin, p.lh);
  const nameW = v.compact ? 76 : 120;
  const gap = 8;
  const w = (r.w - nameW - gap) / 2;
  const x1 = r.x + nameW;
  const x2 = x1 + w + gap;
  const maxP = Math.max(...list.map((d) => d.P));
  const maxE = Math.max(0.5, ...list.map((d) => energyKWh(d.P, d.hours)));
  text(v, v.tr('power'), x1, r.y + 14, { size: 13, weight: 700 });
  text(v, v.tr('energyDay'), x2, r.y + 14, { size: 13, weight: 700 });
  const rowH = (r.h - 22) / list.length;
  const g = v.g;
  list.forEach((d, i) => {
    const y = r.y + 22 + i * rowH;
    const h = Math.min(18, rowH - 5);
    line(v, v.tr(`short_${d.id}`), r.x + 2, y + h / 2 + 5, nameW - 8, { size: 12, weight: 600 });
    const E = energyKWh(d.P, d.hours);
    const bar = (x: number, share: number, color: string, label: string) => {
      const len = Math.max(2, share * (w - 72));
      g.save();
      roundRect(g, x, y, len, h, 3);
      g.fillStyle = color;
      g.fill();
      g.restore();
      text(v, label, x + len + 5, y + h / 2 + 4.5, { size: 12, color: v.th.muted });
    };
    bar(x1, d.P / maxP, withAlpha(v.th.muted, 0.55), `${d.P}\u00a0W`);
    bar(x2, v.veiled ? 0 : E / maxE, hotColor(v), `${v.veiled ? '?' : nf(v, E, 2)}\u00a0kWh`);
  });
}

function drawEnergy(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.32 : 0.44, t: 185 });
  bars(v, lay.a, p);
  const series: [DayDevice, number, string][] = [
    ['kocher', HOME_POWER.kocher, hotColor(v)],
    ['kuehl', 17, coldColor(v)],
    ['lampe', HOME_POWER.lampe, warnColor(v)],
  ];
  const lh = legend(v, lay.b.x + 4, lay.b.y, lay.b.w - 8, series.map(([id, P, col]) => ({ label: `${v.tr(`short_${id}`)} ${P}\u00a0W`, color: col })));
  chart({ x: lay.b.x, y: lay.b.y + lh, w: lay.b.w, h: lay.b.h - lh }, { x: [0, 24], y: [0, 0.8], xLabel: 't (h)', yLabel: 'E (kWh)' }, (plot) => {
    for (const [, P, col] of series) plot.segment([0, 0], [24, energyKWh(P, 24)], { color: col, width: 2.5 });
    if (!v.veiled) {
      const hours: Record<string, number> = { kocher: p.kmin / 60, kuehl: 24, lampe: p.lh };
      for (const [id, P, col] of series) plot.point(hours[id]!, energyKWh(P, hours[id]!), { color: col, radius: 5 });
    }
  });
  const list = dayUse(p.kmin, p.lh);
  table(v, lay.t, {
    head: [v.tr('col_device'), 't', 'E', v.tr('col_cost')],
    rows: list.map((d) => {
      const E = energyKWh(d.P, d.hours);
      const t = d.hours >= 1 ? `${nf(v, d.hours, 0)}\u00a0h` : `${nf(v, d.hours * 60, 0)}\u00a0min`;
      return { cells: [v.tr(`short_${d.id}`), t, `${v.veiled ? '?' : nf(v, E, 2)}\u00a0kWh`, `${v.veiled ? '?' : nf(v, cost(d.P, d.hours), 2)}\u00a0€`], active: d.id === 'kuehl' || d.id === 'kocher' };
    }),
  });
  const k = energyKWh(HOME_POWER.kocher, p.kmin / 60);
  const f = energyKWh(17, 24);
  const msg = v.veiled
    ? v.tr('msg_energyTask')
    : v.tr(f > k ? 'msg_energyFridge' : 'msg_energyKettle', { m: nf(v, p.kmin, 0), k: nf(v, k, 2), f: nf(v, f, 2) });
  foot(v, lay.foot, msg, ['fridge', 'kettle', 'meter'], coldColor(v));
}

export function drawHaushalt(v: View, r: Rect, p: Params, chart: Chart, tripped: boolean): void {
  if (p.hsicht === 'energie') drawEnergy(v, r, p, chart);
  else drawStrip(v, r, p, chart, tripped);
}
