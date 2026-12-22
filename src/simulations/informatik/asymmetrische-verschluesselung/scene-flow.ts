/**
 * Abläufe zwischen Alice, Bob und Eve: Schlüsselaustausch, Schloss-Prinzip und
 * „Wem gehört der Schlüssel?“. Eine Bühne für alle; die Schritte stehen im Modell.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { canRead, FLOWS, holdingsAfter, keyId, NAMES, PEOPLE, readers, type FlowId, type FlowStep, type Item, type Person, type Place } from './model';
import { arrow, banner, drawItem, itemLabel, itemList, keyLabel, personCard, readerRow, type Tone } from './scene-parts';
import { drawTile, type ImageKey } from './tiles';

export interface FlowState {
  flow: FlowId;
  /** Aktueller Schritt 1 … Anzahl. */
  step: number;
  /** Fortschritt der Übertragung 0 … 1 beim Abspielen; `null` = Standbild. */
  move: number | null;
  /** Angetippte Person: Meldung erklärt, was sie kann. */
  picked: Person | null;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang'>;

const TILES: Record<FlowId, [ImageKey, string]> = {
  leitung: ['kabel', 'tileCable'],
  treffen: ['treffen', 'tileMeet'],
  schloss: ['schloesser', 'tileLocks'],
  ohne: ['klingel', 'tileBell'],
  mit: ['ausweis', 'tileCard'],
};

export const flowLength = (f: FlowId): number => FLOWS[f].length;
const current = (s: FlowState): FlowStep => FLOWS[s.flow][Math.max(1, Math.min(flowLength(s.flow), s.step)) - 1]!;

/** Warum kann diese Person die Nachricht lesen oder nicht lesen? Aus dem Besitz berechnet. */
export function whyText(v: Tr, flow: FlowId, step: number, who: Person): { text: string; tone: Tone } {
  const items = holdingsAfter(FLOWS[flow], step)[who];
  const p = NAMES[who];
  if (items.some((i) => i.kind === 'text')) return { text: v.tr('whyText', { p }), tone: who === 'eve' ? 'no' : 'ok' };
  const boxes = items.filter((i): i is Extract<Item, { kind: 'box' }> => i.kind === 'box');
  if (!boxes.length) return { text: v.tr('whyNoBox', { p }), tone: 'info' };
  const open = boxes.find((b) => canRead([b, ...items.filter((i) => i.kind !== 'box')]));
  if (open) return { text: v.tr('whyOpen', { p, k: keyLabel(v, open.opens) }), tone: who === 'eve' ? 'no' : 'ok' };
  return { text: v.tr('whyLocked', { p, k: [...new Set(boxes.map((b) => keyId(b.opens)))].map((id) => keyLabel(v, boxes.find((b) => keyId(b.opens) === id)!.opens)).join(', ') }), tone: 'info' };
}

export function flowMessage(v: Tr, s: FlowState): { text: string; tone: Tone } {
  if (s.picked) return s.hidden ? { text: v.tr('guess'), tone: 'info' } : whyText(v, s.flow, s.step, s.picked);
  const c = current(s);
  if (s.hidden && c.tone) return { text: v.tr('guess'), tone: 'info' };
  return { text: c.text[v.lang], tone: c.tone ?? 'info' };
}

/** Lage der Karten und Leitungspunkte. */
export interface FlowLayout {
  cards: Record<Person, Rect>;
  board: Rect | null;
  /** Anschluss der Leitung je Ort. */
  port: Record<Place, { x: number; y: number }>;
  mid: { x: number; y: number };
  /** Unterkante der Bühne. */
  bottom: number;
}

