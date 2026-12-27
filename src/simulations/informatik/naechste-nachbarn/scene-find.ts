/**
 * Ansicht „Nachbarn finden“: neuen Punkt setzen, auf eine gemeinsame Skala
 * umrechnen, Abstände berechnen, sortieren, die k nächsten wählen, abstimmen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, mainColor, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { pointName, value, type DataSet } from './data';
import { classColor, drawPlot, legend, marker, type Frame } from './parts';
import { neighbours, vote, type Metric, type Neighbour, type Query, type Vote } from './model';
import { drawTile, type ImageKey } from './tiles';

export const FIND_STEPS = 8;
/** Diese Punkte werden in den Schritten 2 bis 4 einzeln vorgerechnet. */
export const SHOWN = [0, 1, 2] as const;

export interface FindState {
  set: DataSet;
  q: Query;
  k: number;
  metric: Metric;
  step: number;
  hidden: boolean;
}
export const findResult = (s: FindState): { near: Neighbour[]; vote: Vote } => {
  const near = neighbours(s.set.train, s.q, s.metric);
  return { near, vote: vote(near, s.k) };
};
/** Stimmen als Text, z. B. „Apfel 3, Orange 2“. */
export const voteText = (v: Tv, set: DataSet, r: Vote): string =>
  r.counts
    .map((n, c) => ({ n, c }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - a.n || a.c - b.c)
    .map((x) => `${set.classes[x.c]![v.lang]} ${x.n}`)
    .join(', ');

export function findMessage(v: Tv, s: FindState): Message {
  const { near, vote: r } = findResult(s);
  const vars = { k: r.k, i: s.step, n: FIND_STEPS };
  if (s.hidden && s.step >= 6) return { text: v.tr('guess'), tone: 'info' };
  if (s.step <= 6) return { text: v.tr(`fStep${s.step}`, { ...vars, p: pointName(SHOWN[Math.max(0, s.step - 2)] ?? 0) }), tone: 'info' };
  if (s.step === 7) return { text: v.tr('fStep7', vars), tone: 'info' };
  const winner = s.set.classes[r.winner][v.lang];
  const first = near.slice(0, r.k).find((n) => n.c === r.winner)!;
  return r.tie
    ? { text: v.tr('fTie', { ...vars, votes: voteText(v, s.set, r), p: pointName(first.i), c: winner }), tone: 'ok' }
    : { text: v.tr('fWin', { ...vars, votes: voteText(v, s.set, r), c: winner }), tone: 'ok' };
}

/** Rechnung zur Skala für ein Merkmal. */
export function scaleLine(v: Tv, set: DataSet, axis: 0 | 1, i: number): string {
  const x = v.fmt.num(value(set.features[axis], i), set.features[axis].digits);
  const u = v.fmt.num(i * 0.2, 1);
  const by = v.lang === 'de' ? ':' : '÷';
  if (set.id === 'obst') return axis === 0 ? `u = (${x} − 50) ${by} 25 = ${u}` : `v = (${x} − 4) · 2 = ${u}`;
  return axis === 0 ? `u = (${x} − 10) ${by} 2 = ${u}` : `v = ${x} ${by} 60 = ${u}`;
}
/** Abstand zu einem Punkt als Rechnung. */
export function distanceLines(v: Tv, s: Pick<FindState, 'set' | 'q' | 'metric'>, i: number): string[] {
  const p = s.set.train[i]!;
  const du = Math.abs(p.x - s.q.x) * 0.2;
  const dv = Math.abs(p.y - s.q.y) * 0.2;
  const f = (n: number) => v.fmt.num(n, 2);
  const d = s.metric === 'e' ? Math.sqrt(du * du + dv * dv) : du + dv;
  const sign = Math.abs(d * 100 - Math.round(d * 100)) < 1e-6 ? '=' : '≈';
  const last = s.metric === 'e' ? [`d = √(${f(du)}² + ${f(dv)}²)`, `d = √${f(du * du + dv * dv)} ${sign} ${f(d)}`] : [`d = ${f(du)} + ${f(dv)} = ${f(d)}`];
  return [`Δu = |${f(p.x * 0.2)} − ${f(s.q.x * 0.2)}| = ${f(du)}`, `Δv = |${f(p.y * 0.2)} − ${f(s.q.y * 0.2)}| = ${f(dv)}`, ...last];
}

export interface TableRow {
  i: number;
  c: 0 | 1 | 2;
  d: number;
}
/** Kompakte Liste in Spalten: Nummer, Name, Klassenzeichen, Abstand. */
export function distanceTable(v: View, r: Rect, rows: readonly TableRow[], o: { marked?: number; ranked?: boolean; hide?: boolean } = {}): void {
  const cols = Math.max(1, Math.min(3, Math.floor(r.w / 108)));
  const per = Math.ceil(rows.length / cols);
  const rowH = Math.min(22, r.h / per);
  const cw = r.w / cols;
  rows.forEach((row, n) => {
    const x = r.x + Math.floor(n / per) * cw;
    const y = r.y + (n % per) * rowH + rowH / 2;
    if (o.marked && n < o.marked) {
      v.g.save();
      v.g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.12);
      v.g.fillRect(x, y - rowH / 2, cw - 4, rowH);
      v.g.restore();
    }
    if (o.ranked) text(v, `${n + 1}.`, x + 22, y + 0.5, { size: 12, align: 'right', base: 'middle', color: v.th.muted });
    const base = x + (o.ranked ? 28 : 4);
    text(v, pointName(row.i), base, y + 0.5, { size: 12.5, weight: 700, base: 'middle' });
    marker(v, row.c, base + 28, y, 4.5);
    text(v, o.hide ? '?' : v.fmt.num(row.d, 2), x + cw - 10, y + 0.5, { size: 12.5, align: 'right', base: 'middle' });
  });
}

