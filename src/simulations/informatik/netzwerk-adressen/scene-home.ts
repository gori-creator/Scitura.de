/**
 * Ansicht „Heimnetz“: vier Geräte, links die Kabel zum Switch, rechts das
 * WLAN zum Router. Keine Leitung kreuzt eine Beschriftung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, heading, mark, measure, okColor, paragraph, text, wire, type View } from './common';
import { DEVICE_MAC, DEVICE_NAME, DEVICES, diagnose, ROUTER_LAN, type Cause, type DeviceState, type DevId, type HomeConfig } from './model';
import { drawStrip, drawThing, drawTile, type ImageKey } from './tiles';

export interface HomeState {
  cfg: HomeConfig;
  dhcp: boolean;
  selected: number;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const DEV_IMAGE: Record<DevId, ImageKey> = { laptop: 'laptop', phone: 'handy', printer: 'drucker', tv: 'fernseher' };

export const CAUSE_KEY: Record<Cause, string> = {
  ok: 'cOk',
  notConnected: 'cNotConnected',
  noPort: 'cNoPort',
  noAddress: 'cNoAddress',
  invalid: 'cInvalid',
  netAddress: 'cNetAddress',
  duplicate: 'cDuplicate',
  wrongNet: 'cWrongNet',
  wrongMask: 'cWrongMask',
  wrongGateway: 'cWrongGateway',
};

/** Ursache eines Geräts als ganzer Satz. */
export function causeText(v: Tv, d: DeviceState): string {
  const other = d.clash.map((c) => (c === 'router' ? v.tr('theRouter') : DEVICE_NAME[c][v.lang])).join(', ');
  return v.tr(CAUSE_KEY[d.cause], { g: DEVICE_NAME[d.id][v.lang], o: other, i: d.ip, gw: d.gateway || '–', p: d.prefix, r: ROUTER_LAN });
}

export function homeMessage(v: Tv, s: HomeState): string {
  if (s.hidden) return v.tr('guess');
  const list = diagnose(s.cfg, s.dhcp);
  const bad = list.filter((d) => d.cause !== 'ok');
  if (!bad.length) return v.tr('hAllOk');
  return bad.map((d) => causeText(v, d)).join(' ');
}

function effectLine(v: Tv, d: DeviceState): string {
  return v.tr('hEffect', { l: v.tr(d.local ? 'yes' : 'no'), i: v.tr(d.internet ? 'yes' : 'no') });
}

/** Funkwellen neben dem Ende eines WLAN-Stücks. */
function waves(v: View, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 1.6;
  for (const rad of [4, 8]) {
    g.beginPath();
    g.arc(x, y, rad, -0.75 * Math.PI, -0.25 * Math.PI);
    g.stroke();
  }
  g.restore();
}

