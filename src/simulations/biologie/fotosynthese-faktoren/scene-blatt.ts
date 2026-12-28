/**
 * Ansichten „Licht“, „CO₂“ und „Temperatur“: ein Blatt mit Pfeilen für Aufnahme und
 * Abgabe von CO₂, daneben die Kurve mit ziehbarem Punkt.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, fit, frame, handle, label, legend, lineIcon, measure, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { drawThermometer } from '../../../sim-core/chem';
import { gross, LEAVES, lightCompensation, net, respiration, co2Factor, tempFactor, type Conditions, type LeafId } from './model';
import { drawLeaf, drawSection, drawSky, factorColor, fatArrow, hash, molecule, tag } from './shapes';

export interface LeafState extends Conditions {
  leaf: LeafId;
  /** einfache Darstellung mit Worten statt Einheiten */
  easy: boolean;
  /** schwaches Licht vergrößert */
  zoom: boolean;
  set: (key: 'I' | 'C' | 'T', value: number) => void;
}

export const I_MAX = 2000;
export const C_MAX = 1200;
export const T_MAX = 45;

const word = (v: PanelView, x: number, max: number): string => v.tr(x < 0.02 * max ? 'wNone' : x < 0.33 * max ? 'wWeak' : x < 0.67 * max ? 'wMedium' : 'wStrong');