const CLASS_TILES: Record<string, readonly ImageKey[]> = { obst: ['apfel', 'orange', 'zitrone'], buch: ['regal', 'regal', 'regal'] };

function panelContent(v: View, r: Rect, s: FindState): void {
  const { set } = s;
  const { near, vote: r0 } = findResult(s);
  const x = r.x;
  let y = r.y;
  const head = (key: string, vars: Record<string, string | number> = {}) => {
    y += paragraph(v, v.tr(key, vars), x, y, r.w, { size: v.compact ? 14 : 15, weight: 700 }) + 6;
  };
  const line = (s2: string, size = 13, color?: string) => {
    y += paragraph(v, s2, x, y, r.w, { size, color }) + 2;
  };
  const bottom = r.y + r.h;
  if (s.step === 1) {
    head('fHead1');
    const [fx, fy] = set.features;
    line(v.tr('fValues', { a: fx.name[v.lang], x: v.fmt.num(value(fx, s.q.x), fx.digits), u: fx.unit[v.lang], b: fy.name[v.lang], y: v.fmt.num(value(fy, s.q.y), fy.digits), w: fy.unit[v.lang] }).replace(/ +,/g, ',').trim());
    line(v.tr('fScale'), 13, v.th.muted);
    line(scaleLine(v, set, 0, s.q.x), 14);
    line(scaleLine(v, set, 1, s.q.y), 14);
    const h = Math.min(150, bottom - y - 8);
    if (h > 60) {
      const w = (r.w - 10) / 2;
      drawTile(v, { x, y: y + 8, w, h }, set.id === 'obst' ? 'waage' : 'regal', v.tr(set.id === 'obst' ? 'capScale' : 'capShelf'));
      drawTile(v, { x: x + w + 10, y: y + 8, w, h }, set.id === 'obst' ? 'messschieber' : 'lineal', v.tr(set.id === 'obst' ? 'capCaliper' : 'capRuler'));
    }
    return;
  }
  if (s.step <= 4) {
    const i = SHOWN[s.step - 2]!;
    const p = set.train[i]!;
    head('fHeadDist', { p: pointName(i), c: set.classes[p.c][v.lang] });
    line(v.tr('fPoint', { u: v.fmt.num(p.x * 0.2, 1), v: v.fmt.num(p.y * 0.2, 1), a: v.fmt.num(s.q.x * 0.2, 1), b: v.fmt.num(s.q.y * 0.2, 1) }), 13, v.th.muted);
    for (const l of distanceLines(v, s, i)) line(l, 14.5);
    return;
  }
  if (s.step <= 7) {
    head(s.step === 5 ? 'fHead5' : s.step === 6 ? 'fHead6' : 'fHead7', { k: r0.k, n: set.train.length });
    // Verdeckt würde schon die Reihenfolge die Nachbarn verraten
    if (s.hidden && s.step >= 6) {
      line('?', 20);
      return;
    }
    const rows: TableRow[] = s.step === 5 ? set.train.map((p, i) => ({ i, c: p.c, d: near.find((n) => n.i === i)!.d })) : near.map((n) => ({ i: n.i, c: n.c, d: n.d }));
    distanceTable(v, { x, y, w: r.w, h: bottom - y }, rows, { ranked: s.step >= 6, marked: s.step === 7 ? r0.k : 0, hide: s.hidden });
    return;
  }
  head('fHead8', { k: r0.k });
  if (s.hidden) {
    line('?', 20);
    return;
  }
  const rowH = v.compact ? 30 : 36;
  set.classes.forEach((name, c) => {
    const n = r0.counts[c]!;
    marker(v, c as 0, x + 8, y + rowH / 2, 6);
    text(v, name[v.lang], x + 20, y + rowH / 2 + 0.5, { size: 13, base: 'middle', weight: c === r0.winner ? 700 : 400 });
    const bx = x + Math.min(150, r.w * 0.45);
    const bw = x + r.w - bx - 26;
    v.g.save();
    v.g.fillStyle = withAlpha(classColor(v, c as 0), 0.55);
    v.g.fillRect(bx, y + 7, (bw * n) / r0.k, rowH - 14);
    v.g.restore();
    text(v, String(n), x + r.w - 4, y + rowH / 2 + 0.5, { size: 14, weight: 700, align: 'right', base: 'middle' });
    y += rowH;
  });
  y += 6;
  y += paragraph(v, `${v.tr('result')}: ${set.classes[r0.winner][v.lang]}`, x, y, r.w, { size: v.compact ? 16 : 19, weight: 700, color: okColor(v) }) + 6;
  const h = Math.min(170, bottom - y);
  if (h > 56) drawTile(v, { x, y, w: Math.min(r.w, h * 1.5), h }, CLASS_TILES[set.id]![r0.winner]!);
}

