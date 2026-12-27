/** Ansichten „Schwelle“, „Refraktärzeit“ und „Reizstärke“: Versuche mit Reizen und ihre Auswertung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, frame, handle, label, legend, lineIcon, paragraph, veil, type Axes, type PanelView } from '../../../sim-core/bio';
import { at, fires, FIRST, frequency, needed, pair, peak, PULSE, secondFires, single, spikes, START, T_AP, T_PAIR, T_TRAIN, train } from './model';
import { level } from './scene-ap';

/** Reizstrom als kleine Kästchen unter der Kurve */
function pulses(v: PanelView, a: Axes, list: readonly (readonly [number, number, number])[]): void {
  const g = v.g;
  for (const [t, dur, I] of list) {
    if (I <= 0) continue;
    const h = 6 + Math.min(20, I * 0.2);
    g.fillStyle = v.th.series[3]!;
    g.fillRect(a.X(t), a.bottom - h, Math.max(4, a.X(t + dur) - a.X(t)), h);
  }
}

function side(v: PanelView, r: Rect, narrow: boolean, ratio = 0.6, phone = 0.4): { left: Rect; right: Rect; low: Rect; f: ReturnType<typeof frame> } {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (narrow) {
    const h1 = Math.round((H - 2 * gap) * phone);
    const h2 = Math.round((H - 2 * gap) * 0.36);
    return { f, left: { x: pad, y: pad, w: full, h: h1 }, right: { x: pad, y: pad + h1 + gap, w: full, h: h2 }, low: { x: pad, y: pad + h1 + h2 + 2 * gap, w: full, h: H - h1 - h2 - 2 * gap } };
  }
  const w1 = Math.round((full - gap) * ratio);
  const h1 = Math.round((H - gap) * 0.62);
  return { f, left: { x: pad, y: pad, w: w1, h: H }, right: { x: pad + w1 + gap, y: pad, w: full - gap - w1, h: h1 }, low: { x: pad + w1 + gap, y: pad + h1 + gap, w: full - gap - w1, h: H - h1 - gap } };
}

function verdict(v: PanelView, r: Rect, inner: number, title: string, text: string, color: string, img?: string): void {
  card(v, r, color);
  clipTo(v, r, () => {
    const pic = img ? v.image(img) : null;
    const y = cardTitle(v, r, title, color);
    const room = r.h - (y - r.y) - 10;
    const iw = pic && r.w > 300 ? Math.min(96, (room * pic.width) / pic.height) : 0;
    paragraph(v, text, r.x + inner, y, r.w - 2 * inner - (iw ? iw + 8 : 0), { size: 13.5, maxH: room });
    if (pic && iw) v.g.drawImage(pic, r.x + r.w - inner - iw + 4, y + (room - (iw * pic.height) / pic.width) / 2, iw, (iw * pic.height) / pic.width);
  });
}

/* ---------- Schwelle ---------- */

export interface ThresholdState {
  reiz: number;
  set: (I: number) => void;
}
const GHOST = [8, 14, 16, 30, 50] as const;

export function drawThreshold(v: PanelView, r: Rect, s: ThresholdState): void {
  const { left, right, low, f } = side(v, r, frame(r).narrow);
  const run = single(s.reiz);
  const yes = fires(run);
  const top = peak(run);
  const c = v.hide ? v.th.series[4]! : yes ? v.th.series[2]! : v.th.series[3]!;
  const items = [
    { text: v.tr('lgNow'), icon: lineIcon(v, v.th.series[1]!) },
    { text: v.tr('lgGhost'), icon: lineIcon(v, withAlpha(v.th.text, 0.35)) },
  ];
  const lh = legend(v, items, left.x + f.inner, left.y + 38, left.w - 2 * f.inner, false);
  const a = chart(v, left, { title: v.tr('thTitle'), short: v.tr('thShort'), accent: v.th.series[1]!, x1: T_AP, y0: -100, y1: 60, xTicks: [0, 2, 4, 6, 8], yTicks: [-80, -40, 0, 40], xLabel: v.tr('axMs'), yLabel: v.tr('axMv'), extraTop: lh });
  legend(v, items, left.x + f.inner, left.y + 38, left.w - 2 * f.inner);
  if (!v.hide) for (const I of GHOST) curve(v, a, T_AP, (t) => at(single(I), t).V, withAlpha(v.th.text, 0.26), { width: 1.6 });
  pulses(v, a, [[START, PULSE, s.reiz]]);
  if (v.hide) veil(v, { x: a.left + 8, y: a.top, w: a.right - a.left - 16, h: a.bottom - a.top - 30 }, v.tr('hiddenCurve'));
  else {
    level(v, a, -52, v.tr('threshold'), v.th.series[4]!);
    curve(v, a, T_AP, (t) => at(run, t).V, v.th.series[1]!, { width: 3.2 });
  }
  // Höhe gegen Reizstärke: eine Stufe, keine Rampe
  const b = chart(v, right, { title: v.tr('peakTitle'), short: v.tr('peakShort'), accent: v.th.series[0]!, x1: 60, y0: -80, y1: 60, xTicks: [0, 20, 40, 60], yTicks: [-80, -40, 0, 40], xLabel: v.tr('axStim'), yLabel: v.tr('axPeak') });
  if (v.hide) veil(v, { x: b.left + 6, y: b.top, w: b.right - b.left - 12, h: b.bottom - b.top - 14 }, v.tr('hiddenCurve'));
  else curve(v, b, 60, (I) => peak(single(Math.round(I * 2) / 2)), v.th.series[0]!, { width: 3 });
  handle(v, b, s.reiz, v.hide ? null : top, v.th.series[1]!);
  v.grab('reiz', { x: b.left - 8, y: b.top - 8, w: b.right - b.left + 16, h: b.bottom - b.top + 26 }, (px) => s.set(Math.max(0, Math.min(60, b.invX(px)))));
  const text = v.hide ? v.tr('thAsk') : yes ? v.tr('thYes', { v: v.fmt.num(top, 0) }) : v.tr(s.reiz === 0 ? 'thZero' : 'thNo', { v: v.fmt.num(top, 0) });
  verdict(v, low, f.inner, v.hide ? v.tr('think') : v.tr(yes ? 'apYes' : 'apNo'), text, c, 'scope');
}

