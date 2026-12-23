/** Ansicht „Verklemmung“: Betriebsmittelgraph mit den vier Bedingungen und speisende Philosophen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import {
  arrow,
  badColor,
  badge,
  banner,
  box,
  card,
  CODE_LINE,
  codePanel,
  line,
  mainColor,
  okColor,
  paragraph,
  text,
  threadColor,
  threadLines,
  tint,
  title,
  type Message,
  type Tv,
  type View,
} from './common';
import {
  allDone,
  brokenBy,
  CONDITIONS,
  deadlockMachine,
  explore,
  findCycle,
  forksOf,
  resourceGraph,
  runSchedule,
  simulateTable,
  tableCycle,
  tableStuck,
  tableWaits,
  waitsFor,
  type Edge,
  type Remedy,
  type Table,
} from './model';
import { photos } from './tiles';

export interface DeadState {
  remedy: Remedy;
  schedule: string;
  hidden: boolean;
}
export interface TableState {
  n: number;
  events: string;
  ordered: boolean;
  hidden: boolean;
}

export const resourceName = (v: Tv, r: string): string => v.tr(r === 'D' ? 'printer' : 'scanner');

export function deadMessage(v: Tv, s: DeadState): Message {
  if (s.hidden) return { text: v.tr('deadHidden'), tone: 'info' };
  const m = deadlockMachine(s.remedy);
  const { state, rows } = runSchedule(m, s.schedule);
  if (findCycle(resourceGraph(m, state))) return { text: v.tr('deadCycle'), tone: 'no' };
  if (allDone(m, state)) return { text: v.tr('deadDone'), tone: 'ok' };
  const last = rows[rows.length - 1];
  if (last?.waited) return { text: v.tr('deadWait', { t: last.thread === 0 ? 'A' : 'B', o: last.thread === 0 ? 'B' : 'A', s: waitsFor(m, state, last.thread).map((x) => resourceName(v, x)).join(', ') }), tone: 'info' };
  if (!rows.length) return { text: v.tr(`dead_${s.remedy}`), tone: s.remedy === 'keine' ? 'info' : 'ok' };
  return { text: v.tr('deadGo'), tone: 'info' };
}

/** Lage der Knoten: Threads links und rechts, Betriebsmittel oben und unten; Kanten kreuzen sich nicht. */
export function graphNodes(r: Rect): Record<string, { x: number; y: number; w: number; h: number; round: boolean }> {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const bw = Math.min(96, r.w * 0.34);
  return {
    t0: { x: r.x + 36, y: cy, w: 44, h: 44, round: true },
    t1: { x: r.x + r.w - 36, y: cy, w: 44, h: 44, round: true },
    D: { x: cx, y: r.y + 28, w: bw, h: 34, round: false },
    S: { x: cx, y: r.y + r.h - 28, w: bw, h: 34, round: false },
  };
}

function border(node: { x: number; y: number; w: number; h: number; round: boolean }, dx: number, dy: number, gap: number): [number, number] {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const t = node.round ? node.w / 2 : Math.min(Math.abs((node.w / 2) / (ux || 1e-9)), Math.abs((node.h / 2) / (uy || 1e-9)));
  return [node.x + ux * (t + gap), node.y + uy * (t + gap)];
}

export function drawGraph(v: View, r: Rect, edges: readonly Edge[], cycle: boolean, hidden: boolean): void {
  const nodes = graphNodes(r);
  if (!hidden)
    for (const e of edges) {
      const a = nodes[e.from]!;
      const b = nodes[e.to]!;
      const from = border(a, b.x - a.x, b.y - a.y, 3);
      const to = border(b, a.x - b.x, a.y - b.y, 4);
      const color = cycle ? badColor(v) : e.kind === 'belegt' ? v.th.text : mainColor(v);
      arrow(v, from, to, { color, width: cycle ? 3.5 : 2.2, dash: e.kind === 'wartet' ? [7, 5] : [] });
    }
  for (const id of ['t0', 't1']) {
    const n = nodes[id]!;
    badge(v, id === 't0' ? 0 : 1, n.x, n.y, 22);
  }
  for (const id of ['D', 'S']) {
    const n = nodes[id]!;
    box(v, { x: n.x - n.w / 2, y: n.y - n.h / 2, w: n.w, h: n.h }, { stroke: v.th.text, width: 1.6, radius: 4 });
    line(v, v.tr(id === 'D' ? 'printer' : 'scanner'), n.x, n.y + 5, n.w - 6, { size: 13.5, weight: 700, align: 'center' });
  }
}