export function flowLayout(w: number, compact: boolean, board: boolean): FlowLayout {
  if (compact) {
    const cw = (w - 24) / 2;
    const alice = { x: 8, y: 32, w: cw, h: 136 };
    const bob = { x: 16 + cw, y: 32, w: cw, h: 136 };
    const wy = 208;
    const eve = { x: 8, y: 248, w: w - 16, h: board ? 86 : 96 };
    const b = board ? { x: 8, y: 342, w: w - 16, h: 34 } : null;
    return {
      cards: { alice, bob, eve },
      board: b,
      port: { alice: { x: 26, y: wy }, bob: { x: w - 26, y: wy }, eve: { x: w / 2, y: eve.y }, tafel: { x: w / 2, y: wy } },
      mid: { x: w / 2, y: wy },
      bottom: b ? 380 : 350,
    };
  }
  const cw = 208;
  const alice = { x: 8, y: 34, w: cw, h: 170 };
  const bob = { x: w - 8 - cw, y: 34, w: cw, h: 170 };
  const wy = 124;
  const mx = w / 2;
  const eve = { x: mx - 190, y: 208, w: 380, h: 96 };
  const b = board ? { x: mx - 112, y: 34, w: 224, h: 40 } : null;
  return {
    cards: { alice, bob, eve },
    board: b,
    port: { alice: { x: alice.x + cw + 4, y: wy }, bob: { x: bob.x - 4, y: wy }, eve: { x: mx, y: eve.y - 2 }, tafel: { x: mx, y: 78 } },
    mid: { x: mx, y: wy },
    bottom: 310,
  };
}

/** Weg eines Gegenstands: Punkte der Reihe nach. */
export function sendPath(L: FlowLayout, s: NonNullable<FlowStep['send']>): { x: number; y: number }[] {
  if (s.from === 'eve') return [L.port.eve, L.mid, L.port[s.to]];
  if (s.caught) return [L.port[s.from], L.mid, L.port.eve];
  return [L.port[s.from], L.mid, ...(s.to === 'tafel' && L.port.tafel.y === L.mid.y ? [] : [L.port[s.to]])];
}

/** Punkt nach dem Anteil t (0 … 1) eines Streckenzugs. */
export function along(pts: { x: number; y: number }[], t: number): { x: number; y: number } {
  const len = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i]!.x, p.y - pts[i]!.y));
  let rest = Math.max(0, Math.min(1, t)) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (rest <= len[i]! || i === len.length - 1) {
      const f = len[i]! ? Math.min(1, rest / len[i]!) : 0;
      return { x: pts[i]!.x + (pts[i + 1]!.x - pts[i]!.x) * f, y: pts[i]!.y + (pts[i + 1]!.y - pts[i]!.y) * f };
    }
    rest -= len[i]!;
  }
  return pts[pts.length - 1]!;
}

export function drawFlow(v: View, r: Rect, s: FlowState): void {
  const steps = FLOWS[s.flow];
  const step = Math.max(1, Math.min(steps.length, s.step));
  const c = steps[step - 1]!;
  const board = steps.some((x) => x.send?.to === 'tafel');
  const L = flowLayout(r.w, v.compact, board);
  const have = holdingsAfter(steps, step);
  const x = 8;
  const w = r.w - 16;

  text(v, v.tr(`fTitle_${s.flow}`), x, 21, { size: v.compact ? 14 : 16, weight: 700 });
  text(v, v.tr(v.compact ? 'stepShort' : 'stepOf', { i: step, n: steps.length }), x + w, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });

  drawWire(v, L, c);
  for (const p of PEOPLE) {
    personCard(v, L.cards[p], p, have[p], { active: s.picked === p || (!s.picked && c.actor === p), cols: p === 'eve' ? 2 : 1, note: p === 'eve' ? v.tr('eveNote') : '' });
    v.hit(`who-${p}`, L.cards[p], v.tr('whoSay', { p: NAMES[p], i: have[p].map((i) => itemLabel(v, i)).join(', ') || v.tr('nothing') }));
  }
  if (L.board) drawBoard(v, L.board, have.tafel);
  if (c.send) drawSend(v, L, c.send, s.move);

  let y = L.bottom + 6;
  const msg = flowMessage(v, s);
  const who = s.hidden ? null : readers(steps, step);
  const tile = TILES[s.flow];
  if (v.compact) {
    y += readerRow(v, x, y, w, v.tr('readers'), who, PEOPLE) + 8;
    y += banner(v, x, y, w, msg.text, msg.tone) + 8;
    if (r.h - y > 76) drawTile(v, { x, y, w, h: r.h - y - 4 }, tile[0], v.tr(tile[1]));
    return;
  }
  const tw = 232;
  drawTile(v, { x, y, w: tw, h: r.h - y - 4 }, tile[0], v.tr(tile[1]));
  const bx = x + tw + 14;
  y += readerRow(v, bx, y, w - tw - 14, v.tr('readers'), who, PEOPLE) + 10;
  y += banner(v, bx, y, w - tw - 14, msg.text, msg.tone, 62) + 8;
  if (r.h - y > 18) text(v, v.tr('tapWho'), bx, y + 13, { size: 12.5, color: v.th.muted });
}

