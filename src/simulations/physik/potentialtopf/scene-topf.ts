/** Ansicht „Energiestufen“: ψₙ, |ψₙ|², Knoten und die maßstäbliche Energieleiter. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, chips, energyText, frame, mainColor, paragraph, sub, text, type Message, type Tv, type View } from './common';
import { energyEV, energyScale, nodeCount, nodes, PARTICLES, psi, scaled, type Particle } from './model';
import { axes, ball, curve, ladder } from './parts';
import { photos } from './tiles';

export interface TopfState {
  n: number;
  width: number;
  particle: Particle;
  /** Falsche Vorstellung: Teilchen läuft auf der Wellenlinie. */
  path: boolean;
  hidden: boolean;
}

/** Gezeigte Niveaus: mindestens fünf, bei n = 6 alle sechs. */
export const shownLevels = (n: number): number => Math.max(5, n);

/** Gerundete Energien aller gezeigten Niveaus auf gemeinsamer Skala. */
export function levelValues(s: Pick<TopfState, 'n' | 'width' | 'particle'>) {
  const info = PARTICLES[s.particle];
  const L = s.width * info.factor;
  const scale = energyScale(energyEV(1, L, info.mass));
  const values = Array.from({ length: shownLevels(s.n) }, (_, i) => scaled(energyEV(i + 1, L, info.mass), scale));
  return { scale, values };
}

/** Abstände benachbarter Niveaus aus den gerundeten Werten. */
export function gaps(values: readonly number[], decimals: number): number[] {
  const f = 10 ** decimals;
  return values.slice(1).map((e, i) => Math.round((e - values[i]!) * f) / f);
}

export function topfMessage(t: Tv, s: TopfState): Message {
  if (s.path) return { tone: 'no', text: t.tr('tPath') };
  const { scale, values } = levelValues(s);
  const k = nodeCount(s.n);
  const knots = t.tr(k === 1 ? 'knotOne' : 'knotMany', { k });
  if (s.hidden) return { tone: 'info', text: t.tr('tMsgHidden', { n: s.n }) };
  const e = energyText(t, values[s.n - 1]!, scale);
  return { tone: 'info', text: t.tr(s.n === 1 ? 'tMsgGround' : 'tMsg', { n: s.n, k: knots, e, q: s.n * s.n }) };
}

export function drawTopf(v: View, r: Rect, s: TopfState): void {
  const a = frame(v, r, v.tr('tTopf'), topfMessage(v, s));
  const list = [1, 2, 3, 4, 5, 6].map((n) => ({ id: `n-${n}`, label: `n = ${n}`, active: s.n === n }));
  let y = a.y + chips(v, a.x, a.y, a.w, list, 6, 28) + 6;
  const h = a.bottom - y;
  if (v.compact) {
    const plotH = Math.max(80, h * 0.56);
    drawPlots(v, { x: a.x, y, w: a.w, h: plotH }, s);
    y += plotH + 4;
    drawLadder(v, { x: a.x, y, w: a.w, h: a.bottom - y }, s);
  } else {
    const lw = a.w * 0.4;
    drawLadder(v, { x: a.x, y, w: lw, h }, s);
    drawPlots(v, { x: a.x + lw + 12, y, w: a.w - lw - 12, h }, s);
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['neon', 'roehre', 'wafer', 'led', 'chip', 'lupe', 'monitor']);
}

function drawPlots(v: View, r: Rect, s: TopfState): void {
  const half = (r.h - 4) / 2;
  const xTicks = [0, 0.25, 0.5, 0.75, 1];
  const top = axes(v, { x: r.x, y: r.y, w: r.w, h: half }, [0, 1], [-1.6, 1.6], { xTicks, yTicks: [-1, 0, 1], head: v.tr('axPsi', { n: sub(s.n) }), xName: 'x / L' });
  // Zeitabhängigkeit: ψ schwingt mit E/h (stark verlangsamt), |ψ|² bleibt stehen
  const phase = Math.cos(v.time * 0.75 * s.n * s.n);
  const f = (u: number) => psi(s.n, u, 1);
  curve(v, top, 0, 1, f, { color: withAlpha(mainColor(v), 0.35), width: 1.5, dash: [4, 4] });
  curve(v, top, 0, 1, (u) => f(u) * phase, { color: mainColor(v), width: 2.8 });
  const bottom = axes(v, { x: r.x, y: r.y + half + 4, w: r.w, h: half }, [0, 1], [0, 2.2], { xTicks, yTicks: [0, 1, 2], head: v.tr('axPsi2', { n: sub(s.n) }), xName: 'x / L' });
  curve(v, bottom, 0, 1, (u) => f(u) ** 2, { color: v.th.series[2]!, width: 2.8, fill: { from: 0, to: 1, color: withAlpha(v.th.series[2]!, 0.18) } });
  for (const u of nodes(s.n)) {
    ball(v, top.x(u), top.y(0), 4, v.th.text);
    ball(v, bottom.x(u), bottom.y(0), 4, v.th.text);
  }
  if (s.path) {
    // Das falsche Bild: eine Kugel rollt auf der Linie hin und her
    const t = (v.time * 0.35 + 0.3) % 2;
    const u = t <= 1 ? t : 2 - t;
    ball(v, top.x(u), top.y(f(u)), 8, badColor(v));
    text(v, '✗', top.area.x + top.area.w - 14, top.area.y + 22, { size: 22, weight: 800, color: badColor(v), align: 'center' });
  }
}

function drawLadder(v: View, r: Rect, s: TopfState): void {
  const { scale, values } = levelValues(s);
  const max = values[values.length - 1]! * 1.04;
  const gap = gaps(values, scale.decimals);
  const note = s.hidden ? v.tr('tGapsHidden') : v.tr('tGaps', { g: gap.map((g) => v.fmt.fixed(g, scale.decimals)).join(' · '), u: scale.unit });
  const nh = v.compact ? 34 : 56;
  ladder(
    v,
    { x: r.x, y: r.y, w: r.w, h: r.h - nh },
    values.map((e, i) => ({
      e: s.hidden ? (i + 1) ** 2 : e,
      label: `n = ${i + 1}: ${s.hidden ? '?' : energyText(v, e, scale)}`,
      active: s.n === i + 1,
      id: `lv-${i + 1}`,
      aria: v.tr('tPick', { n: i + 1 }),
    })),
    s.hidden ? values.length ** 2 * 1.04 : max,
    v.tr('floor'),
  );
  paragraph(v, note, r.x, r.y + r.h - nh + 2, r.w, { size: 12, color: v.th.muted });
}
