/**
 * Ansicht „Nachricht in Paketen“: Zerlegen, unterwegs im Netz, Ankunft in der
 * Reihenfolge der Laufzeiten, Zusammensetzen nach Nummern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, text, wrap, type View } from './common';
import { arrived, HEADER_BYTES, lineMs, packetRun, splitMessage, wayOf, type NodeId, type PacketEvent, type Trip, type WayId } from './model';
import { banner, drawMap, okColor, parcel, titleRow, type Place, type Pt, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface PacketState {
  message: string;
  size: number;
  way: WayId;
  lost: number;
  /** 1 = zerlegt, danach ein Ereignis je Schritt. */
  step: number;
  /** Anteil der Bewegung zum aktuellen Schritt oder `null`. */
  move: number | null;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export function packetData(s: PacketState): { parts: string[]; trips: Trip[]; events: PacketEvent[] } {
  const parts = splitMessage(s.message, s.size);
  return { parts, ...packetRun(parts.length, s.way, s.lost) };
}
/** Schritte: Zerlegen und alle Ereignisse. */
export const packetSteps = (s: PacketState): number => packetData(s).events.length + 1;

/** Farbe des Pakets nach seinem Weg. */
const colorOf = (v: View, nr: number, way: WayId): string => v.th.series[way === 'ein' ? 0 : [4, 0, 3][(nr - 1) % 3]!]!;

export function packetMessage(v: Tv, s: PacketState): { text: string; tone: Tone } {
  const { parts, events } = packetData(s);
  const n = parts.length;
  const bytes = [...s.message].slice(0, n * s.size).length;
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.step <= 1) return { text: v.tr(n === 1 ? 'pSplitOne' : 'pSplit', { n, b: bytes, k: n * HEADER_BYTES }), tone: 'info' };
  const e = events[s.step - 2]!;
  const got = arrived(events, s.step - 1);
  const at = v.tr('at', { t: e.t });
  switch (e.kind) {
    case 'ab':
      return { text: at + v.tr('pOut', { n: e.nr }), tone: 'info' };
    case 'weg':
      return { text: at + v.tr('pLost', { n: e.nr }), tone: 'no' };
    case 'an': {
      const late = got.slice(0, -1).filter((x) => x > e.nr);
      return { text: at + v.tr(late.length ? 'pInLate' : 'pIn', { n: e.nr, l: late.join(', ') }), tone: late.length ? 'info' : 'ok' };
    }
    case 'frage':
      return { text: at + v.tr('pAsk', { n: e.nr }), tone: 'info' };
    case 'fragean':
      return { text: at + v.tr('pAgain', { n: e.nr }), tone: 'info' };
    case 'neu':
      return { text: at + v.tr('pInAgain', { n: e.nr }), tone: 'ok' };
    default: {
      const sorted = got.every((x, i) => x === i + 1);
      return { text: v.tr(sorted ? 'pDone' : 'pDoneSort', { l: got.join(', ') }), tone: 'ok' };
    }
  }
}

/** Ort auf dem Weg nach `ms` Millisekunden Fahrt. */
function where(at: Place, path: readonly NodeId[], ms: number): Pt {
  let rest = ms;
  for (let i = 1; i < path.length; i++) {
    const w = lineMs(path[i - 1]!, path[i]!);
    if (rest <= w) {
      const [a, b] = [at(path[i - 1]!), at(path[i]!)];
      return { x: a.x + ((b.x - a.x) * rest) / w, y: a.y + ((b.y - a.y) * rest) / w };
    }
    rest -= w;
  }
  return at(path[path.length - 1]!);
}

/** Reihe der Pakete mit Kopf und Inhalt; gibt die Höhe zurück. */
function strip(v: View, r: Rect, parts: readonly string[], way: WayId): number {
  const g = v.g;
  const per = v.compact ? 5 : 9;
  const gap = 5;
  const w = Math.min(v.compact ? 80 : 92, (r.w - gap * (per - 1)) / per);
  const h = 48;
  parts.forEach((part, i) => {
    const x = r.x + (i % per) * (w + gap);
    const y = r.y + Math.floor(i / per) * (h + 5);
    const col = colorOf(v, i + 1, way);
    g.save();
    roundRect(g, x, y, w, h, 6);
    g.fillStyle = v.th.bg;
    g.fill();
    g.clip();
    g.fillStyle = withAlpha(col, v.th.dark ? 0.42 : 0.24);
    g.fillRect(x, y, w, 21);
    g.restore();
    g.save();
    roundRect(g, x, y, w, h, 6);
    g.strokeStyle = col;
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
    text(v, v.compact ? `${i + 1}/${parts.length}` : `${i + 1}/${parts.length} A→B`, x + w / 2, y + 11, { size: 11.5, weight: 700, align: 'center', base: 'middle' });
    text(v, part.replace(/ /g, '␣'), x + w / 2, y + 35, { size: Math.max(11, Math.min(15, (w - 6) / Math.max(1, [...part].length) / 0.62)), mono: true, align: 'center', base: 'middle' });
  });
  return Math.ceil(parts.length / per) * (h + 5);
}

