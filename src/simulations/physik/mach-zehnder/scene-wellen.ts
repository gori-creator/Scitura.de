/** Ansicht „Wellen“: Wegunterschied und Phase, Überlagerung als Kurven, Zeiger oder Matrizen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, chips, d1Color, d2Color, degrees, dot, frame, line, lowerColor, nm, paragraph, percent, segment, table, text, upperColor, type Message, type Tv, type View } from './common';
import { abs2, amplitudeSteps, extraPath, GLASS_N, outputs, percentParts, phaseDegrees, rad, waves, type C } from './model';
import { axes, bar, curve, legend } from './parts';
import { photos } from './tiles';

export type Darst = 'welle' | 'zeiger' | 'matrix';
export const darstOf = (v: unknown): Darst => (v === 'zeiger' || v === 'matrix' ? v : 'welle');

export interface WellenState {
  darst: Darst;
  /** Wegunterschied in nm. */
  ds: number;
  /** Glasdicke in µm. */
  gd: number;
  /** Wellenlänge in nm. */
  lam: number;
  hidden: boolean;
}

/** Anteile an den Ausgängen als Balken (nur, wenn darunter Platz bleibt). */
function shareBars(v: View, x: number, y: number, w: number, bottom: number, s: WellenState): void {
  if (bottom - y < 48) return;
  const t = wellenValues(s);
  ([
    ['D1', t.d1, t.p1, d1Color(v)],
    ['D2', t.d2, t.p2, d2Color(v)],
  ] as const).forEach(([name, share, p, color], i) => {
    bar(v, { x, y: y + i * 24, w, h: 20 }, name, s.hidden ? 0 : share, s.hidden ? '?' : percent(v, p), color, 34, 62);
  });
}

/** Zahlen der Ansicht; alle Anzeigen bauen auf denselben Werten auf. */
export function wellenValues(s: Pick<WellenState, 'ds' | 'gd' | 'lam'>) {
  const glass = extraPath(0, s.gd);
  const path = extraPath(s.ds, s.gd);
  const deg = phaseDegrees(path, s.lam);
  const phi = rad(deg);
  const out = outputs(phi);
  const [p1 = 0, p2 = 0] = percentParts([out.d1, out.d2]);
  return { glass, path, deg, phi, n: waves(path, s.lam), d1: out.d1, d2: out.d2, p1, p2 };
}

export function wellenMessage(t: Tv, s: WellenState): Message {
  const x = wellenValues(s);
  const base = t.tr('wvBase', { d: nm(t, x.path), n: t.fmt.fixed(x.n, 3), p: degrees(t, x.deg) });
  if (s.hidden) return { tone: 'info', text: `${base} ${t.tr('wvHidden')}` };
  const key = x.d2 < 0.001 ? 'wvD1' : x.d1 < 0.001 ? 'wvD2' : 'wvBoth';
  return { tone: 'info', text: `${base} ${t.tr(key, { a: percent(t, x.p1), b: percent(t, x.p2) })}` };
}

export function drawWellen(v: View, r: Rect, s: WellenState): void {
  const a = frame(v, r, v.tr('tWellen'), wellenMessage(v, s));
  const list = (['welle', 'zeiger', 'matrix'] as const).map((d) => ({ id: `dar-${d}`, label: v.tr(`dar_${d}`), active: s.darst === d }));
  const y = a.y + chips(v, a.x, a.y, a.w, list, 3, 28) + 6;
  const area: Rect = { x: a.x, y, w: a.w, h: a.bottom - y };
  if (s.darst === 'welle') drawCurves(v, area, s);
  else if (s.darst === 'zeiger') drawPhasors(v, area, s);
  else drawMatrices(v, area, s);
  photos(v, a.x, a.photoY, a.w, a.photoBottom, s.darst === 'welle' ? ['seife', 'cd', 'plaettchen', 'glasrohr', 'laser'] : s.darst === 'zeiger' ? ['uhr', 'cd', 'seife', 'plaettchen', 'teiler'] : ['teiler', 'spiegel', 'plaettchen', 'aufbau', 'server']);
}

