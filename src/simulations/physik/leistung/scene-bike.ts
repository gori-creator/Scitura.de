/** Ansicht „Fahrrad“: Kräfte gegen die Fahrt, Leistung über dem Tempo und Vergleich der Tempi. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cover, foot, footRect, layout, measure, nf, paragraph, q, table, tag, text, watts, type Chart, type Params, type View } from './common';
import { bikeForces, bikePower, bikeSpeedRows } from './physics';

function road(v: View, scene: Rect, p: Params, ride: number): void {
  const g = v.g;
  const th = v.th;
  const spd = p.bv / 3.6;
  const f = bikeForces(p.bm, p.bs, spd);
  cover(v, 'countryside', scene);
  const x0 = scene.x + 14;
  const y0 = scene.y + scene.h - 30;
  const len = scene.w - 28;
  // Steigung überhöht zeichnen, soweit die Höhe unter der Wertekarte reicht
  const ang = Math.min(Math.atan((3 * p.bs) / 100), Math.atan2(Math.max(10, scene.h - 140), len));
  const x1 = x0 + len * Math.cos(ang);
  const y1 = y0 - len * Math.sin(ang);
  g.save();
  roundRect(g, scene.x, scene.y, scene.w, scene.h, 8);
  g.clip();
  g.fillStyle = withAlpha(th.series[2]!, 0.22);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.lineTo(x1, y0);
  g.closePath();
  g.fill();
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  const rider = v.image('cyclist') ?? v.image('bicycle');
  const h = Math.max(46, Math.min(100, scene.h * 0.42));
  const half = rider ? (h * rider.width) / rider.height / 2 : h * 0.6;
  const along = half + 6 + Math.max(0, len - 2 * half - 12) * ((ride * 0.08) % 1);
  g.translate(x0 + along * Math.cos(ang), y0 - along * Math.sin(ang));
  g.rotate(-ang);
  if (rider) {
    const w = (h * rider.width) / rider.height;
    // Reifenunterkante auf die Hanglinie setzen
    drawImageFit(g, rider, { x: -w / 2, y: -h * 0.956, w, h });
  } else {
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.5;
    const wr = h * 0.2;
    for (const wx of [-wr * 1.5, wr * 1.5]) {
      g.beginPath();
      g.arc(wx, -wr, wr, 0, Math.PI * 2);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(-wr * 1.5, -wr);
    g.lineTo(-wr * 0.2, -wr * 2.2);
    g.lineTo(wr * 1.5, -wr);
    g.lineTo(0, -wr);
    g.closePath();
    g.stroke();
  }
  g.restore();
  tag(v, `${nf(v, p.bs, 1)}\u00a0%`, scene.x + scene.w - 8, scene.y + scene.h - 16, th.text, scene, 'right');
  // Kräftekarte oben links
  const cw = Math.min(scene.w - 12, 320);
  const card = { x: scene.x + 6, y: scene.y + 6, w: cw, h: 86 };
  g.save();
  roundRect(g, card.x, card.y, card.w, card.h, 9);
  g.fillStyle = withAlpha(th.bg, 0.92);
  g.fill();
  g.restore();
  text(v, v.tr('fPower', { P: v.veiled ? '?' : nf(v, bikePower(p.bm, p.bs, spd), 0) }), card.x + 10, card.y + 19, { size: v.compact ? 14 : 16, weight: 800, color: th.series[0]! });
  const bars: [number, string, string][] = [
    [f.hang, th.series[3]!, v.tr('fHang')],
    [f.roll, th.muted, v.tr('fRoll')],
    [f.air, th.series[1]!, v.tr('fAir')],
  ];
  const maxF = Math.max(60, f.total);
  const labW = Math.max(...bars.map((b) => measure(v, b[2], 12, 600))) + 8;
  const bw = Math.min(card.w - labW - 76, 180);
  bars.forEach(([F, col, lab], k) => {
    const yy = card.y + 36 + k * 18;
    text(v, lab, card.x + 10, yy, { size: 12, weight: 600, color: col, base: 'middle' });
    g.fillStyle = col;
    const w = v.veiled ? 2 : Math.max(2, (bw * F) / maxF);
    g.fillRect(card.x + 10 + labW, yy - 5, w, 10);
    text(v, v.veiled ? '?\u00a0N' : `${nf(v, F)}\u00a0N`, card.x + 16 + labW + w, yy, { size: 12, weight: 600, color: col, base: 'middle' });
  });
}

export function drawRad(v: View, r: Rect, p: Params, ride: number, chart: Chart): void {
  const lay = layout(v, r, v.compact ? { a: 0.29, b: 0.24 } : { a: 0.43 });
  road(v, lay.a, p, ride);
  const vmax = Math.max(40, p.bv * 1.1);
  const pmax = Math.max(300, bikePower(p.bm, p.bs, vmax / 3.6) * 1.08);
  chart(lay.b, { x: [0, vmax], y: [0, pmax], xLabel: v.tr('ax_v'), yLabel: v.tr('ax_P') }, (plot) => {
    plot.hline(250, { color: v.th.muted, width: 1, dash: [4, 4] });
    // Beschriftung auf die Seite, auf der die Kurve nicht durch die Linie läuft
    const low = bikePower(p.bm, p.bs, (vmax * 0.45) / 3.6) < 175;
    plot.text(low ? 0 : vmax, 250, v.tr('ebikeLine'), { color: v.th.muted, size: 12, align: low ? 'left' : 'right', offset: [low ? 6 : -6, -8] });
    if (v.veiled) return;
    plot.fn((kmh: number) => bikePower(p.bm, p.bs, kmh / 3.6), { color: v.th.series[0]!, width: 2.5, from: 0, to: vmax });
    plot.point(p.bv, bikePower(p.bm, p.bs, p.bv / 3.6), { color: v.th.series[0]!, radius: 5 });
  });
  const rows = bikeSpeedRows(p.bm, p.bs, p.bv);
  const h = table(v, lay.t, {
    head: [v.tr('col_speed_kmh'), v.tr('col_fair'), v.tr('col_pair'), 'P'],
    rows: rows.map((row, i) => ({
      cells: [`${nf(v, row.kmh, row.kmh % 1 ? 1 : 0)}\u00a0km/h`, q(v, row.air, 'N'), v.veiled ? '?' : watts(v, row.Pair), watts(v, row.P)],
      active: i === 1,
    })),
  });
  const note = lay.t.h - h >= 30 ? paragraph(v, v.tr('bikeAir'), lay.t.x + 6, lay.t.y + h + 2, lay.t.w - 8, { size: 12, color: v.th.muted }) : 0;
  foot(v, footRect(v, lay, h + note + 4), v.tr('msg_bike'), ['ebike', 'ergometer', 'bicycle']);
}
