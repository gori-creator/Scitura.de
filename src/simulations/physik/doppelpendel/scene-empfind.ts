/** Ansicht „Empfindlichkeit“: fast gleiche Starts laufen auseinander; Unterschied logarithmisch über der Zeit. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import { badColor, chips, frame, fx, hotColor, mainColor, sci, table, type Message, type Tv, type View } from './common';
import { SATURATED, T_END, type Growth, type Orbit, type Pendulum, type Point } from './model';
import { axes, drawMount, drawSwinger, fitScene, legend, path, reachCircle, ticks, unknown } from './parts';
import { photos } from './tiles';

export interface EmpfindState {
  pendulum: Pendulum;
  /** Startunterschied im oberen Winkel in Grad (0 = gleicher Start). */
  delta: number;
  fan: readonly Orbit[];
  /** Unterschied der ersten beiden Bahnen über die ganze Zeit. */
  diff: readonly Point[];
  fit: Growth;
  t: number;
  hidden: boolean;
}

export const DELTA_KEYS = ['gleich', '1', '3', '5', '7'] as const;

/** Lyapunov-Exponent, auf die angezeigten zwei Nachkommastellen gerundet. */
export const shownLambda = (fit: Growth): number | null => (fit.lambda === null ? null : Math.round(fit.lambda * 100) / 100);
/** Verdopplungszeit aus dem angezeigten λ, damit sie nachrechenbar ist. */
export const shownDoubling = (fit: Growth): number | null => {
  const l = shownLambda(fit);
  return l === null || l <= 0 ? null : Math.round((Math.LN2 / l) * 100) / 100;
};

/** Winkel als „0,001°“ oder „10⁻⁵°“. */
export function deltaText(t: Pick<Tv, 'fmt'>, delta: number): string {
  if (delta === 0) return '0°';
  return delta >= 0.001 ? `${t.fmt.num(delta, 3)}°` : `10${supInt(Math.round(Math.log10(delta)))}\u2009°`;
}

/** Sehr kleine Höchstwerte nicht als 0,00 anzeigen. */
const maxText = (t: Tv, max: number): string => fx(t, max, max < 0.1 ? 4 : 2);

export function empfindMessage(t: Tv, s: EmpfindState): Message {
  if (s.delta === 0) return { tone: 'ok', text: t.tr('eSame') };
  const d = deltaText(t, s.delta);
  if (s.hidden) return { tone: 'info', text: t.tr('eHidden', { d }) };
  const l = shownLambda(s.fit);
  if (l === null) {
    return { tone: 'ok', text: t.tr(s.fit.saturatedAt === null ? 'eRegular' : 'eShort', { d, max: maxText(t, Math.max(...s.diff.map((p) => p.d))), t: fx(t, s.fit.saturatedAt ?? T_END, 1) }) };
  }
  return { tone: 'no', text: t.tr('eChaos', { d, T: fx(t, shownDoubling(s.fit)!, 2), s: fx(t, s.fit.saturatedAt!, 1) }) };
}

export function drawEmpfind(v: View, r: Rect, s: EmpfindState): void {
  const a = frame(v, r, v.tr('tEmpfind'), empfindMessage(v, s));
  const h = a.bottom - a.y;
  const sceneR: Rect = v.compact ? { x: a.x, y: a.y, w: a.w, h: Math.max(130, h * 0.3) } : { x: a.x, y: a.y, w: Math.min(h * 0.9, a.w * 0.38), h: h - 46 };
  const reach = s.pendulum.l1 + s.pendulum.l2;
  const map = fitScene(sceneR, reach, 10);
  reachCircle(v, map, reach);
  const n = s.fan.length;
  for (let i = n - 1; i >= 0; i--) {
    const color = n <= 2 ? (i === 0 ? mainColor(v) : hotColor(v)) : mixColor(mainColor(v), hotColor(v), i / (n - 1));
    drawSwinger(v, map, { state: s.fan[i]!.at(s.t), pendulum: s.pendulum, color, thin: n > 2, alpha: n > 2 ? 0.8 : 1 });
  }
  drawMount(v, map);

  const list = DELTA_KEYS.map((k) => ({
    id: `dk-${k}`,
    label: k === 'gleich' ? v.tr('eSameChip') : k === '1' ? `${v.fmt.num(0.1, 1)}°` : k === '3' ? `${v.fmt.num(0.001, 3)}°` : `10${k === '5' ? '⁻⁵' : '⁻⁷'}\u2009°`,
    aria: k === 'gleich' ? v.tr('eSameChip') : v.tr('eChip', { k }),
    active: k === 'gleich' ? s.delta === 0 : Math.abs(s.delta - 10 ** -Number(k)) < s.delta * 0.01,
  }));
  const chipsY = v.compact ? sceneR.y + sceneR.h + 2 : a.bottom - 34;
  const chipsW = v.compact ? a.w : sceneR.w;
  const chipH = chips(v, a.x, chipsY, chipsW, list, 5, v.compact ? 28 : 32);

  const right = v.compact ? a.x : sceneR.x + sceneR.w + 10;
  const rw = v.compact ? a.w : a.w - sceneR.w - 10;
  const rows = empfindRows(v, s);
  const rowH = v.compact ? 18 : 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const chartY = v.compact ? chipsY + chipH + 6 : a.y;
  const chartH = Math.max(100, (v.compact ? a.bottom - tableH - 6 - chartY : h - tableH - 8));
  drawDifference(v, { x: right, y: chartY, w: rw, h: chartH }, s);
  table(v, right, chartY + chartH + 6, rw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1.7, 1], rowH });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['billard', 'wuerfel', 'muenze', 'stahl', 'rauch', 'wirbel', 'winkel']);
}