/** Legende unter dem Graphen; gibt die Höhe zurück. */
function legend(v: View, x: number, y: number, w: number): number {
  const item = (px: number, py: number, dash: number[], label: string, color: string) => {
    arrow(v, [px, py], [px + 34, py], { color, dash });
    line(v, label, px + 42, py + 4, w / 2 - 48, { size: 12.5 });
  };
  item(x, y + 10, [], v.tr('legendHeld'), v.th.text);
  item(x + w / 2, y + 10, [7, 5], v.tr('legendWaits'), mainColor(v));
  return 22;
}

/** Die vier Bedingungen mit Zeichen; gibt die Höhe zurück. */
export function conditions(v: View, x: number, y: number, w: number, s: DeadState): number {
  const m = deadlockMachine(s.remedy);
  const { state } = runSchedule(m, s.schedule);
  const cycle = findCycle(resourceGraph(m, state)) !== null;
  const broken = brokenBy(s.remedy);
  text(v, v.tr('condHead'), x, y + 13, { size: 12.5, weight: 700, color: v.th.muted });
  CONDITIONS.forEach((c, i) => {
    const off = c === broken;
    const active = c === 'kreis' ? cycle : !off;
    const mark = s.hidden ? '?' : off ? '✗' : active ? '✓' : '○';
    const note = s.hidden ? '' : off ? v.tr('condOff') : c === 'kreis' ? (cycle ? v.tr('condNow') : v.tr('condNot')) : v.tr('condOn');
    const top = y + 20 + i * 19;
    text(v, mark, x + 8, top + 13, { size: 13, weight: 700, align: 'center', color: off ? okColor(v) : active ? v.th.text : v.th.muted });
    line(v, `${v.tr(`cond_${c}`)}${note ? ` – ${note}` : ''}`, x + 20, top + 13, w - 20, { size: 12.5, weight: c === 'kreis' && cycle && !s.hidden ? 700 : 400 });
  });
  return 20 + CONDITIONS.length * 19;
}

const found = new Map<Remedy, { total: number; stuck: number }>();
export function deadSummary(remedy: Remedy): { total: number; stuck: number } {
  let out = found.get(remedy);
  if (!out) {
    const e = explore(deadlockMachine(remedy));
    out = { total: e.runs.length + e.stuck.length, stuck: e.stuck.length };
    found.set(remedy, out);
  }
  return out;
}

function threadCard(v: View, r: Rect, s: DeadState, t: 0 | 1): void {
  const m = deadlockMachine(s.remedy);
  const { state } = runSchedule(m, s.schedule);
  card(v, r, threadColor(v, t));
  badge(v, t, r.x + 20, r.y + 18, 11);
  text(v, `Thread ${t === 0 ? 'A' : 'B'}`, r.x + 38, r.y + 23, { size: 14, weight: 700 });
  // Verdeckt: Das Wartezeichen würde die Verklemmung verraten
  const lines = threadLines(v, m, state, t).map((l) => (s.hidden && l.state === 'wait' ? { ...l, state: 'now' as const } : l));
  codePanel(v, r.x + 5, r.y + 32, r.w - 10, lines, threadColor(v, t));
  v.hit(`run-${t === 0 ? 'a' : 'b'}`, r, v.tr('stepOf', { t: t === 0 ? 'A' : 'B' }));
}

