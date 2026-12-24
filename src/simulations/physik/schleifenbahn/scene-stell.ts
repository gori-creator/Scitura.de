/** Ansicht „Stellungen“: Drehbild mit fester Erde, Elongation über der Zeit und synodische Umlaufzeit. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, chips, dot, frame, hotColor, mainColor, paragraph, segment, table, text, wrap, type Message, type Tv, type View } from './common';
import { configurationAt, configurations, elongation, isEast, isInner, maxElongation, relativeMotion, synodic, EARTH_T, FLAT, type ConfigId } from './model';
import { axes, path, ring, square, sunDisc, ticks, unknown, arrowHead } from './parts';
import { days, earthColor, planetChips, planetColor, planetName, visText, type SkyState } from './scene-sonne';
import { photos, type ImageKey } from './tiles';

/** τ in den Umlauf (−S/2, S/2] zurückholen. */
export const wrapTau = (tau: number, S: number): number => S / 2 - ((((S / 2 - tau) % S) + S) % S);

export const currentConfig = (s: SkyState): ConfigId | null => configurationAt(s.planet, s.t, 0.5 + synodic(s.planet) * 0.003);

export function stellMessage(t: Tv, s: SkyState): Message {
  const p = planetName(t, s.planet);
  if (s.hidden) return { tone: 'info', text: t.tr('cHidden', { p }) };
  const c = currentConfig(s);
  if (c) return { tone: 'ok', text: t.tr(`cfgMsg_${c}`, { p }) };
  return { tone: 'info', text: t.tr(isEast(s.planet, s.t, FLAT) ? 'cEast' : 'cWest', { p, e: t.fmt.fixed(elongation(s.planet, s.t, FLAT), 0) }) };
}

export function stellRows(t: Tv, s: SkyState): string[][] {
  const q = (x: string) => (s.hidden ? '?' : x);
  const c = currentConfig(s);
  return [
    [t.tr('rowDay'), days(t, s.t)],
    [t.tr('rowElong'), q(`${t.fmt.fixed(elongation(s.planet, s.t, FLAT), 1)}°`)],
    [t.tr('rowConfig'), q(c ? t.tr(`cfg_${c}`) : '–')],
    [t.tr('rowVis'), q(visText(t, s.planet, s.t, FLAT))],
    [isInner(s.planet) ? t.tr('rowMaxElong') : t.tr('rowSynodic'), q(isInner(s.planet) ? `${t.fmt.fixed(maxElongation(s.planet), 1)}°` : `${t.fmt.fixed(synodic(s.planet), 1)} d`)],
  ];
}

/** Rechnung zur synodischen Umlaufzeit mit den verwendeten Zahlen. */
export function synodicText(t: Tv, s: SkyState): string {
  if (s.hidden) return t.tr('synHidden');
  const p = s.planet;
  const E = t.fmt.num(EARTH_T, 3);
  const P = t.fmt.num(p.T, 3);
  const vars = { a: isInner(p) ? P : E, b: isInner(p) ? E : P, s: t.fmt.fixed(synodic(p), 1) };
  return t.tr('synCalc', vars);
}

/** Drehbild: Die Sonne in der Mitte, die Erde fest unten; der Planet bewegt sich relativ zu ihr. */
function drawRotating(v: View, r: Rect, s: SkyState): void {
  const p = s.planet;
  const g = v.g;
  box(v, r);
  const outer = Math.max(1, p.a);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const scale = Math.max(8, Math.min(r.w, r.h) / 2 - 24) / outer;
  const at = (angle: number, radius: number): [number, number] => [cx + radius * scale * Math.cos(angle), cy - radius * scale * Math.sin(angle)];
  const base = -Math.PI / 2;
  const rel = ((isInner(p) ? 1 : -1) * relativeMotion(p) * s.t * Math.PI) / 180;
  const E = at(base, 1);
  g.save();
  ring(v, cx, cy, scale, withAlpha(earthColor(v), 0.45), 1.3);
  ring(v, cx, cy, p.a * scale, withAlpha(planetColor(v), 0.55), 1.3);
  // Umlaufsinn relativ zur Erde: innere Planeten eilen voraus, äußere bleiben zurück
  const sense = isInner(p) ? 1 : -1;
  const w = base + 1.9 * sense;
  const [ax, ay] = at(w, p.a);
  arrowHead(v, ax, ay, -Math.sin(w) * sense, -Math.cos(w) * sense, planetColor(v), 7);
  sunDisc(v, cx, cy, 7);
  const P = at(base + rel, p.a);
  segment(v, E[0], E[1], P[0], P[1], planetColor(v), 1.6, [6, 4]);
  segment(v, E[0], E[1], cx, cy, withAlpha(v.th.series[3]!, 0.8), 1.4);
  const list = configurations(p);
  list.forEach((c, i) => {
    const ang = base + ((isInner(p) ? 1 : -1) * relativeMotion(p) * c.tau * Math.PI) / 180;
    const [x, y] = at(ang, p.a);
    square(v, x, y, 3.5, v.th.text);
    // Nummer außen neben die Bahn (bei engen Bahnen mit Mindestabstand)
    const lx = x + 14 * Math.cos(ang);
    const ly = y - 14 * Math.sin(ang);
    text(v, String(i + 1), lx, ly, { size: 13, weight: 700, align: 'center', base: 'middle' });
  });
  dot(v, E[0], E[1], 6, earthColor(v));
  dot(v, P[0], P[1], 5.5, planetColor(v));
  g.restore();
}

