/** Ansicht „Besetzung und Temperatur“: Fermi-Verteilung, Elektronen und Löcher. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, chips, dot, frame, hotColor, line, mainColor, ring, sciText, segment, table, text, type Message, type Tv, type View } from './common';
import { drawnPairs, edgeOccupation, fermi, fermiShift, intrinsicDensity, K_B, MATERIALS, type MaterialId } from './model';
import { bandRect, chart, energyArrow, hash, plotLine, scaleY, slots } from './parts';
import { photos } from './tiles';

export type BesMode = 'metall' | 'halb';

export interface BesetzungState {
  mode: BesMode;
  T: number;
  /** Abstand E − E_F des ausgewählten Zustands in eV. */
  dE: number;
  sm: MaterialId;
  hidden: boolean;
}

export const SEMI_IDS: MaterialId[] = ['ge', 'si', 'gaas', 'sic', 'diamant'];

/** Kennwerte der Ansicht, so wie sie in Tabelle und Text stehen. */
export function besValues(s: BesetzungState) {
  const m = MATERIALS[s.sm];
  return {
    kT: K_B * s.T,
    f: fermi(s.dE, s.T),
    n: intrinsicDensity(m, s.T),
    edge: edgeOccupation(m.gap, s.T),
    shift: fermiShift(m, s.T),
    gap: m.gap,
    name: m.name,
  };
}

export function besetzungMessage(t: Tv, s: BesetzungState): Message {
  const x = besValues(s);
  if (s.hidden) return { tone: 'info', text: t.tr(s.mode === 'metall' ? 'mHidden' : 'hHidden') };
  if (s.T <= 0) return { tone: 'info', text: t.tr(s.mode === 'metall' ? 'mZero' : 'hZero') };
  if (s.mode === 'metall') {
    const f = x.f;
    return {
      tone: 'info',
      text: s.dE === 0 ? t.tr('mHalf') : t.tr('mF', { d: t.fmt.signed(s.dE, 2), f: f < 0.001 || f > 0.999 ? sciText(t, f, 2) : t.fmt.fixed(f, 3) }),
    };
  }
  const n = x.n;
  if (n < 1) return { tone: 'no', text: t.tr('hNone', { m: x.name[t.lang], t: t.fmt.num(s.T, 0) }) };
  return { tone: 'ok', text: t.tr('hPairs', { m: x.name[t.lang], t: t.fmt.num(s.T, 0), n: sciText(t, n) }) };
}

function metalPicture(v: View, r: Rect, s: BesetzungState): void {
  const span = 0.4;
  const top = r.y + 8;
  const bottom = r.y + r.h - 8;
  const Y = scaleY(-span, span, top, bottom);
  energyArrow(v, r.x + 18, top, bottom, v.tr('energy'));
  const x = r.x + 28;
  const w = r.w - 28 - 44;
  bandRect(v, x, w, bottom, top, mainColor(v), 0.08);
  const rows = Math.max(8, Math.floor((bottom - top) / 9));
  const cols = Math.max(8, Math.floor(w / 11));
  const phase = v.time ? Math.floor(v.time * 4) : 0;
  slots(v, x, w, bottom, top, cols, rows, (i, j) => {
    const E = -span + ((j + 0.5) / rows) * 2 * span;
    return hash(i * 97 + j * 13 + 1 + (s.T > 0 ? phase * 7 : 0) * ((i + j) % 3 === 0 ? 1 : 0)) < fermi(E, s.T) ? 'full' : 'none';
  });
  segment(v, x - 2, Y(0), x + w + 2, Y(0), hotColor(v), 2, [6, 4]);
  text(v, 'E_F', x + w + 6, Y(0) + 4, { size: 13, weight: 700, color: hotColor(v) });
  const yd = Y(Math.max(-span, Math.min(span, s.dE)));
  segment(v, x, yd, x + w, yd, v.th.text, 1.6);
  if (Math.abs(yd - Y(0)) > 14) text(v, 'E', x + w + 6, yd + 4, { size: 13, weight: 700 });
}

