/** Ansicht „Viertaktmotor“: Zylinder, p-V-Diagramm und Werte, alle aus demselben Zustand. */
import type { Rect } from '../../../sim-core';
import { banner, bannerHeight, chips, heading, heatColor, mainColor, table, unit, workColor, type Message, type Tv, type View } from './common';
import { drawEngine } from './engine';
import { carnotEfficiency, ottoCurve, ottoCycle, ottoState, REAL_OTTO_PERCENT, type OttoCycle, type OttoState, roundTo } from './model';
import { area, axes, dot, mark, polyline, type Axes } from './parts';
import { photos, type Photo } from './tiles';

export interface OttoInput {
  r: number;
  heat: number;
  s: number;
  hidden: boolean;
}

export const ottoFrom = (i: OttoInput): { c: OttoCycle; st: OttoState } => {
  const c = ottoCycle(i.r, i.heat);
  return { c, st: ottoState(c, i.s) };
};

const PHOTOS: Photo[] = [{ key: 'auto', caption: 'ph_auto' }, { key: 'motorblock', caption: 'ph_motorblock' }, { key: 'zuendkerze', caption: 'ph_zuendkerze' }, { key: 'oeltank', caption: 'ph_oel' }];

/** Wärmen und Arbeit mit einer Nachkommastelle; die Arbeit ist die Differenz der angezeigten Werte. */
export function ottoShown(c: OttoCycle): { qIn: number; qOut: number; work: number } {
  const qIn = roundTo(c.qIn, 1);
  const qOut = roundTo(c.qOut, 1);
  return { qIn, qOut, work: roundTo(qIn - qOut, 1) };
}

export function ottoMessage(t: Tv, i: OttoInput): Message {
  const { c, st } = ottoFrom(i);
  const keys = ['oMsg0', 'oMsg1', 'oMsg2', 'oMsg3', 'oMsg4', 'oMsg5'] as const;
  return {
    tone: st.phase === 2 || st.phase === 3 ? 'ok' : 'info',
    text: t.tr(keys[st.phase]!, {
      p: unit(t, c.p[1], 'bar', 1),
      t: unit(t, c.t[1], 'K', 0),
      p3: unit(t, c.p[2], 'bar', 1),
      t3: unit(t, c.t[2], 'K', 0),
    }),
  };
}

/** p-V-Diagramm mit den Eckpunkten 1–4 und dem aktuellen Zustand. */
export function ottoDiagram(v: View, r: Rect, c: OttoCycle, st: OttoState, marks = true): Axes {
  const a = axes(v, r, { x: [0, c.vMax * 1.14], y: [0, c.p[2] * 1.1], xLabel: v.tr('axV'), yLabel: v.tr('axP'), digitsX: 1, digitsY: 0, xTicks: 4, yTicks: 4 });
  const pts = ottoCurve(c);
  const closed = pts.filter((p) => p.phase === 1 || p.phase === 2 || p.phase === 3 || p.phase === 4).map((p) => ({ x: p.V, y: p.p }));
  area(v, a, closed, workColor(v));
  polyline(v, a, closed, mainColor(v), 2.5, [], true);
  polyline(v, a, [{ x: c.vMin, y: c.p[0] }, { x: c.vMax, y: c.p[0] }], v.th.muted, 1.5, [5, 4]);
  if (marks) {
    mark(v, a.X(c.vMax), a.Y(c.p[0]), '1', 14, -5);
    mark(v, a.X(c.vMin), a.Y(c.p[1]), '2', 0, 20);
    mark(v, a.X(c.vMin), a.Y(c.p[2]), '3', 16, 0);
    mark(v, a.X(c.vMax), a.Y(c.p[3]), '4', 14, -28);
  }
  dot(v, a.X(st.V), a.Y(st.p), heatColor(v), 6);
  return a;
}

