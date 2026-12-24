/** Ansicht „Widerstand und Temperatur“: Metall gegen reinen Halbleiter (logarithmisch) und zwei Messfühler. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, chips, dot, factorText, frame, hotColor, line, wrap, mainColor, segment, sigText, table, type Message, type Tv, type View } from './common';
import { drawnPairs, intrinsicDensity, MATERIALS, metalRatio, ntc, NTC_GAP, pt100, semiRatio, T0, vibration } from './model';
import { chart, hash, legend, plotLine } from './parts';
import { photos, type ImageKey } from './tiles';

export type WMode = 'stoffe' | 'fuehler';

export interface WiderstandState {
  mode: WMode;
  /** Temperatur in K (Stoffe). */
  T: number;
  /** Temperatur in °C (Fühler). */
  theta: number;
  /** Gitterbild statt Tabelle (nur schmal) bzw. zusätzlich (breit). */
  lattice: boolean;
  hidden: boolean;
}

export const T_LO = 200;
export const T_HI = 600;

export function ratios(T: number): { cu: number; ge: number; si: number } {
  return { cu: metalRatio(T), ge: semiRatio(MATERIALS.ge.gap, T), si: semiRatio(MATERIALS.si.gap, T) };
}

export function widerstandMessage(t: Tv, s: WiderstandState): Message {
  if (s.mode === 'fuehler') {
    if (s.hidden) return { tone: 'info', text: t.tr('wFHidden') };
    return { tone: 'info', text: t.tr('wFMsg', { t: t.fmt.num(s.theta, 0), p: sigText(t, pt100(s.theta)), n: sigText(t, ntc(s.theta)) }) };
  }
  if (s.hidden) return { tone: 'info', text: t.tr('wHidden') };
  if (s.T === 300) return { tone: 'info', text: t.tr('wRef') };
  const x = ratios(s.T);
  return {
    tone: s.T > 300 ? 'ok' : 'info',
    text: t.tr(s.T > 300 ? 'wWarm' : 'wCold', { t: t.fmt.num(s.T, 0), cu: sigText(t, x.cu, 3), si: factorText(t, x.si) }),
  };
}

/** Gitter mit schwingenden Atomrümpfen und wandernden Elektronen. */
function latticeBox(v: View, r: Rect, label: string, electrons: number, T: number, note: string): void {
  box(v, r);
  line(v, label, r.x + r.w / 2, r.y + 15, r.w - 8, { size: 13, weight: 700, align: 'center' });
  const top = r.y + 22;
  const notes = wrap(v, note, r.w - 8, 12).slice(0, 2);
  const bottom = r.y + r.h - 8 - notes.length * 14;
  const cols = r.w < 200 ? 4 : 5;
  const rows = r.h < 100 ? 2 : 3;
  const amp = 1.2 + 2.6 * vibration(T);
  const g = v.g;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const bx = r.x + ((i + 0.5) / cols) * r.w;
      const by = top + ((j + 0.5) / rows) * (bottom - top);
      const k = j * cols + i;
      const dx = Math.sin(v.time * 14 + k * 2.1) * amp;
      const dy = Math.cos(v.time * 12 + k * 1.3) * amp;
      g.save();
      g.strokeStyle = withAlpha(v.th.text, 0.25);
      g.beginPath();
      g.arc(bx, by, amp + 6, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      dot(v, bx + dx, by + dy, r.w < 200 ? 4 : 5.5, withAlpha(v.th.text, 0.5));
    }
  for (let k = 0; k < electrons; k++) {
    const u = (hash(k + 1) + v.time * 0.12 * (1 + hash(k + 9)) / (0.5 + vibration(T))) % 1;
    const y = top + 4 + hash(k + 21) * (bottom - top - 8) + Math.sin(v.time * 8 + k) * amp;
    dot(v, r.x + 6 + u * (r.w - 12), Math.max(top, Math.min(bottom, y)), 2.8, mainColor(v));
  }
  notes.forEach((ln, k) => line(v, ln, r.x + r.w / 2, r.y + r.h - 7 - (notes.length - 1 - k) * 14, r.w - 8, { size: 12, align: 'center', color: v.th.muted }));
}