/** Blatt im Licht mit Gasaustausch und Thermometer */
export function leafScene(v: PanelView, r: Rect, s: Conditions & { leaf: LeafId; easy: boolean }, section: boolean): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  const flat = r.w > r.h * 1.15;
  const R = Math.min(30, r.h * 0.13, r.w * 0.09);
  const sx = r.x + R + 20;
  const sy = r.y + R + 14;
  const light = Math.min(1, s.I / I_MAX);
  drawSky(v, r, light, sx, sy, R);
  const base = flat ? Math.min(r.w * 0.5, r.h * 0.78) : r.w * 0.78;
  const lw = base * (s.leaf === 'schatten' ? 1.16 : 1);
  const lx = r.x + r.w * (flat ? (section ? 0.4 : 0.44) : 0.48);
  const ly = r.y + r.h * (flat ? 0.42 : section ? 0.57 : 0.5);
  // Lichtstrahlen
  if (s.I > 0) {
    g.strokeStyle = withAlpha('#ffd257', 0.25 + 0.55 * Math.sqrt(light));
    g.lineWidth = 1 + 3 * Math.sqrt(light);
    g.setLineDash([9, 7]);
    g.lineDashOffset = v.still ? 0 : -v.time * 34;
    for (const k of [-0.24, 0, 0.24]) {
      const ex = lx + k * lw * 0.7;
      const ey = ly - lw * 0.16 - k * lw * 0.32;
      const d = Math.hypot(ex - sx, ey - sy);
      if (d < R + 14) continue;
      g.beginPath();
      g.moveTo(sx + ((ex - sx) / d) * (R + 5), sy + ((ey - sy) / d) * (R + 5));
      g.lineTo(ex, ey);
      g.stroke();
    }
    g.setLineDash([]);
  }
  // CO₂ der Luft: je mehr ppm, desto mehr Teilchen
  const n = Math.round(s.C / 50);
  for (let i = 0; i < n; i++) {
    const wob = v.still ? 0 : v.time * 0.25;
    const x = r.x + 10 + ((hash(i + 1) * 1.7 + wob * 0.03 * (i % 2 ? 1 : -1) + 5) % 1) * (r.w - 20);
    const y = r.y + r.h * (0.28 + 0.68 * hash(i + 200)) + Math.sin(wob * 2 + i) * 4;
    molecule(v, 'co2', x, y, 3.2, i + wob, 0.55);
  }
  drawLeaf(v, lx, ly, lw, s.leaf, light);
  // Pfeile an der Blattunterseite: Dicke = Menge
  const up = gross(s, s.leaf);
  const out = respiration(s.T, s.leaf);
  const bottom = r.y + r.h - 22;
  const top = Math.min(ly + lw * 0.2, bottom - 34);
  const thick = (q: number) => (v.hide ? 12 : 3 + Math.min(34, q * 1.15));
  const cIn = v.th.series[2]!;
  const cOut = v.th.series[1]!;
  const xIn = lx - lw * 0.24;
  const xOut = lx + lw * 0.26;
  if (v.hide || up > 0.02) fatArrow(v, xIn, bottom - 12, xIn, top - 4, thick(up), cIn);
  fatArrow(v, xOut, top - 8, xOut, bottom - 12, thick(out), cOut);
  const flow = (x: number, dir: number, speed: number, seed: number) => {
    for (let i = 0; i < 3; i++) {
      const p = (hash(seed + i) + (v.still ? 0.2 * i : v.time * speed + i / 3)) % 1;
      const y = dir > 0 ? bottom - 14 - p * (bottom - top - 16) : top + p * (bottom - top - 18);
      molecule(v, 'co2', x, y, 4, i * 0.8, Math.sin(Math.PI * p));
    }
  };
  if (v.hide || up > 0.02) flow(xIn, 1, v.hide ? 0.3 : 0.12 + up * 0.035, 7);
  flow(xOut, -1, v.hide ? 0.3 : 0.12 + out * 0.035, 17);
  const txt = (key: string, q: number) => (v.hide ? `${v.tr(key)}: ?` : s.easy ? v.tr(key) : `${v.tr(key)}: ${v.fmt.num(q, 1)}`);
  const half = r.w / 2 - 14;
  const t1 = txt('lIn', up);
  const t2 = txt('lOut', out);
  const z1 = fit(v, t1, 13, half - 16, 650);
  const z2 = fit(v, t2, 13, half - 16, 650);
  const w1 = measure(v, t1, z1, 650);
  const w2 = measure(v, t2, z2, 650);
  tag(v, t1, Math.max(r.x + 8 + (w1 + 14) / 2, Math.min(xIn, r.x + r.w / 2 - 4 - (w1 + 14) / 2)), bottom, z1, { align: 'center', width: w1 });
  tag(v, t2, Math.min(r.x + r.w - 8 - (w2 + 14) / 2, Math.max(xOut, r.x + r.w / 2 + 4 + (w2 + 14) / 2)), bottom, z2, { align: 'center', width: w2 });
  // Thermometer am Rand
  const tx = r.x + r.w - 24;
  const tTop = section ? ly - lw * 0.12 : r.y + 16;
  const tBot = Math.max(tTop + 60, Math.min(bottom - 40, tTop + 130));
  if (!(section && flat)) {
    drawThermometer(g, { x: tx, top: tTop, bottom: tBot, theme: v.th, lang: v.lang, value: s.T, min: -5, max: 50, scale: false });
    const tt = `${v.fmt.num(s.T, 0)} °C`;
    const tw = measure(v, tt, 12.5, 650);
    tag(v, tt, r.x + r.w - 8, tBot + 14, 12.5, { align: 'right', width: tw });
  }
  if (section) {
    const zr = flat ? Math.min(r.h * 0.33, r.w * 0.17) : Math.min(r.w * 0.25, r.h * 0.17);
    const zx = r.x + r.w - zr - 12;
    const zy = r.y + zr + 12;
    drawSection(v, zx, zy, zr, s.leaf);
    const cap = v.tr(s.leaf === 'sonne' ? 'secSun' : 'secShade');
    const cz = fit(v, cap, 12, zr * 2 + 10, 650);
    const cw = measure(v, cap, cz, 650);
    tag(v, cap, Math.min(zx, r.x + r.w - 6 - (cw + 14) / 2), zy + zr + 13, cz, { align: 'center', width: cw });
  }
  g.restore();
}