export function empfindRows(t: Tv, s: EmpfindState): string[][] {
  const l = shownLambda(s.fit);
  const q = (x: string) => (s.hidden ? '?' : x);
  return [
    [t.tr('eDelta'), deltaText(t, s.delta)],
    [t.tr('eLambda'), q(l === null ? '–' : `${fx(t, l, 2)} 1/s`)],
    [t.tr('eDoubling'), q(l === null ? '–' : `${fx(t, shownDoubling(s.fit)!, 2)} s`)],
    [t.tr('eSat', { d: SATURATED }), q(s.fit.saturatedAt === null ? t.tr('eNever') : `${fx(t, s.fit.saturatedAt, 1)} s`)],
    [t.tr('eLevel'), q(s.fit.level === null ? '–' : `${fx(t, s.fit.level, 0)}°`)],
  ];
}

function drawDifference(v: View, r: Rect, s: EmpfindState): void {
  const legendH = 36;
  const lo = s.delta > 0 ? Math.floor(Math.log10(s.delta)) - 1 : -8;
  const ys: number[] = [];
  const stepY = Math.ceil((3 - lo) / 6);
  for (let y = 3; y >= lo; y -= stepY) ys.unshift(y);
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legendH }, [0, T_END], [lo, 3], {
    xTicks: ticks(0, T_END, 6),
    yTicks: ys,
    fy: (e) => (e >= -3 && e <= 3 ? `${v.fmt.num(10 ** e, Math.max(0, -e))}°` : `10${supInt(e)}\u2009°`),
    head: v.tr('eHead'),
    xName: 't / s',
  });
  const log = (d: number) => (d > 0 ? Math.max(lo, Math.log10(d)) : lo);
  const thin = (from: number, to: number) => s.diff.filter((p, i) => p.t >= from - 1e-9 && p.t <= to + 1e-9 && (i % 3 === 0 || p.t >= to - 0.02)).map((p) => [p.t, log(p.d)] as [number, number]);
  // Zuerst die ganze Kurve blass, dann der Teil bis zur eingestellten Zeit kräftig
  if (s.hidden) unknown(v, ax);
  else {
    path(v, ax, thin(0, T_END), { color: withAlpha(mainColor(v), 0.3), width: 1.4 });
    path(v, ax, thin(0, s.t), { color: mainColor(v), width: 2 });
  }
  path(v, ax, [[0, Math.log10(SATURATED)], [T_END, Math.log10(SATURATED)]], { color: withAlpha(v.th.text, 0.4), width: 1, dash: [2, 4] });
  if (!s.hidden && s.fit.lambda !== null) {
    const line = (t: number): [number, number] => [t, (s.fit.icpt + s.fit.lambda! * t) / Math.LN10];
    path(v, ax, [line(s.fit.from), line(s.fit.to)], { color: badColor(v), width: 2.4, dash: [6, 4] });
  }
  path(v, ax, [[s.t, lo], [s.t, 3]], { color: withAlpha(v.th.text, 0.5), width: 1.2, dash: [3, 3] });
  legend(v, r.x + 6, r.y + r.h - legendH + 2, r.w - 12, [
    { label: v.tr('eCurve'), color: mainColor(v) },
    ...(!s.hidden && s.fit.lambda !== null ? [{ label: v.tr('eFit'), color: badColor(v), dash: [6, 4] }] : []),
    { label: v.tr('eSatLine', { d: SATURATED }), color: withAlpha(v.th.text, 0.5), dash: [2, 4] },
  ]);
  v.hit(`time:${ax.area.x}:${ax.area.w}:${T_END}`, ax.area);
}

const supInt = (n: number): string => `${n < 0 ? '⁻' : ''}${String(Math.abs(n)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!)}`;