export function drawDead(v: View, r: Rect, s: DeadState): void {
  const wide = !v.compact;
  title(v, v.tr('deadTitle'), r.w);
  const m = deadlockMachine(s.remedy);
  const { state } = runSchedule(m, s.schedule);
  const edges = resourceGraph(m, state);
  const cycle = findCycle(edges) !== null;
  const sum = deadSummary(s.remedy);
  const sumText = s.hidden ? v.tr('runsHidden') : v.tr('deadRuns', { k: sum.stuck, n: sum.total });
  const w = r.w - 16;
  const lines = Math.max(...m.programs.map((p) => p.length));
  const cardH = 32 + lines * CODE_LINE + 8;
  let y = 32;
  const list = [{ key: 'enge' as const, caption: 'pNarrow' }, { key: 'bruecke' as const, caption: 'pBridge' }, { key: 'ampel' as const, caption: 'pLights' }];
  if (wide) {
    const left = 320;
    const graph: Rect = { x: 8, y, w: left, h: 240 };
    box(v, graph);
    drawGraph(v, graph, edges, cycle && !s.hidden, s.hidden);
    legend(v, 16, y + 248, left - 8);
    const cw = (w - left - 14) / 2;
    threadCard(v, { x: 16 + left, y, w: cw, h: cardH }, s, 0);
    threadCard(v, { x: 22 + left + cw, y, w: cw, h: cardH }, s, 1);
    conditions(v, 16 + left, y + cardH + 8, w - left - 8, s);
    y += Math.max(276, cardH + 8 + 98) + 4;
    y += paragraph(v, sumText, 8, y, w, { size: 12.5, weight: 700 }) + 4;
    y += banner(v, 8, y, w, deadMessage(v, s)) + 6;
    photos(v, 8, y, w, r.h - 8, list, 140);
  } else {
    const graph: Rect = { x: 8, y, w, h: 196 };
    box(v, graph);
    drawGraph(v, graph, edges, cycle && !s.hidden, s.hidden);
    y += 200;
    y += legend(v, 12, y, w - 8) + 4;
    const half = (w - 6) / 2;
    threadCard(v, { x: 8, y, w: half, h: cardH }, s, 0);
    threadCard(v, { x: 14 + half, y, w: half, h: cardH }, s, 1);
    y += cardH + 6;
    y += conditions(v, 8, y, w, s) + 4;
    y += paragraph(v, sumText, 8, y, w, { size: 12.5, weight: 700 }) + 4;
    y += banner(v, 8, y, w, deadMessage(v, s)) + 6;
    photos(v, 8, y, w, r.h - 8, list, 130);
  }
}

/* ---------------- Speisende Philosophen ---------------- */

export function tableMessage(v: Tv, s: TableState): Message {
  if (s.hidden) return { text: v.tr('tableHidden'), tone: 'info' };
  const t = simulateTable(s.n, s.events, s.ordered);
  if (tableStuck(t, s.ordered)) return { text: v.tr('tableStuck', { n: s.n }), tone: 'no' };
  if (tableCycle(t, s.ordered)) return { text: v.tr('deadCycle'), tone: 'no' };
  if (t.blocked !== null) return { text: v.tr('tableBlocked', { p: t.blocked + 1 }), tone: 'info' };
  if (!s.events) return { text: v.tr(s.ordered ? 'tableOrdered' : 'tableStart'), tone: s.ordered ? 'ok' : 'info' };
  const eating = t.stage.filter((x) => x === 2).length;
  return { text: v.tr('tableEating', { n: eating, k: Math.floor(s.n / 2) }), tone: 'info' };
}

/** Zustand eines Platzes als Satz. */
export function seatText(v: Tv, t: Table, i: number, ordered: boolean): string {
  const [first, second] = forksOf(i, t.n, ordered);
  if (t.stage[i] === 2) return v.tr('seatEats', { a: first + 1, b: second + 1 });
  const wait = tableWaits(t, ordered).find((w) => w.seat === i);
  if (t.stage[i] === 1) return v.tr(wait ? 'seatWaits' : 'seatHas', { a: first + 1, b: second + 1 });
  return v.tr(wait ? 'seatBlocked' : 'seatThinks', { a: first + 1 });
}

/** Lage von Tellern und Gabeln um den Tisch. */
export function tableLayout(cx: number, cy: number, radius: number, n: number) {
  const step = (Math.PI * 2) / n;
  const plateAt = (i: number) => -Math.PI / 2 + (i + 0.5) * step;
  const plateR = Math.min(radius * 0.22, radius * 0.62 * Math.sin(step / 2) * 0.62);
  const ring = radius * 0.62;
  const half = Math.asin(Math.min(1, plateR / ring));
  const point = (a: number, r: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  return {
    plateR,
    plate: (i: number) => point(plateAt(i), ring),
    /** Gabel `f` liegt zwischen Teller `f − 1` und Teller `f`, gehalten rückt sie an den Teller. */
    fork: (f: number, holder: number | null) => {
      const free = -Math.PI / 2 + f * step;
      const a = holder === null ? free : plateAt(holder) + (holder === f ? -1 : 1) * Math.min(half + 0.13, step / 2 - 0.04);
      return { a, at: point(a, ring), label: point(a, radius * 0.9) };
    },
  };
}

function fork(v: View, x: number, y: number, angle: number, len: number, color: string): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle + Math.PI / 2);
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(0, -len * 0.05);
  g.lineTo(0, len / 2);
  g.stroke();
  g.lineWidth = 1.8;
  g.beginPath();
  for (const d of [-4, 0, 4]) {
    g.moveTo(d, -len / 2);
    g.lineTo(d, -len * 0.14);
  }
  g.moveTo(-4, -len * 0.14);
  g.lineTo(4, -len * 0.14);
  g.stroke();
  g.restore();
}