/** Aufteilung: Blatt links (oder oben), Diagramm, Erklärung */
export function threeCards(r: Rect, share: readonly [number, number] = [0.36, 0.4]): { f: ReturnType<typeof frame>; left: Rect; plot: Rect; info: Rect } {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * share[0]) } : { x: pad, y: pad, w: Math.round(full * 0.4), h: H };
  const plot: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: Math.round((H - 2 * gap) * share[1]) } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: Math.round((H - gap) * 0.76) };
  const info: Rect = { x: plot.x, y: plot.y + plot.h + gap, w: plot.w, h: r.h - pad - plot.y - plot.h - gap };
  return { f, left, plot, info };
}

export function netText(v: PanelView, s: LeafState): string {
  const x = net(s, s.leaf);
  if (v.hide) return v.tr('hHidden');
  if (s.easy) return v.tr(Math.abs(x) < 0.15 ? 'hEven' : x < 0 ? 'hLoss' : x < 0.33 * LEAVES[s.leaf].pMax ? 'hLittle' : x < 0.7 * LEAVES[s.leaf].pMax ? 'hSome' : 'hMuch');
  return v.tr('hNet', { n: v.fmt.num(x, 1) });
}

export function drawLight(v: PanelView, r: Rect, s: LeafState): void {
  const { f, left, plot, info } = threeCards(r);
  leafScene(v, left, s, true);
  const max = s.zoom ? 200 : I_MAX;
  const c = { sonne: v.th.series[3]!, schatten: v.th.series[2]! };
  const a = chart(v, plot, {
    title: v.tr('iTitle'),
    short: v.tr('iShort'),
    accent: factorColor(v, 'I'),
    x1: max,
    y0: s.zoom ? -2 : -5,
    y1: s.zoom ? 8 : 25,
    xTicks: s.easy ? [max / 6, max / 2, (5 * max) / 6] : s.zoom ? [0, 50, 100, 150, 200] : [0, 500, 1000, 1500, 2000],
    xText: s.easy ? (x) => word(v, x, max) : undefined,
    yTicks: s.easy ? [0] : s.zoom ? [-2, 0, 2, 4, 6, 8] : [-5, 0, 5, 10, 15, 20, 25],
    xLabel: v.tr(s.easy ? 'axIEasy' : 'axI'),
    yLabel: v.tr(s.easy ? 'axNetEasy' : 'axNet'),
    extraTop: 22,
  });
  const other: LeafId = s.leaf === 'sonne' ? 'schatten' : 'sonne';
  legend(
    v,
    [
      { text: v.tr('leafSun'), icon: lineIcon(v, c.sonne, s.leaf === 'sonne' ? [] : [6, 4]) },
      { text: v.tr('leafShade'), icon: lineIcon(v, c.schatten, s.leaf === 'schatten' ? [] : [6, 4]) },
    ],
    plot.x + f.inner,
    plot.y + 38,
    plot.w - 2 * f.inner,
  );
  const I = Math.min(s.I, max);
  if (v.hide) hiddenPlot(v, a, I);
  else {
    const at = (leaf: LeafId) => (x: number) => net({ ...s, I: x }, leaf);
    curve(v, a, max, at(other), c[other], { width: 2, dash: [7, 5] });
    curve(v, a, max, at(s.leaf), c[s.leaf], { width: 3 });
    const comp = lightCompensation(s.C, s.T, s.leaf);
    if (comp !== null && comp < max) compMark(v, a.X(comp), a.Y(0), s.zoom && a.bottom - a.Y(0) > 26 ? v.tr('compFull') : '', a.right);
    handle(v, a, I, net({ ...s, I }, s.leaf), v.th.series[1]!);
  }
  grabPlot(v, a, (x) => s.set('I', x));
  const comp = lightCompensation(s.C, s.T, s.leaf);
  const near = comp !== null && Math.abs(s.I - comp) <= Math.max(3, comp * 0.12);
  const pm = LEAVES[s.leaf].pMax * co2Factor(s.C) * tempFactor(s.T);
  const share = pm > 0 ? gross(s, s.leaf) / pm : 1;
  const key = s.I === 0 ? 'iDark' : near ? 'iComp' : comp === null || s.I < comp ? 'iBelow' : share > 0.9 ? 'iFull' : 'iRise';
  const extra = comp !== null && !s.easy && !near ? ` ${v.tr('iCompAt', { x: v.fmt.num(comp, 0) })}` : '';
  infoCard(v, info, f.inner, netText(v, s), v.hide ? v.tr('iHidden') : v.tr(key) + extra);
}

