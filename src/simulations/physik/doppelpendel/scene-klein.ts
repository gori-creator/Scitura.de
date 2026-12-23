/** Ansicht „Kleine Schwingungen“: die zwei Eigenschwingungen und ihre regelmäßige Überlagerung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, chips, frame, fx, hotColor, mainColor, table, text, type Message, type Tv, type View } from './common';
import { DEG, linearSolution, wrap, type ModeChoice, type Orbit, type Pendulum, type State } from './model';
import { axes, drawMount, drawSwinger, fitScene, legend, path, ticks, unknown } from './parts';
import { photos } from './tiles';

export const SHOW_S = 20;

/** Vergrößerung der gezeichneten Winkel, damit kleine Ausschläge sichtbar sind. */
export const exaggeration = (amp: number): number => Math.max(1, Math.min(6, Math.floor(16 / amp)));

export interface KleinState {
  pendulum: Pendulum;
  amp: number;
  choice: ModeChoice;
  t: number;
  /** Bahn der vollen (nicht linearisierten) Gleichungen. */
  orbit: Orbit;
  nonlinear: boolean;
  hidden: boolean;
}

/** Größte Abweichung zwischen linearer Näherung und voller Rechnung in SHOW_S s, in Grad. */
export function linearError(s: Pick<KleinState, 'pendulum' | 'amp' | 'choice' | 'orbit'>): number {
  const sol = linearSolution(s.pendulum, s.amp, s.choice);
  let worst = 0;
  for (let t = 0; t <= SHOW_S + 1e-9; t += 0.1) {
    const [a, b] = sol.angle(t);
    const full = s.orbit.at(t);
    worst = Math.max(worst, Math.abs(a - full[0] / DEG), Math.abs(b - full[1] / DEG));
  }
  return worst;
}

export function kleinMessage(t: Tv, s: KleinState): Message {
  const { modes } = linearSolution(s.pendulum, s.amp, s.choice);
  const [slow, fast] = modes;
  const err = linearError(s);
  // Ohne gezeichnete volle Rechnung erst bei deutlicher Abweichung warnen
  const warn = err > (s.nonlinear ? Math.max(0.5, 0.2 * s.amp) : Math.max(2, 0.3 * s.amp));
  if (s.hidden) return { tone: 'info', text: t.tr('kHidden') };
  if (warn) return { tone: 'no', text: t.tr('kWarn', { a: fx(t, s.amp, 0), e: fx(t, err, 1) }) };
  if (s.choice === 'gleich') return { tone: 'ok', text: t.tr('kSame', { f: fx(t, slow.f, 3), r: fx(t, slow.ratio, 2) }) };
  if (s.choice === 'gegen') return { tone: 'ok', text: t.tr('kOpposite', { f: fx(t, fast.f, 3), r: fx(t, fast.ratio, 2) }) };
  return { tone: 'ok', text: t.tr('kMix', { q: fx(t, fast.f / slow.f, 2) }) };
}