function stoffeChart(v: View, r: Rect, s: WiderstandState): void {
  const items = [
    { label: v.tr('wCu'), color: mainColor(v) },
    { label: v.tr('wGe'), color: v.th.series[4]!, dash: [7, 4] },
    { label: v.tr('wSi'), color: hotColor(v), dash: [2, 4] },
  ];
  const lh = legend(v, r.x + 4, r.y, r.w - 8, items);
  const ax = chart(v, { x: r.x, y: r.y + lh, w: r.w, h: r.h - lh }, {
    x: [T_LO, T_HI],
    y: [-5, 5],
    xTicks: [200, 300, 400, 500, 600],
    yTicks: [-4, -2, 0, 2, 4],
    xLabel: v.tr('tAxis'),
    yLabel: v.tr('rAxis'),
    decades: true,
  });
  plotLine(v, ax, T_LO, T_HI, (t) => Math.log10(metalRatio(t)), mainColor(v), 3);
  plotLine(v, ax, T_LO, T_HI, (t) => Math.log10(semiRatio(MATERIALS.ge.gap, t)), v.th.series[4]!, 2.6, [7, 4]);
  plotLine(v, ax, T_LO, T_HI, (t) => Math.log10(semiRatio(MATERIALS.si.gap, t)), hotColor(v), 2.6, [2, 4]);
  segment(v, ax.x(s.T), ax.area.y, ax.x(s.T), ax.area.y + ax.area.h, v.th.text, 1.2, [5, 4]);
  if (!s.hidden) {
    const x = ratios(s.T);
    dot(v, ax.x(s.T), ax.y(Math.log10(x.cu)), 4.5, mainColor(v));
    dot(v, ax.x(s.T), ax.y(Math.max(-5, Math.min(5, Math.log10(x.ge)))), 4.5, v.th.series[4]!);
    dot(v, ax.x(s.T), ax.y(Math.max(-5, Math.min(5, Math.log10(x.si)))), 4.5, hotColor(v));
  }
}

function fuehlerChart(v: View, r: Rect, s: WiderstandState): void {
  const items = [
    { label: 'Pt100', color: mainColor(v) },
    { label: v.tr('wNtc'), color: hotColor(v), dash: [7, 4] },
  ];
  const lh = legend(v, r.x + 4, r.y, r.w - 8, items);
  const ax = chart(v, { x: r.x, y: r.y + lh, w: r.w, h: r.h - lh }, {
    x: [0, 200],
    y: [1, 5],
    xTicks: [0, 50, 100, 150, 200],
    yTicks: [1, 2, 3, 4, 5],
    xLabel: v.tr('thAxis'),
    yLabel: v.tr('rOhmAxis'),
    decades: true,
  });
  plotLine(v, ax, 0, 200, (t) => Math.log10(pt100(t)), mainColor(v), 3);
  plotLine(v, ax, 0, 200, (t) => Math.log10(ntc(t)), hotColor(v), 2.6, [7, 4]);
  segment(v, ax.x(s.theta), ax.area.y, ax.x(s.theta), ax.area.y + ax.area.h, v.th.text, 1.2, [5, 4]);
  if (!s.hidden) {
    dot(v, ax.x(s.theta), ax.y(Math.log10(pt100(s.theta))), 4.5, mainColor(v));
    dot(v, ax.x(s.theta), ax.y(Math.log10(ntc(s.theta))), 4.5, hotColor(v));
  }
}

function stoffeRows(v: View, s: WiderstandState): string[][] {
  const x = ratios(s.T);
  const show = (f: number) => (s.hidden ? '?' : factorText(v, f));
  return [
    [v.tr('wCu'), show(x.cu)],
    [v.tr('wGe'), show(x.ge)],
    [v.tr('wSi'), show(x.si)],
  ];
}

