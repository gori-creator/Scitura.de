/** Ansicht „Dämpfung“: Schwingfall, aperiodischer Grenzfall und Kriechfall, Abklingzeit über R. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, foot, iColor, layout, legend, num, q, scaled, title, values, type Message, type Tv, type View } from './common';
import { axes, curve, dot, segment, ticks } from './graph';
import { criticalResistance, dampedPeriod, dampingCase, decay, lcState, omega0, overshoot, settleTime, thomsonPeriod, type DampingCase } from './model';

export const R_MAX = 8000;

export interface DampState {
  l: number;
  c: number;
  r: number;
  /** Zeit (s). */
  t: number;
  hidden: boolean;
}

export interface CaseChip {
  id: 'none' | 'weak' | 'critical' | 'strong';
  r: number;
}

/** Widerstandswerte zum Antippen; unerreichbare Fälle (über dem Reglerende) fehlen. */
export function caseChips(l: number, c: number): CaseChip[] {
  const rc = criticalResistance(l, c);
  const step = (x: number) => Math.round(x / 10) * 10;
  const list: CaseChip[] = [
    { id: 'none', r: 0 },
    { id: 'weak', r: step(rc / 10) },
  ];
  if (step(rc) <= R_MAX) list.push({ id: 'critical', r: step(rc) });
  if (rc * 1.05 < R_MAX) list.push({ id: 'strong', r: Math.min(R_MAX, step(3 * rc)) });
  return list;
}

export const caseOf = (s: Pick<DampState, 'l' | 'c' | 'r'>): DampingCase => dampingCase(s.l, s.c, s.r);

export function dampMessage(t: Tv, s: DampState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const c = caseOf(s);
  if (c === 'none') return { text: t.tr('dNone'), tone: 'info' };
  if (c === 'weak') return { text: t.tr('dWeak', { p: num(t, 100 * overshoot(s.l, s.c, s.r), 2) }), tone: 'info' };
  if (c === 'critical') return { text: t.tr('dCritical'), tone: 'ok' };
  return { text: t.tr('dStrong'), tone: 'ok' };
}

export function dampSummary(t: Tv, s: DampState): string {
  const time = settleTime(s.l, s.c, s.r);
  return `R_c = ${scaled(t, criticalResistance(s.l, s.c), 'Ω')}, δ = ${num(t, decay(s.r, s.l))} 1/s, ${t.tr(`case_${caseOf(s)}`)}${Number.isFinite(time) ? `, t₅ = ${q(t, time, 's')}` : ''}`;
}

/** Ladung q(t)/q₀: drei Vergleichsfälle gestrichelt, die eingestellte Kurve kräftig. */
function chargeChart(v: View, b: Rect, s: DampState): void {
  const span = 4 * thomsonPeriod(s.l, s.c);
  const rc = criticalResistance(s.l, s.c);
  const refs = [
    { r: rc / 10, color: v.th.series[0]!, label: v.tr('case_weak') },
    { r: rc, color: v.th.series[2]!, label: v.tr('case_critical') },
    { r: 3 * rc, color: v.th.series[4]!, label: v.tr('case_strong') },
  ];
  const used = legend(v, b.x + 2, b.y, b.w, [...refs.map((x) => ({ label: x.label, color: x.color, dash: true })), { label: v.tr('yourR'), color: iColor(v) }]);
  const a = axes(v, { x: b.x, y: b.y + used + 2, w: b.w, h: b.h - used - 2 }, { xMax: span, yMin: -1.08, yMax: 1.08, xTicks: ticks(span, v.compact ? 4 : 6), yTicks: [-1, -0.5, 0, 0.5, 1], xLabel: v.tr('axisT'), yLabel: 'q / q₀', format: (x) => (s.hidden ? '' : v.fmt.num(x, 3)) });
  for (const ref of refs) curve(v, a, (x) => lcState(s.l, s.c, ref.r, 1, x).q, 0, span, ref.color, 1.6, [6, 4], 240);
  if (s.hidden) return;
  if (caseOf(s) === 'weak') {
    const d = decay(s.r, s.l);
    for (const sign of [1, -1]) curve(v, a, (x) => sign * Math.min(1.08, (Math.exp(-d * x) * omega0(s.l, s.c)) / Math.sqrt(omega0(s.l, s.c) ** 2 - d * d)), 0, span, withAlpha(iColor(v), 0.45), 1.2, [2, 3], 120);
  }
  curve(v, a, (x) => lcState(s.l, s.c, s.r, 1, x).q, 0, span, iColor(v), 3, [], 320);
  const now = Math.min(s.t, span);
  dot(v, a.X(now), a.Y(lcState(s.l, s.c, s.r, 1, now).q), iColor(v), 5);
}