export function drawTableScene(v: View, r: Rect, s: TableState): void {
  const wide = !v.compact;
  title(v, v.tr('tableTitle'), r.w);
  const t = simulateTable(s.n, s.events, s.ordered);
  const w = r.w - 16;
  const radius = wide ? Math.min(190, (r.h - 44) / 2) : Math.min(166, w / 2);
  const cx = wide ? 8 + radius : r.w / 2;
  const cy = 34 + radius;
  const g = v.g;
  const L = tableLayout(cx, cy, radius, s.n);
  g.save();
  g.beginPath();
  g.arc(cx, cy, radius * 0.8, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.16 : 0.1);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.stroke();
  g.restore();
  for (let i = 0; i < s.n; i++) {
    const [x, y] = L.plate(i);
    const stage = s.hidden ? 0 : t.stage[i]!;
    g.save();
    g.beginPath();
    g.arc(x, y, L.plateR, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = tint(v, stage === 2 ? okColor(v) : stage === 1 ? mainColor(v) : v.th.muted, stage > 0);
    g.fill();
    g.strokeStyle = stage === 2 ? okColor(v) : stage === 1 ? mainColor(v) : v.th.muted;
    g.lineWidth = stage ? 2.6 : 1.4;
    g.stroke();
    g.beginPath();
    g.arc(x, y, L.plateR * 0.68, 0, Math.PI * 2);
    g.lineWidth = 0.8;
    g.stroke();
    g.restore();
    text(v, `P${i + 1}`, x, y + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle' });
    v.hit(`seat-${i + 1}`, { x: x - L.plateR, y: y - L.plateR, w: L.plateR * 2, h: L.plateR * 2 }, `P${i + 1}: ${s.hidden ? '?' : seatText(v, t, i, s.ordered)}`);
  }
  for (let f = 0; f < s.n; f++) {
    const holder = s.hidden ? null : t.fork[f]!;
    const at = L.fork(f, holder);
    fork(v, at.at[0], at.at[1], at.a, Math.min(46, radius * 0.27), holder === null ? v.th.muted : v.th.text);
    text(v, String(f + 1), at.label[0], at.label[1] + 0.5, { size: 12.5, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
  }
  const table = (x: number, y: number, width: number): number => {
    text(v, v.tr('seatHead'), x, y + 13, { size: 12.5, weight: 700, color: v.th.muted });
    let h = 20;
    for (let i = 0; i < s.n; i++) {
      roundRect(g, x, y + h, width, 19, 4);
      if (i % 2 === 0) {
        g.save();
        g.fillStyle = withAlpha(v.th.text, 0.05);
        g.fill();
        g.restore();
      }
      text(v, `P${i + 1}`, x + 6, y + h + 14, { size: 12.5, weight: 700 });
      line(v, s.hidden ? '?' : `${seatText(v, t, i, s.ordered)} · ${v.tr('meals', { n: t.meals[i]! })}`, x + 34, y + h + 14, width - 38, { size: 12.5 });
      h += 20;
    }
    return h;
  };
  const list = [{ key: 'teller' as const, caption: 'pPlate' }, { key: 'gabeln' as const, caption: 'pForks' }, { key: 'stapel' as const, caption: 'pStack' }];
  if (wide) {
    const x = 24 + 2 * radius;
    const width = r.w - x - 8;
    let y = 34 + table(x, 34, width) + 6;
    y += banner(v, x, y, width, tableMessage(v, s)) + 6;
    photos(v, x, y, width, r.h - 8, list, 130);
  } else {
    let y = cy + radius + 6;
    y += table(8, y, w) + 4;
    y += banner(v, 8, y, w, tableMessage(v, s)) + 6;
    photos(v, 8, y, w, r.h - 8, list, 130);
  }
}