function deviceCard(v: View, r: Rect, d: DeviceState, selected: boolean, hidden: boolean): void {
  const g = v.g;
  const off = d.link === 'none';
  const bad = d.cause !== 'ok';
  const accent = hidden ? v.th.series[0]! : bad ? badColor(v) : okColor(v);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(accent, selected ? (v.th.dark ? 0.2 : 0.12) : v.th.dark ? 0.07 : 0.045);
  g.fill();
  g.strokeStyle = selected ? v.th.series[0]! : withAlpha(v.th.text, 0.25);
  g.lineWidth = selected ? 2.5 : 1;
  g.stroke();
  g.restore();
  const pw = Math.min(62, r.w * 0.17, r.h - 8);
  g.save();
  g.globalAlpha = off ? 0.4 : 1;
  drawThing(v, { x: r.x + 6, y: r.y + (r.h - pw) / 2, w: pw, h: pw }, DEV_IMAGE[d.id]);
  g.restore();
  const x = r.x + pw + 14;
  const roomRight = r.x + r.w - 8;
  const ip = d.ip ? (d.source === 'manual' ? `IP ${d.ip} /${d.prefix}` : `IP ${d.ip} /${d.prefix}`) : v.tr('hNoIp');
  const lines: { s: string; color?: string; mono?: boolean; bold?: boolean }[] = [
    { s: `${DEVICE_NAME[d.id][v.lang]} · ${v.tr(off ? 'lNone' : d.link === 'cable' ? 'lCable' : 'lWlan')}`, bold: true },
    { s: off ? v.tr('hNoIp') : ip, mono: true },
    { s: off || !d.ip ? '' : `GW ${d.gateway || '–'} · ${v.tr(d.source === 'auto' ? 'sAuto' : 'sManual')}`, mono: true, color: v.th.muted },
    { s: `MAC ${DEVICE_MAC[d.id]}`, mono: true, color: v.th.muted },
  ];
  const show = lines.filter((l) => l.s !== '');
  const n = Math.min(show.length, Math.max(2, Math.floor((r.h - 6) / 16)));
  const lh = Math.min(19, (r.h - 6) / n);
  const top = r.y + (r.h - n * lh) / 2;
  show.slice(0, n).forEach((l, i) => {
    let size = i === 0 ? 13.5 : 12.5;
    const room = roomRight - x - (i === 0 ? 24 : 0);
    while (size > 12 && measure(v, l.s, size, l.bold ? 700 : 400, l.mono) > room) size -= 0.5;
    let s = l.s;
    // MAC nur zeigen, wenn sie ganz passt
    if (l.s.startsWith('MAC') && measure(v, s, size, 400, true) > room) s = '';
    text(v, s, x, top + lh * i + lh / 2, { size, weight: l.bold ? 700 : 400, mono: l.mono, color: l.color, base: 'middle' });
  });
  if (!hidden) mark(v, roomRight - 10, r.y + 13, !bad, 8);
}

/** Netzbild: Geräte als Karten, dazu Switch (links) und Router (rechts). */
function diagram(v: View, r: Rect, s: HomeState, list: DeviceState[]): void {
  const top = r.y;
  const head = Math.min(60, Math.max(44, r.h * 0.11));
  const iw = head * 1.45;
  drawThing(v, { x: r.x, y: top, w: iw, h: head - 4 }, 'switch');
  drawThing(v, { x: r.x + r.w - iw, y: top, w: iw, h: head - 4 }, 'router');
  const lx = r.x + 10;
  const rx = r.x + r.w - 10;
  const swText = v.tr('switchName');
  text(v, swText, r.x + iw + 6, top + 16, { size: 13, weight: 700 });
  text(v, v.tr('routerName'), r.x + r.w - iw - 6, top + 16, { size: 13, weight: 700, align: 'right' });
  text(v, ROUTER_LAN, r.x + r.w - iw - 6, top + 33, { size: 12.5, mono: true, align: 'right', color: v.th.muted });
  const linkY = top + head - 10;
  wire(v, [
    [r.x + iw + 2, linkY],
    [r.x + r.w - iw - 2, linkY],
  ]);
  text(v, v.tr('uplink'), r.x + r.w / 2, linkY + 14, { size: 12, color: v.th.muted, align: 'center' });
  const cardsTop = top + head + 18;
  const gap = 6;
  const h = Math.min(92, (r.y + r.h - cardsTop - gap * 3) / 4);
  const cx = r.x + 26;
  const cw = r.w - 52;
  const cables = list.filter((d) => d.link === 'cable');
  const radio = list.filter((d) => d.link === 'wlan');
  const rowY = (i: number) => cardsTop + i * (h + gap) + h / 2;
  if (cables.length) wire(v, [[lx, top + head - 2], [lx, rowY(list.indexOf(cables[cables.length - 1]!))]]);
  if (radio.length) wire(v, [[rx, top + head - 2], [rx, rowY(list.indexOf(radio[radio.length - 1]!))]], { dashed: true, color: v.th.series[4]! });
  list.forEach((d, i) => {
    const card: Rect = { x: cx, y: cardsTop + i * (h + gap), w: cw, h };
    if (d.link === 'cable') wire(v, [[lx, rowY(i)], [cx, rowY(i)]]);
    else if (d.link === 'wlan') {
      wire(v, [[cx + cw, rowY(i)], [rx, rowY(i)]], { dashed: true, color: v.th.series[4]! });
      waves(v, rx - 6, rowY(i) - 5);
    }
    deviceCard(v, card, d, i === s.selected, s.hidden);
    v.hit(`dev-${i}`, card, `${DEVICE_NAME[d.id][v.lang]}: ${v.tr('hSelect')}`);
  });
}

