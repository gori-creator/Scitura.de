/** Ansicht „Leitung kappen“: neuer Weg und Änderungen in allen Routingtabellen. */
import { type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { changedRouters, hostTable, LINES, nameOf, routeBetween, ROUTERS, type HostId, type NodeId } from './model';
import { badColor, banner, drawMap, okColor, row, titleRow, wayColor, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface CutState {
  target: 'b' | 'c';
  cut: ReadonlySet<string>;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const routeText = (path: readonly string[]): string => path.map((id) => id.toUpperCase()).join(' → ');

export function cutMessage(v: Tv, s: CutState): { text: string; tone: Tone } {
  const n = nameOf(s.target, v.lang);
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const now = routeBetween('a', s.target, s.cut);
  const before = routeBetween('a', s.target)!;
  if (!s.cut.size) return { text: v.tr('cAll', { n, t: before.ms }), tone: 'info' };
  if (!now) return { text: v.tr('cNone', { n }), tone: 'no' };
  if (now.path.join() !== before.path.join()) return { text: v.tr('cNew', { p: routeText(now.path), t: now.ms, o: before.ms }), tone: 'ok' };
  const list = changedRouters(s.cut);
  return { text: v.tr(list.length ? 'cSame' : 'cSameAll', { l: list.map((r) => r.toUpperCase()).join(', ') }), tone: 'info' };
}

const HOSTS: readonly HostId[] = ['a', 'b', 'c'];

/** Alle Tabellen in einer Übersicht; geänderte Einträge sind hinterlegt. */
function overview(v: View, r: Rect, s: CutState): number {
  const rh = v.compact ? 22 : 27;
  const col = (i: number) => r.x + r.w * (0.22 + i * 0.27);
  heading(v, v.tr('cTables'), r.x, r.y + 13);
  let y = r.y + 19;
  row(v, { x: r.x, y, w: r.w, h: rh }, [{ x: r.x + 4, s: v.tr('colAt'), color: v.th.muted, bold: true }, ...HOSTS.map((h, i) => ({ x: col(i), s: v.tr('colTo', { n: h.toUpperCase() }), color: v.th.muted, bold: true }))], undefined, 12.5);
  y += rh;
  for (const id of ROUTERS) {
    const old = hostTable(id);
    const now = hostTable(id, s.cut);
    const cells = HOSTS.map((h, i) => {
      const [a, b] = [old.get(h)?.next, now.get(h)?.next];
      const same = a === b;
      const show = b ? b.toUpperCase() : '✗';
      return { x: col(i), s: s.hidden && s.cut.size ? '?' : same ? show : `${a!.toUpperCase()} ⇒ ${show}`, bold: !same && !s.hidden, color: same || s.hidden ? v.th.text : b ? okColor(v) : badColor(v) };
    });
    const mark = !s.hidden && cells.some((c) => c.bold) ? v.th.series[3]! : undefined;
    row(v, { x: r.x, y, w: r.w, h: rh - 2 }, [{ x: r.x + 4, s: id.toUpperCase(), bold: true }, ...cells], mark, v.compact ? 12.5 : 13);
    y += rh;
  }
  return y - r.y;
}

export function drawCut(v: View, r: Rect, s: CutState): void {
  titleRow(v, v.tr('cTitle', { n: nameOf(s.target, v.lang) }), r.w);
  const pad = 8;
  const full = r.w - 2 * pad;
  const now = s.hidden && s.cut.size ? null : routeBetween('a', s.target, s.cut);
  const before = routeBetween('a', s.target)!;
  const moved = now?.path.join() !== before.path.join();
  const marks = new Map<NodeId, string>([
    ['a', wayColor(v)],
    [s.target, now || s.hidden ? okColor(v) : badColor(v)],
  ]);
  const o = { cut: s.cut, route: now?.path as NodeId[] | undefined, ghost: moved ? (before.path as NodeId[]) : undefined, marks, tapLines: true };
  const m = cutMessage(v, s);
  if (v.compact) {
    let y = 30;
    drawMap(v, { x: pad, y, w: full, h: 262 }, o);
    y += 266;
    y += banner(v, pad, y, full, m.text, m.tone) + 8;
    y += overview(v, { x: pad, y, w: full, h: 0 }, s) + 6;
    const room = r.h - y - 6;
    if (room > 64) drawTile(v, { x: pad, y, w: full, h: Math.min(room, 110) }, tileOf(s, moved, now !== null));
    return;
  }
  const mapW = 470;
  drawMap(v, { x: pad, y: 34, w: mapW, h: 368 }, o);
  const x = pad + mapW + 14;
  const w = r.w - x - pad;
  const used = overview(v, { x, y: 34, w, h: 0 }, s);
  drawTile(v, { x, y: 34 + used + 8, w, h: 368 - used - 8 }, tileOf(s, moved, now !== null));
  const h = banner(v, pad, 408, full, m.text, m.tone, 48);
  text(v, v.tr('cLegend'), pad + 2, 408 + h + 20, { size: 12.5, color: v.th.muted });
}

const tileOf = (s: CutState, moved: boolean, reachable: boolean) => (!s.cut.size ? 'seekabel' : moved && reachable && !s.hidden ? 'navi' : 'sperre');

/** Beschreibung der gekappten Leitungen für die Ergebnisanzeige. */
export const cutList = (cut: ReadonlySet<string>): string =>
  LINES.filter((l) => cut.has(l.code))
    .map((l) => `${l.a.toUpperCase()}–${l.b.toUpperCase()}`)
    .join(', ');