export function drawWiderstand(v: View, r: Rect, s: WiderstandState): void {
  const a = frame(v, r, v.tr('tWid'), widerstandMessage(v, s));
  let y = a.y + chips(v, a.x, a.y, a.w, (['stoffe', 'fuehler'] as const).map((m) => ({ id: `wm-${m}`, label: v.tr(`wm_${m}`), active: s.mode === m })), 2, 28) + 6;
  const wide = !v.compact;
  const h = a.bottom - y;
  const rowH = 20;
  const tableH = rowH * 4 + 3;
  const chartW = wide ? a.w * 0.6 : a.w;
  const chartH = wide ? h : h - tableH - 6;
  const cr: Rect = { x: a.x, y, w: chartW, h: chartH };
  const rows: string[][] =
    s.mode === 'stoffe'
      ? stoffeRows(v, s)
      : [
          [v.tr('rTheta'), `${v.fmt.num(s.theta, 0)} °C = ${v.fmt.num(Math.round(s.theta + T0), 0)} K`],
          ['Pt100', s.hidden ? '?' : `${sigText(v, pt100(s.theta))} Ω`],
          [v.tr('wNtc'), s.hidden ? '?' : `${sigText(v, ntc(s.theta))} Ω`],
        ];
  const head = s.mode === 'stoffe' ? [v.tr('wStoff'), v.tr('wRatio')] : [v.tr('lQty'), v.tr('lValue')];
  if (s.mode === 'stoffe') stoffeChart(v, cr, s);
  else fuehlerChart(v, cr, s);
  const tx = wide ? a.x + chartW + 8 : a.x;
  const tw = wide ? a.w - chartW - 8 : a.w;
  const ty = wide ? y : y + chartH + 6;
  if (s.lattice && s.mode === 'stoffe') {
    const boxes = wide ? { x: tx, y: ty, w: tw, h: h - tableH - 8 } : { x: a.x, y: ty, w: a.w, h: tableH };
    const bw = wide ? boxes.w : (boxes.w - 6) / 2;
    const bh = wide ? (boxes.h - 6) / 2 : boxes.h;
    const nSi = intrinsicDensity(MATERIALS.si, s.T);
    latticeBox(v, { x: boxes.x, y: boxes.y, w: bw, h: bh }, v.tr('wCu'), 18, s.T, v.tr('wCuNote'));
    latticeBox(v, { x: wide ? boxes.x : boxes.x + bw + 6, y: wide ? boxes.y + bh + 6 : boxes.y, w: bw, h: bh }, v.tr('wSi'), drawnPairs(nSi), s.T, v.tr('wSiNote'));
    if (wide) table(v, tx, y + h - tableH, tw, head, rows, { widths: [1.3, 1], rowH });
  } else {
    table(v, tx, ty, tw, head, rows, { widths: [1.3, 1.3], rowH });
    if (wide && s.mode === 'fuehler') {
      let yy = ty + tableH + 20;
      for (const ln of v.tr('wFNote', { g: v.fmt.fixed(NTC_GAP, 2) }).split(' | ')) {
        line(v, ln, tx, yy, tw, { size: 12.5, color: v.th.muted });
        yy += 18;
      }
    }
    if (wide && s.mode === 'stoffe') {
      let yy = ty + tableH + 20;
      for (const ln of v.tr('wModelNote').split(' | ')) {
        line(v, ln, tx, yy, tw, { size: 12.5, color: v.th.muted });
        yy += 18;
      }
    }
  }
  const list: ImageKey[] = s.mode === 'fuehler' ? ['pt100', 'fieberthermometer', 'netzgeraet', 'messgeraet'] : ['mast', 'kupfer', 'toaster', 'gluehlampe', 'wafer'];
  photos(v, a.x, a.photoY, a.w, a.photoBottom, list);
}
