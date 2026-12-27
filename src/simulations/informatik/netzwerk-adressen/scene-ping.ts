/**
 * Ansicht „Ping“: Anfrage und Antwort durch das Netz verfolgen und den Fehler
 * mit drei Testpings eingrenzen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, envelope, heading, mark, okColor, paragraph, table, text, wire, type View } from './common';
import { ping, pingSetup, pingSteps, PRINTER_IP, ROUTER_LAN, SERVER_IP, testResults, type PingCase, type Station } from './model';
import { drawThing, drawTile, type ImageKey } from './tiles';

export interface PingState {
  kind: PingCase;
  step: number;
  move: number | null;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const pingStepCount = (k: PingCase): number => pingSteps(k).length;

const STATION_NAME: Record<Station, string> = { pc: 'nPc', switch: 'nSwitch', router: 'nRouter', net: 'nNet', server: 'nServer', printer: 'nPrinter' };
const STATION_IMAGE: Record<Station, ImageKey> = { pc: 'laptop', switch: 'switch', router: 'router', net: 'switch', server: 'server', printer: 'drucker' };

export function pingMessage(v: Tv, s: PingState): string {
  if (s.hidden) return v.tr('guess');
  const setup = pingSetup(s.kind);
  const steps = pingSteps(s.kind);
  const st = steps[s.step - 1]!;
  const r = ping(setup, setup.target);
  const name = (x: Station) => v.tr(STATION_NAME[x]);
  if (st.dir === 'done') return v.tr(r.ok ? 'pgOk' : `pg_${r.fail}`, { t: setup.target });
  if (s.step === 1) return v.tr('pgStart', { a: setup.pc.ip, t: setup.target });
  return v.tr(st.dir === 'go' ? 'pgGo' : 'pgBack', { f: name(st.from!), a: name(st.at) });
}

interface Pos {
  x: number;
  y: number;
}

/** Knotenbild mit Namen; die Leitungen enden vor Bild und Text. */
function nodeAt(v: View, p: Pos, id: Station, size: number, lines: string[], side: 'below' | 'left' | 'above' | 'right', off: boolean, active: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, p.x - size / 2, p.y - size / 2, size, size, 12);
  // deckend, damit keine Leitung durch das Bild läuft
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(active ? v.th.series[0]! : v.th.text, active ? 0.2 : v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.strokeStyle = active ? v.th.series[0]! : withAlpha(v.th.text, 0.22);
  g.lineWidth = active ? 2.5 : 1;
  g.stroke();
  g.globalAlpha = off ? 0.4 : 1;
  if (id === 'net') cloud(v, p.x, p.y, size * 0.8);
  else drawThing(v, { x: p.x - size / 2 + 4, y: p.y - size / 2 + 4, w: size - 8, h: size - 8 }, STATION_IMAGE[id]);
  g.restore();
  lines.forEach((ln, i) => {
    const bold = i === 0;
    const o = { size: bold ? 13 : 12, weight: bold ? 700 : 400, mono: !bold, color: bold ? v.th.text : v.th.muted };
    if (side === 'below') text(v, ln, p.x, p.y + size / 2 + 15 + i * 15, { ...o, align: 'center' });
    else if (side === 'above') text(v, ln, p.x, p.y - size / 2 - 7 - (lines.length - 1 - i) * 15, { ...o, align: 'center' });
    else {
      const x = side === 'left' ? p.x - size / 2 - 8 : p.x + size / 2 + 8;
      text(v, ln, x, p.y + (i - (lines.length - 1) / 2) * 15, { ...o, align: side === 'left' ? 'right' : 'left', base: 'middle' });
    }
  });
}

