/** Ansicht „Federpendel im Vergleich“: dieselbe Gleichung, dieselbe Periode. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { elColor, foot, layout, magColor, q, text, title, values, type Message, type Tv, type View } from './common';
import { arrow, segment } from './graph';
import { energies, lcState, PENDULUM_MASS, pendulumState, thomsonPeriod } from './model';
import { ceiling, spring } from './parts';
import { drawCircuit, energyBar, lcValues, timeCharts, type LcState } from './scene-lc';

export function pendelMessage(t: Tv, s: LcState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const e = lcValues(s).energy;
  const sum = e.el + e.mag;
  if (sum < 0.02 * e.total) return { text: t.tr('lcDone'), tone: 'info' };
  if (e.mag > 0.9 * sum) return { text: t.tr('pFast'), tone: 'ok' };
  if (e.el > 0.9 * sum) return { text: t.tr('pTurn'), tone: 'info' };
  return { text: t.tr('pSame'), tone: 'info' };
}

export function pendelSummary(t: Tv, s: LcState): string {
  const p = pendulumState(s.l, s.c, s.r, s.u0, s.t);
  return `T = ${q(t, thomsonPeriod(s.l, s.c), 's')}, D = ${q(t, p.stiffness, 'N/m')}, s = ${q(t, tiny(p.s), 'cm')}, v = ${q(t, tiny(p.v), 'cm/s')}`;
}

const tiny = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x);

/** Federpendel: Masse als Foto (sonst Klotz), Auslenkung nach oben positiv. */
function pendulum(v: View, r: Rect, s: LcState): void {
  const p = pendulumState(s.l, s.c, s.r, s.u0, s.t);
  const rel = s.hidden ? 0.8 : p.s / p.s0;
  const x = r.x + r.w / 2;
  const top = r.y + 10;
  const size = Math.min(52, r.h * 0.3);
  const rest = r.y + r.h - size - r.h * 0.2;
  const amp = Math.min(r.h * 0.18, rest - top - 24);
  const y = rest - amp * rel;
  ceiling(v, x, top, 56);
  spring(v, x, top, y);
  const g = v.g;
  const img = v.image('gewicht');
  if (img && img.naturalWidth > 0) {
    const h = size;
    const w = (img.naturalWidth / img.naturalHeight) * h;
    g.drawImage(img, x - w / 2, y - 2, w, h);
  } else {
    g.save();
    roundRect(g, x - size * 0.35, y, size * 0.7, size - 6, 6);
    g.fillStyle = withAlpha(v.th.series[4]!, 0.85);
    g.fill();
    g.restore();
  }
  segment(v, x - 40, rest, x - 18, rest, v.th.muted, 1.5, [4, 3]);
  text(v, 's = 0', x - 20, rest + 15, { size: 12, color: v.th.muted, align: 'right' });
  if (!s.hidden && Math.abs(p.v) > 0.05 * p.s0) {
    const vmax = (p.s0 * 2 * Math.PI) / thomsonPeriod(s.l, s.c);
    const len = (32 * p.v) / vmax;
    arrow(v, x + 34, y + size / 2, x + 34, y + size / 2 - len, magColor(v), 3);
    text(v, 'v', x + 42, y + size / 2 - len / 2 + 4, { size: 13, weight: 700, color: magColor(v) });
  }
}

export function drawPendel(v: View, r: Rect, s: LcState): void {
  title(v, v.tr('pendelTitle'), r.w);
  const lay = layout(v, r, 0, v.compact ? { a: 0.28, b: 0.29, t: 0.23 } : { wide: 0.58 });
  const a = lay.a;
  const left = a.w * 0.62;
  drawCircuit(v, { x: a.x, y: a.y, w: left, h: a.h - 14 }, s);
  pendulum(v, { x: a.x + left, y: a.y, w: a.w - left, h: a.h - 14 }, s);
  const w = lcValues(s);
  energyBar(v, { x: a.x + 4, y: a.y + a.h - 11, w: a.w - 8, h: 10 }, w.energy, s.hidden);
  timeCharts(v, lay.b, s, { u: v.tr('axisU'), i: v.tr('axisI') });
  const p = pendulumState(s.l, s.c, s.r, s.u0, s.t);
  const st = lcState(s.l, s.c, s.r, s.c * s.u0, s.t);
  const e = energies(s.l, s.c, st.q, st.i);
  const h = s.hidden;
  values(v, lay.t, [
    { label: v.tr('mapL'), value: `${v.fmt.num(s.l, 0)}\u00A0H ↔ ${v.fmt.num(PENDULUM_MASS, 1)}\u00A0kg` },
    { label: v.tr('mapC'), value: `${q(v, 1 / s.c, '1/F', h)} ↔ ${q(v, p.stiffness, 'N/m', h)}` },
    { label: v.tr('mapQ'), value: `${q(v, tiny(st.q * 1000), 'mC', h)} ↔ ${q(v, tiny(p.s), 'cm', h)}`, color: elColor(v) },
    { label: v.tr('mapI'), value: `${q(v, tiny(st.i * 1000), 'mA', h)} ↔ ${q(v, tiny(p.v), 'cm/s', h)}`, color: magColor(v) },
    { label: v.tr('mapR'), value: `${v.fmt.num(s.r, 0)}\u00A0Ω ↔ ${q(v, p.friction, 'kg/s', h)}` },
    { label: v.tr('mapE'), value: h || e.el + e.mag <= 0 ? '?' : `${v.fmt.num((100 * e.el) / (e.el + e.mag), 0)}\u00A0% / ${v.fmt.num(100 - Math.round((100 * e.el) / (e.el + e.mag)), 0)}\u00A0%` },
  ]);
  foot(v, lay.foot, pendelMessage(v, s), ['schaukel', 'stativ', 'drehpendel', 'stoppuhr']);
}