function drawWire(v: View, L: FlowLayout, c: FlowStep): void {
  const g = v.g;
  const secret = c.send?.secret;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, secret ? 0.15 : 0.35);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(L.port.alice.x, L.mid.y);
  g.lineTo(L.port.bob.x, L.mid.y);
  g.stroke();
  // Eves Abzweigung
  g.lineWidth = 2;
  g.setLineDash([4, 4]);
  g.strokeStyle = withAlpha(v.th.series[1]!, secret ? 0.2 : 0.8);
  g.beginPath();
  g.moveTo(L.mid.x, L.mid.y);
  g.lineTo(L.port.eve.x, L.port.eve.y);
  g.stroke();
  g.restore();
  if (v.compact) {
    // Verbindung zu den Karten darüber
    g.save();
    g.strokeStyle = withAlpha(v.th.text, secret ? 0.15 : 0.35);
    g.lineWidth = 4;
    for (const p of ['alice', 'bob'] as const) {
      g.beginPath();
      g.moveTo(L.port[p].x, L.cards[p].y + L.cards[p].h);
      g.lineTo(L.port[p].x, L.mid.y);
      g.stroke();
    }
    g.restore();
  }
  if (!c.send) text(v, v.tr('line'), L.mid.x, L.mid.y - 9, { size: 12.5, align: 'center', color: v.th.muted });
}

function drawBoard(v: View, r: Rect, items: readonly Item[]): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, 0.05);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.setLineDash([5, 4]);
  g.stroke();
  g.restore();
  const label = v.tr('board');
  text(v, label, r.x + 10, r.y + r.h / 2, { size: 12, weight: 700, base: 'middle', color: v.th.muted });
  const lx = r.x + 18 + measure(v, label, 12, 700);
  if (items.length) itemList(v, { x: lx, y: r.y + (r.h - 25) / 2, w: r.x + r.w - lx - 4, h: 25 }, items);
}

/** Gegenstand unterwegs, mit Pfeil und Beschriftung. */
function drawSend(v: View, L: FlowLayout, s: NonNullable<FlowStep['send']>, move: number | null): void {
  const pts = sendPath(L, s);
  const color = v.th.series[s.from === 'eve' || s.caught ? 1 : 0]!;
  const end = pts[pts.length - 1]!;
  const start = pts[pts.length - 2]!;
  if (Math.hypot(end.x - start.x, end.y - start.y) > 12) arrow(v, start.x, start.y, end.x, end.y, color, { dash: !!s.secret });
  // Standbild: Der Gegenstand liegt vor dem Ziel auf der Leitung
  const rest = s.from === 'eve' ? along([L.mid, L.port[s.to]], 0.35) : s.caught ? L.mid : along([L.port[s.from], L.mid], 0.62);
  const at = move === null ? rest : along(pts, move);
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(at.x, at.y, 19, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  drawItem(v, s.item, at.x, at.y, 24);
  const label = v.tr(s.caught ? 'caught' : s.secret ? 'handed' : 'sent', { i: itemLabel(v, s.item) });
  const y = v.compact ? L.mid.y + 34 : L.mid.y - 27;
  if (v.compact || s.to !== 'tafel') {
    const lw = measure(v, label, 12, 600);
    g.save();
    roundRect(g, L.mid.x - lw / 2 - 6, y - 13, lw + 12, 18, 6);
    g.fillStyle = withAlpha(v.th.bg, 0.94);
    g.fill();
    g.restore();
    text(v, label, L.mid.x, y, { size: 12, weight: 600, align: 'center', color: s.caught || s.from === 'eve' ? v.th.series[1]! : v.th.text });
  }
}
