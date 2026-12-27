/**
 * Ansicht „Privat und öffentlich“: NAT im Heimrouter, gleiche private Adressen
 * in zwei Wohnungen und die Kurzschreibweise von IPv6.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, envelope, heading, mark, measure, okColor, paragraph, table, text, wire, wrap, type View } from './common';
import { compressIpv6, fullIpv6, HOMES, IPV6_SAMPLE, NAT_CLIENTS, NAT_SERVER_PORT, natSteps, noLeadingZeros, parseIpv6, SERVER_IP, WAN_IP } from './model';
import { drawThing, drawTile } from './tiles';

export type NatPart = 'nat' | 'home' | 'v6';

export interface NatState {
  part: NatPart;
  step: number;
  move: number | null;
  ipv6: string;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const natStepCount = (part: NatPart): number => (part === 'nat' ? natSteps().length : 1);

export function natMessage(v: Tv, s: NatState): string {
  if (s.part === 'home') return s.hidden ? v.tr('guess') : v.tr('hmMsg');
  if (s.part === 'v6') {
    const g = parseIpv6(s.ipv6 || IPV6_SAMPLE);
    if (!g) return v.tr('v6Bad');
    return s.hidden ? v.tr('guess') : v.tr('v6Msg', { a: compressIpv6(g) });
  }
  if (s.hidden) return v.tr('guess');
  const st = natSteps()[s.step - 1]!;
  const c = NAT_CLIENTS[st.client]!;
  const e = st.table.find((x) => x.inside === c.ip);
  return v.tr(`nat_${st.kind}`, { a: `${c.ip}:${c.port}`, s: `${SERVER_IP}:${NAT_SERVER_PORT}`, p: `${WAN_IP}:${e?.publicPort ?? '?'}`, o: e?.publicPort ?? '?', d: v.tr(st.client === 0 ? 'dLaptopObj' : 'dPhoneObj'), e: v.tr(st.client === 0 ? 'dLaptopSub' : 'dPhoneSub') });
}

function box(v: View, r: Rect, lines: [string, boolean][], accent: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(accent, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.strokeStyle = accent;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  lines.forEach(([ln, mono], i) => text(v, ln, r.x + 8, r.y + 17 + i * 17, { size: 12.5, mono, weight: mono ? 500 : 700 }));
}

function drawNatFlow(v: View, r: Rect, s: NatState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 8;
  const st = natSteps()[s.step - 1]!;
  const c = NAT_CLIENTS[st.client]!;
  const entry = st.table.find((x) => x.inside === c.ip);
  const size = wide ? 62 : 50;
  const top = r.y + 14;
  const lapY = top + size / 2;
  const phY = lapY + size + 30;
  const midY = (lapY + phY) / 2;
  const lx = r.x + (wide ? 80 : 46);
  const rx = r.x + r.w * (wide ? 0.48 : 0.5);
  const sx = r.x + r.w - (wide ? 90 : 46);
  wire(v, [[lx, lapY], [rx - size / 2, midY]]);
  wire(v, [[lx, phY], [rx - size / 2, midY]]);
  wire(v, [[rx + size / 2, midY], [sx, midY]]);
  const nodes: [number, number, 'laptop' | 'handy' | 'router' | 'server', string, string][] = [
    [lx, lapY, 'laptop', v.tr('dLaptop'), `.${NAT_CLIENTS[0]!.ip.split('.')[3]}`],
    [lx, phY, 'handy', v.tr('dPhone'), `.${NAT_CLIENTS[1]!.ip.split('.')[3]}`],
    [rx, midY, 'router', v.tr('nRouter'), ''],
    [sx, midY, 'server', v.tr('nServer'), ''],
  ];
  for (const [x, y, key, name, extra] of nodes) {
    v.g.save();
    roundRect(v.g, x - size / 2, y - size / 2, size, size, 10);
    v.g.fillStyle = v.th.bg;
    v.g.fill();
    v.g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
    v.g.fill();
    v.g.restore();
    drawThing(v, { x: x - size / 2 + 4, y: y - size / 2 + 4, w: size - 8, h: size - 8 }, key);
    text(v, extra ? `${name} ${extra}` : name, x, y + size / 2 + 14, { size: 12.5, weight: 700, align: 'center' });
  }
  const t = s.move === null ? 1 : s.move;
  if (!s.hidden) {
    const from = st.client === 0 ? lapY : phY;
    const seg = (a: [number, number], b: [number, number], color: string) => envelope(v, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, color);
    if (st.kind === 'send') seg([lx + size / 2 + 8, from], [rx - size / 2 - 12, midY], v.th.series[0]!);
    if (st.kind === 'rewrite') envelope(v, rx + size / 2 + 14, midY, v.th.series[3]!);
    if (st.kind === 'server') seg([rx + size / 2 + 14, midY], [sx - size / 2 - 14, midY], v.th.series[3]!);
    if (st.kind === 'reply') seg([sx - size / 2 - 14, midY], [rx + size / 2 + 14, midY], okColor(v));
    if (st.kind === 'back') seg([rx - size / 2 - 12, midY], [lx + size / 2 + 8, from], okColor(v));
    if (st.kind === 'blocked') mark(v, rx + size / 2 + 20, midY, false, 11);
  }
  // Adressen vor und hinter dem Router
  let y = phY + size / 2 + 24;
  const pw = r.w - 2 * pad;
  const half = wide ? (pw - 12) / 2 : pw;
  const inside = `${c.ip}:${c.port}`;
  const server = `${SERVER_IP}:${NAT_SERVER_PORT}`;
  const outside = `${WAN_IP}:${entry?.publicPort ?? '?'}`;
  const reply = st.kind === 'reply' || st.kind === 'back';
  const bh = 58;
  const line = (from: string, to: string): [string, boolean][] => [[`${v.tr('from')} ${from}`, true], [`${v.tr('to')} ${to}`, true]];
  if (s.hidden) {
    paragraph(v, v.tr('guess'), r.x + pad + 4, y, pw - 8, { size: 13.5, maxLines: 4 });
  } else {
    // Jede Seite zeigt nur, was dort schon angekommen oder unterwegs ist
    const notYet: [string, boolean][] = [[v.tr('natNotYet'), false]];
    const homeLines: [string, boolean][] = st.kind === 'blocked' ? [[v.tr('natNoEntry'), false]] : [[v.tr('natHome'), false], ...(st.kind === 'reply' ? notYet : reply ? line(server, inside) : line(inside, server))];
    const netLines: [string, boolean][] = st.kind === 'blocked' ? [[v.tr('natIncoming'), false], [`${v.tr('to')} ${WAN_IP}:44000`, true]] : [[v.tr('natNet'), false], ...(st.kind === 'start' || st.kind === 'send' ? notYet : reply ? line(server, outside) : line(outside, server))];
    const h = (n: number) => 8 + n * 17;
    box(v, { x: r.x + pad, y, w: half, h: Math.max(bh, h(homeLines.length)) }, homeLines, st.kind === 'blocked' ? badColor(v) : v.th.series[0]!);
    if (wide) box(v, { x: r.x + pad + half + 12, y, w: half, h: Math.max(bh, h(netLines.length)) }, netLines, v.th.series[3]!);
    else {
      y += Math.max(bh, h(homeLines.length)) + 6;
      box(v, { x: r.x + pad, y, w: half, h: Math.max(bh, h(netLines.length)) }, netLines, v.th.series[3]!);
    }
  }
  y += bh + 10;
  const bottom = r.y + r.h - pad;
  if (s.hidden) {
    if (bottom - y > 100) drawTile(v, { x: r.x + pad, y, w: Math.min(360, pw), h: Math.min(200, bottom - y) }, 'telefonbuch');
    return;
  }
  if (bottom - y < 70) return;
  const msgH = paragraph(v, natMessage(v, s), r.x + pad + 4, y, pw - 8, { size: 13.5, weight: 700, maxLines: 4 });
  y += msgH + 8;
  const below = y;
  if (bottom - y > 66) {
    heading(v, v.tr('natTable'), r.x + pad + 4, y + 13);
    y += 18;
    const rows = st.table.length ? st.table.map((e) => [`${e.inside}:${e.insidePort}`, String(e.publicPort)]) : [['–', '–']];
    y += table(v, r.x + pad, y, wide ? pw * 0.6 : pw, [{ head: v.tr('natInside'), w: 1.4, mono: true }, { head: v.tr('natPublic'), w: 1, mono: true }], rows, { rowH: 20, size: 12.5 });
  }
  if (wide) {
    const x = r.x + pad + pw * 0.62;
    // Unter der Meldung, die über die ganze Breite läuft
    const top = Math.max(below, y - 80);
    const free = bottom - top;
    if (free > 90) drawTile(v, { x, y: top, w: pw * 0.36, h: Math.min(150, free) }, 'telefonbuch', v.tr('tBook'));
  } else if (bottom - y > 76) drawTile(v, { x: r.x + pad, y: y + 4, w: pw, h: Math.min(120, bottom - y - 6) }, 'telefonbuch', v.tr('tBook'));
}

function drawHomes(v: View, r: Rect, s: NatState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 8;
  const pw = r.w - 2 * pad;
  const cw = wide ? (pw - 12) / 2 : pw;
  const ch = wide ? 190 : 138;
  HOMES.forEach((home, i) => {
    const x = r.x + pad + (wide ? i * (cw + 12) : 0);
    const y = r.y + pad + (wide ? 0 : i * (ch + 8));
    card(v, { x, y, w: cw, h: ch }, i === 0 ? v.th.series[0]! : v.th.series[4]!);
    text(v, home.name[v.lang], x + 12, y + 22, { size: 14, weight: 700 });
    const iw = wide ? 74 : 52;
    drawThing(v, { x: x + 12, y: y + 32, w: iw, h: iw - 8 }, 'laptop');
    drawThing(v, { x: x + 12 + iw + 6, y: y + 32, w: iw * 0.6, h: iw - 8 }, 'handy');
    drawThing(v, { x: x + cw - iw - 14, y: y + 32, w: iw, h: iw - 8 }, 'router');
    const ty = y + 32 + iw + 8;
    text(v, `${v.tr('dLaptop')} 192.168.1.20`, x + 12, ty, { size: 12.5, mono: true });
    text(v, `${v.tr('dPhone')} 192.168.1.21`, x + 12, ty + 17, { size: 12.5, mono: true });
    text(v, `${v.tr('hmPublic')} ${s.hidden ? '?' : home.pub}`, x + 12, ty + 34, { size: 13, weight: 700, mono: true, color: i === 0 ? v.th.series[0]! : v.th.series[4]! });
  });
  let y = r.y + pad + (wide ? ch + 14 : 2 * ch + 16);
  const x = r.x + pad + 4;
  const bottom = r.y + r.h - pad;
  if (!s.hidden) {
    heading(v, v.tr('hmSees'), x, y + 13);
    y += 18;
    y += table(v, r.x + pad, y, pw, [{ head: v.tr('hmFrom'), w: 1.3, mono: true }, { head: v.tr('hmBelongs'), w: 1 }], HOMES.map((h) => [h.pub, v.tr('hmRouter', { h: h.name[v.lang] })]), { rowH: 22, size: 12.5 });
  }
  y += paragraph(v, natMessage(v, s), x, y + 2, pw - 8, { size: 13.5, weight: 700, maxLines: 6 }) + 8;
  if (bottom - y > 80) drawTile(v, { x: r.x + pad, y, w: wide ? 320 : pw, h: Math.min(wide ? 170 : 130, bottom - y) }, 'klingelschild', bottom - y > 120 && !s.hidden ? v.tr('tFlats') : '');
}

function drawV6(v: View, r: Rect, s: NatState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 8;
  const pw = r.w - 2 * pad;
  const x = r.x + pad + 12;
  const w = pw - 24;
  const g = parseIpv6(s.ipv6 || IPV6_SAMPLE);
  const rows: [string, string][] = g
    ? [
        [v.tr('v6Full'), fullIpv6(g)],
        [v.tr('v6Zero'), s.hidden ? '?' : noLeadingZeros(g)],
        [v.tr('v6Short'), s.hidden ? '?' : compressIpv6(g)],
      ]
    : [];
  const bottom = r.y + r.h - pad;
  card(v, { x: r.x + pad, y: r.y + pad, w: pw, h: bottom - r.y - pad }, v.th.series[4]!);
  let y = r.y + pad + 10;
  text(v, v.tr('v6Title'), x, y + 14, { size: 15, weight: 700 });
  y += 26;
  if (!g) {
    y += paragraph(v, v.tr('v6Bad'), x, y, w, { size: 13.5, color: badColor(v), maxLines: 5 }) + 10;
    drawTile(v, { x, y, w: Math.min(360, w), h: 200 }, 'typenschild', v.tr('tMany'));
    return;
  }
  for (const [label, value] of rows) {
    text(v, label, x, y + 12, { size: 12.5, color: v.th.muted });
    y += 16;
    // Lange Adresse an den Doppelpunkten umbrechen, nie mitten in einer Gruppe
    let size = wide ? 17 : 14;
    while (size > 12.5 && measure(v, value, size, 700, true) > w) size -= 0.5;
    const lines = measure(v, value, size, 700, true) > w ? wrap(v, value.replace(/:/g, ': '), w, size, 700, true).map((l) => l.replace(/: /g, ':')) : [value];
    for (const ln of lines) {
      text(v, ln, x, y + size, { size, weight: 700, mono: true });
      y += size + 6;
    }
    y += 6;
  }
  const facts: [string, string][] = [
    ['IPv4', v.tr('v6Four')],
    ['IPv6', v.tr('v6Six')],
  ];
  y += table(v, x, y, w, [{ head: v.tr('v6Kind'), w: 0.4 }, { head: v.tr('v6Count'), w: 1.6 }], facts, { rowH: 22, size: 12.5 });
  y += paragraph(v, v.tr('v6Rules'), x, y + 4, w, { size: 13, maxLines: 7 }) + 10;
  if (bottom - y > 100) drawTile(v, { x, y, w: wide ? 320 : w, h: Math.min(wide ? 170 : 120, bottom - y - 8) }, 'typenschild', bottom - y > 140 ? v.tr('tMany') : '');
}

export function drawNat(v: View, r: Rect, s: NatState): void {
  if (s.part === 'home') drawHomes(v, r, s);
  else if (s.part === 'v6') drawV6(v, r, s);
  else drawNatFlow(v, r, s);
}
