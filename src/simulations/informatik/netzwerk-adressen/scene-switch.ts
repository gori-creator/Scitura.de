/**
 * Ansicht „MAC und Switch“: vier Rechner an einem Switch. Der Switch lernt
 * seine Tabelle aus den Absenderadressen; dazu der Ablauf von ARP.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, envelope, heading, mark, okColor, paragraph, table, text, wire, type View } from './common';
import { arpSteps, BROADCAST_MAC, framesOf, hostIp, hostMac, hostOfMac, HOSTS, runSwitch, type HostKey } from './model';
import { drawThing, drawTile } from './tiles';

export interface SwitchState {
  mode: 'switch' | 'arp';
  frames: [HostKey, HostKey][];
  /** 1 = Anfang. */
  step: number;
  /** Fortschritt der Bewegung 0 … 1; `null` = angekommen. */
  move: number | null;
  target: HostKey;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const switchStepCount = (s: Pick<SwitchState, 'mode' | 'frames' | 'target'>): number => (s.mode === 'arp' ? arpSteps(s.target).length : 1 + 2 * s.frames.length);

/** Rahmen und Phase zum Schritt (1-basiert); Schritt 1 hat noch keinen Rahmen. */
export function phase(step: number): { k: number; forward: boolean } {
  return { k: Math.floor((step - 2) / 2), forward: (step - 2) % 2 === 1 };
}

const short = (mac: string): [string, string] => [mac.slice(0, 8), mac.slice(9)];

export function switchMessage(v: Tv, s: SwitchState): string {
  if (s.hidden) return v.tr('guess');
  if (s.mode === 'arp') {
    const st = arpSteps(s.target)[s.step - 1]!;
    const t = s.target === 'A' ? 'C' : s.target;
    return v.tr(`arp_${st.kind}`, { t, ip: hostIp(t), mac: hostMac(t), a: hostIp('A'), am: hostMac('A') });
  }
  if (s.step < 2 || !s.frames.length) return v.tr(s.frames.length ? 'swStart' : 'swNone');
  const { k, forward } = phase(s.step);
  const [from, to] = s.frames[k]!;
  const run = runSwitch(framesOf(s.frames), 4)[k]!;
  const port = HOSTS.indexOf(from) + 1;
  if (!forward) return v.tr(run.learned === null ? 'swKnownSrc' : run.learned === 'new' ? 'swLearn' : 'swMoved', { a: from, b: to, p: port, m: hostMac(from) });
  return v.tr(run.action === 'flood' ? 'swFlood' : run.action === 'drop' ? 'swDrop' : 'swUni', { a: from, b: to, p: HOSTS.indexOf(to) + 1, o: run.out.join(', ') });
}

/** Nachricht: Weg eines Pakets (senkrecht zwischen Gerät und Switch). */
interface Packet {
  host: HostKey;
  /** true: zum Switch hin; false: vom Switch weg. */
  up: boolean;
  color: string;
  blocked?: boolean;
}

interface Scene {
  packets: Packet[];
  table: { mac: string; port: number }[];
  /** Zeile, die gerade neu gelernt wurde. */
  fresh: string | null;
  note: string;
  cache: [string, string][] | null;
}

