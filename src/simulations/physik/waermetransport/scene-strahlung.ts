/** Wärmestrahlung: Körper und Umgebung strahlen beide; netto zählt der Unterschied (Stefan-Boltzmann). */
import { withAlpha, type Rect } from '../../../sim-core';
import { foot, hotColor, layout, nf, q, table, tag, tempColor, text, waveArrow, type Chart, type Params, type View } from './common';
import { netRadiation, radiatedPower } from './model';

export const SURFACES = [
  { value: '0.95', name: 'surf_black' },
  { value: '0.5', name: 'surf_grey' },
  { value: '0.05', name: 'surf_shiny' },
] as const;

export function radiation(p: Pick<Params, 'tk' | 'tu' | 'surf'>): { emitted: number; absorbed: number; net: number } {
  const eps = Number(p.surf);
  const K = p.tk + 273.15;
  const E = p.tu + 273.15;
  // Ein grauer Körper nimmt von der Umgebung denselben Anteil ε auf, den er selbst abstrahlt.
  return { emitted: radiatedPower(eps, 1, K), absorbed: radiatedPower(eps, 1, E), net: netRadiation(eps, 1, K, E) };
}

function scene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const { emitted, absorbed, net } = radiation(p);
  const Pmax = radiatedPower(0.95, 1, 1073.15);
  const strength = (P: number) => Math.min(1, Math.sqrt(Math.max(0, P) / Pmax) * 1.4);
  g.save();
  g.fillStyle = withAlpha(tempColor(v, p.tu, -100, 100), 0.14);
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.fill();
  g.restore();
  const cx = r.x + r.w / 2;
  // Unten bleiben 38 Bildpunkte für die Legende frei
  const cy = r.y + (r.h - 38) / 2 + 6;
  const rad = Math.max(20, Math.min((r.h - 38) * 0.18, 44));
  const eps = Number(p.surf);
  const glow = Math.max(0, Math.min(1, (p.tk - 500) / 300));
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = eps > 0.9 ? '#20242c' : eps > 0.3 ? '#777f8d' : '#cfd6df';
  g.fill();
  if (glow > 0) {
    g.fillStyle = withAlpha(hotColor(v), 0.25 + 0.6 * glow);
    g.fill();
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  const len = Math.max(20, Math.min(r.w / 2 - rad - 20, (r.h - 38) / 2 - rad - 6, 100));
  const eCol = hotColor(v);
  const aCol = v.th.series[3]!;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 16;
    const out = k % 2 === 0;
    const P = out ? emitted : absorbed;
    const w = 1.2 + 4 * strength(P);
    const near = rad + 7;
    const far = near + len * (0.45 + 0.55 * strength(P));
    const [x0, y0] = [cx + near * Math.cos(a), cy + near * Math.sin(a)];
    const [x1, y1] = [cx + far * Math.cos(a), cy + far * Math.sin(a)];
    if (out) waveArrow(v, x0, y0, x1, y1, eCol, w, v.t * 6);
    else waveArrow(v, x1, y1, x0, y0, aCol, w, v.t * 6);
  }
  tag(v, `${nf(v, p.tk)}\u00a0°C`, cx, cy, v.th.text, r);
  tag(v, `${v.tr('env')} ${nf(v, p.tu)}\u00a0°C`, r.x + 8, r.y + 16, v.th.text, r, 'left');
  text(v, v.tr('emits'), r.x + 10, r.y + r.h - 28, { size: 12.5, weight: 700, color: eCol });
  text(v, v.tr('absorbs'), r.x + 10, r.y + r.h - 10, { size: 12.5, weight: 700, color: aCol });
  if (!v.veiled) tag(v, v.tr(Math.abs(net) < 0.5 ? 'net_zero' : net > 0 ? 'net_out' : 'net_in'), r.x + r.w - 8, r.y + 16, v.th.text, r, 'right');
}

export function drawStrahlung(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.34 : 0.46, t: 100 });
  scene(v, lay.a, p);
  const { emitted, absorbed, net } = radiation(p);
  const eps = Number(p.surf);
  const top = Math.max(2, (emitted / 1000) * 1.35, (absorbed / 1000) * 1.35);
  chart(lay.b, { x: [0, 800], y: [0, top], xLabel: 'ϑ in °C', yLabel: 'P in kW/m²' }, (plot) => {
    // In Aufgaben (verdeckt) keine Kurven: Man könnte die Leistung ablesen
    if (v.veiled) return;
    for (const s of SURFACES) {
      const e = Number(s.value);
      if (e !== eps) plot.fn((t) => radiatedPower(e, 1, t + 273.15) / 1000, { color: withAlpha(v.th.muted, 0.5), width: 1.5, from: 0, to: 800 });
    }
    plot.fn((t) => radiatedPower(eps, 1, t + 273.15) / 1000, { color: hotColor(v), width: 3, from: 0, to: 800 });
    plot.hline(absorbed / 1000, { color: v.th.series[3]!, dash: [6, 5], width: 1.8 });
    plot.point(p.tk, emitted / 1000, { color: hotColor(v), radius: 6 });
  });
  table(v, lay.t, {
    head: [v.tr('col_surface'), 'ε', v.tr('col_emit'), v.tr('col_net')],
    rows: SURFACES.map((s) => {
      const x = radiation({ tk: p.tk, tu: p.tu, surf: s.value });
      return { cells: [v.tr(s.name), nf(v, Number(s.value), 2), q(v, x.emitted, 'W', 0), q(v, x.net, 'W', 0)], active: s.value === p.surf };
    }),
  });
  const msg = v.tr(p.tk < p.tu ? 'msg_rad_cold' : eps < 0.2 ? 'msg_rad_shiny' : 'msg_rad', { n: v.veiled ? '?' : nf(v, Math.abs(net), 0) });
  foot(v, lay.foot, msg, eps < 0.2 ? ['rescue', 'flask', 'sun'] : ['sun', 'campfire', 'heatsink'], hotColor(v));
}