function semiPicture(v: View, r: Rect, s: BesetzungState): void {
  const gap = MATERIALS[s.sm].gap;
  const top = r.y + 4;
  const bottom = r.y + r.h - 4;
  // Die Lücke ist nur schematisch hoch (Zahl daneben), damit die Bänder Platz haben
  const vbTop = bottom - (bottom - top) * 0.36;
  const cbBottom = top + (bottom - top) * 0.36;
  const x = r.x + 28;
  const w = r.w - 28 - 60;
  energyArrow(v, r.x + 18, top, bottom, v.tr('energy'));
  bandRect(v, x, w, vbTop, bottom, mainColor(v));
  bandRect(v, x, w, top, cbBottom, v.th.series[4]!);
  text(v, v.tr('lbCb'), x + w + 6, (top + cbBottom) / 2 + 4, { size: 12, weight: 700 });
  text(v, v.tr('lbVb'), x + w + 6, (vbTop + bottom) / 2 + 4, { size: 12, weight: 700 });
  const n = intrinsicDensity(MATERIALS[s.sm], s.T);
  const pairs = drawnPairs(n);
  const cols = Math.max(8, Math.floor(w / 13));
  const rows = Math.max(3, Math.floor((bottom - vbTop) / 11));
  const holes = new Set<number>();
  for (let k = 0; k < pairs; k++) {
    let col = Math.floor(hash(k + 3) * cols);
    let row = rows - 1 - (k % 2);
    while (holes.has(row * cols + col)) {
      col = (col + 1) % cols;
      if (col === 0) row = rows - 1 - ((rows - row) % rows);
    }
    holes.add(row * cols + col);
  }
  slots(v, x, w, vbTop, bottom, cols, rows, (i, j) => (holes.has(j * cols + i) ? 'hole' : 'full'));
  for (let k = 0; k < pairs; k++) {
    const u = (hash(k + 50) + v.time * (0.04 + 0.08 * hash(k + 7)) * (k % 2 ? 1 : -1) + 10) % 1;
    const cy = cbBottom - 8 - hash(k + 90) * Math.max(0, cbBottom - top - 16);
    dot(v, x + 5 + u * (w - 10), cy, 3.4, mainColor(v));
  }
  const cx = x + w * 0.5;
  arrow(v, cx, (vbTop + cbBottom) / 2, cx, cbBottom + 2, hotColor(v), 2);
  arrow(v, cx, (vbTop + cbBottom) / 2, cx, vbTop - 2, hotColor(v), 2);
  text(v, `E_g = ${v.fmt.fixed(gap, 2)} eV`, cx + 10, (vbTop + cbBottom) / 2 + 4, { size: 12.5, weight: 700, color: hotColor(v) });
  const ef = (vbTop + cbBottom) / 2;
  segment(v, x, ef, cx - 12, ef, hotColor(v), 1.4, [5, 4]);
  text(v, 'E_F', x + 4, ef - 8, { size: 12.5, weight: 700, color: hotColor(v) });
}

function curveMetal(v: View, r: Rect, s: BesetzungState): void {
  const ax = chart(v, r, { x: [-0.4, 0.4], y: [0, 1.05], xTicks: v.compact ? [-0.4, 0, 0.4] : [-0.4, -0.2, 0, 0.2, 0.4], yTicks: [0, 0.5, 1], xLabel: v.tr('dEAxis'), yLabel: v.tr('fAxis'), xFormat: (t) => v.fmt.num(t, 1), yFormat: (t) => v.fmt.num(t, 1) });
  plotLine(v, ax, -0.4, 0.4, (x) => (x < 0 ? 1 : 0), v.th.muted, 1.4, [5, 4], 400);
  // Verdeckt nur die Stufe bei 0 K, sonst wäre die gesuchte Besetzung ablesbar
  if (!s.hidden) {
    const f = (x: number) => (s.T > 0 ? fermi(x, s.T) : x < 0 ? 1 : x > 0 ? 0 : 0.5);
    plotLine(v, ax, -0.4, 0.4, f, mainColor(v), 2.8, [], s.T > 0 ? 240 : 400);
  }
  segment(v, ax.x(0), ax.area.y, ax.x(0), ax.area.y + ax.area.h, hotColor(v), 1.4, [6, 4]);
  const x = Math.max(-0.4, Math.min(0.4, s.dE));
  if (!s.hidden) {
    dot(v, ax.x(x), ax.y(fermi(s.dE, s.T)), 5.5, v.th.text);
    ring(v, ax.x(x), ax.y(fermi(s.dE, s.T)), 8, v.th.bg, 2);
  } else segment(v, ax.x(x), ax.area.y, ax.x(x), ax.area.y + ax.area.h, v.th.text, 1.4);
}