/** Empfang bei B: Fächer nach Nummern und Reihenfolge der Ankunft. */
function inbox(v: View, r: Rect, s: PacketState, parts: readonly string[], got: readonly number[]): number {
  const g = v.g;
  heading(v, v.tr('pInbox'), r.x, r.y + 13);
  const per = v.compact ? 9 : 5;
  const gap = 5;
  const w = Math.min(46, (r.w - gap * (per - 1)) / per);
  const h = 38;
  parts.forEach((part, i) => {
    const x = r.x + (i % per) * (w + gap);
    const y = r.y + 20 + Math.floor(i / per) * (h + 5);
    const here = got.includes(i + 1);
    g.save();
    roundRect(g, x, y, w, h, 5);
    g.fillStyle = here ? withAlpha(okColor(v), v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, 0.03);
    g.fill();
    g.strokeStyle = here ? okColor(v) : withAlpha(v.th.text, 0.35);
    g.setLineDash(here ? [] : [4, 3]);
    g.stroke();
    g.restore();
    text(v, String(i + 1), x + w / 2, y + 10, { size: 11, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    if (here) text(v, part.replace(/ /g, '␣'), x + w / 2, y + 26, { size: Math.max(11, Math.min(14, (w - 3) / Math.max(1, [...part].length) / 0.62)), mono: true, align: 'center', base: 'middle' });
  });
  const y = r.y + 20 + Math.ceil(parts.length / per) * (h + 5) + 14;
  text(v, v.tr('pOrder', { l: s.hidden ? '?' : got.length ? got.join(', ') : '–' }), r.x, y, { size: 13, weight: 600 });
  return y + 8 - r.y;
}

export function drawPackets(v: View, r: Rect, s: PacketState): void {
  const { parts, trips, events } = packetData(s);
  titleRow(v, v.tr(v.compact ? 'pTitleShort' : 'pTitle'), r.w, s.hidden ? undefined : { i: s.step, n: events.length + 1 });
  const step = s.hidden ? 1 : s.step;
  const got = arrived(events, step - 1);
  const now = step <= 1 ? 0 : events[step - 2]!.t;
  const before = step <= 2 ? 0 : events[step - 3]!.t;
  const t = s.move === null ? now : before + (now - before) * s.move;
  const pad = 8;
  const full = r.w - 2 * pad;
  let y = 32;
  y += strip(v, { x: pad, y, w: full, h: 0 }, parts, s.way) + 3;
  const mapH = v.compact ? 214 : Math.min(326, r.h - y - 66);
  const mapW = v.compact ? full : 500;
  // Wege der Pakete (nur solange sie sich unterscheiden, sonst einer)
  const ways = (s.way === 'ein' ? [1] : [1, 2, 3].filter((i) => i <= parts.length)).map((nr) => ({ path: wayOf(nr, s.way), color: colorOf(v, nr, s.way) }));
  const at = drawMap(v, { x: pad, y, w: mapW, h: mapH }, { ways });
  // Pakete unterwegs
  if (step > 1)
    for (const trip of trips) {
      const running = t >= trip.start && (t < trip.end || (t === trip.end && trip.lost && events[step - 2]!.kind === 'weg'));
      if (!running) continue;
      const p = where(at, trip.path, t - trip.start);
      if (trip.lost && t === trip.end) {
        parcel(v, p.x, p.y, '✗', v.th.series[1]!, 28);
        continue;
      }
      parcel(v, p.x, p.y, trip.ask ? `${trip.nr}?` : String(trip.nr), trip.ask ? v.th.series[1]! : colorOf(v, trip.nr, s.way), 27);
    }
  const m = packetMessage(v, s);
  if (v.compact) {
    y += mapH + 4;
    y += inbox(v, { x: pad, y, w: full, h: 0 }, s, parts, got) + 4;
    y += banner(v, pad, y, full, m.text, m.tone) + 8;
    const room = r.h - y - 6;
    if (room > 70) drawTile(v, { x: pad, y, w: full, h: Math.min(150, room) }, step >= events.length ? 'puzzle' : 'paket');
    return;
  }
  const x = pad + mapW + 14;
  const w = r.w - x - pad;
  const used = inbox(v, { x, y, w, h: 0 }, s, parts, got);
  const cap = v.tr(step >= events.length ? 'pTileEnd' : 'pTile');
  const lines = wrap(v, cap, w, 12).length;
  if (mapH - used > 90) drawTile(v, { x, y: y + used + 6, w, h: Math.min(mapH - used - 6, 190 + lines * 16) }, step >= events.length ? 'puzzle' : 'paket', cap);
  y += mapH + 6;
  banner(v, pad, y, full, m.text, m.tone, 44);
}
