/**
 * Ansicht „Tabellen aufbauen“: Router tauschen in Runden ihre Entfernungen mit
 * den Nachbarn aus; dazu der Fall „Zählen bis unendlich“.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { neighbours, type NetGraph } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import { BUILD, BUILD_CUT, CHAIN, INFINITE, routerNet, type BuildCase, type NodeId, type RouterId } from './model';
import { badColor, banner, drawMap, node, okColor, parcel, titleRow, wayColor, type Pt, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface BuildState {
  kind: BuildCase;
  /** 1 = Anfang, danach je Runde ein Schritt. */
  step: number;
  move: number | null;
  router: RouterId;
  target: RouterId;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const buildSteps = (k: BuildCase): number => BUILD[k].length;
const netOf = (k: BuildCase): NetGraph => (k === 'start' ? routerNet() : k === 'ausfall' ? routerNet(BUILD_CUT) : { nodes: CHAIN.nodes, edges: CHAIN.edges.slice(1) });
const U = (s: string) => s.toUpperCase();

/** Einträge, die sich in der gezeigten Runde ändern. */
function changes(s: BuildState): Set<string> {
  const list = BUILD[s.kind];
  const out = new Set<string>();
  if (s.step < 2) return out;
  const [a, b] = [list[s.step - 2]!, list[s.step - 1]!];
  for (const [r, t] of b) for (const z of list[0]!.keys()) if (a.get(r)?.get(z)?.cost !== t.get(z)?.cost || a.get(r)?.get(z)?.next !== t.get(z)?.next) out.add(`${r}>${z}`);
  return out;
}

export function buildMessage(v: Tv, s: BuildState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const n = changes(s).size;
  const last = s.step >= buildSteps(s.kind);
  if (s.kind === 'zaehlen') {
    if (s.step === 1) return { text: v.tr('zStart'), tone: 'info' };
    if (last) return { text: v.tr('zEnd', { m: INFINITE }), tone: 'ok' };
    const st = BUILD.zaehlen[s.step - 1]!;
    const c = (r: string) => st.get(r)?.get('r1')?.cost ?? '–';
    return { text: v.tr(s.step === 2 ? 'zFirst' : c('r3') === '–' ? 'zGone' : 'zRound', { r: s.step - 1, a: c('r2'), b: c('r3') }), tone: 'no' };
  }
  if (s.step === 1) return { text: v.tr(s.kind === 'start' ? 'bStart' : 'bCut'), tone: 'info' };
  return { text: v.tr(last ? 'bEnd' : n === 1 ? 'bRoundOne' : 'bRound', { r: s.step - 1, n }), tone: last ? 'ok' : 'info' };
}

/** Rechnung zum gewählten Eintrag: Was haben die Nachbarn gemeldet? */
export function buildReason(v: Tv, s: BuildState): string {
  const list = BUILD[s.kind];
  const { router: r, target: z } = s;
  if (r === z) return v.tr('eSelf', { r: U(r) });
  if (s.step === 1 || s.hidden) return v.tr(s.kind === 'start' ? 'eFirst' : 'eOld', { r: U(r) });
  const old = list[s.step - 2]!;
  const now = list[s.step - 1]!.get(r)?.get(z);
  const parts = neighbours(netOf(s.kind), r).map((n) => {
    const far = old.get(n.id)?.get(z);
    return far ? `${U(n.id)}: ${n.ms} + ${far.cost} = ${n.ms + far.cost}` : `${U(n.id)}: ${v.tr('eUnknown')}`;
  });
  return `${v.tr('eCalc', { r: U(r), z: U(z) })} ${parts.length ? parts.join(' · ') : v.tr('eAlone')} → ${now ? v.tr('eTake', { c: now.cost, n: U(now.next ?? r) }) : v.tr('eNone')}`;
}

