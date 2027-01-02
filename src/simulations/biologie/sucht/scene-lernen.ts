/** Ansicht „Besser als erwartet“: Signal, mögliche Belohnung, Erwartung und Überraschung. */
import { drawArrowHead, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, curve, frame, handle, label, meter, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { expectations, reward, TRIALS, type Plan } from './model';
import { ball, lamp, parcel } from './draw';

export function drawLearning(v: PanelView, r: Rect, plan: Plan, n: number, set: (n: number) => void): void {
  const f = frame(r);
  const g = v.g;
  const [left, right] = split(r, f, 0.52, 0.44);
  const vs = expectations(plan, TRIALS);
  const V = vs[n]!;
  const signed = (x: number) => (x > 0.004 ? '+' : x < -0.004 ? '−' : '±') + v.fmt.fixed(Math.abs(x), 2);

  /* ---------- Szene ---------- */
  card(v, left, v.th.series[3]);
  const top = cardTitle(v, left, T(v, 'Signal, dann vielleicht Belohnung', 'Signal, then maybe a reward'), v.th.series[3], T(v, 'Signal und Belohnung', 'Signal and reward'));
  const inner = left.w - 2 * f.inner;
  const textH = f.narrow ? 46 : 72;
  const cell = Math.min(f.narrow ? 24 : 30, inner / 10);
  const histH = 20 + 2 * cell;
  const sceneH = left.y + left.h - top - textH - histH - 18;
  const s = Math.max(24, Math.min(sceneH - 22, inner * 0.42));
  const cy = top + sceneH / 2 - 8;
  const ax = left.x + left.w * 0.24;
  const bx = left.x + left.w * 0.75;
  lamp(v, ax, cy, s);
  parcel(v, bx, cy, s);
  g.strokeStyle = v.th.muted;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(ax + s * 0.5, cy);
  g.lineTo(bx - s * 0.55, cy);
  g.stroke();
  drawArrowHead(g, bx - s * 0.5, cy, 0, 11, v.th.muted);
  label(v, T(v, 'Signal', 'signal'), ax, cy + s / 2 + 14, { size: 13, align: 'center', weight: 650 });
  label(v, T(v, 'Belohnung?', 'reward?'), bx, cy + s / 2 + 14, { size: 13, align: 'center', weight: 650 });

  // bisherige Durchgänge: Stern = Belohnung, Ring = keine
  const hy = top + sceneH + 4;
  label(v, T(v, `Bisher: ${n} ${n === 1 ? 'Durchgang' : 'Durchgänge'}`, `So far: ${n} ${n === 1 ? 'trial' : 'trials'}`), left.x + f.inner, hy + 7, { size: 12.5, color: v.th.muted });
  const x0 = left.x + (left.w - 10 * cell) / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i % 10) * cell + cell / 2;
    const y = hy + 20 + Math.floor(i / 10) * cell + cell / 2;
    if (reward(plan, i)) {
      ball(v, x, y, cell * 0.38, v.th.series[3]!);
      label(v, '★', x, y + 0.5, { size: cell * 0.48, align: 'center', color: '#3a2a00' });
    } else {
      g.beginPath();
      g.arc(x, y, cell * 0.34, 0, Math.PI * 2);
      g.strokeStyle = withAlpha(v.th.muted, 0.8);
      g.lineWidth = 2;
      g.stroke();
    }
  }
  paragraph(
    v,
    T(
      v,
      'Dopamin-Nervenzellen melden vor allem den Unterschied: besser oder schlechter als erwartet. Ein „Glückshormon“ ist Dopamin nicht.',
      'Dopamine nerve cells mainly report the difference: better or worse than expected. Dopamine is not a “happiness hormone”.',
    ),
    left.x + f.inner,
    left.y + left.h - textH - 4,
    inner,
    { size: 13, maxH: textH, color: v.th.muted },
  );

  /* ---------- Balken ---------- */
  const barsH = f.narrow ? 132 : 172;
  const bars: Rect = { x: right.x, y: right.y, w: right.w, h: barsH };
  card(v, bars, v.th.series[0]);
  let y = cardTitle(v, bars, T(v, 'Vor dem nächsten Durchgang', 'Before the next trial'), v.th.series[0], T(v, 'Nächster Durchgang', 'Next trial'));
  const w = bars.w - 2 * f.inner;
  const step = (bars.y + bars.h - y - 4) / 3;
  const row = (name: string, value: string, share: number, color: string) => {
    meter(v, bars.x + f.inner, y, w, name, value, v.hide ? null : share, color);
    y += step;
  };
  row(T(v, 'Erwartung', 'Expectation'), v.fmt.fixed(V, 2), V, v.th.series[0]!);
  row(T(v, 'Überraschung, wenn sie kommt', 'Surprise if it comes'), signed(1 - V), 1 - V, v.th.series[2]!);
  row(T(v, 'Überraschung, wenn sie ausbleibt', 'Surprise if it stays away'), signed(-V), V, v.th.series[1]!);

  /* ---------- Kurve ---------- */
  const cr: Rect = { x: right.x, y: right.y + barsH + f.gap, w: right.w, h: right.h - barsH - f.gap };
  const a = chart(v, cr, {
    title: T(v, 'Erwartung im Modell', 'Expectation in the model'),
    accent: v.th.series[0]!,
    x1: TRIALS,
    y1: 1,
    xTicks: [0, 5, 10, 15, 20],
    yTicks: [0, 0.5, 1],
    xLabel: T(v, 'Durchgänge', 'trials'),
    yLabel: T(v, 'Erwartung', 'expectation'),
  });
  if (v.hide) veil(v, { x: a.left + 4, y: a.top, w: a.right - a.left - 4, h: a.bottom - a.top - 2 }, T(v, 'verdeckt', 'hidden'));
  else curve(v, a, TRIALS, (x) => vs[Math.floor(x)]! + (vs[Math.min(TRIALS, Math.floor(x) + 1)]! - vs[Math.floor(x)]!) * (x - Math.floor(x)), v.th.series[0]!, { fill: true });
  handle(v, a, n, v.hide ? null : V, v.th.series[0]!);
  v.grab('trial', { x: a.left - 12, y: a.top - 10, w: a.right - a.left + 24, h: a.bottom - a.top + 24 }, (px) => set(Math.round(Math.max(0, Math.min(TRIALS, a.invX(px))))));
}