function sceneOf(v: View, s: SwitchState): Scene {
  const accent = v.th.series[0]!;
  const all = v.th.series[3]!;
  if (s.mode === 'arp') {
    const steps = arpSteps(s.target);
    const st = steps[s.step - 1]!;
    const t = s.target === 'A' ? 'C' : s.target;
    const packets: Packet[] = [];
    const table: Scene['table'] = [];
    // Was der Switch bis zu diesem Schritt gelernt hat
    if (s.step >= 2) table.push({ mac: hostMac('A'), port: 1 });
    if (s.step >= 4) table.push({ mac: hostMac(t), port: HOSTS.indexOf(t) + 1 });
    if (st.kind === 'ask') packets.push({ host: 'A', up: true, color: all });
    if (st.kind === 'flood') for (const h of st.to) packets.push({ host: h, up: false, color: all });
    if (st.kind === 'answer') packets.push({ host: t, up: true, color: accent });
    if (st.kind === 'learn') packets.push({ host: 'A', up: false, color: accent });
    if (st.kind === 'send') packets.push({ host: t, up: false, color: okColor(v) });
    const fresh = st.kind === 'ask' ? hostMac('A') : st.kind === 'answer' ? hostMac(t) : null;
    return { packets, table, fresh, note: st.kind === 'ask' || st.kind === 'flood' ? v.tr('arpFrameAsk', { d: BROADCAST_MAC }) : st.kind === 'start' ? '' : v.tr('arpFrameUni'), cache: st.cache };
  }
  if (s.step < 2 || !s.frames.length) return { packets: [], table: [], fresh: null, note: '', cache: null };
  const run = runSwitch(framesOf(s.frames), 4);
  const { k, forward } = phase(s.step);
  const [from, to] = s.frames[k]!;
  const step = run[k]!;
  const packets: Packet[] = forward
    ? step.out.map((p) => ({ host: HOSTS[p - 1]!, up: false, color: step.action === 'flood' ? all : accent }))
    : [{ host: from, up: true, color: accent }];
  return {
    packets,
    table: step.table.map(([mac, port]) => ({ mac, port })),
    fresh: !forward && step.learned ? step.frame.src : null,
    note: v.tr('swFrame', { a: from, b: to }),
    cache: null,
  };
}