/* ---------- Refraktärzeit ---------- */

export interface RefractoryState {
  ab: number;
  r2: number;
  set: (ab: number, r2: number) => void;
}
export const GAP_MAX = 12;
const GAPS: readonly number[] = [2, 2.1, 2.2, 2.3, 2.5, 2.75, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10, 12];
let border: (readonly [number, number])[] | null = null;
/** Grenzlinie: nötiger zweiter Reiz je Abstand */
const limit = () => (border ??= GAPS.flatMap((g): (readonly [number, number])[] => {
    const n = needed(g, 200);
    return n === null ? [] : [[g, n]];
  }));

export function drawRefractory(v: PanelView, r: Rect, s: RefractoryState): void {
  const { left, right, low, f } = side(v, r, frame(r).narrow, 0.56, 0.36);
  const run = pair(s.ab, s.r2);
  const yes = secondFires(s.ab, s.r2);
  const a = chart(v, left, { title: v.tr('rfTitle'), short: v.tr('rfShort'), accent: v.th.series[1]!, x1: T_PAIR, y0: -100, y1: 60, xTicks: [0, 5, 10, 15, 20], yTicks: [-80, -40, 0, 40], xLabel: v.tr('axMs'), yLabel: v.tr('axMv') });
  pulses(v, a, [
    [START, PULSE, FIRST],
    [START + s.ab, PULSE, s.r2],
  ]);
  if (v.hide) {
    curve(v, a, START + s.ab, (t) => at(run, t).V, v.th.series[1]!, { width: 3 });
    const x = a.X(START + s.ab);
    veil(v, { x, y: a.top, w: a.right - x - 4, h: a.bottom - a.top - 34 }, v.tr('hiddenCurve'));
  } else curve(v, a, T_PAIR, (t) => at(run, t).V, v.th.series[1]!, { width: 3 });
  label(v, '1', a.X(START + PULSE / 2), a.top - 4, { size: 14, weight: 750, align: 'center', color: v.th.series[3], halo: true });
  label(v, '2', a.X(START + s.ab + PULSE / 2), a.top - 4, { size: 14, weight: 750, align: 'center', color: v.th.series[3], halo: true });
  v.grab('zweiter', { x: a.left, y: a.top - 14, w: a.right - a.left, h: a.bottom - a.top + 20 }, (px) => s.set(Math.max(1, Math.min(GAP_MAX, a.invX(px) - START)), s.r2));

  // Feld: Abstand gegen Stärke
  const b = chart(v, right, { title: v.tr('fieldTitle'), short: v.tr('fieldShort'), accent: v.th.series[4]!, x0: 1, x1: GAP_MAX, y1: 120, xTicks: [2, 4, 6, 8, 10, 12], yTicks: [0, 40, 80, 120], xLabel: v.tr('axGap'), yLabel: v.tr('axStim2') });
  const g = v.g;
  if (v.hide) veil(v, { x: b.left + 6, y: b.top, w: b.right - b.left - 12, h: b.bottom - b.top - 14 }, v.tr('hiddenCurve'));
  else {
    const L = limit();
    g.save();
    g.beginPath();
    g.rect(b.left, b.top, b.right - b.left, b.bottom - b.top);
    g.clip();
    g.beginPath();
    g.moveTo(b.X(L[0]![0]), b.top - 40);
    for (const [x, y] of L) g.lineTo(b.X(x), b.Y(y));
    g.lineTo(b.right, b.top - 40);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.28 : 0.18);
    g.fill();
    g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.2 : 0.1);
    g.fillRect(b.left, b.top, b.X(L[0]![0]) - b.left, b.bottom - b.top);
    g.beginPath();
    for (const [x, y] of L) g.lineTo(b.X(x), b.Y(y));
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
    label(v, v.tr('zoneYes'), b.X(8), b.Y(78), { size: 13, weight: 650, align: 'center', color: v.th.series[2] });
    label(v, v.tr('zoneNo'), b.X(2.75), b.Y(9), { size: 13, weight: 650, align: 'center', color: v.th.series[1] });
  }
  handle(v, b, s.ab, s.r2, v.th.series[3]!);
  v.grab('feld', { x: b.left - 8, y: b.top - 8, w: b.right - b.left + 16, h: b.bottom - b.top + 16 }, (px, py) => s.set(Math.max(1, Math.min(GAP_MAX, b.invX(px))), Math.max(0, Math.min(120, ((b.bottom - py) / (b.bottom - b.top)) * 120))));
  const zone = s.ab < limit()[0]![0] ? 'rfAbs' : s.ab < 7 ? (yes ? 'rfRelYes' : 'rfRelNo') : yes ? 'rfFree' : 'rfWeak';
  verdict(v, low, f.inner, v.hide ? v.tr('think') : v.tr(yes ? 'ap2Yes' : 'ap2No'), v.hide ? v.tr('rfAsk') : v.tr(zone), v.hide ? v.th.series[4]! : yes ? v.th.series[2]! : v.th.series[1]!);
}