/** Wolke für das Internet. */
function cloud(v: View, x: number, y: number, s: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(s / 60, s / 60);
  g.beginPath();
  g.moveTo(-20, 14);
  g.bezierCurveTo(-32, 14, -32, -4, -18, -4);
  g.bezierCurveTo(-18, -20, 8, -22, 10, -8);
  g.bezierCurveTo(26, -12, 34, 14, 18, 14);
  g.closePath();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

function labelsOf(v: View, id: Station, kind: PingCase, hidden: boolean): string[] {
  const setup = pingSetup(kind);
  const name = v.tr(STATION_NAME[id]);
  switch (id) {
    case 'pc':
      return [name, setup.pc.ip];
    case 'router':
      return [name, ROUTER_LAN];
    case 'printer':
      return [name, PRINTER_IP, ...(setup.printer.on || hidden ? [] : [v.tr('off')])];
    case 'server':
      return [name, SERVER_IP];
    default:
      return [name];
  }
}

export function drawPing(v: View, r: Rect, s: PingState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 8;
  const setup = pingSetup(s.kind);
  const steps = pingSteps(s.kind);
  const st = steps[s.step - 1]!;
  const size = wide ? 58 : 46;
  const pos = {} as Record<Station, Pos>;
  let netBottom: number;
  if (wide) {
    const y = r.y + 144;
    const col = (i: number) => r.x + 62 + (i * (r.w - 124)) / 4;
    pos.pc = { x: col(0), y };
    pos.switch = { x: col(1), y };
    pos.router = { x: col(2), y };
    pos.net = { x: col(3), y };
    pos.server = { x: col(4), y };
    pos.printer = { x: col(1), y: y - 96 };
    netBottom = y + size / 2 + 36;
  } else {
    const x = r.x + r.w * 0.45;
    const gap = Math.min(64, (r.h * 0.5 - 60) / 4);
    const top = r.y + 36;
    (['pc', 'switch', 'router', 'net', 'server'] as const).forEach((id, i) => (pos[id] = { x, y: top + i * gap }));
    pos.printer = { x: r.x + r.w * 0.82, y: pos.switch.y };
    netBottom = pos.server.y + size / 2 + 8;
  }
  const edges: [Station, Station][] = [['pc', 'switch'], ['switch', 'router'], ['router', 'net'], ['net', 'server'], ['switch', 'printer']];
  const used = new Set<string>();
  if (!s.hidden)
    for (let k = 1; k < s.step; k++) {
      const q = steps[k]!;
      if (q.from) used.add([q.from, q.at].sort().join('|'));
    }
  for (const [a, b] of edges) {
    const active = used.has([a, b].sort().join('|'));
    wire(v, [[pos[a].x, pos[a].y], [pos[b].x, pos[b].y]], { color: active ? v.th.series[0]! : undefined, width: active ? 4 : 2.5 });
  }
  for (const id of ['pc', 'switch', 'router', 'net', 'server', 'printer'] as const) {
    const side = wide ? (id === 'printer' ? 'right' : 'below') : id === 'printer' ? 'below' : 'left';
    nodeAt(v, pos[id], id, size, labelsOf(v, id, s.kind, s.hidden), side, id === 'printer' && !setup.printer.on && !s.hidden, !s.hidden && st.dir !== 'done' && st.at === id);
  }
  const res = ping(setup, setup.target);
  if (!s.hidden) {
    if (st.from && st.dir !== 'done') {
      const t = s.move === null ? 1 : s.move;
      const a = pos[st.from];
      const b = pos[st.at];
      envelope(v, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, st.dir === 'back' ? okColor(v) : v.th.series[0]!);
    }
    if (st.dir === 'done' && !res.ok) mark(v, pos[st.at].x + size / 2 - 4, pos[st.at].y - size / 2 + 4, false, 11);
    if (st.dir === 'done' && res.ok) mark(v, pos.pc.x + size / 2 - 4, pos.pc.y - size / 2 + 4, true, 11);
  }

  const panel: Rect = { x: r.x + pad, y: netBottom + 4, w: r.w - 2 * pad, h: r.y + r.h - netBottom - 4 - pad };
  card(v, panel, s.hidden ? v.th.series[0]! : st.dir === 'done' ? (res.ok ? okColor(v) : badColor(v)) : v.th.series[0]!);
  const x = panel.x + 12;
  let y = panel.y + 8;
  const full = panel.w - 24;
  const w = wide ? full * 0.5 : full;
  const bottom = panel.y + panel.h - 6;
  y += paragraph(v, pingMessage(v, s), x, y, w, { size: 13.5, weight: 700, maxLines: 4 }) + 4;
  if (!s.hidden && st.dir === 'done') y += paragraph(v, v.tr(`why_${s.kind}`), x, y, w, { size: 12.5, color: v.th.muted, maxLines: wide ? 7 : 4 }) + 4;
  const tx = wide ? x + w + 16 : x;
  const tw = wide ? full - w - 16 : full;
  let ty = wide ? panel.y + 8 : y;
  if (!s.hidden && bottom - ty >= 100) {
    heading(v, v.tr('pgTests'), tx, ty + 13);
    ty += 18;
    const rows = testResults(s.kind);
    const names: Record<string, string> = { self: 'tSelf', gateway: 'tGateway', outside: 'tOutside' };
    ty += table(v, tx, ty, tw, [{ head: v.tr('pgTest'), w: 1.3 }, { head: v.tr('pgAddr'), w: 1.15, mono: true }, { head: v.tr('pgRes'), w: 0.7 }], rows.map((q) => [v.tr(names[q.id]!), q.ip, q.ok ? `✓ ${v.tr('yes')}` : `✗ ${v.tr('no')}`]), {
      rowH: 20,
      size: 12,
      tone: (i) => (rows[i]!.ok ? okColor(v) : badColor(v)),
    });
  }
  const free = bottom - Math.max(y, wide ? ty : ty);
  if (free > 70) drawTile(v, { x: wide ? tx : x, y: Math.max(y, ty) + 4, w: wide ? Math.min(tw, 220) : Math.min(full, 260), h: Math.min(130, free - 6) }, 'umschlag', free > 100 && !s.hidden ? v.tr('tLetter') : '');
}

