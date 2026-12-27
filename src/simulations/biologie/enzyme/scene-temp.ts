/**
 * Ansicht „Temperatur“: Reagenzglas mit Enzymlösung im Wasserbad, Ausschnitt mit
 * gefalteten und entfalteten Enzymen, Temperaturkurve mit ziehbarem Punkt.
 */
import { roundRect, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, clipTo, label, measure, paragraph } from '../../../sim-core/bio';
import { drawLabBench, drawTestTube, drawThermometer, mixColor } from '../../../sim-core/chem';
import { chart, curve, frame, handle, legend, lineIcon, veil, veilField, type EnzView } from './common';
import { drawEgg, drawWaterBath } from './lab';
import { distribute, foldedShare, tempFactor, tempPercent, type Pretreat } from './model';
import { drawFieldZoom, type EnzymeState } from './shapes';

export interface TempState {
  T: number;
  pre: Pretreat;
  setT: (T: number) => void;
}

export const T_MAX = 80;
const N = 8;

/** Karte mit Labortisch als Hintergrund; `edge` = Höhe der Tischkante als Anteil */
export function benchCard(v: EnzView, r: Rect, edge: number, draw: (floor: number) => void): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  drawLabBench(g, { x: r.x, y: r.y, w: r.w, h: r.h, top: r.y + r.h * edge, theme: v.th, image: v.image('bench') });
  draw(r.y + r.h * edge);
  g.restore();
}

export function tempWords(v: EnzView, s: { T: number; pre: Pretreat }): string {
  const folded = foldedShare(s.T, s.pre);
  if (s.pre === 'heiss') return v.tr('tHeated');
  if (folded < 0.12) return v.tr('tGone');
  if (folded < 0.75) return v.tr('tPart');
  const base = s.T <= 8 ? v.tr('tCold') : s.T < 42 ? v.tr('tRising') : v.tr('tTop');
  return s.pre === 'kalt' ? `${v.tr('tChilled')} ${base}` : base;
}

