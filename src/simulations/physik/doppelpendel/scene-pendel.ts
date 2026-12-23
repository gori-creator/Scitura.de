/** Ansicht „Das Doppelpendel“: Bewegung mit Spur, Winkel über der Zeit, Vergleich mit dem einfachen Pendel. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, fx, frame, hotColor, mainColor, table, text, type Message, type Tv, type View } from './common';
import { DEG, energyParts, positions, simplePeriod, wrap, type Orbit, type Pendulum } from './model';
import { axes, drawMount, drawSwinger, fitScene, legend, path, reachCircle, ticks } from './parts';
import { photos } from './tiles';

/** Länge der Spur in Sekunden. */
export const TRAIL_S = 4;

export interface PendelState {
  orbit: Orbit;
  pendulum: Pendulum;
  t: number;
  trail: boolean;
  /** Winkel des einfachen Pendels (rad) oder `null`, wenn nicht gewählt. */
  simple: ((t: number) => number) | null;
  /** Größter Startwinkel in Grad (Betrag), für den Text. */
  maxStart: number;
  hidden: boolean;
}

export function pendelMessage(t: Tv, s: PendelState): Message {
  const { lower, upper } = s.orbit.flipsUntil(s.t);
  const vars = { t: fx(t, s.t, 2), low: lower, up: upper, T: fx(t, simplePeriod(s.pendulum.l1 + s.pendulum.l2), 2) };
  if (s.simple) return { tone: 'info', text: t.tr('pCompare', vars) };
  if (lower + upper > 0) return { tone: 'info', text: t.tr(lower === 1 && upper === 0 ? 'pFlipOne' : 'pFlips', vars) };
  return { tone: s.maxStart <= 30 ? 'ok' : 'info', text: t.tr(s.maxStart <= 30 ? 'pSmall' : 'pNoFlip', vars) };
}

/** Spur der unteren Masse aus den gespeicherten Punkten. */
export function trailOf(orbit: Orbit, t: number, seconds = TRAIL_S): [number, number][] {
  orbit.advance(t);
  const out: [number, number][] = [];
  const to = orbit.index(t);
  const from = Math.max(0, orbit.index(t - seconds));
  for (let i = from; i <= to; i++) out.push(positions(orbit.sample(i), orbit.pendulum)[1]);
  out.push(positions(orbit.at(t), orbit.pendulum)[1]);
  return out;
}

