/**
 * Ansicht „Hemmung“ (Vertiefung): kompetitive und nicht kompetitive Hemmstoffe im
 * Teilchenbild, dazu die Kurve mit Hemmstoff und die Vergleichskurve ohne.
 */
import type { Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, paragraph } from '../../../sim-core/bio';
import { chart, curve, fluidCard, frame, handle, legend, lineIcon, veil, veilField, type EnzView } from './common';
import { apparentKm, apparentVmax, distribute, E_REF, enzymeShares, inhibitedRate, KM, rateAt, type InhibitorKind } from './model';
import { particles, S_MAX } from './scene-amount';
import { siteIcon } from './scene-model';
import { drawCompetitor, drawField, drawSideInhibitor, drawSubstrate, type EnzymeState } from './shapes';
import { POCKET } from './model';

export interface InhibitState {
  kind: InhibitorKind;
  I: number;
  S: number;
  setS: (S: number) => void;
}

export function drawInhibit(v: EnzView, r: Rect, s: InhibitState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * 0.38) } : { x: pad, y: pad, w: Math.round(full * 0.47), h: H };
  const plot: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.38) } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: Math.round((H - gap) * 0.64) };
  const info: Rect = { x: plot.x, y: plot.y + plot.h + gap, w: plot.w, h: r.h - pad - plot.y - plot.h - gap };
  const on = s.kind !== 'ohne' && s.I > 0;
  const q = enzymeShares(s.S, s.kind, s.I);
  const [w, b, both, fr] = distribute([q.working, q.blocked, q.both, q.free], E_REF) as [number, number, number, number];
  const states: EnzymeState[] = [...Array<EnzymeState>(w).fill('working'), ...Array<EnzymeState>(fr).fill('free'), ...Array<EnzymeState>(b).fill('blocked'), ...Array<EnzymeState>(both).fill('both')];
  const red = v.th.series[1]!;
  const blue = v.th.series[0]!;

  fluidCard(v, left, () => {
    const items = [
      { text: v.tr('lgSite'), icon: (x: number, y: number) => siteIcon(v, x, y) },
      { text: v.tr('lgSub'), icon: (x: number, y: number) => drawSubstrate(v, POCKET, x, y, 4.6) },
    ];
    if (s.kind !== 'ohne') items.push({ text: v.tr('lgInh'), icon: (x, y) => (s.kind === 'komp' ? drawCompetitor(v, x, y, 4.6) : drawSideInhibitor(v, x, y, 34)) });
    const lh = legend(v, items, left.x + inner, left.y + 8, left.w - 2 * inner);
    const area: Rect = { x: left.x + 8, y: left.y + lh + 10, w: left.w - 16, h: left.h - lh - 18 };
    const max = Math.round((area.w * area.h) / 1900);
    drawField(v, area, { states, speed: v.hide ? 0 : 0.15 + 1.6 * q.working, substrate: Math.min(particles(s.S), max), inhibitor: on ? Math.min(Math.round(particles(s.I) * 1.6), Math.round(max * 0.5)) : 0, kind: s.kind, hide: v.hide });
    if (v.hide) veilField(v, area.x + area.w / 2, area.y + area.h / 2, Math.min(70, area.h * 0.3));
  });

  const rate = inhibitedRate(s.S, s.kind, s.I);
  const items = [
    { text: v.tr('iWithout'), icon: lineIcon(v, blue, [5, 4]) },
    { text: v.tr('iWith'), icon: lineIcon(v, red) },
  ];
  const lh = legend(v, items, plot.x + inner, 0, plot.w - 2 * inner, false);
  const a = chart(v, plot, {
    title: v.tr('iChart'),
    short: v.tr('iChartShort'),
    accent: red,
    x1: S_MAX,
    y1: 108,
    xTicks: f.narrow ? [0, 4, 8, 12, 16, 20] : [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: v.tr('axS'),
    yLabel: v.tr('axVmax'),
    extraTop: lh,
  });
  legend(v, items, plot.x + inner, plot.y + 38, plot.w - 2 * inner);
  if (v.hide) {
    handle(v, a, s.S, null, red);
    veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 16 }, v.tr('hiddenCurve'));
  } else {
    curve(v, a, S_MAX, (x) => rateAt(x), blue, { dash: [7, 5], width: 2.2 });
    curve(v, a, S_MAX, (x) => inhibitedRate(x, s.kind, s.I), on ? red : blue, { width: 3, fill: true });
    handle(v, a, s.S, rate, on ? red : blue);
  }
  v.grab('kurve', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 26 }, (px) => s.setS(a.invX(px)));

  card(v, info, red);
  clipTo(v, info, () => {
    const n = (x: number): string => v.fmt.num(x, 1);
    const head = v.hide ? v.tr('aHeadHidden', { S: n(s.S) }) : on ? v.tr('iHead', { v: n(rate), o: n(rateAt(s.S)) }) : v.tr('aHead', { S: n(s.S), v: n(rate) });
    const y = cardTitle(v, info, head, red, on && !v.hide ? v.tr('iHeadShort', { v: n(rate), o: n(rateAt(s.S)) }) : undefined);
    const text = v.hide
      ? v.tr('iHidden')
      : !on
        ? v.tr('iNone')
        : s.kind === 'komp'
          ? `${v.tr('iKomp')} ${v.tr('iKompNum', { k: n(apparentKm(s.kind, s.I)), k0: n(KM) })}`
          : `${v.tr('iNicht')} ${v.tr('iNichtNum', { m: n(apparentVmax(s.kind, s.I)), k: n(KM) })}`;
    paragraph(v, text, info.x + inner, y, info.w - 2 * inner, { size: 13.5, maxH: info.y + info.h - y - 6 });
  });
}
