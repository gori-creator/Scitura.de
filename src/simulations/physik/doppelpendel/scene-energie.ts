/** Ansicht „Energie“: Bewegungs- und Lageenergie, Gesamtenergie als Prüfung des Rechenverfahrens, Reibung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, box, frame, fx, hotColor, mainColor, okColor, sci, table, text, type Message, type Tv, type View } from './common';
import { energy, energyDrift, energyParts, flipEnergyLower, flipEnergyUpper, kineticEnergy, potentialEnergy, type Orbit, type Pendulum } from './model';
import { axes, drawMount, drawSwinger, fitScene, legend, path, ticks, unknown } from './parts';
import { photos } from './tiles';

export const ENERGY_S = 30;

export interface EnergieState {
  orbit: Orbit;
  pendulum: Pendulum;
  t: number;
  gamma: number;
  method: 'fein' | 'grob' | 'euler';
  /** Aufgabe verdeckt: keine Energiewerte zeigen. */
  hidden: boolean;
}

/** Erster gespeicherter Zeitpunkt, ab dem die Energie unter der Schwelle bleibt (nur mit Reibung). */
export function belowTime(orbit: Orbit, threshold: number, tMax = ENERGY_S): number | null {
  orbit.advance(tMax);
  const n = orbit.index(tMax);
  if (energy(orbit.sample(n), orbit.pendulum) >= threshold) return null;
  for (let i = 0; i <= n; i++) if (energy(orbit.sample(i), orbit.pendulum) < threshold) return i * orbit.dt;
  return null;
}

export function energieMessage(t: Tv, s: EnergieState): Message {
  if (s.hidden) return { tone: 'info', text: t.tr('nHidden') };
  const first = energy(s.orbit.sample(0), s.pendulum);
  const now = energy(s.orbit.at(s.t), s.pendulum);
  const drift = energyDrift(s.orbit, s.t);
  if (s.method !== 'fein' && s.gamma === 0 && drift > 0.001) {
    return { tone: 'no', text: t.tr(s.method === 'euler' ? 'nEuler' : 'nCoarse', { p: fx(t, ((now - first) / Math.max(first, 1e-9)) * 100, 1) }) };
  }
  if (s.gamma > 0) {
    const low = flipEnergyLower(s.pendulum);
    const b = belowTime(s.orbit, low);
    return { tone: 'info', text: b === null ? t.tr('nFriction', { e: fx(t, now, 2) }) : t.tr('nFrictionBelow', { e: fx(t, low, 2), t: fx(t, b, 1) }) };
  }
  return { tone: 'ok', text: t.tr('nKeep', { e: fx(t, first, 2), d: sci(t, drift) }) };
}

export function drawEnergie(v: View, r: Rect, s: EnergieState): void {
  const a = frame(v, r, v.tr('tEnergie'), energieMessage(v, s));
  const h = a.bottom - a.y;
  const sceneR: Rect = v.compact ? { x: a.x, y: a.y, w: a.w * 0.48, h: Math.max(130, h * 0.3) } : { x: a.x, y: a.y, w: Math.min(h * 0.6, a.w * 0.32), h: h * 0.58 };
  const reach = s.pendulum.l1 + s.pendulum.l2;
  const map = fitScene(sceneR, reach, 8);
  drawSwinger(v, map, { state: s.orbit.at(s.t), pendulum: s.pendulum, color: mainColor(v) });
  drawMount(v, map);

  const barsR: Rect = v.compact ? { x: a.x + sceneR.w + 6, y: a.y, w: a.w - sceneR.w - 6, h: sceneR.h } : { x: a.x, y: a.y + sceneR.h + 6, w: sceneR.w, h: h - sceneR.h - 6 };
  drawBars(v, barsR, s);
  const right = v.compact ? a.x : sceneR.x + sceneR.w + 12;
  const rw = v.compact ? a.w : a.w - sceneR.w - 12;
  const rows = energieRows(v, s);
  const rowH = v.compact ? 18 : 21;
  const tableH = rowH * (rows.length + 1) + 3;
  const chartY = v.compact ? sceneR.y + sceneR.h + 4 : a.y;
  const chartH = Math.max(100, a.bottom - chartY - tableH - 8);
  drawCurves(v, { x: right, y: chartY, w: rw, h: chartH }, s);
  table(v, right, chartY + chartH + 6, rw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1.8, 1], rowH });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['schaukel', 'lager', 'fahrrad', 'rad', 'drehpendel', 'sanduhr', 'waage']);
}

