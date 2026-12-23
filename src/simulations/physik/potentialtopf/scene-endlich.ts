/** Ansicht „Endlich tiefer Topf“: gebundene Zustände, Eindringen in die Wand, Vergleich. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, chips, energyText, frame, lengthText, mainColor, pct, segment, sub, table, text, type Message, type Tv, type View } from './common';
import { energyEV, energyScale, EV, finitePsi, finiteStates, ME, scaled, type FiniteState } from './model';
import { axes, curve } from './parts';
import { photos } from './tiles';

export interface EndlichState {
  /** Topftiefe in eV. */
  depth: number;
  /** Breite in nm. */
  width: number;
  /** Gewählter Zustand (ab 1). */
  state: number;
  /** Niveaus des unendlich tiefen Topfs mitzeichnen. */
  compare: boolean;
  hidden: boolean;
}

export function endlichStates(s: Pick<EndlichState, 'depth' | 'width'>): FiniteState[] {
  return finiteStates(s.width * 1e-9, s.depth * EV, ME);
}

export const chosen = (s: EndlichState, list: readonly FiniteState[]): number => Math.max(1, Math.min(list.length, Math.round(s.state) || 1));

export function endlichMessage(t: Tv, s: EndlichState): Message {
  const list = endlichStates(s);
  if (s.hidden) return { tone: 'info', text: t.tr('eHidden') };
  const n = chosen(s, list);
  const st = list[n - 1]!;
  return { tone: 'info', text: t.tr(list.length === 1 ? 'eMsgOne' : 'eMsg', { c: list.length, n, p: pct(t, st.outside), d: lengthText(t, st.depth * 1e9) }) };
}

export function drawEndlich(v: View, r: Rect, s: EndlichState): void {
  const a = frame(v, r, v.tr('tEndlich'), endlichMessage(v, s));
  const list = endlichStates(s);
  const n = chosen(s, list);
  // Bis zu sechs Knöpfe rund um den gewählten Zustand
  const start = Math.max(1, Math.min(n - 2, list.length - 5));
  const ids = s.hidden ? [] : Array.from({ length: Math.min(6, list.length) }, (_, i) => start + i);
  let y = a.y;
  if (ids.length) y += chips(v, a.x, y, a.w, ids.map((k) => ({ id: `fz-${k}`, label: `n = ${k}`, active: n === k })), 6, 26) + 6;
  const rowH = 20;
  const shown = s.hidden ? 0 : Math.min(v.compact ? 3 : 4, list.length);
  const tableH = shown ? rowH * (shown + 1) + 3 : 0;
  const h = Math.max(120, a.bottom - y - tableH - 8);
  drawWell(v, { x: a.x, y, w: a.w, h }, s, list);
  y += h + 8;
  if (shown) {
    const from = Math.max(1, Math.min(n - 1, list.length - shown + 1));
    const scale = energyScale(list[0]!.E / EV);
    const rows = Array.from({ length: shown }, (_, i) => {
      const k = from + i;
      const st = list[k - 1]!;
      return [`n = ${k}`, energyText(v, scaled(st.E / EV, scale), scale), energyText(v, scaled(energyEV(k, s.width * 1e-9), scale), scale), pct(v, st.outside)];
    });
    table(v, a.x, y, a.w, [v.tr('eState'), v.tr(v.compact ? 'eFinShort' : 'eFin'), v.tr(v.compact ? 'eInfShort' : 'eInf'), v.tr(v.compact ? 'eOutShort' : 'eOut')], rows, { widths: [0.7, 1.2, 1.2, 0.9], mark: n - from, rowH });
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['schale', 'tunnel', 'chip', 'wafer', 'schachtel', 'lupe']);
}

function drawWell(v: View, r: Rect, s: EndlichState, list: readonly FiniteState[]): void {
  const L = s.width * 1e-9;
  const top = s.depth * 1.22;
  const w = s.width;
  const xd: [number, number] = [-w, w];
  const xTicks = [-w, -w / 2, 0, w / 2, w];
  const yTicks = [0, s.depth / 2, s.depth];
  const ax = axes(v, r, xd, [0, top], { xTicks, yTicks, head: `${v.tr('axWell')} · V₀ = ${v.fmt.num(s.depth, 1)} eV`, xName: 'x / nm', fx: (t) => v.fmt.num(t, 2), fy: (t) => v.fmt.num(t, 2) });
  const g = v.g;
  // Potential: Boden innen, Wände der Höhe V₀ außen
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.16 : 0.1);
  for (const [a, b] of [
    [-w, -w / 2],
    [w / 2, w],
  ] as const) g.fillRect(ax.x(a), ax.y(s.depth), ax.x(b) - ax.x(a), ax.y(0) - ax.y(s.depth));
  g.restore();
  segment(v, ax.x(-w), ax.y(s.depth), ax.x(-w / 2), ax.y(s.depth), v.th.text, 2.4);
  segment(v, ax.x(-w / 2), ax.y(s.depth), ax.x(-w / 2), ax.y(0), v.th.text, 2.4);
  segment(v, ax.x(-w / 2), ax.y(0), ax.x(w / 2), ax.y(0), v.th.text, 2.4);
  segment(v, ax.x(w / 2), ax.y(0), ax.x(w / 2), ax.y(s.depth), v.th.text, 2.4);
  segment(v, ax.x(w / 2), ax.y(s.depth), ax.x(w), ax.y(s.depth), v.th.text, 2.4);
  if (s.hidden) {
    text(v, '?', ax.x(0), ax.y(s.depth / 2), { size: 34, weight: 700, color: v.th.muted, align: 'center' });
    return;
  }
  const n = chosen(s, list);
  for (const st of list) {
    const e = st.E / EV;
    segment(v, ax.x(-w / 2), ax.y(e), ax.x(w / 2), ax.y(e), st.n === n ? v.th.series[1]! : withAlpha(mainColor(v), 0.6), st.n === n ? 2.4 : 1.2);
  }
  if (s.compare) {
    for (let k = 1; k <= list.length + 1; k++) {
      const e = energyEV(k, L);
      if (e > top) break;
      segment(v, ax.x(-w / 2), ax.y(e), ax.x(w / 2), ax.y(e), k === n ? altColor(v) : withAlpha(altColor(v), 0.6), k === n ? 2 : 1, [6, 5]);
    }
  }
  // Wellenfunktion des gewählten Zustands, auf seiner Energie als Nulllinie
  const st = list[n - 1]!;
  const e = st.E / EV;
  const amp = Math.min(s.depth * 0.16, top - e - s.depth * 0.02, e + s.depth * 0.12) / Math.max(1e-9, st.A);
  curve(v, ax, -w, w, (x) => e + amp * finitePsi(st, x * 1e-9, L), { color: v.th.series[2]!, width: 2.8 });
  // Über der Kurve, auch wenn sie am Rand noch weit von der Nulllinie entfernt ist
  const edge = Math.max(e + amp * finitePsi(st, -w * 1e-9, L), e + amp * finitePsi(st, -0.85 * w * 1e-9, L));
  text(v, `ψ${sub(n)}`, ax.x(-w) + 6, ax.y(edge) - 7, { size: 13, weight: 700, color: v.th.series[2]! });
}
