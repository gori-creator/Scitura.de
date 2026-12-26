/** Sonnenkollektor: Querschnitt auf dem Dach mit Bilanz aus Einstrahlung, Verlusten und Nutzen. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, foot, coldColor, hotColor, layout, nf, okColor, q, table, tag, type Chart, type Params, type View } from './common';
import { collectorBalance, collectorEfficiency } from './model';

export const balance = (p: Pick<Params, 'sg' | 'stc' | 'sta' | 'sglas' | 'sschw'>) => collectorBalance(p.sg, p.stc, p.sta, p.sglas, p.sschw);

function scene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const eta = collectorEfficiency(p.sg, p.stc, p.sta, p.sglas, p.sschw);
  const roof = v.image('roof');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  let x0 = r.x + r.w * 0.14;
  let x1 = r.x + r.w * 0.86;
  let y0 = r.y + r.h - 24;
  let y1 = Math.max(r.y + r.h * 0.42, y0 - (x1 - x0) * 0.45);
  const sx = r.x + 30;
  const sy = r.y + 52;
  if (roof && roof.naturalWidth) {
    drawImageFit(g, roof, r, 'cover');
    if (v.th.dark) {
      g.fillStyle = withAlpha(v.th.bg, 0.45);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  } else {
    g.fillStyle = withAlpha(coldColor(v), 0.12);
    g.fillRect(r.x, r.y, r.w, r.h);
    g.beginPath();
    g.moveTo(x0 - 20, y0 + 30);
    g.lineTo(x0 - 10, y0 + 6);
    g.lineTo(x1 + 30, y1 + 14);
    g.lineTo(x1 + 30, r.y + r.h);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[3]!, 0.35);
    g.fill();
  }
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const off = (x: number, y: number, d: number): [number, number] => [x + Math.sin(ang) * d, y - Math.cos(ang) * d];
  const quad = (d0: number, d1: number, fill: string) => {
    const pts = [off(x0, y0, d0), off(x1, y1, d0), off(x1, y1, d1), off(x0, y0, d1)];
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  quad(-16, 0, withAlpha(v.th.muted, 0.85)); // Dämmung unten
  const hot = Math.max(0, Math.min(1, (p.stc - 10) / 80));
  quad(0, 10, withAlpha(hotColor(v), 0.35 + 0.55 * hot)); // Wasser
  quad(10, 15, p.sschw ? '#1c1f26' : '#b9c0ca'); // Absorber
  if (p.sglas) quad(32, 36, withAlpha(coldColor(v), 0.6));
  // Sonne und Strahlen
  g.fillStyle = v.th.series[3]!;
  g.beginPath();
  g.arc(sx, sy, 15, 0, Math.PI * 2);
  g.fill();
  const rays = Math.max(2, Math.round(p.sg / 200));
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.85);
  g.lineWidth = 2.2;
  g.setLineDash([6, 6]);
  for (let i = 0; i < rays; i++) {
    const f = (i + 0.5) / rays;
    const [ex, ey] = off(x0 + (x1 - x0) * (0.2 + 0.6 * f), y0 + (y1 - y0) * (0.2 + 0.6 * f), 15);
    g.lineDashOffset = -((v.t * 0.6 + f) % 1) * 24;
    g.beginPath();
    g.moveTo(sx + (ex - sx) * 0.12, sy + (ey - sy) * 0.12);
    g.lineTo(ex, ey);
    g.stroke();
  }
  g.setLineDash([]);
  // Verluste: reflektiertes Licht, Strömung, Wärmestrahlung
  const mid = off((x0 + x1) / 2, (y0 + y1) / 2, 40);
  const conv = p.sglas ? 0.35 : 1;
  const width = (x: number) => Math.max(1.4, Math.min(6, x));
  const dT = Math.max(0, p.stc - p.sta);
  const ly = r.y + Math.min(90, r.h * 0.3);
  const losses = [
    { key: 'sRefl', x: 0.26, start: -28, color: v.th.muted, w: width(p.sschw ? 1.4 : 5) },
    { key: 'sConv', x: 0.53, start: 0, color: hotColor(v), w: width((dT / 15) * conv * 2) },
    { key: 'sRad', x: 0.8, start: 28, color: v.th.series[4]!, w: width((dT / 20) * (p.sglas ? 0.6 : 1) * 2) },
  ];
  for (const l of losses) {
    const lx = r.x + r.w * l.x;
    if (l.key === 'sRefl' || dT > 0) arrow(v, mid[0] + l.start, mid[1], lx, ly + 14, l.color, l.w);
    tag(v, v.tr(l.key), lx, ly, l.color, r);
  }
  g.restore();
  tag(v, `${v.tr('sSun')}: ${nf(v, p.sg)}\u00a0W/m²`, r.x + 6, r.y + 16, v.th.text, r, 'left');
  tag(v, `${v.tr('sWater')} ${nf(v, p.stc)}\u00a0°C`, r.x + r.w - 6, r.y + r.h - 16, hotColor(v), r, 'right');
  tag(v, v.veiled ? 'η = ?' : `η ≈ ${nf(v, eta * 100)}\u00a0%`, r.x + r.w - 6, r.y + 16, eta > 0.3 ? okColor(v) : v.th.muted, r, 'right');
}

export function drawKollektor(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.42 : 0.55 });
  scene(v, lay.a, p);
  chart(lay.b, { x: [0, 100], y: [0, 100], xLabel: v.tr('ax_water'), yLabel: 'η in %' }, (plot) => {
    const other = (glass: boolean) => (T: number) => 100 * collectorEfficiency(p.sg, T, p.sta, glass, p.sschw);
    plot.fn(other(!p.sglas), { color: withAlpha(v.th.muted, 0.6), width: 1.5, from: Math.max(0, p.sta), to: 100 });
    plot.fn(other(p.sglas), { color: okColor(v), width: 2.5, from: Math.max(0, p.sta), to: 100 });
    if (!v.veiled) plot.point(p.stc, 100 * collectorEfficiency(p.sg, p.stc, p.sta, p.sglas, p.sschw), { color: okColor(v), radius: 6 });
  });
  const b = balance(p);
  const sun = Math.round(b.sun);
  const opt = Math.round(b.optical);
  const use = Math.round(b.useful);
  // Der Wärmeverlust wird aus den gerundeten Werten gebildet, damit die Zeilen aufgehen.
  const th = sun - opt - use;
  table(v, lay.t, {
    head: [v.tr('col_balance'), v.tr('col_power')],
    rows: [
      { cells: [v.tr('bal_sun'), q(v, sun, 'W')], color: v.th.series[3]! },
      { cells: [v.tr('bal_opt'), q(v, opt, 'W')], color: v.th.muted },
      { cells: [v.tr('bal_therm'), q(v, th, 'W')], color: hotColor(v) },
      { cells: [v.tr('bal_use'), q(v, use, 'W')], color: okColor(v), active: true },
    ],
  });
  foot(v, lay.foot, v.tr(b.useful <= 0 ? 'msg_col_zero' : 'msg_col'), ['sun', 'house', 'insulation'], okColor(v));
}