export function drawFind(v: View, r: Rect, s: FindState): Frame {
  titleRow(v, v.tr(v.compact ? 'fTitleShort' : 'fTitle'), r.w, v.tr('stepOf', { i: s.step, n: FIND_STEPS }));
  const m = findMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const top = 30;
  const bottom = r.h - bh - 16;
  const { near, vote: r0 } = findResult(s);
  const marked = s.step >= 7 && !s.hidden ? near.slice(0, r0.k).map((n) => n.i) : [];
  const single = s.step >= 2 && s.step <= 4 ? [SHOWN[s.step - 2]!] : [];
  const plotW = v.compact ? r.w - 16 : Math.min(r.w * 0.55, bottom - top + 8);
  const lh = legend(v, s.set, 10, top, plotW - 4, v.tr('newPoint'));
  const plotH = v.compact ? Math.min(plotW + 16, (bottom - top - lh) * 0.6) : bottom - top - lh;
  const frame = drawPlot(v, { x: 8, y: top + lh + 2, w: plotW, h: plotH - 2 }, {
    set: s.set,
    points: s.set.train,
    query: s.q,
    lines: single.length ? single : marked,
    rings: single.length ? single : marked,
    names: single.length ? single : marked.length ? marked : s.step === 5 || s.step === 6 ? s.set.train.map((_, i) => i) : [],
  });
  const panel: Rect = v.compact ? { x: 8, y: top + lh + plotH + 8, w: r.w - 16, h: bottom - top - lh - plotH - 8 } : { x: plotW + 22, y: top, w: r.w - plotW - 30, h: bottom - top };
  panelContent(v, panel, s);
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
  return frame;
}
