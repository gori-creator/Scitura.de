/**
 * Ansicht „Routingtabellen“: Lesen (Station für Station antippen) und
 * Ausfüllen (eigene Einträge, Test mit Schleifen).
 */
import { type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { HOST_AT, hostTable, nameOf, pathMs, readPath, routeBetween, ROUTERS, scoreOwn, traceOwn, type HostId, type NodeId, type RouterId } from './model';
import { cutList, routeText } from './scene-cut';
import { badColor, banner, drawMap, okColor, parcel, row, titleRow, wayColor, type Tone } from './scene-parts';
import { drawTile } from './tiles';

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

/* ------------------------------------------------------------------ */
/* Lesen                                                               */
/* ------------------------------------------------------------------ */

export interface ReadState {
  target: 'b' | 'c';
  cut: ReadonlySet<string>;
  /** Bisheriger Weg als Code. */
  code: string;
  /** Falsch getippte Station. */
  wrong: NodeId | null;
}

export function readMessage(v: Tv, s: ReadState): { text: string; tone: Tone } {
  const path = readPath(s.code, s.target, s.cut);
  const here = path[path.length - 1]!;
  const n = nameOf(s.target, v.lang);
  if (here === s.target) return { text: v.tr('tDone', { p: routeText(path), t: pathMs(path) }), tone: 'ok' };
  if (!routeBetween(here, s.target, s.cut)) return { text: v.tr('tNoWay', { r: here.toUpperCase(), n }), tone: 'no' };
  if (s.wrong) return { text: v.tr('tWrong', { w: s.wrong.toUpperCase(), r: here.toUpperCase(), n }), tone: 'no' };
  return { text: v.tr('tAt', { r: here.toUpperCase(), n }), tone: 'info' };
}

/** Eine Routingtabelle: Ziel, nächste Station, Restzeit. */
function table(v: View, r: Rect, id: RouterId, target: HostId, cut: ReadonlySet<string>): number {
  const t = hostTable(id, cut);
  const rh = 28;
  heading(v, v.tr('tTable', { r: id.toUpperCase() }), r.x, r.y + 13, wayColor(v));
  const cols = [r.x + 6, r.x + r.w * 0.34, r.x + r.w * 0.72];
  let y = r.y + 20;
  row(
    v,
    { x: r.x, y, w: r.w, h: rh },
    [v.tr('colGoal'), v.tr('colNext'), v.tr('colTime')].map((s, i) => ({ x: cols[i]!, s, color: v.th.muted, bold: true })),
    undefined,
    12.5,
  );
  y += rh;
  for (const h of ['a', 'b', 'c'] as const) {
    const e = t.get(h);
    const direct = e?.next === h;
    row(
      v,
      { x: r.x, y, w: r.w, h: rh - 2 },
      [
        { x: cols[0]!, s: h.toUpperCase(), bold: true },
        { x: cols[1]!, s: e ? (direct ? v.tr('direct', { n: h.toUpperCase() }) : e.next!.toUpperCase()) : '–', bold: h === target },
        { x: cols[2]!, s: e ? v.tr('ms', { t: e.cost }) : '–', color: v.th.muted },
      ],
      h === target ? v.th.series[3]! : undefined,
      14,
    );
    y += rh;
  }
  return y - r.y;
}

export function drawRead(v: View, r: Rect, s: ReadState): void {
  const path = readPath(s.code, s.target, s.cut);
  const here = path[path.length - 1]!;
  const done = here === s.target;
  titleRow(v, v.tr('tTitle', { n: nameOf(s.target, v.lang) }), r.w);
  const pad = 8;
  const full = r.w - 2 * pad;
  const marks = new Map<NodeId, string>([
    [s.target, okColor(v)],
    [here, done ? okColor(v) : wayColor(v)],
  ]);
  if (s.wrong) marks.set(s.wrong, badColor(v));
  const o = { cut: s.cut, route: path, marks, tapRouters: done ? [] : ROUTERS.filter((x) => x !== here), routerLabel: (id: RouterId) => v.tr('goTo', { r: id.toUpperCase() }) };
  const mapR: Rect = v.compact ? { x: pad, y: 30, w: full, h: 262 } : { x: pad, y: 34, w: 470, h: 368 };
  const at = drawMap(v, mapR, o);
  // Zielrechner ebenfalls antippbar (letzte Station)
  if (!done) {
    const p = at(s.target);
    v.hit(`router-${s.target}`, { x: p.x - 23, y: p.y - 23, w: 46, h: 46 }, v.tr('goTo', { r: nameOf(s.target, v.lang) }));
  }
  const p = at(here);
  parcel(v, p.x + 17, p.y - 19, s.target.toUpperCase(), v.th.series[4]!, 22);
  const shown = (done ? path[path.length - 2] : here) as RouterId;
  const m = readMessage(v, s);
  if (v.compact) {
    let y = 296;
    y += banner(v, pad, y, full, m.text, m.tone) + 8;
    y += table(v, { x: pad, y, w: full, h: 0 }, shown, s.target, s.cut) + 6;
    const room = r.h - y - 6;
    if (room > 60) drawTile(v, { x: pad, y, w: full, h: Math.min(room, 120) }, 'wegweiser');
    return;
  }
  const x = pad + 470 + 14;
  const w = r.w - x - pad;
  const used = table(v, { x, y: 34, w, h: 0 }, shown, s.target, s.cut);
  drawTile(v, { x, y: 34 + used + 8, w, h: 368 - used - 8 }, 'wegweiser', v.tr('tTile'));
  const h = banner(v, pad, 408, full, m.text, m.tone, 48);
  if (s.cut.size) text(v, v.tr('cutNow', { l: cutList(s.cut) }), pad + 2, 408 + h + 20, { size: 12.5, color: badColor(v) });
  else text(v, v.tr('tNote'), pad + 2, 408 + h + 20, { size: 12.5, color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Ausfüllen                                                           */
/* ------------------------------------------------------------------ */

export interface FillState {
  target: 'b' | 'c';
  cut: ReadonlySet<string>;
  own: Record<RouterId, RouterId | null>;
  tested: boolean;
}

/** Erster Router, von dem aus das Paket nicht ankommt, sonst R1. */
function traceFrom(s: FillState): RouterId {
  const order = ROUTERS.map((r) => ({ r, t: traceOwn(s.own, s.target, r, s.cut) }));
  return (order.find((x) => x.t.end === 'schleife') ?? order.find((x) => x.t.end !== 'an') ?? order[0]!).r;
}

export function fillMessage(v: Tv, s: FillState): { text: string; tone: Tone } {
  const n = nameOf(s.target, v.lang);
  const goal = HOST_AT[s.target];
  if (!s.tested) {
    const open = ROUTERS.filter((r) => r !== goal && !s.own[r]).length;
    return { text: open ? v.tr(open === 1 ? 'fOpenOne' : 'fOpen', { k: open, n }) : v.tr('fReady'), tone: 'info' };
  }
  const t = traceOwn(s.own, s.target, traceFrom(s), s.cut);
  const { reach, best } = scoreOwn(s.own, s.target, s.cut);
  const last = t.path[t.path.length - 1]!.toUpperCase();
  if (t.end === 'schleife') return { text: v.tr('fLoop', { p: routeText(t.path) }), tone: 'no' };
  if (t.end === 'leer') return { text: v.tr('fEmpty', { r: last, k: reach }), tone: 'no' };
  if (t.end === 'gekappt') return { text: v.tr('fCut', { r: last }), tone: 'no' };
  if (best === 6) return { text: v.tr('fBest'), tone: 'ok' };
  return { text: v.tr('fSlow', { k: best }), tone: 'info' };
}

/** Übersicht der eigenen Einträge mit Ergebnis je Router. */
function ownTable(v: View, r: Rect, s: FillState): number {
  const goal = HOST_AT[s.target];
  const rh = v.compact ? 22 : 27;
  heading(v, v.tr('fTable', { n: s.target.toUpperCase() }), r.x, r.y + 13, wayColor(v));
  const cols = [r.x + 6, r.x + r.w * 0.22, r.x + r.w * 0.52];
  let y = r.y + 19;
  row(
    v,
    { x: r.x, y, w: r.w, h: rh },
    [v.tr('colAt'), v.tr('colVia'), s.tested ? v.tr('colTest') : ''].map((c, i) => ({ x: cols[i]!, s: c, color: v.th.muted, bold: true })),
    undefined,
    12.5,
  );
  y += rh;
  for (const id of ROUTERS) {
    const t = traceOwn(s.own, s.target, id, s.cut);
    const fast = t.end === 'an' && pathMs(t.path) === routeBetween(id, s.target, s.cut)?.ms;
    const res = !s.tested ? '' : t.end === 'an' ? (fast ? `✓ ${v.tr('ms', { t: pathMs(t.path) })}` : v.tr('fDetour', { t: pathMs(t.path) })) : v.tr(t.end === 'schleife' ? 'fResLoop' : t.end === 'leer' ? 'fResEmpty' : 'fResCut');
    row(
      v,
      { x: r.x, y, w: r.w, h: rh - 2 },
      [
        { x: cols[0]!, s: id.toUpperCase(), bold: true },
        { x: cols[1]!, s: id === goal ? s.target.toUpperCase() : (s.own[id]?.toUpperCase() ?? '?'), bold: true, color: id === goal || s.own[id] ? v.th.text : v.th.muted },
        { x: cols[2]!, s: res, color: t.end === 'an' ? (fast ? okColor(v) : v.th.muted) : badColor(v) },
      ],
      id === goal ? okColor(v) : undefined,
      13,
    );
    y += rh;
  }
  return y - r.y;
}

export function drawFill(v: View, r: Rect, s: FillState): void {
  titleRow(v, v.tr('fTitle', { n: nameOf(s.target, v.lang) }), r.w);
  const pad = 8;
  const full = r.w - 2 * pad;
  const goal = HOST_AT[s.target];
  const t = traceOwn(s.own, s.target, traceFrom(s), s.cut);
  const arrows = [...ROUTERS.filter((x) => x !== goal && s.own[x]).map((x) => ({ from: x, to: s.own[x]! as NodeId, color: wayColor(v) })), { from: goal, to: s.target as NodeId, color: okColor(v) }];
  const marks = new Map<NodeId, string>([[s.target, okColor(v)]]);
  const o = {
    cut: s.cut,
    route: s.tested && t.path.length > 1 ? t.path : undefined,
    routeColor: t.end === 'an' ? okColor(v) : badColor(v),
    marks,
    arrows,
    tapRouters: ROUTERS.filter((x) => x !== goal),
    routerLabel: (id: RouterId) => v.tr('fSet', { r: id.toUpperCase(), n: s.own[id]?.toUpperCase() ?? '–' }),
  };
  const m = fillMessage(v, s);
  const tile = s.tested && t.end === 'schleife' ? 'kreisel' : 'sortierfach';
  if (v.compact) {
    drawMap(v, { x: pad, y: 30, w: full, h: 262 }, o);
    let y = 296;
    y += banner(v, pad, y, full, m.text, m.tone) + 8;
    y += ownTable(v, { x: pad, y, w: full, h: 0 }, s) + 6;
    const room = r.h - y - 6;
    if (room > 60) drawTile(v, { x: pad, y, w: full, h: Math.min(room, 110) }, tile);
    return;
  }
  drawMap(v, { x: pad, y: 34, w: 470, h: 368 }, o);
  const x = pad + 470 + 14;
  const w = r.w - x - pad;
  const used = ownTable(v, { x, y: 34, w, h: 0 }, s);
  drawTile(v, { x, y: 34 + used + 8, w, h: 368 - used - 8 }, tile);
  const h = banner(v, pad, 408, full, m.text, m.tone, 48);
  text(v, s.cut.size ? v.tr('cutNow', { l: cutList(s.cut) }) : v.tr('fNote'), pad + 2, 408 + h + 20, { size: 12.5, color: s.cut.size ? badColor(v) : v.th.muted });
}
