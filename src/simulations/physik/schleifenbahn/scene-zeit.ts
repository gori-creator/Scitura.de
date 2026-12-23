/** Ansicht „Länge über der Zeit“: Δλ(τ) und das Winkeltempo mit dem rückläufigen Abschnitt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, dot, frame, hotColor, mainColor, segment, signed, table, type Message, type Tv, type View } from './common';
import { deltaLon, lonRate, retrograde, shownRetro, synodic, windowOf, FLAT } from './model';
import { axes, legend, path, ticks, unknown, type Axes } from './parts';
import { days, planetChips, planetColor, planetName, type SkyState } from './scene-sonne';
import { photos, type ImageKey } from './tiles';

export function zeitMessage(t: Tv, s: SkyState): Message {
  const p = planetName(t, s.planet);
  if (s.hidden) return { tone: 'info', text: t.tr('zHidden', { p }) };
  const r = shownRetro(s.planet, FLAT);
  return { tone: 'ok', text: t.tr('zMsg', { p, d: t.fmt.fixed(r.days, 1), s: t.fmt.fixed(synodic(s.planet), 0) }) };
}

export function zeitRows(t: Tv, s: SkyState): string[][] {
  const q = (x: string) => (s.hidden ? '?' : x);
  const r = shownRetro(s.planet, FLAT);
  return [
    [t.tr('rowStand1'), q(`${days(t, r.start, 1)} | ${signed(t, r.lonStart, 1)}°`)],
    [t.tr('rowStand2'), q(`${days(t, r.end, 1)} | ${signed(t, r.lonEnd, 1)}°`)],
    [t.tr('rowDuration'), q(`${t.fmt.fixed(r.days, 1)} d`)],
    [t.tr('rowArc'), q(`${t.fmt.fixed(r.arc, 1)}°`)],
    [t.tr('rowSynodic'), q(`${t.fmt.fixed(synodic(s.planet), 1)} d`)],
    [t.tr('rowSky'), q(t.tr(`sky_${s.planet.id}`))],
  ];
}

/** Rückläufigen Abschnitt hinterlegen. */
function shade(v: View, ax: Axes, from: number, to: number): void {
  const g = v.g;
  const x0 = Math.max(ax.area.x, ax.x(from));
  const x1 = Math.min(ax.area.x + ax.area.w, ax.x(to));
  if (x1 <= x0) return;
  g.save();
  g.fillStyle = withAlpha(hotColor(v), v.th.dark ? 0.2 : 0.14);
  g.fillRect(x0, ax.area.y, x1 - x0, ax.area.h);
  g.restore();
}

export function drawZeit(v: View, r: Rect, s: SkyState): void {
  const a = frame(v, r, v.tr('tZeit'), zeitMessage(v, s));
  const chipH = planetChips(v, a.x, a.y, a.w, s.planet);
  const top = a.y + chipH + 8;
  const p = s.planet;
  const W = Math.max(windowOf(p), Math.ceil(Math.abs(s.t) / 10) * 10);
  const rows = zeitRows(v, s);
  const rowH = v.compact ? 17 : 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const free = a.bottom - top;
  const chartW = v.compact ? a.w : a.w * 0.62;
  const chartH = v.compact ? free - tableH - 8 : free;
  const legendH = 19;
  const h1 = (chartH - legendH) * 0.55;
  const h2 = chartH - legendH - h1;
  const retro = retrograde(p, FLAT);
  const n = 160;
  const taus = Array.from({ length: n + 1 }, (_, i) => -W + (2 * W * i) / n);
  const lon = taus.map((tau) => [tau, deltaLon(p, tau, FLAT)] as [number, number]);
  const rate = taus.map((tau) => [tau, lonRate(p, tau, FLAT)] as [number, number]);
  const range = (vals: readonly number[]): [number, number] => {
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = (hi - lo) * 0.1 || 1;
    return [lo - pad, hi + pad];
  };
  const xt = ticks(-W, W, v.compact ? 4 : 6);
  const one = (y: number, h: number, head: string, data: [number, number][], digits: number, color: string) => {
    const yd = range(data.map((d) => d[1]));
    const ax = axes(v, { x: a.x, y, w: chartW, h }, [-W, W], yd, {
      xTicks: xt,
      yTicks: ticks(yd[0], yd[1], h < 120 ? 3 : 5),
      fx: (x) => v.fmt.num(x, 0),
      fy: (yy) => v.fmt.num(yy, digits),
      head,
      xName: 't / d',
      left: 38,
    });
    if (s.hidden) {
      unknown(v, ax);
      return ax;
    }
    shade(v, ax, retro.start, retro.end);
    path(v, ax, data, { color, width: 2.4 });
    for (const x of [retro.start, retro.end]) segment(v, ax.x(x), ax.area.y, ax.x(x), ax.area.y + ax.area.h, withAlpha(v.th.text, 0.6), 1.2, [4, 3]);
    segment(v, ax.x(s.t), ax.area.y, ax.x(s.t), ax.area.y + ax.area.h, planetColor(v), 1.6);
    return ax;
  };
  const ax1 = one(top, h1, v.tr('zLon'), lon, 0, mainColor(v));
  const ax2 = one(top + h1, h2, v.tr('zRate'), rate, 2, badColor(v));
  if (!s.hidden) {
    if (s.t >= -W && s.t <= W) {
      dot(v, ax1.x(s.t), ax1.y(deltaLon(p, s.t, FLAT)), 4.5, planetColor(v));
      dot(v, ax2.x(s.t), ax2.y(lonRate(p, s.t, FLAT)), 4.5, planetColor(v));
    }
    v.hit(`time:${ax1.area.x}:${ax1.area.w}:${W}`, { x: ax1.area.x, y: ax1.area.y, w: ax1.area.w, h: ax1.area.h });
    v.hit(`time:${ax2.area.x}:${ax2.area.w}:${W}`, { x: ax2.area.x, y: ax2.area.y, w: ax2.area.w, h: ax2.area.h });
  }
  legend(v, a.x + 6, top + chartH - legendH + 2, chartW - 12, [
    { label: v.tr('lRetro'), color: withAlpha(hotColor(v), 0.5) },
    { label: v.tr('lStation'), color: v.th.text, dash: [4, 3] },
    { label: v.tr('lNow'), color: planetColor(v) },
  ]);
  const tx = v.compact ? a.x : a.x + chartW + 10;
  const tw = v.compact ? a.w : a.w - chartW - 10;
  table(v, tx, v.compact ? top + chartH + 6 : top, tw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1, 1.15], rowH });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [p.id as ImageKey, 'wanduhr', 'sanduhr', 'laptop', 'stoppuhr', 'lineal']);
}