export function energieRows(t: Tv, s: EnergieState): string[][] {
  const low = flipEnergyLower(s.pendulum);
  const up = flipEnergyUpper(s.pendulum);
  const flips = s.orbit.flipsUntil(s.t);
  const rows: string[][] = [
    [t.tr('nLow'), `${fx(t, low, 2)} J`],
    [t.tr('nUp'), `${fx(t, up, 2)} J`],
    [t.tr('nFlips'), `${flips.lower} / ${flips.upper}`],
    [t.tr('nDrift'), s.gamma > 0 ? '–' : sci(t, energyDrift(s.orbit, s.t))],
  ];
  return s.hidden ? rows.map(([name]) => [name!, '?']) : rows;
}

/** Balken E_kin, E_pot und E mit Zahlen; die Zahlen addieren sich genau. */
function drawBars(v: View, r: Rect, s: EnergieState): void {
  const state = s.orbit.at(s.t);
  const parts = energyParts(state, s.pendulum);
  const start = energy(s.orbit.sample(0), s.pendulum);
  const max = Math.max(start, parts.total, 1e-9) * 1.05;
  const items = [
    ['nKin', parts.kin, hotColor(v)],
    ['nPot', parts.pot, altColor(v)],
    ['nSum', parts.total, okColor(v)],
  ] as const;
  box(v, r);
  const gap = Math.min(46, (r.h - 10) / 3);
  items.forEach(([key, value, color], i) => {
    const y = r.y + 6 + i * gap;
    text(v, `${v.tr(key)}: ${s.hidden ? '?' : `${fx(v, value, 2)} J`}`, r.x + 8, y + 13, { size: 12.5, weight: 700 });
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fillRect(r.x + 8, y + 19, r.w - 16, Math.max(5, gap - 26));
    g.fillStyle = color;
    if (!s.hidden) g.fillRect(r.x + 8, y + 19, Math.max(0, ((r.w - 16) * value) / max), Math.max(5, gap - 26));
    g.restore();
  });
}

function drawCurves(v: View, r: Rect, s: EnergieState): void {
  const legendH = 36;
  s.orbit.advance(ENERGY_S);
  const n = s.orbit.index(ENERGY_S);
  const kin: [number, number][] = [];
  const pot: [number, number][] = [];
  const sum: [number, number][] = [];
  let max = 0;
  for (let i = 0; i <= n; i++) {
    const t = i * s.orbit.dt;
    const state = s.orbit.sample(i);
    const k = kineticEnergy(state, s.pendulum);
    const p = potentialEnergy(state, s.pendulum);
    kin.push([t, k]);
    pot.push([t, p]);
    sum.push([t, k + p]);
    max = Math.max(max, k + p);
  }
  const low = flipEnergyLower(s.pendulum);
  const top = Math.max(1, max * 1.12);
  const stepSize = ticks(0, top, 4);
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legendH }, [0, ENERGY_S], [0, top], {
    xTicks: ticks(0, ENERGY_S, 6),
    yTicks: stepSize,
    head: v.tr('nHead'),
    xName: 't / s',
  });
  if (s.hidden) {
    unknown(v, ax);
    return;
  }
  path(v, ax, kin, { color: withAlpha(hotColor(v), 0.9), width: 1.4 });
  path(v, ax, pot, { color: withAlpha(altColor(v), 0.9), width: 1.4 });
  path(v, ax, sum, { color: okColor(v), width: 2.6 });
  if (low <= top) path(v, ax, [[0, low], [ENERGY_S, low]], { color: badColor(v), width: 1.3, dash: [5, 4] });
  path(v, ax, [[s.t, 0], [s.t, top]], { color: withAlpha(v.th.text, 0.5), width: 1.2, dash: [3, 3] });
  legend(v, r.x + 6, r.y + r.h - legendH + 2, r.w - 12, [
    { label: v.tr('nKin'), color: hotColor(v) },
    { label: v.tr('nPot'), color: altColor(v) },
    { label: v.tr('nSum'), color: okColor(v) },
    ...(low <= top ? [{ label: v.tr('nThreshold'), color: badColor(v), dash: [5, 4] }] : []),
  ]);
  v.hit(`time:${ax.area.x}:${ax.area.w}:${ENERGY_S}`, ax.area);
}