function curveSemi(v: View, r: Rect, s: BesetzungState): void {
  const gap = MATERIALS[s.sm].gap;
  const lim = gap / 2 + 0.25;
  const ax = chart(v, r, { x: [-lim, lim], y: [0, 1.05], xTicks: [-gap / 2, 0, gap / 2], yTicks: [0, 0.5, 1], xLabel: v.tr('dEAxis'), yLabel: v.tr('fAxis'), xFormat: (t) => v.fmt.num(t, 2), yFormat: (t) => v.fmt.num(t, 1) });
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.12 : 0.07);
  roundRect(g, ax.x(-gap / 2), ax.area.y, ax.x(gap / 2) - ax.x(-gap / 2), ax.area.h, 2);
  g.fill();
  g.restore();
  // Auf schmalen Bildern zwei Zeilen, damit nichts aus dem Diagramm ragt
  const words = ax.area.w < 260 ? v.tr('noStates').split(' ') : [v.tr('noStates')];
  words.forEach((s, k) => text(v, s, ax.x(0) - 5, ax.area.y + ax.area.h - 10 - (words.length - 1 - k) * 14, { size: 12, color: v.th.muted, align: 'right' }));
  plotLine(v, ax, -lim, lim, (x) => fermi(x, s.T), mainColor(v), 2.8, [], 300);
  segment(v, ax.x(0), ax.area.y + 20, ax.x(0), ax.area.y + ax.area.h, hotColor(v), 1.4, [6, 4]);
}

export function drawBesetzung(v: View, r: Rect, s: BesetzungState): void {
  const a = frame(v, r, v.tr('tBes'), besetzungMessage(v, s));
  let y = a.y + chips(v, a.x, a.y, a.w, (['metall', 'halb'] as const).map((m) => ({ id: `bm-${m}`, label: v.tr(`bm_${m}`), active: s.mode === m })), 2, 28) + 6;
  if (s.mode === 'halb') y += chips(v, a.x, y, a.w, SEMI_IDS.map((id) => ({ id: `sm-${id}`, label: v.tr(`sm_${id}`), aria: MATERIALS[id].name[v.lang], active: s.sm === id })), 5, 26) + 6;
  const wide = !v.compact;
  const h = a.bottom - y;
  const x = besValues(s);
  const q = s.hidden;
  const rows: string[][] =
    s.mode === 'metall'
      ? [
          [v.tr('rT'), `${v.fmt.num(s.T, 0)} K`],
          [v.tr('rKT'), `${v.fmt.fixed(x.kT, 4)} eV`],
          [v.tr('rDE'), `${v.fmt.signed(s.dE, 2)} eV`],
          [v.tr('rF'), q ? '?' : x.f === 0 || x.f === 1 ? v.fmt.num(x.f, 0) : x.f < 0.001 || x.f > 0.999 ? sciText(v, x.f) : v.fmt.fixed(x.f, 3)],
        ]
      : [
          [v.tr('rT'), `${v.fmt.num(s.T, 0)} K`],
          [v.tr('rKT'), `${v.fmt.fixed(x.kT, 4)} eV`],
          [v.tr('rEdge'), q ? '?' : sciText(v, x.edge)],
          [v.tr('rN'), q ? '?' : sciText(v, x.n)],
          [v.tr('rShift'), q ? '?' : `${v.fmt.signed(Math.round(x.shift * 1000), 0)} meV`],
        ];
  const rowH = 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const picW = wide ? a.w * 0.4 : a.w * 0.44;
  const chartW = a.w - picW - 6;
  const picH = wide ? h : h - tableH - 8;
  const pic: Rect = { x: a.x, y, w: picW, h: s.mode === 'halb' && wide ? picH - 16 : picH };
  if (s.mode === 'metall') metalPicture(v, pic, s);
  else semiPicture(v, pic, s);
  const cr: Rect = { x: a.x + picW + 6, y, w: chartW, h: wide ? h - tableH - 8 : picH };
  if (s.mode === 'metall') curveMetal(v, cr, s);
  else curveSemi(v, cr, s);
  if (wide) table(v, cr.x, cr.y + cr.h + 6, cr.w, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [1.7, 1], rowH });
  else table(v, a.x, y + picH + 6, a.w, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [2, 1], rowH });
  if (s.mode === 'halb' && wide) line(v, v.tr('logNote'), a.x, a.bottom + 2, picW, { size: 12, color: v.th.muted });
  const list = s.mode === 'metall' ? (['kupfer', 'spule', 'heizplatte', 'thermometer'] as const) : ([s.sm === 'sic' ? 'siliciumcarbid' : s.sm === 'diamant' ? 'diamant' : s.sm === 'ge' ? 'germanium' : s.sm === 'gaas' ? 'galliumarsenid' : 'wafer', 'thermometer', 'chip', 'heizplatte'] as const);
  photos(v, a.x, a.photoY, a.w, a.photoBottom, list);
}
