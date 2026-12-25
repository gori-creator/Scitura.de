/** Ansicht „Wasserkraftwerk“: Stausee, Rohr und Turbine, Leistung über der Wassermenge und Bilanz. */
import { roundRect, scaledSprite, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { cover, foot, footRect, layout, nf, table, tag, text, watts, type Chart, type Params, type View , paragraph } from './common';
import { ETA_HYDRO, HOUSEHOLD_W, hydroBalance, hydroPower, roundedSplit } from './physics';

function plant(v: View, scene: Rect, p: Params, phase: number): void {
  const g = v.g;
  const th = v.th;
  const water = th.series[0]!;
  const ground = scene.y + scene.h - 16;
  const top = scene.y + 26;
  // Fallhöhe auf der Zeichnung: logarithmisch, damit 2 m und 300 m beide passen
  const frac = 0.15 + 0.85 * (Math.log10(p.wh) / Math.log10(300));
  const lakeY = ground - frac * (ground - top - 20);
  const damX = scene.x + scene.w * 0.36;
  // Mit Foto zeigt das Bild See und Landschaft; gezeichnet werden nur Mauer, Rohr, Turbine und Fallhöhe
  const photo = cover(v, 'reservoir', scene);
  g.save();
  roundRect(g, scene.x, scene.y, scene.w, scene.h, 8);
  g.clip();
  if (!photo) {
    g.fillStyle = withAlpha(water, 0.3);
    g.fillRect(scene.x, lakeY, damX - scene.x, ground - lakeY);
    g.fillStyle = withAlpha(th.muted, 0.25);
    g.fillRect(scene.x, ground, scene.w, 16);
  }
  g.fillStyle = withAlpha(th.muted, 0.75);
  g.beginPath();
  g.moveTo(damX, lakeY - 10);
  g.lineTo(damX + 18, lakeY - 10);
  g.lineTo(damX + 36, ground);
  g.lineTo(damX, ground);
  g.closePath();
  g.fill();
  const pipeW = Math.max(4, Math.min(16, 3 + Math.sqrt(p.q) * 1.3));
  const turbX = scene.x + scene.w * 0.7;
  const turbY = ground - 26;
  g.strokeStyle = withAlpha(th.text, 0.5);
  g.lineWidth = pipeW + 4;
  g.beginPath();
  g.moveTo(damX + 6, lakeY + 8);
  g.lineTo(turbX - 24, turbY);
  g.stroke();
  g.strokeStyle = withAlpha(water, 0.85);
  g.lineWidth = pipeW;
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const u = (((phase * 0.5 + i / 8) % 1) + 1) % 1;
    g.beginPath();
    g.arc(damX + 6 + (turbX - 30 - damX) * u, lakeY + 8 + (turbY - lakeY - 8) * u, Math.max(1.5, pipeW / 4), 0, Math.PI * 2);
    g.fillStyle = th.bg;
    g.fill();
  }
  const R = 22;
  const wheel = v.image('turbine');
  if (wheel) {
    // Foto 512 × 512, Rad in der Mitte, Radius 245
    const d = (2 * R * 1.25 * 512) / 490;
    g.save();
    g.translate(turbX, turbY);
    g.rotate(phase * 2);
    softShadow(g, th.dark, 6, 2);
    g.drawImage(scaledSprite(wheel, d, d, v.dpr), -d / 2, -d / 2, d, d);
    g.restore();
  } else {
    g.strokeStyle = th.series[3]!;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(turbX, turbY, R, 0, Math.PI * 2);
    g.stroke();
    for (let k = 0; k < 6; k++) {
      const a = phase * 2 + (k * Math.PI) / 3;
      g.beginPath();
      g.moveTo(turbX, turbY);
      g.lineTo(turbX + R * Math.cos(a), turbY + R * Math.sin(a));
      g.stroke();
    }
  }
  const hx = scene.x + scene.w - 14;
  g.strokeStyle = th.series[2]!;
  g.lineWidth = 2;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(scene.x, lakeY);
  g.lineTo(hx, lakeY);
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(hx, lakeY);
  g.lineTo(hx, turbY);
  g.stroke();
  g.restore();
  tag(v, v.tr('wLake'), scene.x + 10, Math.min(lakeY + 18, ground - 14), th.text, scene, 'left');
  tag(v, v.tr('wTurb'), turbX - 46, turbY, th.text, scene, 'right');
  tag(v, `h = ${nf(v, p.wh)}\u00a0m`, hx - 6, Math.max(scene.y + 16, Math.min(lakeY + 24, ground - 16)), th.series[2]!, scene, 'right');
  tag(v, `Q = ${nf(v, p.q, 1)}\u00a0m³/s`, scene.x + scene.w - 6, scene.y + 16, water, scene, 'right');
}

export function drawWasser(v: View, r: Rect, p: Params, phase: number, chart: Chart): void {
  const lay = layout(v, r);
  plant(v, lay.a, p, phase);
  const P = hydroPower(p.q, p.wh);
  const big = hydroPower(100, p.wh) >= 1e6;
  const unit = big ? 1e6 : 1e3;
  chart(lay.b, { x: [0, 100], y: [0, (hydroPower(100, p.wh) / unit) * 1.2], xLabel: v.tr('ax_Q'), yLabel: v.tr(big ? 'ax_PMW' : 'ax_PkW') }, (plot) => {
    if (v.veiled) return;
    plot.segment([0, 0], [100, hydroPower(100, p.wh) / unit], { color: v.th.series[0]!, width: 2.5 });
    plot.point(p.q, P / unit, { color: v.th.series[0]!, radius: 5 });
    plot.text(p.q, P / unit, watts(v, P), { color: v.th.text, size: 12, weight: 'bold', align: p.q > 20 ? 'right' : 'left', offset: p.q > 20 ? [-6, -10] : [10, 6] });
  });
  const b = hydroBalance(p.q, p.wh);
  const d = b.input >= 1e7 ? 1 : 2;
  const s = roundedSplit(b.input / 1e6, b.output / 1e6, d);
  const mw = (x: number) => (v.veiled ? '?' : `${nf(v, x, d)}\u00a0MW`);
  const kw = roundedSplit(b.input / 1e3, b.output / 1e3, 0);
  const show = (mwv: number, kwv: number) => (b.input >= 1e6 ? mw(mwv) : v.veiled ? '?' : `${nf(v, kwv)}\u00a0kW`);
  const h = table(v, lay.t, {
    head: [v.tr('col_part'), v.tr('col_persec'), '%'],
    rows: [
      { cells: [v.tr('row_pot'), show(s.input, kw.input), '100'] },
      { cells: [v.tr('row_el'), show(s.use, kw.use), nf(v, ETA_HYDRO * 100)], active: true },
      { cells: [v.tr('row_heat'), show(s.loss, kw.loss), nf(v, 100 - ETA_HYDRO * 100)] },
    ],
  });
  const households = v.veiled ? '?' : nf(v, Number((P / HOUSEHOLD_W).toPrecision(3)), 0);
  const note = lay.t.h - h >= 18 ? paragraph(v, v.tr('wHH', { n: households }), lay.t.x + 6, lay.t.y + h + 5, lay.t.w - 12, { size: 12.5, weight: 700, color: v.th.series[2]! }) : 0;
  foot(v, footRect(v, lay, h + note + 8), v.tr('msg_water'), ['dam', 'waterwheel', 'windmill']);
}