function values(v: View, x: number, y: number, w: number, i: OttoInput, c: OttoCycle, st: OttoState, split = false): number {
  const q = (s: string) => (i.hidden ? '?' : s);
  let h = table(v, x, y, w, [v.tr('oState'), 'V', 'p', 'T'], [[v.tr('oNow'), unit(v, st.V, 'L', 3), unit(v, st.p, 'bar', 1), unit(v, st.T, 'K', 0)]], { widths: [0.9, 1, 1, 1] });
  h += 6;
  const half = split ? (w - 6) / 2 : w;
  const cycle = table(
    v,
    x,
    y + h,
    half,
    [v.tr('oPerCycle'), 'J'],
    [
      [v.tr('oQin'), q(v.fmt.num(ottoShown(c).qIn, 1))],
      [v.tr('oQout'), q(v.fmt.num(ottoShown(c).qOut, 1))],
      [v.tr('oWork'), q(v.fmt.num(ottoShown(c).work, 1))],
    ],
    { widths: [2.4, 1] },
  );
  // am Handy steht der Wirkungsgrad rechts daneben
  return h + (split ? Math.max(cycle, efficiencies(v, x + half + 6, y + h, half, i, c, true)) : cycle);
}

function efficiencies(v: View, x: number, y: number, w: number, i: OttoInput, c: OttoCycle, short = false): number {
  const q = (s: string) => (i.hidden ? '?' : s);
  return table(
    v,
    x,
    y,
    w,
    [v.tr('oCompare'), 'η'],
    [
      [v.tr('oIdeal', { r: v.fmt.num(c.r, 1) }), q(`${v.fmt.num(c.eta * 100, 1)}\u00a0%`)],
      [v.tr(short ? 'oCarnotShort' : 'oCarnot'), q(`${v.fmt.num(carnotEfficiency(c.t[2], c.t[0]) * 100, 1)}\u00a0%`)],
      [v.tr(short ? 'oRealShort' : 'oReal'), short ? `≈\u00a0${REAL_OTTO_PERCENT}\u00a0%` : v.tr('about', { x: `${REAL_OTTO_PERCENT}\u00a0%` })],
    ],
    { widths: short ? [1.8, 1] : [2.6, 1] },
  );
}

export function drawOtto(v: View, r: Rect, i: OttoInput): void {
  const { c, st } = ottoFrom(i);
  const x = r.x + 8;
  const W = r.w - 16;
  let y = r.y + heading(v, v.tr('oTitle', { n: st.stroke, name: v.tr(`stroke${st.stroke}`) }), r.w);
  const bottom = r.y + r.h - 6;
  const msg = ottoMessage(v, i);
  const buttons = [1, 2, 3, 4].map((n) => ({ id: `stroke-${n}`, label: `${n}. ${v.tr(`stroke${n}`)}`, active: st.stroke === n }));
  if (!v.compact) {
    const lw = Math.round(W * 0.36);
    const bh = bannerHeight(v, msg, W);
    const h = bottom - y - bh - 8;
    const chipH = chips(v, x, y, lw, buttons, 2);
    drawEngine(v, { x, y: y + chipH + 10, w: lw, h: h - chipH - 10 }, c, st);
    const rx = x + lw + 14;
    const rw = W - lw - 14;
    const dh = Math.min(230, h * 0.48);
    ottoDiagram(v, { x: rx, y, w: rw, h: dh }, c, st);
    const half = (rw - 8) / 2;
    const ty = y + dh + 8;
    const th1 = values(v, rx, ty, half, i, c, st);
    const th2 = efficiencies(v, rx + half + 8, ty, half, i, c);
    photos(v, rx, ty + Math.max(th1, th2) + 8, rw, y + h, PHOTOS);
    banner(v, x, bottom - bh, W, msg);
  } else {
    // vier schmale Knöpfe in einer Reihe und zwei Tabellen nebeneinander lassen Platz für die Fotos
    y += chips(v, x, y, W, buttons.map((q) => ({ ...q, label: v.tr(`stroke${q.id.slice(-1)}`), aria: q.label })), 4, 32) + 8;
    const sh = 172;
    const ew = Math.round(W * 0.34);
    drawEngine(v, { x, y, w: ew, h: sh }, c, st, false);
    ottoDiagram(v, { x: x + ew + 4, y, w: W - ew - 4, h: sh }, c, st);
    y += sh + 6;
    y += values(v, x, y, W, i, c, st, true) + 6;
    y += banner(v, x, y, W, msg) + 8;
    photos(v, x, y, W, bottom, PHOTOS);
  }
}