function valueTable(v: View, x: number, y: number, w: number, s: WellenState, full: boolean): number {
  const t = wellenValues(s);
  const q = (value: string) => (s.hidden ? '?' : value);
  const rows: string[][] = full
    ? [
        [v.tr('rPath'), nm(v, s.ds)],
        [v.tr('rGlass', { n: v.fmt.num(GLASS_N, 2) }), nm(v, t.glass)],
        [v.tr('rTotal'), nm(v, t.path)],
        [v.tr('rWaves'), v.fmt.fixed(t.n, 3)],
        ['Δφ = 360° · Δ/λ', degrees(v, t.deg)],
        ['I₁/I₀ = cos²(Δφ/2)', q(percent(v, t.p1))],
        ['I₂/I₀ = sin²(Δφ/2)', q(percent(v, t.p2))],
        ['I₁ + I₂', q(percent(v, 100))],
      ]
    : [
        ['Δ = Δs + (n − 1) · d', nm(v, t.path)],
        ['Δφ', degrees(v, t.deg)],
        ['I₁ + I₂', q(`${percent(v, t.p1)} + ${percent(v, t.p2)} = ${percent(v, 100)}`)],
      ];
  return table(v, x, y, w, [v.tr('cQuantity'), v.tr('cValue')], rows, { widths: full ? [1.6, 1] : [1, 1.4], rowH: full ? 22 : 19 });
}

function drawCurves(v: View, r: Rect, s: WellenState): void {
  const t = wellenValues(s);
  const wide = !v.compact;
  const pw = wide ? r.w * 0.62 : r.w;
  const tableH = wide ? 0 : 80;
  const legH = wide ? 20 : 36;
  const ph = Math.max(70, (r.h - tableH - legH - 4) / 2);
  const time = v.time * 0.35;
  const wave = (u: number, shift: number, sign: number) => sign * 0.5 * Math.cos(2 * Math.PI * (u - time) + shift);
  ([
    [v.tr('axD1'), d1Color(v), 1],
    [v.tr('axD2'), d2Color(v), -1],
  ] as const).forEach(([head, color, sign], i) => {
    const ax = axes(v, { x: r.x, y: r.y + i * ph, w: pw, h: ph }, [0, 2], [-1.15, 1.15], { xTicks: [0, 0.5, 1, 1.5, 2], yTicks: [-1, 0, 1], head, fx: (u) => `${v.fmt.num(u, 1)} T` });
    curve(v, ax, 0, 2, (u) => wave(u, 0, 1), { color: lowerColor(v), width: 1.6, dash: [6, 4] });
    if (!s.hidden) {
      curve(v, ax, 0, 2, (u) => wave(u, t.phi, sign), { color: upperColor(v), width: 1.6, dash: [2, 3] });
      curve(v, ax, 0, 2, (u) => wave(u, 0, 1) + wave(u, t.phi, sign), { color, width: 3 });
    }
  });
  legend(v, r.x, r.y + 2 * ph + 2, pw, [
    { label: v.tr('lgLower'), color: lowerColor(v), dash: [6, 4] },
    { label: v.tr('lgUpper'), color: upperColor(v), dash: [2, 3] },
    { label: v.tr('lgSum'), color: v.th.text },
  ]);
  if (wide) {
    const x = r.x + pw + 10;
    const h = valueTable(v, x, r.y, r.w - pw - 10, s, true);
    if (r.h - h > 50) paragraph(v, v.tr('wvNote'), x, r.y + h + 6, r.w - pw - 10, { size: 12, color: v.th.muted });
  } else valueTable(v, r.x, r.y + 2 * ph + legH + 2, r.w, s, false);
}

/** Zwei Zeiger der Länge ½ aneinandergesetzt; die Summe ist die Amplitude am Ausgang. */
function phasor(v: View, r: Rect, head: string, phi: number, sign: number, color: string, hidden: boolean): void {
  const R = Math.max(24, Math.min(r.w / 2 - 14, (r.h - 44) / 2));
  const cx = r.x + r.w / 2;
  const cy = r.y + 20 + R;
  line(v, head, cx, r.y + 14, r.w - 6, { size: 13, weight: 700, align: 'center', color });
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.2);
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  segment(v, cx - R, cy, cx + R, cy, withAlpha(v.th.text, 0.25), 1);
  segment(v, cx, cy - R, cx, cy + R, withAlpha(v.th.text, 0.25), 1);
  const x1 = cx + 0.5 * R;
  arrow(v, cx, cy, x1, cy, lowerColor(v), 2.5);
  let value = '?';
  if (!hidden) {
    const x2 = x1 + 0.5 * R * sign * Math.cos(phi);
    const y2 = cy - 0.5 * R * sign * Math.sin(phi);
    arrow(v, x1, cy, x2, y2, upperColor(v), 2.5);
    const len = Math.hypot(0.5 + 0.5 * sign * Math.cos(phi), 0.5 * Math.sin(phi));
    if (len > 0.04) arrow(v, cx, cy, x2, y2, color, 3.5);
    else dot(v, cx, cy, 5, color);
    value = v.fmt.fixed(len, 3);
  }
  text(v, v.tr('phLen', { a: value }), cx, cy + R + 17, { size: 12.5, align: 'center', weight: 700 });
}