/** Zeit, bis die Ladung unter 5 % bleibt, über dem Widerstand. */
function settleChart(v: View, b: Rect, s: DampState): void {
  const rMin = 200;
  const rc = criticalResistance(s.l, s.c);
  const f = (r: number) => settleTime(s.l, s.c, Math.max(r, rMin));
  const top = Math.max(f(rMin), f(R_MAX));
  const yMax = Math.min(top, 6 * thomsonPeriod(s.l, s.c));
  const a = axes(v, b, { xMax: R_MAX, yMin: 0, yMax: yMax * 1.1, xTicks: ticks(R_MAX, v.compact ? 2 : 4), yTicks: ticks(yMax, 3), xLabel: v.tr('axisR'), yLabel: v.tr('axisSettle'), format: (x) => (s.hidden ? '' : v.fmt.num(x, 3)) });
  if (s.hidden) return;
  curve(v, a, f, rMin, R_MAX, v.th.series[0]!, 2.2, [], 320);
  if (rc <= R_MAX) segment(v, a.X(rc), a.plot.y, a.X(rc), a.plot.y + a.plot.h, v.th.series[2]!, 1.6, [6, 4]);
  if (s.r >= rMin) dot(v, a.X(s.r), a.Y(Math.min(yMax * 1.1, settleTime(s.l, s.c, s.r))), iColor(v), 5);
}

export function drawDamp(v: View, r: Rect, s: DampState): void {
  title(v, v.tr('dampTitle'), r.w);
  const list = caseChips(s.l, s.c);
  const now = caseOf(s);
  const head = chips(v, r.x + 8, r.y + 30, r.w - 16, list.map((c) => ({ id: `fall-${c.id}`, label: v.tr(`case_${c.id}`), active: !s.hidden && c.id === now }))) + 6;
  const lay = layout(v, r, head, v.compact ? { a: 0.18, b: 0.33, t: 0.19 } : {});
  settleChart(v, lay.a, s);
  chargeChart(v, lay.b, s);
  const rc = criticalResistance(s.l, s.c);
  const time = settleTime(s.l, s.c, s.r);
  values(v, lay.t, [
    { label: v.tr('caseRow'), value: s.hidden ? '?' : v.tr(`case_${now}`), strong: true },
    { label: v.tr('rcRow'), value: scaled(v, rc, 'Ω', s.hidden) },
    { label: v.tr('deltaRow'), value: q(v, decay(s.r, s.l), '1/s', s.hidden) },
    now === 'weak' || now === 'none'
      ? { label: v.tr('tdRow'), value: q(v, dampedPeriod(s.l, s.c, s.r), 's', s.hidden) }
      : { label: v.tr('tdRow'), value: v.tr('noPeriod') },
    { label: v.tr('settleRow'), value: s.hidden ? '?' : Number.isFinite(time) ? q(v, time, 's') : v.tr('never') },
  ]);
  foot(v, lay.foot, dampMessage(v, s), ['stossdaempfer', 'tuerschliesser', 'zeiger', 'widerstand']);
}