export function drawTemp(v: EnzView, r: Rect, s: TempState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * 0.37) } : { x: pad, y: pad, w: Math.round(full * 0.42), h: H };
  const plot: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.36) } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: Math.round((H - gap) * 0.62) };
  const info: Rect = { x: plot.x, y: plot.y + plot.h + gap, w: plot.w, h: r.h - pad - plot.y - plot.h - gap };
  const folded = foldedShare(s.T, s.pre);
  const percent = tempPercent(s.T, s.pre);

  benchCard(v, left, f.narrow ? 0.8 : 0.86, (edge) => {
    const g = v.g;
    const floor = edge + (left.y + left.h - edge) * 0.45;
    const bw = f.narrow ? left.w * 0.4 : left.w * 0.8;
    const bh = f.narrow ? left.h * 0.62 : left.h * 0.36;
    const bx = f.narrow ? left.x + 14 : left.x + left.w * 0.1;
    const tubeX = bx + bw * 0.36;
    drawWaterBath(v, bx, floor, bw, bh, s.T, (w) => {
      const th = Math.min((w.bottom - w.top) * 1.75, floor - left.y - 20);
      const milky = mixColor(bioColors(v.th).protein, v.th.dark ? '#d5dce6' : '#ffffff', 0.6);
      drawTestTube(g, { x: tubeX, y: w.bottom - 5, h: th, w: Math.min(24, bw * 0.13), theme: v.th, level: 0.5, liquid: s.pre === 'heiss' || folded < 0.5 ? mixColor(milky, v.th.dark ? '#aab2bd' : '#e9ecef', 0.7) : milky });
      drawThermometer(g, { x: bx + bw * 0.72, top: w.bottom - 6 - th * 1.02, bottom: w.bottom - 6, theme: v.th, lang: v.lang, value: s.T, min: 0, max: 100, scale: false });
    });
    // Ausschnitt mit Enzymen
    const rad = f.narrow ? Math.min(left.h * 0.44, left.w * 0.24) : Math.min(left.w * 0.44, (floor - bh - left.y) * 0.4);
    const zx = f.narrow ? left.x + left.w - rad - 12 : left.x + left.w / 2;
    const zy = f.narrow ? left.y + left.h / 2 : left.y + rad + 14;
    const [un, ok] = distribute([1 - folded, folded], N) as [number, number];
    const busy = Math.min(ok, Math.round(ok * 0.7));
    const states: EnzymeState[] = [...Array<EnzymeState>(busy).fill('working'), ...Array<EnzymeState>(ok - busy).fill('free'), ...Array<EnzymeState>(un).fill('unfolded')];
    drawFieldZoom(v, zx, zy, rad, { states, speed: ok && !v.hide ? 0.12 + 2.1 * (percent / 100) : 0.12, substrate: 9, hide: v.hide }, { x: tubeX, y: floor - bh * 0.5 });
    if (v.hide) veilField(v, zx, zy, rad * 0.62);
  });

  const c = v.th.series[0]!;
  const a = chart(v, plot, {
    title: v.tr('tChart'),
    short: v.tr('tChartShort'),
    accent: c,
    x1: T_MAX,
    y1: 110,
    xTicks: [0, 10, 20, 30, 40, 50, 60, 70, 80],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: v.tr('axT'),
    yLabel: v.tr('axPercent'),
    extraTop: s.pre === 'heiss' && !v.hide ? 20 : 0,
  });
  if (v.hide) {
    handle(v, a, s.T, null, v.th.series[1]!);
    veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 16 }, v.tr('hiddenCurve'));
  } else {
    if (s.pre === 'heiss') {
      legend(v, [{ text: v.tr('tLegend1'), icon: lineIcon(v, c, [5, 4]) }, { text: v.tr('tLegend2'), icon: lineIcon(v, v.th.series[1]!) }], plot.x + inner, plot.y + 38, plot.w - 2 * inner);
      curve(v, a, T_MAX, (x) => tempPercent(x), c, { dash: [6, 5], width: 2 });
      curve(v, a, T_MAX, (x) => tempPercent(x, 'heiss'), v.th.series[1]!);
    } else curve(v, a, T_MAX, (x) => tempPercent(x), c, { fill: true });
    handle(v, a, s.T, percent, v.th.series[1]!);
  }
  v.grab('kurve', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 26 }, (px) => s.setT(a.invX(px)));

  // Erklärung mit Ei als Alltagsvergleich
  card(v, info, v.th.series[1]!);
  clipTo(v, info, () => {
    const eggR = Math.min(f.narrow ? 32 : 42, info.h * 0.34);
    const ex = info.x + info.w - eggR - inner;
    const w = info.w - 2 * inner - 2 * eggR - 14;
    const head = v.hide ? v.tr('tHeadHidden', { T: v.fmt.num(s.T, 0) }) : v.tr('tHead', { T: v.fmt.num(s.T, 0), p: v.fmt.num(percent, 0) });
    const y = cardTitle(v, { ...info, w: info.w - 2 * eggR - 10 }, head, v.th.series[1]!);
    const extra = v.hide || s.pre === 'heiss' || s.T === 20 || tempFactor(s.T, s.pre) < 0.05 ? '' : ` ${v.tr('tFactor', { f: v.fmt.num(tempFactor(s.T, s.pre), 1) })}`;
    paragraph(v, v.hide ? v.tr('tHidden') : tempWords(v, s) + extra, info.x + inner, y, w, { size: 13.5, maxH: info.y + info.h - y - 6 });
    const cooked = folded < 0.5;
    if (!v.hide) {
      const ey = info.y + (info.h - 18) / 2 + 2;
      const cap = v.tr(cooked ? 'eggCooked' : 'eggRaw');
      drawEgg(v, ex, ey, eggR, cooked);
      label(v, cap, Math.min(ex, info.x + info.w - 12 - measure(v, cap, 12) / 2), Math.min(info.y + info.h - 12, ey + eggR + 13), { size: 12, align: 'center', color: v.th.muted });
    }
  });
}