/* ---------- Reizstärke ---------- */

export interface CodeState {
  I: number;
  set: (I: number) => void;
}
export const I_MAX = 50;
let rate: number[] | null = null;
const rates = () => (rate ??= Array.from({ length: I_MAX + 1 }, (_, i) => frequency(i)));

export function drawCode(v: PanelView, r: Rect, s: CodeState): void {
  const { left, right, low, f } = side(v, r, frame(r).narrow, 0.56, 0.36);
  const run = train(s.I);
  const n = spikes(run).length;
  const hz = rates()[s.I]!;
  const a = chart(v, left, { title: v.tr('cdTitle'), short: v.tr('cdShort'), accent: v.th.series[1]!, x1: T_TRAIN, y0: -100, y1: 60, xTicks: [0, 20, 40, 60], yTicks: [-80, -40, 0, 40], xLabel: v.tr('axMs'), yLabel: v.tr('axMv') });
  pulses(v, a, [[2, T_TRAIN - 2, s.I]]);
  if (v.hide) veil(v, { x: a.left + 8, y: a.top, w: a.right - a.left - 16, h: a.bottom - a.top - 30 }, v.tr('hiddenCurve'));
  else {
    // feine Linie mit allen Spitzen: mehr Punkte als die übliche Kurve
    const g = v.g;
    g.save();
    g.beginPath();
    for (let i = 0; i <= 900; i++) g.lineTo(a.X((i / 900) * T_TRAIN), a.Y(at(run, (i / 900) * T_TRAIN).V));
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2.2;
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
    label(v, v.tr('spikes', { n }), a.right - 2, a.top - 10, { size: 13, weight: 700, align: 'right', color: v.th.series[1], halo: true });
  }
  const b = chart(v, right, { title: v.tr('hzTitle'), short: v.tr('hzShort'), accent: v.th.series[0]!, x1: I_MAX, y1: 320, xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 100, 200, 300], xLabel: v.tr('axStim'), yLabel: v.tr('axHz') });
  if (v.hide) veil(v, { x: b.left + 6, y: b.top, w: b.right - b.left - 12, h: b.bottom - b.top - 14 }, v.tr('hiddenCurve'));
  else curve(v, b, I_MAX, (I) => rates()[Math.round(I)]!, v.th.series[0]!, { width: 3, fill: true });
  handle(v, b, s.I, v.hide ? null : hz, v.th.series[3]!);
  v.grab('dauer', { x: b.left - 8, y: b.top - 8, w: b.right - b.left + 16, h: b.bottom - b.top + 26 }, (px) => s.set(Math.max(0, Math.min(I_MAX, b.invX(px)))));
  verdict(v, low, f.inner, v.hide ? v.tr('think') : hz ? v.tr('cdHz', { f: v.fmt.num(hz, 0) }) : v.tr('cdNone'), v.tr(v.hide ? 'cdAsk' : hz ? 'cdText' : s.I === 0 ? 'thZero' : 'cdLow'), v.hide ? v.th.series[4]! : v.th.series[0]!);
}