function drawElong(v: View, r: Rect, s: SkyState): void {
  const p = s.planet;
  const S = synodic(p);
  const top = isInner(p) ? 60 : 180;
  const ax = axes(v, r, [-S / 2, S / 2], [0, top], {
    xTicks: ticks(-S / 2, S / 2, v.compact ? 4 : 6),
    yTicks: isInner(p) ? [0, 15, 30, 45, 60] : [0, 45, 90, 135, 180],
    fx: (x) => v.fmt.num(x, 0),
    fy: (y) => `${v.fmt.num(y, 0)}°`,
    head: v.tr('cElongHead'),
    xName: 't / d',
  });
  if (s.hidden) {
    unknown(v, ax);
    return;
  }
  const pts = Array.from({ length: 201 }, (_, i) => -S / 2 + (S * i) / 200).map((tau) => [tau, elongation(p, tau, FLAT)] as [number, number]);
  path(v, ax, pts, { color: mainColor(v), width: 2.4 });
  path(v, ax, [[-S / 2, 15], [S / 2, 15]], { color: withAlpha(v.th.text, 0.5), width: 1, dash: [4, 4] });
  const now = wrapTau(s.t, S);
  segment(v, ax.x(now), ax.area.y, ax.x(now), ax.area.y + ax.area.h, planetColor(v), 1.6);
  dot(v, ax.x(now), ax.y(elongation(p, now, FLAT)), 4.5, planetColor(v));
  v.hit(`syn:${ax.area.x}:${ax.area.w}:${Math.round(S)}`, ax.area);
}

export function drawStell(v: View, r: Rect, s: SkyState): void {
  const a = frame(v, r, v.tr('tStell'), stellMessage(v, s));
  const chipH = planetChips(v, a.x, a.y, a.w, s.planet);
  const list = configurations(s.planet);
  const active = s.hidden ? null : currentConfig(s);
  const cfgH = chips(
    v,
    a.x,
    a.y + chipH + 6,
    a.w,
    list.map((c, i) => ({ id: `cf-${c.id}`, label: `${i + 1} ${v.tr(`cfg_${c.id}`)}`, active: active === c.id })),
    v.compact ? 2 : 4,
    v.compact ? 28 : 30,
  );
  const top = a.y + chipH + cfgH + 14;
  const free = a.bottom - top;
  const rows = stellRows(v, s);
  const rowH = v.compact ? 17 : 20;
  const tableH = rowH * (rows.length + 1) + 3;
  const syn = synodicText(v, s);
  if (v.compact) {
    const synH = wrap(v, syn, a.w - 16, 12).length * 16 + 10;
    const rest = Math.max(190, free - tableH - synH - 12);
    drawRotating(v, { x: a.x, y: top, w: a.w, h: rest * 0.58 }, s);
    drawElong(v, { x: a.x, y: top + rest * 0.58 + 4, w: a.w, h: rest * 0.42 }, s);
    table(v, a.x, top + rest + 8, a.w, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1, 1.2], rowH });
    const sy = top + rest + 12 + tableH;
    if (sy + synH <= a.bottom + 4) {
      box(v, { x: a.x, y: sy, w: a.w, h: synH }, { stroke: withAlpha(hotColor(v), 0.7) });
      paragraph(v, syn, a.x + 8, sy + 4, a.w - 16, { size: 12 });
    }
  } else {
    const w = Math.min(a.w * 0.42, free);
    drawRotating(v, { x: a.x, y: top, w, h: free }, s);
    const rx = a.x + w + 10;
    const rw = a.w - w - 10;
    const chartH = Math.max(100, free - tableH - 58);
    drawElong(v, { x: rx, y: top, w: rw, h: chartH }, s);
    table(v, rx, top + chartH + 6, rw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1, 1.6], rowH });
    const sy = top + chartH + 12 + tableH;
    box(v, { x: rx, y: sy, w: rw, h: Math.max(40, a.bottom - sy) }, { stroke: withAlpha(hotColor(v), 0.7) });
    paragraph(v, syn, rx + 8, sy + 4, rw - 16, { size: 12 });
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [s.planet.id as ImageKey, 'stadion', 'auto', 'karussell', 'stoppuhr', 'fernglas']);
}

