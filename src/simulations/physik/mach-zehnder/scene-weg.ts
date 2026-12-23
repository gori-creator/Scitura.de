/** Ansicht „Welcher Weg?“: Markierung durch Polarisationsdrehung, Kontrast, D² + V² = 1, Radierer. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawApparatus } from './apparatus';
import { d1Color, d2Color, frame, percent, segment, table, type Message, type Tv, type View } from './common';
import { eraserVisibility, marked, percentParts, rad, squares } from './model';
import { axes, curve, legend } from './parts';
import { photos } from './tiles';

export interface WegState {
  /** Drehwinkel der Polarisation im oberen Weg (Grad). */
  theta: number;
  /** Filter nach dem zweiten Strahlteiler? */
  filter: boolean;
  beta: number;
  phase: number;
  hidden: boolean;
}

export function wegValues(s: Omit<WegState, 'hidden'>) {
  const res = marked(s.theta, rad(s.phase), s.filter ? s.beta : null);
  const [p1 = 0, p2 = 0, lost = 0] = percentParts([res.d1, res.d2, res.absorbed]);
  return { ...res, p1, p2, lost, sq: squares(s.theta), vf: s.filter ? eraserVisibility(s.theta, s.beta) : null };
}

export function wegMessage(t: Tv, s: WegState): Message {
  const w = wegValues(s);
  if (s.hidden) return { tone: 'info', text: t.tr('gHidden', { t: t.fmt.num(s.theta, 0) }) };
  if (s.filter) {
    if (w.vf! > 0.999 && s.theta > 45) return { tone: 'ok', text: t.tr('gErased', { b: t.fmt.num(s.beta, 0), l: percent(t, w.lost) }) };
    return { tone: 'info', text: t.tr('gFiltered', { b: t.fmt.num(s.beta, 0), v: t.fmt.fixed(w.vf!, 3), l: percent(t, w.lost) }) };
  }
  if (s.theta === 0) return { tone: 'info', text: t.tr('gNone') };
  if (s.theta === 90) return { tone: 'no', text: t.tr('gFull') };
  return { tone: 'info', text: t.tr('gPart', { v: t.fmt.fixed(w.sq.v, 3), d: t.fmt.fixed(w.sq.d, 3) }) };
}

export function drawWeg(v: View, r: Rect, s: WegState): void {
  const a = frame(v, r, v.tr('tWeg'), wegMessage(v, s));
  const w = wegValues(s);
  const h = a.bottom - a.y;
  const wide = !v.compact;
  const appW = wide ? a.w * 0.52 : a.w;
  const appH = wide ? h * 0.58 : Math.max(158, Math.min(210, h * 0.42));
  drawApparatus(v, { x: a.x, y: a.y, w: appW, h: appH }, {
    bs2: true,
    shares: s.hidden ? null : { d1: w.d1, d2: w.d2 },
    d1Text: s.hidden ? '?' : percent(v, w.p1),
    d2Text: s.hidden ? '?' : percent(v, w.p2),
    phaseText: `Δφ = ${v.fmt.num(s.phase, 0)}°`,
    rotator: v.tr('lRot', { t: v.fmt.num(s.theta, 0) }),
    filter: s.filter ? v.tr('lFilter', { b: v.fmt.num(s.beta, 0) }) : undefined,
  });
  const q = (value: string) => (s.hidden ? '?' : value);
  const rows: string[][] = [
    ['V = |cos θ|', q(v.fmt.fixed(w.sq.v, 3))],
    ['D = sin θ', q(v.fmt.fixed(w.sq.d, 3))],
    ['V² + D²', q(`${v.fmt.fixed(w.sq.v2, 3)} + ${v.fmt.fixed(w.sq.d2, 3)} = ${v.fmt.num(1, 3)}`)],
  ];
  if (s.filter) rows.push([v.tr('rSum3'), q(`${percent(v, w.p1)} + ${percent(v, w.p2)} + ${percent(v, w.lost)}`)]);
  const tx = wide ? a.x : a.x;
  let ty = a.y + appH + 4;
  if (wide) table(v, tx, ty, appW, [v.tr('cQuantity'), v.tr('cValue')], rows, { widths: [1, 1.5], rowH: 20 });
  else ty += table(v, tx, ty, a.w, [v.tr('cQuantity'), v.tr('cValue')], rows, { widths: [1, 1.7], rowH: 18 }) + 4;
  const gr: Rect = wide ? { x: a.x + appW + 12, y: a.y, w: a.w - appW - 12, h } : { x: a.x, y: ty, w: a.w, h: a.bottom - ty };
  drawGraph(v, gr, s);
  photos(v, a.x, a.photoY, a.w, a.photoBottom, s.filter ? ['polhalter', 'kino', 'brille', 'lcd', 'labyrinth'] : ['labyrinth', 'brille', 'polhalter', 'lcd', 'auge']);
}

function drawGraph(v: View, r: Rect, s: WegState): void {
  if (r.h < 74) return;
  const items = s.filter
    ? [
        { label: v.tr('lgF1', { b: v.fmt.num(s.beta, 0) }), color: d1Color(v) },
        { label: v.tr('lgF2', { b: v.fmt.num((s.beta + 90) % 180, 0) }), color: d2Color(v), dash: [6, 4] },
        { label: v.tr('lgBoth'), color: v.th.text, dash: [2, 3] },
      ]
    : [
        { label: 'D1', color: d1Color(v) },
        { label: 'D2', color: d2Color(v), dash: [6, 4] },
      ];
  const legH = r.h > 118 ? (s.filter && v.compact ? 34 : 19) : 0;
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legH }, [0, 360], [0, 1.08], {
    xTicks: [0, 90, 180, 270, 360],
    yTicks: r.h - legH > 100 ? [0, 0.5, 1] : [0, 1],
    fx: (u) => `${u}°`,
    head: v.tr(s.filter ? 'axEraser' : 'axFringe'),
  });
  if (!s.hidden) {
    const f = (deg: number, beta: number | null) => marked(s.theta, rad(deg), beta);
    if (s.filter) {
      curve(v, ax, 0, 360, (x) => f(x, s.beta).d1, { color: d1Color(v), width: 2.8 });
      curve(v, ax, 0, 360, (x) => f(x, s.beta + 90).d1, { color: d2Color(v), width: 2.2, dash: [6, 4] });
      curve(v, ax, 0, 360, (x) => f(x, s.beta).d1 + f(x, s.beta + 90).d1, { color: v.th.text, width: 1.6, dash: [2, 3] });
    } else {
      curve(v, ax, 0, 360, (x) => f(x, null).d1, { color: d1Color(v), width: 2.8 });
      curve(v, ax, 0, 360, (x) => f(x, null).d2, { color: d2Color(v), width: 2.2, dash: [6, 4] });
    }
  }
  const px = ax.x(((s.phase % 360) + 360) % 360 || (s.phase ? 360 : 0));
  segment(v, px, ax.area.y, px, ax.area.y + ax.area.h, withAlpha(v.th.text, 0.6), 1.4);
  if (legH) legend(v, r.x, r.y + r.h - legH + 1, r.w, items);
}
