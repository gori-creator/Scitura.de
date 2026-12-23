/** Ansicht „Wettrollen“: Körper auf der schiefen Ebene, Energieaufteilung, Gleitbedingung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chips, fixed, heatColor, layout, legend, linColor, num, okColor, q, rotColor, text, title, values, type Message, type Row, type Tv, type View } from './common';
import { axes, bars, curve, disc, dot, niceCeil, segment } from './graph';
import { balanceDecimals, energySplit, RAMP, roll, rollAt, ROLLERS, rollTime, roundTo, type Roll, type RollerId, type Split } from './model';
import { foot, type ImageKey } from './tiles';

export interface RollViewState {
  alpha: number;
  mass: number;
  radius: number;
  mu: number;
  /** Körper, dessen Werte angezeigt werden. */
  body: RollerId;
  /** Zweite Vollkugel mit anderer Masse und anderem Radius. */
  second: boolean;
  t: number;
  hidden: boolean;
}

export const ROLL_PHOTOS: ImageKey[] = ['stahlkugel', 'dose', 'ring', 'rolle'];

export const rollOf = (s: RollViewState, id: RollerId = s.body): Roll => roll(id, s.alpha, s.mu);

/** Reihenfolge der Ankunft (schnellste zuerst). */
export function ranking(s: RollViewState): { id: RollerId; time: number }[] {
  return ROLLERS.map((id) => ({ id, time: rollTime(rollOf(s, id).a) })).sort((a, b) => a.time - b.time);
}

export const sliding = (s: RollViewState): RollerId[] => ROLLERS.filter((id) => id !== 'kiste' && !rollOf(s, id).rolls);

/** Energie nach der Zeit t mit angezeigten Zahlen: Lageenergie = Weg-, Dreh- und Wärmeenergie. */
export function rollEnergy(s: RollViewState): Split & { decimals: number } {
  const w = energySplit(s.body, s.mass, s.alpha, s.mu, s.t);
  const decimals = balanceDecimals(w.pot);
  const pot = roundTo(w.pot, decimals);
  const trans = roundTo(w.trans, decimals);
  if (rollOf(s).rolls) return { pot, trans, rot: roundTo(pot - trans, decimals), heat: 0, decimals };
  const rot = roundTo(w.rot, decimals);
  return { pot, trans, rot, heat: Math.max(0, roundTo(pot - trans - rot, decimals)), decimals };
}

export function rollMessage(t: Tv, s: RollViewState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.second) return { text: t.tr('rollSecond'), tone: 'ok' };
  const slip = sliding(s);
  if (slip.length) return { text: t.tr('rollSlip', { list: slip.map((id) => t.tr(`rn_${id}`)).join(', '), mu: num(t, s.mu) }), tone: 'no' };
  return { text: t.tr('rollOrder', { list: ranking(s).map((x) => t.tr(`rn_${x.id}`)).join(' → ') }), tone: 'info' };
}

export function rollRows(t: Tv, s: RollViewState): Row[] {
  const w = rollOf(s);
  const h = s.hidden;
  const time = rollTime(w.a);
  return [
    { label: t.tr('rowK'), value: h ? '?' : t.tr(`rk_${s.body}`) },
    { label: t.tr('rowAccA'), value: q(t, w.a, 'm/s²', h), strong: true },
    { label: t.tr('rowTime'), value: q(t, time, 's', h), strong: true },
    { label: t.tr('rowVend'), value: q(t, w.a * time, 'm/s', h) },
    { label: t.tr('rowMuMin'), value: s.body === 'kiste' ? t.tr('dashNone') : h ? '?' : num(t, w.muMin) },
    { label: t.tr('rowState'), value: h ? '?' : t.tr(s.body === 'kiste' ? 'stFriction' : w.rolls ? 'stRolls' : 'stSlips') },
  ];
}

const colorOf = (v: View, id: RollerId | 'zweite'): string => {
  const c = v.th.series;
  return id === 'kiste' ? v.th.text : id === 'kugel' ? c[0]! : id === 'zylinder' ? c[2]! : id === 'hohlkugel' ? c[4]! : id === 'ring' ? c[1]! : c[3]!;
};