export function drawKlein(v: View, r: Rect, s: KleinState): void {
  const a = frame(v, r, v.tr('tKlein'), kleinMessage(v, s));
  const sol = linearSolution(s.pendulum, s.amp, s.choice);
  const h = a.bottom - a.y;
  const sceneR: Rect = v.compact ? { x: a.x, y: a.y, w: a.w * 0.42, h: Math.max(120, h * 0.3) } : { x: a.x, y: a.y, w: a.w * 0.3, h: h * 0.55 };
  const chipsY = a.y;
  const chipsX = v.compact ? a.x + sceneR.w + 8 : a.x + sceneR.w + 10;
  const chipsW = a.x + a.w - chipsX;
  const list = (['gleich', 'gegen', 'mix'] as const).map((id) => ({ id: `mo-${id}`, label: v.tr(`k_${id}`), aria: v.tr(`k_${id}`), active: s.choice === id }));
  const chipH = chips(v, chipsX, chipsY, chipsW, list, v.compact ? 1 : 3, v.compact ? 26 : 30);

  // Pendel: die lineare Näherung als Winkelpaar
  const [a1, a2] = sol.angle(s.t);
  const zoom = exaggeration(s.amp);
  const state: State = [a1 * zoom * DEG, a2 * zoom * DEG, 0, 0];
  const reach = s.pendulum.l1 + s.pendulum.l2;
  const map = fitScene(sceneR, reach, 8);
  map.cy = sceneR.y + 14;
  map.s = Math.min((sceneR.h - 34) / reach, (sceneR.w / 2 - 12) / (reach * Math.sin(Math.min(1.2, s.amp * zoom * 1.8 * DEG)) || 1));
  drawSwinger(v, map, { state, pendulum: s.pendulum, color: mainColor(v) });
  drawMount(v, map);
  if (zoom > 1) text(v, v.tr('kZoom', { n: zoom }), sceneR.x + sceneR.w / 2, sceneR.y + sceneR.h - 2, { size: 12, align: 'center', color: v.th.muted });

  const [slow, fast] = sol.modes;
  const q = (x: number, d: number) => (s.hidden ? '?' : fx(v, x, d));
  const tableY = chipsY + chipH + 8;
  const tableH = table(
    v,
    chipsX,
    tableY,
    chipsW,
    v.compact ? [v.tr('colQty'), v.tr('kShortSame'), v.tr('kShortOpp')] : [v.tr('colQty'), v.tr('k_gleich'), v.tr('k_gegen')],
    [
      ['ω² / s⁻²', q(slow.omega2, 3), q(fast.omega2, 2)],
      ['ω / s⁻¹', q(slow.omega, 3), q(fast.omega, 3)],
      ['f / Hz', q(slow.f, 3), q(fast.f, 3)],
      ['T / s', q(slow.period, 3), q(fast.period, 3)],
      ['θ₂ : θ₁', q(slow.ratio, 2), q(fast.ratio, 2)],
    ],
    { widths: [1.1, 1, 1], rowH: v.compact ? 19 : 22 },
  );
  const chartY = Math.max(tableY + tableH, sceneR.y + sceneR.h) + 8;
  const chartR: Rect = { x: a.x, y: chartY, w: a.w, h: Math.max(110, a.bottom - chartY) };
  drawTimes(v, chartR, s, sol.angle);
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['metronom', 'schaukel', 'standuhr', 'drehpendel', 'wanduhr', 'gewicht']);
}

function drawTimes(v: View, r: Rect, s: KleinState, angle: (t: number) => [number, number]): void {
  const legendH = 36;
  const top = Math.max(4, Math.ceil((s.amp * 1.9) / 5) * 5);
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legendH }, [0, SHOW_S], [-top, top], {
    xTicks: ticks(0, SHOW_S, 10),
    yTicks: [-top, -top / 2, 0, top / 2, top],
    fy: (t) => `${v.fmt.num(t, 1)}°`,
    head: v.tr('kHead'),
    xName: 't / s',
  });
  const one: [number, number][] = [];
  const two: [number, number][] = [];
  for (let t = 0; t <= SHOW_S + 1e-9; t += 0.04) {
    const [p, q] = angle(t);
    one.push([t, p]);
    two.push([t, q]);
  }
  if (s.hidden) unknown(v, ax);
  else {
    path(v, ax, one, { color: hotColor(v), width: 1.8 });
    path(v, ax, two, { color: mainColor(v), width: 2.2 });
    if (s.nonlinear) {
      const full: [number, number][] = [];
      for (let t = 0; t <= SHOW_S + 1e-9; t += 0.05) full.push([t, wrap(s.orbit.at(t)[1]) / DEG]);
      path(v, ax, full, { color: altColor(v), width: 1.6, dash: [5, 4] });
    }
  }
  const now = Math.min(SHOW_S, s.t);
  path(v, ax, [[now, -top], [now, top]], { color: withAlpha(v.th.text, 0.5), width: 1.2, dash: [3, 3] });
  legend(v, r.x + 6, r.y + r.h - legendH + 2, r.w - 12, [
    { label: v.tr('pUpperAngle'), color: hotColor(v) },
    { label: v.tr('pLowerAngle'), color: mainColor(v) },
    ...(s.nonlinear ? [{ label: v.tr('kFull'), color: altColor(v), dash: [5, 4] }] : []),
  ]);
}