function hostCard(v: View, r: Rect, h: HostKey, role: 'source' | 'dest' | 'ignored' | null, showMac: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(role === 'source' ? v.th.series[0]! : role === 'dest' ? okColor(v) : v.th.text, role ? 0.14 : v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = role === 'source' ? v.th.series[0]! : role === 'dest' ? okColor(v) : withAlpha(v.th.text, 0.22);
  g.lineWidth = role ? 2 : 1;
  g.setLineDash(role === 'ignored' ? [5, 4] : []);
  g.stroke();
  g.restore();
  const ph = Math.max(24, Math.min(r.h - 100, 90));
  drawThing(v, { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: ph }, 'laptop');
  const cx = r.x + r.w / 2;
  let y = r.y + ph + 20;
  text(v, `${h}: .${hostIp(h).split('.')[3]}`, cx, y, { size: 13.5, weight: 700, align: 'center' });
  if (showMac) {
    const [a, b] = short(hostMac(h));
    text(v, a, cx, y + 17, { size: 12, mono: true, align: 'center', color: v.th.muted });
    text(v, b, cx, y + 32, { size: 12, mono: true, align: 'center', color: v.th.muted });
  }
  if (role === 'ignored') text(v, v.tr('swIgnored'), cx, y + 48, { size: 12, align: 'center', color: badColor(v) });
}

export function drawSwitch(v: View, r: Rect, s: SwitchState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 8;
  const scene = s.hidden ? { packets: [] as Packet[], table: [] as Scene['table'], fresh: null, note: '', cache: null as Scene['cache'] } : sceneOf(v, s);
  const netW = wide ? Math.min(490, r.w * 0.63) : r.w - 2 * pad;
  const netX = r.x + pad;
  const colW = netW / 4;
  const headH = 40;
  text(v, scene.note, netX + 4, r.y + 18, { size: 13, weight: 600 });
  const boxY = r.y + headH - 6;
  const boxH = 54;
  const g = v.g;
  g.save();
  roundRect(g, netX + 6, boxY, netW - 12, boxH, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.14 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, v.tr('switchName'), netX + 18, boxY + 17, { size: 13, weight: 700 });
  const portY = boxY + boxH - 22;
  const center = (i: number) => netX + colW * (i + 0.5);
  HOSTS.forEach((_, i) => {
    g.save();
    roundRect(g, center(i) - 14, portY, 28, 18, 3);
    g.fillStyle = v.th.bg;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    text(v, String(i + 1), center(i), portY + 9, { size: 12, weight: 700, mono: true, align: 'center', base: 'middle' });
  });

  const wireTop = boxY + boxH;
  const wireLen = wide ? 120 : 50;
  const hostY = wireTop + wireLen;
  const hostH = wide ? Math.min(230, r.y + r.h - pad - hostY) : 150;
  const t = s.move === null ? 1 : s.move;
  const st = s.mode === 'switch' && s.step >= 2 ? s.frames[phase(s.step).k] : undefined;
  const arp = s.mode === 'arp' ? arpSteps(s.target)[s.step - 1]! : null;
  HOSTS.forEach((h, i) => {
    wire(v, [[center(i), wireTop], [center(i), hostY]]);
    let role: 'source' | 'dest' | 'ignored' | null = null;
    if (!s.hidden && st) {
      if (h === st[0]) role = 'source';
      else if (h === st[1]) role = 'dest';
      else if (scene.packets.some((p) => !p.up && p.host === h)) role = 'ignored';
    } else if (!s.hidden && arp) {
      const target = s.target === 'A' ? 'C' : s.target;
      if (h === arp.from && arp.kind !== 'start') role = 'source';
      else if (arp.kind === 'flood') role = h === target ? 'dest' : 'ignored';
      else if (arp.kind === 'learn' || arp.kind === 'send') role = h === arp.to[0] ? 'dest' : null;
    }
    hostCard(v, { x: netX + colW * i + 3, y: hostY, w: colW - 6, h: hostH }, h, role, true);
  });
  for (const p of scene.packets) {
    const i = HOSTS.indexOf(p.host);
    const k = p.up ? 1 - t : t;
    envelope(v, center(i), wireTop + 9 + (wireLen - 18) * k, p.color);
  }

  const tableTop = wide ? r.y + 8 : hostY + hostH + 10;
  const tx = wide ? netX + netW + 12 : netX;
  const tw = wide ? r.x + r.w - pad - tx : netW;
  const th = r.y + r.h - pad - tableTop;
  const panel: Rect = { x: tx, y: tableTop, w: tw, h: th };
  card(v, panel);
  let y = panel.y + 8;
  const x = panel.x + 8;
  const w = panel.w - 16;
  const bottom = panel.y + panel.h - 6;
  if (s.hidden) {
    y += paragraph(v, v.tr('guess'), x + 4, y, w - 8, { size: 13.5, maxLines: 5 });
  } else {
    if (scene.cache) {
      heading(v, v.tr('arpTable'), x + 4, y + 13);
      y += 18;
      y += table(v, x, y, w, [{ head: 'IP', w: 1, mono: true }, { head: 'MAC', w: 1.35, mono: true }], scene.cache.length ? scene.cache.map(([ip, m]) => [ip, m]) : [['–', '–']], { rowH: 20, size: 12 });
    }
    heading(v, v.tr('swTable'), x + 4, y + 13);
    y += 18;
    const rows = scene.table.length ? scene.table.map((e) => [String(e.port), e.mac, hostOfMac(e.mac) ?? '?']) : [['–', v.tr('swEmpty'), '–']];
    y += table(v, x, y, w, [{ head: v.tr('swPort'), w: 0.55 }, { head: 'MAC', w: 1.6, mono: true }, { head: v.tr('swDev'), w: 0.5 }], rows, {
      rowH: 20,
      size: 12,
      tone: (i) => (scene.table[i] && scene.table[i]!.mac === scene.fresh ? okColor(v) : null),
    });
    if (s.mode === 'switch' && s.step >= 2 && phase(s.step).forward && s.frames.length && bottom - y > 40) {
      const run = runSwitch(framesOf(s.frames), 4)[phase(s.step).k]!;
      if (run.action === 'unicast') mark(v, x + 9, y + 12, true, 8);
      const indent = run.action === 'unicast' ? 24 : 4;
      y += paragraph(v, v.tr(run.action === 'unicast' ? 'swOne' : run.action === 'flood' ? 'swAll' : 'swNoOut'), x + indent, y + 2, w - indent, { size: 12.5, maxLines: 3 }) + 6;
    }
  }
  if (bottom - y > 92) {
    const key = s.mode === 'arp' ? 'typenschild' : s.step >= 2 && phase(s.step).forward ? 'steckdose' : 'briefkaesten';
    const cap = s.hidden ? '' : v.tr(s.mode === 'arp' ? 'tSerial' : key === 'steckdose' ? 'tStrip' : 'tMailbox');
    drawTile(v, { x, y: y + 6, w, h: Math.min(wide ? 170 : 130, bottom - y - 8) }, key, cap);
  }
}
