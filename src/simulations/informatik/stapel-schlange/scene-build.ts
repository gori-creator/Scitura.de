/** Ansicht „Umsetzung“: Stapel und Schlange in Feld und Liste, den richtigen Platz antippen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { badColor, codeBox, deepColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { BUILD_CODE, chainOf, codeIn, inUse, isFull, isLinked, isStack, MAX_BUILD, putAt, putsFront, SLOTS, takeAt, type BuildState } from './queue';
import { cellRow, curve, line, marker, nodeBox, type CellLook } from './shapes';
import { drawTile, type ImageKey } from './tiles';

export type BuildOp = 'put' | 'take';
export interface BuildView {
  state: BuildState;
  op: BuildOp;
  /** Zuletzt falsch angetippter Platz (Feld: Index, Liste: Knoten, −1 = vorn, 99 = hinten). */
  wrong: number | null;
  hidden: boolean;
}
export const FRONT = -1;
export const REAR = 99;

/** Richtiger Platz für die gewählte Operation. */
export function rightPlace(s: BuildState, op: BuildOp): number {
  if (isLinked(s.id)) return op === 'take' ? 0 : putsFront(s.id) ? FRONT : REAR;
  return op === 'put' ? putAt(s) : takeAt(s);
}

export function buildMessage(v: Tv, s: BuildView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { state: b, op, wrong } = s;
  if (wrong !== null) {
    const key = isLinked(b.id) ? `iNoL_${b.id}_${op}` : wrong >= 0 && op === 'take' && !inUse(b, wrong) ? 'iNoOld' : op === 'put' && inUse(b, wrong) ? 'iNoUsed' : `iNo_${b.id}_${op}`;
    return { text: v.tr(key, { i: wrong, a: b.a, n: b.n, p: putAt(b) }), tone: 'no' };
  }
  if (b.moves.length >= MAX_BUILD) return { text: v.tr('limit', { k: MAX_BUILD }), tone: 'info' };
  const last = b.moves.at(-1);
  if (last === 't') return { text: v.tr(b.id === 'ruecken' && b.shifts > 0 ? 'iTookShift' : b.id === 'ring' ? 'iTookRing' : 'iTook', { x: b.taken!, k: b.shifts, a: b.a }), tone: 'ok' };
  if (op === 'put' && isFull(b)) return { text: v.tr(isLinked(b.id) ? 'iFullList' : 'iFull'), tone: 'info' };
  if (op === 'take' && b.n === 0) return { text: v.tr('iNone'), tone: 'info' };
  if (last === 'h' && op === 'put') return { text: v.tr(b.id === 'ring' && (b.a + b.n - 1) % SLOTS < b.a ? 'iPutWrap' : 'iPut', { x: b.content.at(-1)!, w: b.next }), tone: 'ok' };
  return { text: v.tr(`iAsk_${op}`, { w: b.next }), tone: 'info' };
}

function drawField(v: View, r: Rect, s: BuildView): void {
  const { state: b } = s;
  const stop = s.hidden || (s.op === 'put' ? isFull(b) : b.n === 0);
  const last = b.moves.at(-1);
  const fresh = last === 'h' ? (b.id === 'ring' ? (b.a + b.n - 1) % SLOTS : b.n - 1) : null;
  const looks: CellLook[] = b.cells.map((x, i) => {
    const used = inUse(b, i);
    const color = s.wrong === i ? badColor(v) : i === fresh ? okColor(v) : used ? mainColor(v) : undefined;
    return { value: x === null ? '' : String(x), stale: !used, color, thick: s.wrong === i || i === fresh, tap: stop ? undefined : { id: `i-${i}`, label: v.tr('iTapCell', { i, x: x === null ? v.tr('iFree') : x }) } };
  });
  const boxes = cellRow(v, r, looks, { max: 72 });
  const mid = (i: number) => boxes[i]!.x + boxes[i]!.w / 2;
  if (b.id === 'ring') {
    marker(v, mid(b.a) - (b.n % SLOTS === 0 ? 10 : 0), r.y - 2, 'a', warmColor(v));
    // Bogen: Nach dem letzten Platz geht es mit Index 0 weiter
    const y = r.y + r.h + 6;
    curve(v, [mid(SLOTS - 1), y], [mid(SLOTS - 1), y + 24], [mid(0), y + 24], [mid(0), y], withAlpha(v.th.text, 0.4), 1.8, [5, 4]);
  } else if (isStack(b.id)) {
    if (b.n) marker(v, mid(b.n - 1), r.y - 2, v.tr('iTopMark'), warmColor(v));
  } else marker(v, mid(0), r.y - 2, v.tr('iFrontMark'), warmColor(v));
}