function drawPhasors(v: View, r: Rect, s: WellenState): void {
  const t = wellenValues(s);
  const wide = !v.compact;
  const pw = wide ? r.w * 0.64 : r.w;
  const ph = wide ? r.h - 76 : Math.max(130, r.h - 156);
  phasor(v, { x: r.x, y: r.y, w: pw / 2, h: ph }, v.tr('axD1'), t.phi, 1, d1Color(v), s.hidden);
  phasor(v, { x: r.x + pw / 2, y: r.y, w: pw / 2, h: ph }, v.tr('axD2'), t.phi, -1, d2Color(v), s.hidden);
  legend(v, r.x, r.y + ph + 2, pw, [
    { label: v.tr('lgLower'), color: lowerColor(v) },
    { label: v.tr('lgUpper'), color: upperColor(v) },
  ]);
  if (wide) {
    shareBars(v, r.x, r.y + ph + 26, pw, r.y + r.h, s);
    const x = r.x + pw + 10;
    const h = valueTable(v, x, r.y, r.w - pw - 10, s, true);
    if (r.h - h > 50) paragraph(v, v.tr('phNote'), x, r.y + h + 6, r.w - pw - 10, { size: 12, color: v.th.muted });
  } else {
    const h = valueTable(v, r.x, r.y + ph + 22, r.w, s, false);
    shareBars(v, r.x, r.y + ph + 28 + h, r.w, r.y + r.h, s);
  }
}

/** Komplexe Zahl mit zwei Nachkommastellen, z. B. „0,50 − 0,50 i“. */
export function complexText(t: Pick<Tv, 'fmt'>, z: C): string {
  const re = Math.round(z.re * 100) / 100 + 0;
  const im = Math.round(z.im * 100) / 100 + 0;
  if (!im) return t.fmt.fixed(re, 2);
  if (!re) return `${t.fmt.fixed(im, 2)} i`;
  return `${t.fmt.fixed(re, 2)} ${im < 0 ? '−' : '+'} ${t.fmt.fixed(Math.abs(im), 2)} i`;
}

function drawMatrices(v: View, r: Rect, s: WellenState): void {
  const t = wellenValues(s);
  const steps = amplitudeSteps(t.phi);
  const q = (value: string) => (s.hidden ? '?' : value);
  const rows = [
    [v.tr('mStart'), complexText(v, steps.start[0]), complexText(v, steps.start[1])],
    [v.tr('mSplit'), complexText(v, steps.split[0]), complexText(v, steps.split[1])],
    [v.tr('mPhase'), complexText(v, steps.shifted[0]), complexText(v, steps.shifted[1])],
  ];
  let y = r.y;
  line(v, v.tr('mDef'), r.x + 2, y + 14, r.w - 4, { size: 13, weight: 700 });
  line(v, v.tr('mPhaseDef', { p: degrees(v, t.deg) }), r.x + 2, y + 33, r.w - 4, { size: 13 });
  y += 40;
  y += table(v, r.x, y, r.w, [v.tr('mStep'), v.tr('mLower'), v.tr('mUpper')], rows, { widths: [1.3, 1, 1], rowH: 21 }) + 6;
  const end = [
    ['D1', q(complexText(v, steps.end[1])), q(v.fmt.fixed(abs2(steps.end[1]), 3))],
    ['D2', q(complexText(v, steps.end[0])), q(v.fmt.fixed(abs2(steps.end[0]), 3))],
  ];
  y += table(v, r.x, y, r.w, [v.tr('mOut'), v.tr('mAmp'), v.tr('mProb')], end, { widths: [1.1, 1.2, 1], rowH: 21 }) + 6;
  if (r.y + r.h - y > 34) y += paragraph(v, v.tr('mNote'), r.x, y, r.w, { size: 12, color: v.th.muted });
  shareBars(v, r.x, y + 8, r.w, r.y + r.h, s);
}