function scene(v: View, r: Rect, s: RollViewState): void {
  const g = v.g;
  const th = v.th;
  const ids: (RollerId | 'zweite')[] = s.second ? [...ROLLERS, 'zweite'] : [...ROLLERS];
  const lh = (r.h - 16) / ids.length;
  const nameW = 70;
  const timeW = 44;
  const x0 = r.x + nameW;
  const x1 = r.x + r.w - timeW;
  text(v, v.tr('rampHead', { a: v.fmt.num(s.alpha), l: v.fmt.num(RAMP) }), r.x, r.y + 12, { size: 12, color: th.muted, weight: 700 });
  ids.forEach((id, i) => {
    const y = r.y + 16 + i * lh + lh / 2;
    const real: RollerId = id === 'zweite' ? 'kugel' : id;
    const w = rollOf(s, real);
    const at = rollAt(w, s.t);
    const rad2 = Math.min(10, lh / 2 - 1) * (id === 'zweite' ? 0.62 : 1);
    const col = colorOf(v, id);
    segment(v, x0 - 2, y + rad2 + 1, x1, y + rad2 + 1, withAlpha(th.text, 0.25), 1);
    text(v, v.tr(id === 'zweite' ? 'rn_second' : `rn_${id}`), r.x, y + 4, { size: 12, color: id === s.body ? th.text : th.muted, weight: id === s.body ? 700 : 400 });
    const frac = s.hidden ? 0 : at.s / RAMP;
    const x = x0 + rad2 + frac * (x1 - x0 - 2 * rad2 - 2);
    const turned = 0.5 * w.rim * Math.min(s.t, rollTime(w.a)) ** 2;
    const angle = s.hidden ? 0 : -turned / 0.12;
    if (id === 'kiste') {
      g.save();
      roundRect(g, x - rad2, y - rad2 + 1, rad2 * 2, rad2 * 2, 2);
      g.fillStyle = withAlpha(col, 0.55);
      g.fill();
      g.restore();
    } else if (id === 'ring') {
      disc(v, x, y, rad2 - 1, angle, col, 2);
      g.save();
      g.beginPath();
      g.arc(x, y, rad2 - 3, 0, Math.PI * 2);
      g.strokeStyle = col;
      g.stroke();
      g.restore();
    } else disc(v, x, y, rad2, angle, col, id === 'zylinder' ? 4 : 3);
    const time = rollTime(w.a);
    text(v, s.hidden ? '? s' : `${v.fmt.fixed(time, 2)} s`, r.x + r.w, y + 4, { size: 12, color: at.done ? okColor(v) : th.muted, weight: at.done ? 700 : 400, align: 'right' });
  });
  segment(v, x1, r.y + 18, x1, r.y + r.h - 2, withAlpha(th.text, 0.5), 1.5, [3, 3]);
}

function graph(v: View, r: Rect, s: RollViewState): void {
  const slowest = Math.max(...ROLLERS.map((id) => rollTime(rollOf(s, id).a)));
  const xMax = niceCeil(slowest);
  const lg = legend(
    v,
    r.x,
    r.y,
    r.w,
    ROLLERS.map((id) => ({ label: v.tr(`rn_${id}`), color: colorOf(v, id), dash: id === 'kiste' })),
  );
  const h = Math.round((r.h - lg) * 0.54);
  const a = axes(v, { x: r.x, y: r.y + lg, w: r.w, h }, { xMax, yMin: 0, yMax: RAMP, xTicks: [0, xMax / 2, xMax], yTicks: [0, 1, 2], xLabel: v.tr('axisT'), yLabel: v.tr('axisS'), format: (x) => (s.hidden && x !== 0 ? '?' : v.fmt.num(x)) });
  if (!s.hidden) {
    for (const id of ROLLERS) {
      const w = rollOf(s, id);
      curve(v, a, (t) => rollAt(w, t).s, 0, xMax, colorOf(v, id), id === s.body ? 3.2 : 1.6, id === 'kiste' ? [5, 3] : []);
    }
    const w = rollOf(s);
    dot(v, a.X(Math.min(s.t, xMax)), a.Y(rollAt(w, s.t).s), colorOf(v, s.body));
  }
  const E = rollEnergy(s);
  const show = (x: number) => (s.hidden ? '?' : fixed(v, x, E.decimals));
  bars(
    v,
    { x: r.x, y: r.y + lg + h + 2, w: r.w, h: r.h - lg - h - 2 },
    v.tr('barsRoll', { body: v.tr(`rn_${s.body}`), t: v.fmt.num(s.t, 2) }),
    [
      { label: v.tr('ePot'), value: s.hidden ? 0 : E.pot, text: show(E.pot), color: v.th.text },
      { label: v.tr('eTrans'), value: s.hidden ? 0 : E.trans, text: show(E.trans), color: linColor(v) },
      { label: v.tr('eRot'), value: s.hidden ? 0 : E.rot, text: show(E.rot), color: rotColor(v) },
      { label: v.tr('heatShort'), value: s.hidden ? 0 : E.heat, text: show(E.heat), color: heatColor(v) },
    ],
    Math.max(E.pot, 1e-9),
  );
}

export function drawRoll(v: View, r: Rect, s: RollViewState): void {
  title(v, v.tr('rollTitle'), r.w);
  chips(
    v,
    r.x + 8,
    30,
    r.w - 16,
    ROLLERS.map((k) => ({ id: `bk-${k}`, label: v.tr(`rn_${k}`), active: k === s.body })),
  );
  const l = layout(v, r, 34, { a: 0.24, b: 0.35, t: 0.17, wide: 0.6, body: 0.72 });
  scene(v, l.a, s);
  graph(v, l.b, s);
  values(v, l.t, rollRows(v, s));
  foot(v, l.foot, rollMessage(v, s), ROLL_PHOTOS);
}