/** Liste ab `start`; auf der schmalen Bühne in zwei Zeilen zu drei Knoten. Gibt die Höhe zurück. */
function drawList(v: View, r: Rect, s: BuildView): number {
  const { state: b } = s;
  const list = chainOf(b);
  const n = list.length;
  const stopPut = s.hidden || s.op !== 'put' || isFull(b);
  const stopTake = s.hidden || s.op !== 'take' || !n;
  const per = v.compact ? 3 : SLOTS;
  const gap = v.compact ? 10 : 16;
  const endW = v.compact ? 44 : 34;
  const w = Math.min(88, (r.w - 2 * endW - gap * (per + 1)) / per);
  const h = 50;
  const rowH = h + 34;
  const y0 = r.y + 34;
  const x0 = r.x + endW + gap;
  const purple = deepColor(v);
  const at = (i: number) => ({ x: x0 + (i % per) * (w + gap), y: y0 + Math.floor(i / per) * rowH });
  const slot = (p: { x: number; y: number }, place: number) => {
    const box: Rect = { ...p, w: endW, h };
    chip(v, box, '+', { active: s.wrong === place, accent: badColor(v), disabled: stopPut, size: 18 });
    if (!stopPut) v.hit(`i-${place === FRONT ? 'v' : 'e'}`, box, v.tr(place === FRONT ? 'iTapFront' : 'iTapRear'));
  };
  slot({ x: r.x, y: y0 }, FRONT);
  const last = at(Math.max(n, 1) - 1);
  slot({ x: last.x + w + gap, y: last.y }, REAR);
  const height = 34 + (v.compact ? 2 * rowH - 34 : h) + 10;
  if (!n) {
    text(v, 'start → None', x0 + w / 2, y0 + h / 2, { size: 12, weight: 700, mono: true, align: 'center', base: 'middle', color: purple });
    return height;
  }
  const fresh = b.moves.at(-1) === 'h' ? (putsFront(b.id) ? 0 : n - 1) : -1;
  const lone = b.id === 'schlangeliste' && n === 1;
  const sign = (label: string, i: number, f: number) => {
    const p = at(i);
    const cx = p.x + w * f;
    text(v, label, cx, p.y - 22, { size: 13, weight: 700, mono: true, align: 'center', color: purple });
    line(v, [cx, p.y - 17], [cx, p.y - 1], purple);
  };
  list.forEach((x, i) => {
    const p = at(i);
    const box: Rect = { ...p, w, h };
    const color = s.wrong === i ? badColor(v) : i === fresh ? okColor(v) : mainColor(v);
    const m = nodeBox(v, box, String(x), { color, none: i === n - 1, faded: false });
    if (i < n - 1) {
      const q = at(i + 1);
      if (q.y === p.y) line(v, m, [q.x, m[1]], color);
      else curve(v, m, [m[0] + 6, p.y + h + 26], [q.x + w * 0.25, p.y + h + 4], [q.x + w * 0.25, q.y], color);
    }
    if (!stopTake) v.hit(`i-${i}`, box, v.tr('iTapNode', { x }));
  });
  sign(lone ? codeIn('start, ende', v.lang) : 'start', 0, lone ? 0.5 : 0.35);
  if (b.id === 'schlangeliste' && !lone) sign(codeIn('ende', v.lang), n - 1, 0.7);
  return height;
}

const TILE: Record<BuildState['id'], ImageKey> = { stapelfeld: 'tennisballroehre', stapelliste: 'kettenglieder', ruecken: 'kassenband', ring: 'karussell', schlangeliste: 'gueterzug' };

export function drawBuild(v: View, r: Rect, s: BuildView): void {
  const wide = !v.compact;
  const { state: b, op } = s;
  titleRow(v, v.tr(`iTitle_${b.id}`), r.w);
  const bottom = footer(v, r, buildMessage(v, s));
  const cw = wide ? 210 : (r.w - 22) / 2;
  (['put', 'take'] as const).forEach((o, i) => {
    const box: Rect = { x: 8 + i * (cw + 6), y: 32, w: cw, h: 50 };
    const label = v.tr(`iOp_${isStack(b.id) ? 's' : 'q'}_${o}`, { w: b.next });
    chip(v, box, label, { active: op === o, size: wide ? 13.5 : 13 });
    if (!s.hidden) v.hit(`o-${o}`, box, label);
  });
  let y = 122;
  if (isLinked(b.id)) {
    y = 98 + drawList(v, { x: 8, y: 96, w: wide ? 640 : r.w - 16, h: 90 }, s);
  } else {
    drawField(v, { x: 8, y, w: r.w - 16, h: 76 }, s);
    y += b.id === 'ring' ? 106 : 88;
  }
  const code = BUILD_CODE[b.id][op].map((l) => codeIn(l, v.lang)).join('\n');
  const items = [
    { label: v.tr('iN'), value: String(b.n) },
    ...(b.id === 'ring' ? [{ label: v.tr('iA'), value: String(b.a), color: warmColor(v) }] : []),
    { label: v.tr('iShifts'), value: String(b.allShifts), color: b.allShifts ? badColor(v) : undefined },
  ];
  const lw = wide ? 400 : r.w - 16;
  heading(v, v.tr(op === 'put' ? 'iCodePut' : 'iCodeTake'), 8, y + 12);
  const ch = codeBox(v, { x: 8, y: y + 19, w: lw, maxH: 120 }, code, 0);
  const cy = y + 19 + ch + 10;
  stats(v, { x: 8, y: cy, w: lw, h: 54 }, items);
  if (wide) {
    const x = lw + 26;
    const w = r.w - x - 8;
    const th = Math.min(120, bottom - y - 70);
    drawTile(v, { x, y, w: 160, h: th + 60 }, TILE[b.id]);
    paragraph(v, v.tr(s.hidden ? 'thinkFirst' : `iStory_${b.id}`), x + 172, y, w - 172, { size: 13, maxLines: Math.floor((bottom - y) / 18) });
    return;
  }
  const ty = cy + 62;
  if (bottom - ty > 60) drawTile(v, { x: 8, y: ty, w: r.w - 16, h: bottom - ty }, TILE[b.id]);
}