export function drawCo2(v: PanelView, r: Rect, s: LeafState): void {
  const { f, left, plot, info } = threeCards(r);
  leafScene(v, left, s, false);
  const weak = 100;
  const strong = 1500;
  const col = factorColor(v, 'C');
  const items = [
    { text: v.tr('cOwn'), icon: lineIcon(v, col) },
    { text: v.tr('cStrong'), icon: lineIcon(v, v.th.series[3]!, [6, 4]) },
    { text: v.tr('cWeak'), icon: lineIcon(v, v.th.muted, [6, 4]) },
  ];
  const lh = legend(v, items, plot.x + f.inner, plot.y + 38, plot.w - 2 * f.inner, false);
  const a = chart(v, plot, {
    title: v.tr('cTitle'),
    short: v.tr('cShort'),
    accent: col,
    x1: C_MAX,
    y0: -5,
    y1: 30,
    xTicks: s.easy ? [C_MAX / 6, C_MAX / 2, (5 * C_MAX) / 6] : [0, 200, 400, 600, 800, 1000, 1200],
    xText: s.easy ? (x) => v.tr(x < 400 ? 'wLow' : x < 800 ? 'wMid' : 'wHigh') : undefined,
    yTicks: s.easy ? [0] : [-5, 0, 5, 10, 15, 20, 25, 30],
    xLabel: v.tr(s.easy ? 'axCEasy' : 'axC'),
    yLabel: v.tr(s.easy ? 'axNetEasy' : 'axNet'),
    extraTop: lh + 2,
  });
  legend(v, items, plot.x + f.inner, plot.y + 38, plot.w - 2 * f.inner);
  if (v.hide) hiddenPlot(v, a, s.C);
  else {
    const at = (I: number) => (x: number) => net({ ...s, C: x, I }, s.leaf);
    curve(v, a, C_MAX, at(strong), v.th.series[3]!, { width: 2, dash: [7, 5] });
    curve(v, a, C_MAX, at(weak), v.th.muted, { width: 2, dash: [7, 5] });
    curve(v, a, C_MAX, at(s.I), col, { width: 3 });
    // Luft heute
    const g = v.g;
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.8);
    g.setLineDash([2, 4]);
    g.beginPath();
    g.moveTo(a.X(420), a.top + 14);
    g.lineTo(a.X(420), a.bottom);
    g.stroke();
    g.restore();
    label(v, v.tr('cAir'), a.X(420), a.top + 5, { size: 12, align: 'center', color: v.th.muted, halo: true });
    handle(v, a, s.C, net(s, s.leaf), v.th.series[1]!);
  }
  grabPlot(v, a, (x) => s.set('C', x));
  const more = net({ ...s, C: s.C + 200 }, s.leaf) - net(s, s.leaf);
  const key = s.C <= 50 ? 'cNone' : tempFactor(s.T) === 0 ? 'tooExtreme' : s.I === 0 ? 'cDark' : more < 0.6 ? 'cLightLimits' : 'cHelps';
  infoCard(v, info, f.inner, netText(v, s), v.hide ? v.tr('cHidden') : v.tr(key) + (s.easy || key === 'cNone' || key === 'tooExtreme' || key === 'cDark' ? '' : ` ${v.tr('cMore', { d: v.fmt.num(more, 1) })}`));
}

