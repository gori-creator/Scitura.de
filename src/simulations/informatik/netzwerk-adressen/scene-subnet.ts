/**
 * Ansicht „IP und Subnetz“: Adresse als 32 Bit, Maske als Grenze zwischen
 * Netz- und Hostteil, UND-Verknüpfung Bit für Bit, zwei Adressen im Vergleich.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, mark, measure, okColor, paragraph, table, text, type View } from './common';
import { addrKind, bitsOf, intToIp, ipToInt, maskText, networkInt, broadcastInt, sameNet, subnetOf } from './model';
import { drawStrip, drawTile } from './tiles';

export interface SubnetState {
  a: string;
  b: string;
  prefix: number;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export function subnetMessage(v: Tv, s: SubnetState): string {
  if (ipToInt(s.a) === null) return v.tr('sBadA');
  if (ipToInt(s.b) === null) return v.tr('sBadB');
  if (s.hidden) return v.tr('guess');
  const same = sameNet(s.a, s.b, s.prefix);
  return v.tr(same ? 'sSame' : 'sOther', { a: s.a, b: s.b, p: s.prefix });
}

/** Spalte des Bits i (0 … 31) mit etwas Abstand zwischen den Oktetten. */
function cellX(x: number, cw: number, gap: number, i: number): number {
  return x + i * cw + Math.floor(i / 8) * gap;
}

interface Row {
  label: string;
  bits: string;
  mask?: boolean;
  hidden?: boolean;
}

function bitRow(v: View, row: Row, x: number, y: number, cw: number, gap: number, h: number, prefix: number): void {
  const g = v.g;
  for (let i = 0; i < 32; i++) {
    const cx = cellX(x, cw, gap, i);
    const color = i < prefix ? v.th.series[0]! : v.th.series[3]!;
    g.save();
    g.fillStyle = withAlpha(color, v.th.dark ? 0.3 : 0.18);
    g.fillRect(cx + 0.5, y, cw - 1, h);
    g.restore();
    const b = row.hidden ? '?' : row.bits[i]!;
    text(v, b, cx + cw / 2, y + h / 2 + 0.5, { size: 12.5, mono: true, weight: row.mask ? 700 : 500, align: 'center', base: 'middle' });
  }
}

/** Grenze zwischen Netz- und Hostteil: Strich in der Lücke zwischen zwei Zellen. */
function boundary(v: View, x: number, cw: number, gap: number, y0: number, y1: number, prefix: number): void {
  const g = v.g;
  const bx = cellX(x, cw, gap, prefix) - (prefix % 8 === 0 && prefix < 32 ? gap / 2 : 0);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(bx, y0);
  g.lineTo(bx, y1);
  g.stroke();
  g.restore();
}

function legend(v: View, x: number, y: number, prefix: number): void {
  const items: [number, string][] = [
    [0, v.tr('sNetPart', { n: prefix })],
    [3, v.tr('sHostPart', { n: 32 - prefix })],
  ];
  let px = x;
  for (const [c, label] of items) {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(v.th.series[c]!, 0.5);
    g.fillRect(px, y + 2, 13, 13);
    g.restore();
    text(v, label, px + 18, y + 13, { size: 12.5 });
    px += 18 + measure(v, label, 12.5) + 22;
  }
}