export function drawPendel(v: View, r: Rect, s: PendelState): void {
  const a = frame(v, r, v.tr('tPendel'), pendelMessage(v, s));
  const h = a.bottom - a.y;
  const sceneR: Rect = v.compact ? { x: a.x, y: a.y, w: a.w, h: Math.max(150, h * 0.38) } : { x: a.x, y: a.y, w: Math.min(h, a.w * 0.45), h };
  const chartR: Rect = v.compact
    ? { x: a.x, y: sceneR.y + sceneR.h + 2, w: a.w, h: Math.max(110, h - sceneR.h - 112) }
    : { x: sceneR.x + sceneR.w + 10, y: a.y, w: a.w - sceneR.w - 10, h: Math.max(130, h - 118) };

  const reach = s.pendulum.l1 + s.pendulum.l2;
  const map = fitScene(sceneR, reach, 12);
  reachCircle(v, map, reach);
  if (s.simple) {
    const th = s.simple(s.t);
    const len = reach * map.s;
    const g = v.g;
    g.save();
    g.strokeStyle = withAlpha(altColor(v), 0.9);
    g.setLineDash([6, 4]);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(map.cx, map.cy);
    g.lineTo(map.cx + len * Math.sin(th), map.cy + len * Math.cos(th));
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = withAlpha(altColor(v), 0.45);
    g.beginPath();
    g.arc(map.cx + len * Math.sin(th), map.cy + len * Math.cos(th), 9, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  drawSwinger(v, map, { state: s.orbit.at(s.t), pendulum: s.pendulum, color: mainColor(v), trail: s.trail ? trailOf(s.orbit, s.t) : undefined });
  drawMount(v, map);

  drawAngles(v, chartR, s);
  const state = s.orbit.at(s.t);
  const parts = energyParts(state, s.pendulum);
  const flips = s.orbit.flipsUntil(s.t);
  const tx = v.compact ? a.x : chartR.x;
  const tw = v.compact ? a.w : chartR.w;
  const ty = chartR.y + chartR.h + 6;
  table(
    v,
    tx,
    ty,
    tw,
    [v.tr('colQty'), v.tr('pUpper'), v.tr('pLower')],
    [
      [v.tr('pAngle'), s.hidden ? '?' : `${fx(v, wrap(state[0]) / DEG, 0)}°`, s.hidden ? '?' : `${fx(v, wrap(state[1]) / DEG, 0)}°`],
      [v.tr('pSpeed'), s.hidden ? '?' : `${fx(v, state[2], 2)} rad/s`, s.hidden ? '?' : `${fx(v, state[3], 2)} rad/s`],
      [v.tr('pFlipRow'), String(flips.upper), String(flips.lower)],
      [v.tr('pEnergy'), s.hidden ? '?' : `${fx(v, parts.total, 2)} J`, v.tr('pEnergyBoth')],
    ],
    { widths: [1.4, 1, 1], rowH: 20 },
  );
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['doppel', 'schaukel', 'kugel', 'metronom', 'leuchte', 'stativ', 'lager']);
}

/** Winkel beider Stangen (auf ±180° gebracht) über der Zeit; Antippen springt dorthin. */
function drawAngles(v: View, r: Rect, s: PendelState): void {
  const tMax = Math.min(60, Math.max(10, Math.ceil(s.t / 10) * 10));
  const legendH = 36;
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legendH }, [0, tMax], [-180, 180], {
    xTicks: ticks(0, tMax, 6),
    yTicks: [-180, -90, 0, 90, 180],
    fy: (t) => `${v.fmt.num(t, 0)}°`,
    head: v.tr('pHead'),
    xName: 't / s',
  });
  s.orbit.advance(tMax);
  const series = (k: 0 | 1): [number, number][] => {
    const out: [number, number][] = [];
    const n = s.orbit.index(s.t);
    let prev = 0;
    for (let i = 0; i <= n; i++) {
      const a = wrap(s.orbit.sample(i)[k]) / DEG;
      // Sprung von +180° auf −180°: Linie unterbrechen
      if (i && Math.abs(a - prev) > 180) out.push([i * s.orbit.dt, Number.NaN]);
      out.push([i * s.orbit.dt, a]);
      prev = a;
    }
    return out;
  };
  path(v, ax, series(0), { color: hotColor(v), width: 1.6 });
  path(v, ax, series(1), { color: mainColor(v), width: 2.2 });
  if (s.simple) {
    const pts: [number, number][] = [];
    for (let t = 0; t <= s.t + 1e-9; t += 0.05) pts.push([t, s.simple(t) / DEG]);
    path(v, ax, pts, { color: altColor(v), width: 1.8, dash: [6, 4] });
  }
  path(v, ax, [[s.t, -180], [s.t, 180]], { color: withAlpha(v.th.text, 0.5), width: 1.2, dash: [3, 3] });
  const items = [
    { label: v.tr('pUpperAngle'), color: hotColor(v) },
    { label: v.tr('pLowerAngle'), color: mainColor(v) },
    ...(s.simple ? [{ label: v.tr('pSimple'), color: altColor(v), dash: [6, 4] }] : []),
  ];
  legend(v, r.x + 6, r.y + r.h - legendH + 2, r.w - 12, items);
  if (!v.compact) text(v, v.tr('pTap'), ax.area.x + ax.area.w, r.y + 13, { size: 12, align: 'right', color: v.th.muted });
  v.hit(`time:${ax.area.x}:${ax.area.w}:${tMax}`, ax.area);
}