/** Entfernungen aller Router zu allen Routern. */
function matrix(v: View, r: Rect, s: BuildState, rh: number): number {
  const g = v.g;
  const list = BUILD[s.kind];
  const state = list[(s.hidden ? 1 : s.step) - 1]!;
  const ids = [...state.keys()] as RouterId[];
  const diff = s.hidden ? new Set<string>() : changes(s);
  const cw = (r.w - 40) / ids.length;
  heading(v, v.tr('bMatrix'), r.x, r.y + 13);
  const y0 = r.y + 20;
  text(v, v.tr('bFrom'), r.x + 2, y0 + rh / 2, { size: 11.5, base: 'middle', color: v.th.muted });
  ids.forEach((z, i) => text(v, U(z), r.x + 40 + cw * (i + 0.5), y0 + rh / 2, { size: 12.5, weight: 700, align: 'center', base: 'middle', color: v.th.muted }));
  ids.forEach((id, j) => {
    const y = y0 + rh * (j + 1);
    text(v, U(id), r.x + 6, y + rh / 2, { size: 13, weight: 700, base: 'middle', color: id === s.router ? wayColor(v) : v.th.text });
    ids.forEach((z, i) => {
      const e = state.get(id)?.get(z);
      const x = r.x + 40 + cw * i;
      const chosen = id === s.router && z === s.target;
      const fresh = diff.has(`${id}>${z}`);
      g.save();
      roundRect(g, x + 1.5, y + 1.5, cw - 3, rh - 3, 4);
      g.fillStyle = fresh ? withAlpha(v.th.series[3]!, v.th.dark ? 0.42 : 0.32) : id === s.router ? withAlpha(wayColor(v), 0.1) : withAlpha(v.th.text, 0.035);
      g.fill();
      if (chosen) {
        g.strokeStyle = wayColor(v);
        g.lineWidth = 2;
        g.stroke();
      }
      g.restore();
      text(v, e ? String(e.cost) : '–', x + cw / 2, y + rh / 2 + 0.5, { size: 13.5, weight: fresh ? 700 : 400, align: 'center', base: 'middle', color: e ? v.th.text : v.th.muted });
    });
  });
  return 20 + rh * (ids.length + 1);
}

/** Meldungen laufen auf allen Leitungen zu den Nachbarn. */
function reports(v: View, at: (id: string) => Pt, net: NetGraph, t: number): void {
  for (const e of net.edges)
    for (const [a, b] of [
      [e.a, e.b],
      [e.b, e.a],
    ] as const) {
      const [p, q] = [at(a), at(b)];
      parcel(v, p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, a[1]!, v.th.series[4]!, 20);
    }
}

