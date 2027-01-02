/** Ansicht „Netze“: richtige und falsche Netze zusammenfalten. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, stack, titleRow, veilCard, type Message, type View } from './common';
import { centroid, dihedral, platonic, PLATONIC_IDS, type PlatonicId, type V3 } from './model';
import { NAMES } from './names';
import { catalog, check, fold, NET_TOTAL, type Net } from './nets';
import { fillFace, line } from './render';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface NetState {
  id: PlatonicId;
  nr: number;
  /** Faltung 0 … 1 */
  t: number;
}

export function netNo(s: Pick<NetState, 'id' | 'nr'>): number {
  return Math.max(1, Math.min(catalog(s.id).nets.length, Math.round(s.nr)));
}
export const netOf = (s: Pick<NetState, 'id' | 'nr'>): Net => catalog(s.id).nets[netNo(s) - 1]!;
export const netValid = (s: Pick<NetState, 'id' | 'nr'>): boolean => catalog(s.id).valid[netNo(s) - 1]!;

function verdictText(v: Pick<View, 'say'>, s: NetState): Message {
  const c = check(netOf(s), dihedral(platonic(s.id)));
  return c.ok
    ? { tone: 'ok', text: v.say('Passt! Jede Fläche kommt genau einmal vor: ein richtiges Netz.', 'It fits! Every face appears exactly once: a correct net.') }
    : { tone: 'no', text: v.say(`Kein Netz: ${c.doubled.length} ${c.doubled.length === 1 ? 'Fläche liegt' : 'Flächen liegen'} doppelt (rot), ${c.missing} ${c.missing === 1 ? 'Stelle bleibt' : 'Stellen bleiben'} offen.`, `Not a net: ${c.doubled.length} ${c.doubled.length === 1 ? 'face lies' : 'faces lie'} twice (red), ${c.missing} ${c.missing === 1 ? 'spot stays' : 'spots stay'} open.`) };
}

export function netMessage(v: Pick<View, 'say' | 'veiled'>, s: NetState): Message {
  if (s.t >= 0.999 && !v.veiled) return verdictText(v, s);
  return { tone: 'info', text: v.say('Überlege zuerst: Lässt sich das zusammenfalten? Dann probiere es aus.', 'First think: does it fold up? Then try it.') };
}
export function netResult(v: Pick<View, 'say'>, s: NetState): string {
  return netValid(s) ? v.say('Ja, ein richtiges Netz', 'Yes, a correct net') : v.say('Nein, kein Netz', 'No, not a net');
}

export function drawNets(v: View, r: Rect, s: NetState): void {
  const cat = catalog(s.id);
  const nr = netNo(s);
  titleRow(v, `${NAMES[s.id][v.lang]}: ${v.say('Figur', 'figure')} ${nr} ${v.say('von', 'of')} ${cat.nets.length}`, r.w, `${v.say('gefaltet', 'folded')} ${v.fmt.num(Math.round(s.t * 100), 0)} %`);
  const bottom = footer(v, r, netMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['faltschachtel', 'papiermodell']);
  const [upper, table] = stack(main, tableHeight(5), v.compact ? 0.26 : 0.3);
  foldScene(v, upper, s);
  if (v.veiled) return veilCard(v, table);
  drawTable(v, table, {
    head: [v.say('Körper', 'Solid'), v.say('Flächen', 'faces'), v.say('verschiedene Netze', 'different nets')],
    rows: PLATONIC_IDS.map((id) => [NAMES[id][v.lang], String(platonic(id).faces.length), v.fmt.num(NET_TOTAL[id], 0)]),
    active: PLATONIC_IDS.indexOf(s.id),
    widths: [1.4, 0.8, 1.6],
  });
}

function foldScene(v: View, r: Rect, s: NetState): void {
  const angle = dihedral(platonic(s.id));
  const net = netOf(s);
  const polys = fold(net, s.t, angle);
  const all = polys.flat();
  // Mitte und Größe: von der flachen zur gefalteten Form überblenden
  const extent = (list: V3[]) => {
    const lo = [0, 1, 2].map((k) => Math.min(...list.map((q) => q[k]!)));
    const hi = [0, 1, 2].map((k) => Math.max(...list.map((q) => q[k]!)));
    const c: V3 = [(lo[0]! + hi[0]!) / 2, (lo[1]! + hi[1]!) / 2, (lo[2]! + hi[2]!) / 2];
    return { c, rad: Math.max(...list.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]))) };
  };
  const now = extent(all);
  const state = check(net, angle);
  const done = s.t >= 0.999 && !v.veiled;
  // Offene Stellen: Flächen eines richtigen Netzes, die niemand bedeckt
  const open: V3[][] = [];
  if (done && !state.ok) {
    const mids = polys.map(centroid);
    for (const face of fold(catalog(s.id).nets[0]!, 1, angle)) {
      const c = centroid(face);
      if (!mids.some((m) => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]) < 1e-4)) open.push(face);
    }
  }
  const doubled = new Set(done ? state.doubled : []);
  v.three(
    r,
    now.rad * 1.02,
    (pr, g) => {
      const screen = polys.map((p) => p.map((q) => pr.px(q)));
      const depth = (i: number) => screen[i]!.reduce((sum, q) => sum + q[2], 0) / screen[i]!.length - (doubled.has(i) ? 0.02 : 0);
      for (const i of screen.map((_, k) => k).sort((a, b) => depth(b) - depth(a))) {
        const col = doubled.has(i) ? v.th.series[1]! : v.th.series[[0, 2, 3][i % 3]!]!;
        fillFace(g, screen[i]!, col, doubled.has(i) ? 0.75 : s.t > 0.5 ? 0.55 : 0.34, 0, v.th);
        screen[i]!.forEach((a, k) => line(g, a, screen[i]![(k + 1) % screen[i]!.length]!, withAlpha(v.th.text, 0.8), 1.6));
      }
      for (const face of open) {
        const pts = face.map((q) => pr.px(q));
        pts.forEach((a, k) => line(g, a, pts[(k + 1) % pts.length]!, v.th.series[1]!, 2.6, [6, 5]));
      }
    },
    now.c,
  );
}