function diagnosisPanel(v: View, r: Rect, s: HomeState, list: DeviceState[]): number {
  card(v, r, s.hidden ? v.th.series[0]! : list.every((d) => d.cause === 'ok') ? okColor(v) : badColor(v));
  const x = r.x + 12;
  const w = r.w - 24;
  let y = r.y + 8;
  heading(v, v.tr('hDiag'), x, y + 14);
  y += 20;
  const limit = r.y + r.h - 6;
  if (s.hidden) return y + paragraph(v, v.tr('guess'), x, y, w, { size: 13, maxLines: 5 }) - r.y;
  const sel = list[s.selected]!;
  const order = [sel, ...list.filter((d) => d !== sel)].filter((d, i) => i === 0 || d.cause !== 'ok');
  for (const d of order) {
    const room = Math.floor((limit - y - 16) / 18);
    if (room < 1) break;
    const h = paragraph(v, causeText(v, d), x, y, w, { size: 12.5, color: d.cause === 'ok' ? v.th.text : v.th.text, weight: d === sel ? 700 : 400, maxLines: Math.min(5, room) });
    y += h;
    if (d === sel && limit - y >= 16) y += paragraph(v, effectLine(v, d), x, y, w, { size: 12, color: v.th.muted, maxLines: 2 });
    y += 4;
  }
  return y - r.y;
}

export function drawHome(v: View, r: Rect, s: HomeState): void {
  const list = diagnose(s.cfg, s.dhcp);
  const wide = r.w >= 640 && !v.compact;
  const pad = 8;
  if (wide) {
    const dw = Math.min(r.w * 0.64, 560);
    diagram(v, { x: r.x + pad, y: r.y + pad, w: dw, h: r.h - 2 * pad }, s, list);
    const px = r.x + pad + dw + 10;
    const pw = r.x + r.w - pad - px;
    const panelH = Math.min(r.h - 2 * pad, Math.max(230, r.h * 0.6));
    diagnosisPanel(v, { x: px, y: r.y + pad, w: pw, h: panelH }, s, list);
    const rest = r.h - 2 * pad - panelH - 10;
    if (rest > 80) drawTile(v, { x: px, y: r.y + pad + panelH + 10, w: pw, h: rest }, 'klingelschild', v.tr('tDoorbell'));
  } else {
    const diagH = Math.min(r.h - 190, Math.max(330, r.h * 0.66));
    diagram(v, { x: r.x + pad, y: r.y + 4, w: r.w - 2 * pad, h: diagH }, s, list);
    const y = r.y + 4 + diagH + 6;
    const h = r.y + r.h - y - 6;
    const stripH = h > 230 ? 70 : 0;
    diagnosisPanel(v, { x: r.x + pad, y, w: r.w - 2 * pad, h: h - (stripH ? stripH + 8 : 0) }, s, list);
    if (stripH) drawStrip(v, { x: r.x + pad, y: r.y + r.h - stripH - 4, w: r.w - 2 * pad, h: stripH }, 'klingelschild', v.tr('tDoorbell'));
  }
}

export const deviceIndex = (i: unknown): number => {
  const n = Math.round(Number(i)) - 1;
  return n >= 0 && n < DEVICES.length ? n : 0;
};
