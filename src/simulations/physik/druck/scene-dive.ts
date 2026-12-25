/** Ansicht „Tauchen“: Schweredruck (ohne Luftdruck) und Gesamtdruck (mit Luftdruck). */
import { drawImageFit, roundRect, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { hydrostatic, P0_BAR, RHO_FRESH, RHO_SEA, waterPressureBar } from './model';
import { arrow, banner, box, chips, fx, layout, legend, nf, say, segment, tag, text, values, type View } from './common';
import { axes, curve, point, ticks } from './graph';
import { photos, picture } from './tiles';

export interface DiveState {
  h: number;
  sea: boolean;
}

const MAX_DEPTH = 40;

function scene(v: View, r: Rect, s: DiveState): void {
  const g = v.g;
  const th = v.th;
  const top = r.y + 8;
  const bot = r.y + r.h - 8;
  const water: Rect = { x: r.x + 46, y: top, w: r.w - 46, h: bot - top };
  const img = v.image('underwater');
  g.save();
  roundRect(g, water.x, water.y, water.w, water.h, 8);
  g.clip();
  if (img) drawImageFit(g, img, water, 'cover');
  else {
    const sea = g.createLinearGradient(0, top, 0, bot);
    sea.addColorStop(0, withAlpha(th.series[0]!, 0.35));
    sea.addColorStop(1, withAlpha(th.series[0]!, 0.85));
    g.fillStyle = sea;
    g.fillRect(water.x, water.y, water.w, water.h);
  }
  if (th.dark) {
    g.fillStyle = withAlpha(th.bg, 0.3);
    g.fillRect(water.x, water.y, water.w, water.h);
  }
  g.restore();
  const Y = (d: number) => top + ((bot - top) * d) / MAX_DEPTH;
  for (let d = 0; d <= MAX_DEPTH; d += 10) {
    segment(v, r.x + 36, Y(d), water.x, Y(d), th.muted, 1);
    text(v, `${d}\u00a0m`, r.x + 34, Math.max(Y(d), top + 6), { size: 12, color: th.muted, align: 'right', base: 'middle' });
  }
  const rw = Math.min(130, water.w * 0.34);
  const rh = rw * 0.5;
  const y = Math.max(top + rh / 2 + 4, Math.min(bot - rh / 2 - 4, Y(s.h)));
  const cx = water.x + water.w * 0.4;
  const rov = v.image('rov');
  if (rov) g.drawImage(scaledSprite(rov, rw, (rw * 302) / 611, v.dpr, { crop: { x: 14, y: 9, w: 611, h: 302 } }), cx - rw / 2, y - (rw * 302) / 1222, rw, (rw * 302) / 611);
  else picture(v, { x: cx - rw / 2, y: y - rh / 2, w: rw, h: rh }, 'rov');
  // Druckpfeile von allen Seiten, länger mit der Tiefe
  const len = 8 + 16 * Math.min(1, s.h / MAX_DEPTH);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ex = cx + Math.cos(a) * rw * 0.56;
    const ey = y + Math.sin(a) * rh * 0.62;
    arrow(v, ex + Math.cos(a) * len, ey + Math.sin(a) * len, ex, ey, th.series[1]!, 2.5);
  }
  tag(v, `h = ${nf(v, s.h, 1)}\u00a0m`, water.x + water.w - 44, Math.max(top + 13, Math.min(bot - 13, y)), water.x, water.x + water.w - 4);
}

function chart(v: View, r: Rect, s: DiveState): void {
  const th = v.th;
  const rho = s.sea ? RHO_SEA : RHO_FRESH;
  box(v, r);
  const lh = legend(v, r.x + 8, r.y + 3, r.w - 16, [
    { label: say(v, 'mit Luftdruck', 'with air pressure'), color: th.series[0]! },
    { label: say(v, 'nur Wasser', 'water only'), color: th.series[2]!, dash: true },
  ]);
  const a = axes(v, { x: r.x + 6, y: r.y + lh + 2, w: r.w - 12, h: r.h - lh - 4 }, { xMax: MAX_DEPTH, yMax: 6, xTicks: ticks(MAX_DEPTH, 4), yTicks: ticks(6, 3), xLabel: say(v, 'h in m', 'h in m'), yLabel: 'p in bar' });
  if (v.hidden) {
    tag(v, say(v, 'Kurven nach dem Aufdecken', 'curves after revealing'), a.plot.x + a.plot.w / 2, a.plot.y + a.plot.h / 2, a.plot.x, a.plot.x + a.plot.w);
    return;
  }
  const water = (h: number) => hydrostatic(rho, h) / 1e5;
  curve(v, a, (h) => P0_BAR + water(h), 0, MAX_DEPTH, th.series[0]!);
  curve(v, a, water, 0, MAX_DEPTH, th.series[2]!, 2.5, [7, 4]);
  point(v, a, s.h, P0_BAR + water(s.h), th.series[1]!);
  point(v, a, s.h, water(s.h), th.series[2]!);
}

export function drawDive(v: View, rect: Rect, s: DiveState): void {
  const th = v.th;
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, [
    { id: 'salz-0', label: say(v, 'Süßwasser', 'fresh water'), active: !s.sea },
    { id: 'salz-1', label: say(v, 'Meerwasser', 'sea water'), active: s.sea },
  ]);
  const l = layout(v, rect, 38, { a: 0.27, b: 0.3, t: 0.19 });
  scene(v, l.a, s);
  chart(v, l.b, s);
  const rho = s.sea ? RHO_SEA : RHO_FRESH;
  const p = waterPressureBar(s.h, rho);
  const q = (x: string) => (v.hidden ? '?' : x);
  values(v, l.t, [
    { label: say(v, 'Schweredruck ρ · g · h', 'water pressure ρ · g · h'), value: `${q(fx(v, p.water, 2))}\u00a0bar`, color: th.series[2] },
    { label: say(v, 'Luftdruck darüber', 'air pressure above'), value: `${fx(v, p.air, 3)}\u00a0bar` },
    { label: say(v, 'Gesamtdruck', 'total pressure'), value: `${q(fx(v, p.total, 3))}\u00a0bar`, color: th.series[0], strong: true },
    { label: say(v, 'Kraft auf ein Fenster mit 1\u00a0dm²', 'force on a 1\u00a0dm² window'), value: `${q(nf(v, p.total * 1000))}\u00a0N` },
  ]);
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text: v.hidden
      ? say(v, 'Rechne zuerst selbst: Wovon hängt der Druck in dieser Tiefe ab?', 'Calculate first: what does the pressure at this depth depend on?')
      : say(
          v,
          'Alle 10\u00a0m Wasser kommt etwa 1\u00a0bar Schweredruck dazu. Der Druck wirkt von allen Seiten, nicht nur von oben.',
          'Every 10\u00a0m of water adds about 1\u00a0bar of water pressure. It acts from all sides, not only from above.',
        ),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, ['sub', 'depthGauge', 'dam']);
}