export function drawSubnet(v: View, r: Rect, s: SubnetState): void {
  const wide = r.w >= 640 && !v.compact;
  const pad = 8;
  const valid = ipToInt(s.a) !== null && ipToInt(s.b) !== null;
  if (!valid) {
    card(v, { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: 90 }, badColor(v));
    paragraph(v, subnetMessage(v, s), r.x + pad + 14, r.y + pad + 14, r.w - 2 * pad - 28, { size: 14, maxLines: 4 });
    drawTile(v, { x: r.x + pad, y: r.y + pad + 102, w: Math.min(360, r.w - 2 * pad), h: 220 }, 'hausnummern', v.tr('tStreet'));
    return;
  }
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  card(v, c);
  const x = c.x + 10;
  const w = c.w - 20;
  const gap = wide ? 9 : 5;
  const cw = (w - 3 * gap) / 32;
  let y = c.y + 8;
  legend(v, x, y, s.prefix);
  y += 24;

  const a = ipToInt(s.a)!;
  const b = ipToInt(s.b)!;
  const netA = intToIp(networkInt(a, s.prefix));
  const netB = intToIp(networkInt(b, s.prefix));
  const bcA = intToIp(broadcastInt(a, s.prefix));
  const rows: Row[] = [
    { label: `${v.tr('sAddr')} A: ${s.a}`, bits: bitsOf(s.a) },
    { label: `${v.tr('sMask')} /${s.prefix}: ${maskText(s.prefix)}`, bits: bitsOf(maskText(s.prefix)), mask: true },
    { label: `${v.tr('sNet')} (A ${v.tr('sAnd')} ${v.tr('sMask')}): ${s.hidden ? '?' : netA}`, bits: bitsOf(netA), hidden: s.hidden },
    { label: `${v.tr('sBroadcast')}: ${s.hidden ? '?' : bcA}`, bits: bitsOf(bcA), hidden: s.hidden },
    { label: `${v.tr('sAddr')} B: ${s.b}`, bits: bitsOf(s.b) },
    { label: `${v.tr('sNet')} (B ${v.tr('sAnd')} ${v.tr('sMask')}): ${s.hidden ? '?' : netB}`, bits: bitsOf(netB), hidden: s.hidden },
  ];
  const cellH = wide ? 22 : 19;
  const block = cellH + 18;
  const rowsTop = y;
  rows.forEach((row, i) => {
    const top = y + i * block + (i >= 4 ? 8 : 0);
    text(v, row.label, x, top + 12, { size: 12.5, weight: 600 });
    bitRow(v, row, x, top + 16, cw, gap, cellH, s.prefix);
    if (i === 1) for (let k = 0; k < 32; k++) v.hit(`bit-${k + 1}`, { x: cellX(x, cw, gap, k), y: top + 16, w: cw, h: cellH });
  });
  const rowsEnd = rowsTop + rows.length * block + 8;
  // Die Grenze läuft nur durch die Zellen, nicht durch Beschriftungen
  rows.forEach((_, i) => {
    const top = rowsTop + i * block + (i >= 4 ? 8 : 0) + 16;
    boundary(v, x, cw, gap, top, top + cellH, s.prefix);
  });
  y = rowsEnd + 2;

  const bottom = c.y + c.h - 6;
  if (s.hidden) {
    y += paragraph(v, v.tr('guess'), x, y, w, { size: 13.5, maxLines: 4 }) + 8;
    if (bottom - y > 90) drawTile(v, { x, y, w: Math.min(360, w), h: Math.min(180, bottom - y) }, 'hausnummern');
    return;
  }
  const sub = subnetOf(s.a, s.prefix)!;
  const same = sameNet(s.a, s.b, s.prefix);
  const tableW = wide ? w * 0.56 : w;
  const facts: [string, string][] = [
    [v.tr('sFirst'), sub.first],
    [v.tr('sLast'), sub.last],
    [v.tr('sHosts'), v.fmt.num(sub.hosts)],
    [v.tr('sKind'), v.tr(`kind_${addrKind(s.a)}`)],
  ];
  const used = table(v, x, y - 4, tableW, [{ head: v.tr('sProp'), w: 1.1 }, { head: v.tr('sValue'), w: 1, mono: true }], facts, { rowH: wide ? 22 : 19, size: 12.5 });
  const vx = wide ? x + tableW + 16 : x;
  const vw = wide ? w - tableW - 16 : w;
  let vy = wide ? y : y + used + 2;
  const col = same ? okColor(v) : badColor(v);
  const room = Math.floor((bottom - vy) / 18);
  mark(v, vx + 9, vy + 10, same, 8);
  vy += paragraph(v, subnetMessage(v, s), vx + 24, vy, vw - 24, { size: 13.5, weight: 700, color: col, maxLines: Math.max(2, Math.min(4, room)) }) + 6;
  // Gleiches Netz: Straße und Hausnummer, sonst andere Vorwahl
  const key = same ? 'hausnummern' : 'telefon';
  const cap = v.tr(same ? 'tStreet' : 'tDial');
  if (bottom - vy > 100) {
    const h = Math.min(150, bottom - vy);
    if (vw > 260 && h < 120) drawStrip(v, { x: vx, y: vy, w: vw, h }, key, cap);
    else drawTile(v, { x: vx, y: vy, w: Math.min(vw, 300), h }, key, cap);
  } else if (bottom - vy > 44) drawStrip(v, { x: vx, y: vy, w: vw, h: bottom - vy }, key, cap);
}