/** Verlauf der Entfernungen beim Zählen bis unendlich. */
function curve(v: View, r: Rect, s: BuildState): void {
  const g = v.g;
  const list = BUILD.zaehlen;
  heading(v, v.tr('zCurve'), r.x, r.y + 13);
  const x0 = r.x + 26;
  const y0 = r.y + r.h - 22;
  const w = r.w - 36;
  const h = r.h - 46;
  const X = (i: number) => x0 + (w * i) / (list.length - 1);
  const Y = (c: number) => y0 - (h * c) / INFINITE;
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (let c = 0; c <= INFINITE; c += 4) {
    g.beginPath();
    g.moveTo(x0, Y(c));
    g.lineTo(x0 + w, Y(c));
    g.stroke();
  }
  g.restore();
  for (let c = 0; c <= INFINITE; c += 4) text(v, String(c), x0 - 6, Y(c), { size: 11, align: 'right', base: 'middle', color: v.th.muted });
  for (let i = 0; i < list.length; i += 5) text(v, String(i), X(i), y0 + 13, { size: 11, align: 'center', base: 'middle', color: v.th.muted });
  const upto = s.hidden ? 1 : s.step;
  (['r2', 'r3'] as const).forEach((id, k) => {
    const col = v.th.series[k ? 2 : 0]!;
    g.save();
    g.strokeStyle = col;
    g.fillStyle = col;
    g.lineWidth = 2;
    g.setLineDash(k ? [5, 3] : []);
    g.beginPath();
    let last: Pt | null = null;
    for (let i = 0; i < upto; i++) {
      const c = list[i]!.get(id)?.get('r1')?.cost;
      if (c === undefined) continue;
      last = { x: X(i), y: Y(c) };
      if (i) g.lineTo(last.x, last.y);
      else g.moveTo(last.x, last.y);
    }
    g.stroke();
    if (last) {
      g.beginPath();
      g.arc(last.x, last.y, 4, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    text(v, U(id), r.x + r.w - 44 + k * 26, r.y + 13, { size: 12.5, weight: 700, color: col });
  });
}

export function drawBuild(v: View, r: Rect, s: BuildState): void {
  titleRow(v, v.tr(s.kind === 'zaehlen' ? 'zTitle' : 'bTitle'), r.w, s.hidden ? undefined : { i: s.step, n: buildSteps(s.kind) });
  const pad = 8;
  const full = r.w - 2 * pad;
  const m = buildMessage(v, s);
  const chain = s.kind === 'zaehlen';
  const mapW = v.compact ? full : 410;
  const mapH = v.compact ? (chain ? 90 : 214) : chain ? 100 : 316;
  const mapR: Rect = { x: pad, y: v.compact ? 30 : 34, w: mapW, h: mapH };
  const net = netOf(s.kind);
  let at: (id: string) => Pt;
  if (chain) {
    const y = mapR.y + 40;
    at = (id) => ({ x: mapR.x + mapR.w * (0.14 + (Number(id[1]) - 1) * 0.36), y });
    const g = v.g;
    for (const [a, b, off] of [
      ['r1', 'r2', true],
      ['r2', 'r3', false],
    ] as const) {
      const [p, q] = [at(a), at(b)];
      g.save();
      g.strokeStyle = off ? badColor(v) : withAlpha(v.th.text, 0.4);
      g.lineWidth = 2;
      g.setLineDash(off ? [5, 6] : []);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(q.x, q.y);
      g.stroke();
      g.restore();
      text(v, off ? '✗' : '1', (p.x + q.x) / 2, p.y - 12, { size: 14, weight: 700, align: 'center', base: 'middle', color: off ? badColor(v) : v.th.text });
    }
    for (const id of CHAIN.nodes) node(v, id as NodeId, at(id), id === s.router ? wayColor(v) : undefined);
    for (const id of CHAIN.nodes as RouterId[]) {
      const p = at(id);
      v.hit(`router-${id}`, { x: p.x - 23, y: p.y - 23, w: 46, h: 46 }, v.tr('bPick', { r: U(id) }));
    }
  } else {
    const marks = new Map<NodeId, string>([[s.target, okColor(v)]]);
    marks.set(s.router, wayColor(v));
    at = drawMap(v, mapR, { cut: s.kind === 'ausfall' ? BUILD_CUT : undefined, marks, hideHosts: true, tapRouters: [...(net.nodes as RouterId[])], routerLabel: (id) => v.tr('bPick', { r: U(id) }) }) as (id: string) => Pt;
  }
  if (s.move !== null && s.step > 1 && !s.hidden) reports(v, at, net, s.move);
  const why = buildReason(v, s);
  if (v.compact) {
    let y = mapR.y + mapH + 4;
    y += banner(v, pad, y, full, m.text, m.tone) + 6;
    y += matrix(v, { x: pad, y, w: full, h: 0 }, s, 23) + 4;
    y += paragraph(v, why, pad, y, full, { size: 12.5, maxLines: 4 }) + 6;
    const room = r.h - y - 6;
    if (chain && room > 110) curve(v, { x: pad, y, w: full, h: Math.min(room, 190) }, s);
    else if (room > 60) drawTile(v, { x: pad, y, w: full, h: Math.min(room, 110) }, 'dosentelefon');
    return;
  }
  const x = pad + mapW + 14;
  const w = r.w - x - pad;
  const used = matrix(v, { x, y: 34, w, h: 0 }, s, 29);
  if (chain) {
    curve(v, { x: pad, y: 34 + mapH + 4, w: mapW, h: 212 }, s);
    drawTile(v, { x, y: 34 + used + 12, w, h: 316 - used - 12 }, 'dosentelefon', v.tr('bTile'));
  } else {
    drawTile(v, { x: r.w - pad - 130, y: 34 + used + 6, w: 130, h: 110 }, 'dosentelefon');
    paragraph(v, v.tr('bTile'), x, 34 + used + 8, w - 142, { size: 12.5, color: v.th.muted, maxLines: 5 });
  }
  const y = chain ? 366 : 378;
  const h = banner(v, pad, y, full, m.text, m.tone, 46);
  paragraph(v, why, pad + 2, y + h + 8, full - 4, { size: 14, maxLines: 3 });
}