export function drawTemperature(v: PanelView, r: Rect, s: LeafState): void {
  const { f, left, plot, info } = threeCards(r);
  leafScene(v, left, s, false);
  const col = { net: v.th.series[1]!, gross: v.th.series[2]!, resp: v.th.series[4]! };
  const a = chart(v, plot, {
    title: v.tr('tTitle'),
    short: v.tr('tShort'),
    accent: factorColor(v, 'T'),
    x1: T_MAX,
    y0: -6,
    y1: 24,
    xTicks: [0, 10, 20, 30, 40],
    yTicks: s.easy ? [0] : [-6, 0, 6, 12, 18, 24],
    xLabel: v.tr('axT'),
    yLabel: v.tr(s.easy ? 'axNetEasy' : 'axCO2'),
    extraTop: s.easy ? 0 : 22,
  });
  if (!s.easy)
    legend(
      v,
      [
        { text: v.tr('tGross'), icon: lineIcon(v, col.gross, [6, 4]) },
        { text: v.tr('tResp'), icon: lineIcon(v, col.resp, [2, 4]) },
        { text: v.tr('tNet'), icon: lineIcon(v, col.net) },
      ],
      plot.x + f.inner,
      plot.y + 38,
      plot.w - 2 * f.inner,
    );
  if (v.hide) hiddenPlot(v, a, s.T);
  else {
    if (!s.easy) {
      curve(v, a, T_MAX, (x) => gross({ ...s, T: x }, s.leaf), col.gross, { width: 2, dash: [7, 5] });
      curve(v, a, T_MAX, (x) => respiration(x, s.leaf), col.resp, { width: 2.4, dash: [2, 4] });
    }
    curve(v, a, T_MAX, (x) => net({ ...s, T: x }, s.leaf), col.net, { width: 3 });
    handle(v, a, s.T, net(s, s.leaf), v.th.series[0]!);
  }
  grabPlot(v, a, (x) => s.set('T', x));
  const opt = optimumT(s);
  const key = tempFactor(s.T) === 0 ? 'tooExtreme' : s.I === 0 ? 'tDark' : s.I < 200 ? 'tWeak' : s.T < opt - 4 ? 'tCold' : s.T <= opt + 4 ? 'tBest' : 'tHot';
  infoCard(v, info, f.inner, netText(v, s), v.hide ? v.tr('tHidden') : v.tr(key) + (s.easy || s.I === 0 ? '' : ` ${v.tr('tOpt', { t: v.fmt.num(opt, 0) })}`));
}

/** Temperatur mit der höchsten Nettofotosynthese (ganze °C) */
export function optimumT(s: Conditions & { leaf?: LeafId }): number {
  let best = 0;
  for (let t = 0; t <= T_MAX; t++) if (net({ ...s, T: t }, s.leaf) > net({ ...s, T: best }, s.leaf)) best = t;
  return best;
}

type Ax = ReturnType<typeof chart>;

function hiddenPlot(v: PanelView, a: Ax, x: number): void {
  handle(v, a, x, null, v.th.series[1]!);
  veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 16 }, v.tr('hiddenCurve'));
}

function grabPlot(v: PanelView, a: Ax, move: (x: number) => void): void {
  v.grab('kurve', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 26 }, (px) => move(a.invX(px)));
}

function compMark(v: PanelView, x: number, y: number, text: string, right: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, y, 5.5, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  if (text) label(v, text, Math.min(x + 10, right - measure(v, text, 12.5, 650)), y + 16, { size: 12.5, weight: 650, color: v.th.series[4], halo: true });
}

export function infoCard(v: PanelView, r: Rect, inner: number, head: string, text: string): void {
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, head, v.th.series[2]!);
    paragraph(v, text, r.x + inner, y, r.w - 2 * inner, { size: 13.5, maxH: r.y + r.h - y - 6 });
  });
}
