/**
 * Ansicht „Substratmenge“: besetzte aktive Zentren zählen; daneben die
 * Sättigungskurve mit ziehbarem Punkt.
 */
import type { Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, label, paragraph } from '../../../sim-core/bio';
import { chart, curve, fluidCard, frame, handle, legend, veil, veilField, type EnzView } from './common';
import { distribute, E_REF, KM, rateAt, saturation } from './model';
import { siteIcon } from './scene-model';
import { drawEnzyme, drawField, drawSubstrate, pocketAt, UNIT, type EnzymeState } from './shapes';
import { POCKET } from './model';

export interface AmountState {
  S: number;
  E: number;
  setS: (S: number) => void;
}

export const S_MAX = 20;

/** freie Teilchen im Bild zu einer Konzentration (gleiches Bildvolumen) */
export const particles = (c: number): number => (c <= 0 ? 0 : Math.max(1, Math.round(c * 1.8)));

export function drawAmount(v: EnzView, r: Rect, s: AmountState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * 0.4) } : { x: pad, y: pad, w: Math.round(full * 0.47), h: H };
  const plot: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.37) } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: Math.round((H - gap) * 0.64) };
  const info: Rect = { x: plot.x, y: plot.y + plot.h + gap, w: plot.w, h: r.h - pad - plot.y - plot.h - gap };
  const share = saturation(s.S);
  const [busy, free] = distribute([share, 1 - share], s.E) as [number, number];
  const states: EnzymeState[] = [...Array<EnzymeState>(busy).fill('working'), ...Array<EnzymeState>(free).fill('free')];

  // Leiste zum Zählen: ein Zeichen je Enzym, besetzte zuerst
  const perRow = f.narrow ? Math.min(s.E, 20) : Math.min(s.E, 10);
  const rowsN = Math.ceil(s.E / perRow);
  const cell = Math.min(f.narrow ? 17 : 27, (left.w - 2 * inner) / perRow);
  const barH = v.hide ? 0 : rowsN * (cell + 2) + 26;
  fluidCard(v, left, () => {
    const items = [
      { text: v.tr('lgSite'), icon: (x: number, y: number) => siteIcon(v, x, y) },
      { text: v.tr('lgSub'), icon: (x: number, y: number) => drawSubstrate(v, POCKET, x, y, 4.6) },
    ];
    const lh = legend(v, items, left.x + inner, left.y + 8, left.w - 2 * inner);
    const area: Rect = { x: left.x + 8, y: left.y + lh + 10, w: left.w - 16, h: left.h - lh - barH - 16 };
    drawField(v, area, { states, speed: v.hide ? 0 : 0.15 + (1.6 * share * s.E) / E_REF, substrate: Math.min(particles(s.S), Math.round((area.w * area.h) / 1500)), hide: v.hide });
    if (v.hide) {
      veilField(v, area.x + area.w / 2, area.y + area.h / 2, Math.min(70, area.h * 0.3));
      return;
    }
    const by = left.y + left.h - barH + 4;
    label(v, v.tr('aBusy', { k: v.fmt.num(share * s.E, 1), n: s.E }), left.x + left.w / 2, by + 6, { size: 14, weight: 680, align: 'center' });
    for (let i = 0; i < s.E; i++) {
      const row = Math.floor(i / perRow);
      const x = left.x + left.w / 2 + ((i % perRow) - (perRow - 1) / 2) * cell;
      const y = by + 24 + row * (cell + 2) + cell * 0.3;
      const R = cell * 0.42;
      drawEnzyme(v, x, y, R, { alpha: i < busy ? 1 : 0.45 });
      const p = pocketAt(x, y, R);
      if (i < busy) drawSubstrate(v, POCKET, p.x, p.y, R * UNIT * 1.1);
    }
  });

  const c = v.th.series[2]!;
  const yMax = s.E > E_REF ? 200 : 100;
  const vmax = (100 * s.E) / E_REF;
  const a = chart(v, plot, {
    title: v.tr('aChart'),
    short: v.tr('aChartShort'),
    accent: c,
    x1: S_MAX,
    y1: yMax * 1.08,
    xTicks: f.narrow ? [0, 4, 8, 12, 16, 20] : [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
    yTicks: [0, 0.25, 0.5, 0.75, 1].map((k) => k * yMax),
    xLabel: v.tr('axS'),
    yLabel: v.tr('axVmax'),
  });
  if (v.hide) {
    handle(v, a, s.S, null, v.th.series[3]!);
    veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 16 }, v.tr('hiddenCurve'));
  } else {
    const g = v.g;
    // v_max und K_M als Hilfslinien
    curve(v, a, S_MAX, () => vmax, v.th.muted, { dash: [6, 5], width: 1.6 });
    g.save();
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 1.6;
    g.setLineDash([3, 4]);
    g.beginPath();
    g.moveTo(a.left, a.Y(vmax / 2));
    g.lineTo(a.X(KM), a.Y(vmax / 2));
    g.lineTo(a.X(KM), a.bottom);
    g.stroke();
    g.restore();
    curve(v, a, S_MAX, (x) => rateAt(x, s.E), c, { fill: true, width: 3 });
    // Beschriftung auf freiem Grund: v_max über der Linie rechts, K_M neben dem Lot
    label(v, 'v_max', a.right - 4, a.Y(vmax) - 9, { size: 13, weight: 650, align: 'right', color: v.th.muted });
    handle(v, a, s.S, rateAt(s.S, s.E), v.th.series[3]!);
    if (Math.abs(a.X(s.S) - a.X(KM)) > 6 || s.S === KM) label(v, `K_M = ${v.fmt.num(KM, 0)}`, a.X(KM) + 8, a.bottom - 10, { size: 13, weight: 650, color: v.th.series[4], halo: true });
  }
  v.grab('kurve', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 26 }, (px) => s.setS(a.invX(px)));

  card(v, info, v.th.series[3]!);
  clipTo(v, info, () => {
    const head = v.hide ? v.tr('aHeadHidden', { S: v.fmt.num(s.S, 1) }) : v.tr('aHead', { S: v.fmt.num(s.S, 1), v: v.fmt.num(rateAt(s.S, s.E), 1) });
    const y = cardTitle(v, info, head, v.th.series[3]!);
    const text = v.hide ? v.tr('aHidden') : `${v.tr(s.S <= 0 ? 'aZero' : share < 0.45 ? 'aLow' : share < 0.8 ? 'aMid' : 'aHigh')}${s.E !== E_REF ? ` ${v.tr('aEnz', { n: s.E, v: v.fmt.num(vmax, 0) })}` : ''} ${v.tr('aNote')}`;
    paragraph(v, text, info.x + inner, y, info.w - 2 * inner, { size: 13.5, maxH: info.y + info.h - y - 6 });
  });
}
