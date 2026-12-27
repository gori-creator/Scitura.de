/**
 * Ansicht „Overhead“: ein Rahmen als Balken aus Köpfen und Nutzdaten, die
 * Summen für die ganze Übertragung und der Anteil der Köpfe je Datenmenge.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, box, infoColor, layerColor, line, paragraph, text, type View } from './common';
import { ETH_HEADER, ETH_TRAILER, frame, IP_HEADER, MAX_BYTES, maxPayload, overhead, transportHeader, type Transport } from './model';
import { maybeTile } from './tiles';

export interface OverState {
  bytes: number;
  transport: Transport;
  hidden: boolean;
}

export interface Part {
  name: string;
  bytes: number;
  color: string;
}

/** Teile eines Rahmens (der letzte, also oft der kleinste) in Sendereihenfolge. */
export function frameParts(v: Pick<View, 'tr' | 'th'>, data: number, t: Transport): Part[] {
  const f = frame(data, t);
  const lc = (k: number) => layerColor(v as View, k);
  return [
    { name: v.tr('oEth'), bytes: ETH_HEADER, color: lc(3) },
    { name: v.tr('oIp'), bytes: IP_HEADER, color: lc(2) },
    { name: v.tr(t === 'tcp' ? 'oTcp' : 'oUdp'), bytes: transportHeader(t), color: lc(1) },
    { name: v.tr('oData'), bytes: f.data, color: lc(0) },
    ...(f.padding ? [{ name: v.tr('oPad'), bytes: f.padding, color: (v as View).th.muted }] : []),
    { name: v.tr('oFcs'), bytes: ETH_TRAILER, color: lc(3) },
  ];
}

export function overMessage(v: Pick<View, 'tr' | 'fmt'>, s: OverState): { text: string; tone: 'info' | 'no' } {
  if (s.hidden) return { text: v.tr('oHidden'), tone: 'info' };
  const o = overhead(s.bytes, s.transport);
  const share = v.fmt.num(Math.round(o.share * 1000) / 10);
  return { text: v.tr(o.count > 1 ? 'oMsgMany' : 'oMsgOne', { d: v.fmt.num(o.data), n: o.count, o: v.fmt.num(o.overhead), s: share }), tone: o.share >= 0.5 ? 'no' : 'info' };
}

function bar(v: View, x: number, y: number, w: number, parts: readonly Part[]): void {
  const total = parts.reduce((n, p) => n + p.bytes, 0);
  let cx = x;
  for (const p of parts) {
    const pw = (w * p.bytes) / total;
    box(v, { x: cx, y, w: pw, h: 30 }, { fill: p.color, alpha: p.name === v.tr('oData') ? 0.55 : 0.3, stroke: p.color, radius: 2 });
    cx += pw;
  }
}

/** Anteil des Ballasts über der Datenmenge (waagrecht logarithmisch). */
function chart(v: View, r: Rect, s: OverState): void {
  const left = r.x + 42;
  const right = r.x + r.w - 12;
  const top = r.y + 22;
  const bottom = r.y + r.h - 34;
  text(v, v.tr('oChart'), r.x, r.y + 13, { size: 13, weight: 700 });
  const X = (b: number) => left + ((right - left) * Math.log10(b)) / Math.log10(MAX_BYTES);
  const Y = (share: number) => bottom - (bottom - top) * share;
  for (const p of [0, 0.5, 1]) {
    line(v, left, Y(p), right, Y(p), withAlpha(v.th.text, 0.15), 1);
    text(v, `${p * 100}${v.lang === 'en' ? '%' : ' %'}`, left - 6, Y(p), { size: 12, align: 'right', base: 'middle', color: v.th.muted });
  }
  for (const b of [1, 10, 100, 1000, 10000, 100000]) {
    line(v, X(b), bottom, X(b), bottom + 4, v.th.muted, 1);
    if (r.w > 420 || b !== 10000) text(v, v.fmt.num(b), Math.min(X(b), right - 22), bottom + 17, { size: 12, align: b === 1 ? 'left' : 'center', color: v.th.muted });
  }
  text(v, v.tr('oAxis'), right, bottom + 31, { size: 12, align: 'right', color: v.th.muted });
  const g = v.g;
  g.save();
  g.strokeStyle = infoColor(v);
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 500; i++) {
    const b = Math.max(1, Math.round(10 ** ((5 * i) / 500)));
    const px = X(b);
    const py = Y(overhead(b, s.transport).share);
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.stroke();
  g.restore();
  if (!s.hidden) {
    const o = overhead(s.bytes, s.transport);
    g.save();
    g.fillStyle = badColor(v);
    g.beginPath();
    g.arc(X(o.data), Y(o.share), 5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

export function drawOver(v: View, r: Rect, s: OverState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const o = overhead(s.bytes, s.transport);
  const size = maxPayload(s.transport);
  let y = 6;
  y += paragraph(v, v.tr('oTitle', { p: s.transport.toUpperCase() }), x, y, w, { size: v.compact ? 14.5 : 16, weight: 700 }) + 4;
  const colW = v.compact ? w : (w - 24) / 2;
  const rest = o.data - (o.count - 1) * size;
  y += paragraph(v, v.tr(o.count > 1 ? 'oFrameLast' : 'oFrame'), x, y, w, { size: 13, weight: 700 }) + 4;
  const parts = frameParts(v, rest, s.transport);
  bar(v, x, y, w, parts);
  y += 38;
  // Legende: Die Teile sind oft zu schmal für Beschriftungen
  const top = y;
  for (const p of parts) {
    box(v, { x, y: y + 3, w: 14, h: 14 }, { fill: p.color, alpha: 0.5, stroke: p.color, radius: 3 });
    text(v, p.name, x + 22, y + 15, { size: 13 });
    text(v, s.hidden && p.name === v.tr('oData') ? '?' : `${v.fmt.num(p.bytes)} B`, x + colW, y + 15, { size: 13, weight: 700, align: 'right' });
    y += 21;
  }
  const legendEnd = y + 6;
  const sx = v.compact ? x : x + colW + 24;
  let sy = v.compact ? legendEnd : top;
  const rows: [string, string][] = [
    [v.tr('oSumData'), `${v.fmt.num(o.data)} B`],
    [v.tr('oSumFrames'), v.fmt.num(o.count)],
    [v.tr('oSumHead'), `${v.fmt.num(o.overhead)} B`],
    [v.tr('oSumTotal'), `${v.fmt.num(o.total)} B`],
    [v.tr('oSumShare'), `${v.fmt.num(Math.round(o.share * 1000) / 10)}${v.lang === 'en' ? '%' : ' %'}`],
  ];
  box(v, { x: sx, y: sy, w: colW, h: rows.length * 22 + 12 }, {});
  rows.forEach(([k, val], i) => {
    text(v, k, sx + 10, sy + 21 + i * 22, { size: 13 });
    text(v, s.hidden && i > 0 ? '?' : val, sx + colW - 10, sy + 21 + i * 22, { size: 13.5, weight: 700, align: 'right' });
  });
  sy += rows.length * 22 + 22;
  y = Math.max(sy, legendEnd);
  const m = overMessage(v, s);
  y += banner(v, x, y, w, m.text, m.tone) + 10;
  const chartH = v.compact ? Math.min(180, r.h - y - 8) : Math.min(210, r.h - y - 8);
  if (chartH >= 110 && !s.hidden) {
    const tileW = v.compact ? 0 : Math.min(200, w * 0.26);
    chart(v, { x, y, w: w - (tileW ? tileW + 14 : 0), h: chartH }, s);
    if (tileW) maybeTile(v, { x: x + w - tileW, y, w: tileW, h: chartH - 4 }, 'briefwaage', v.tr('cap_scale'));
    y += chartH + 8;
  }
  maybeTile(v, { x: x + (w - Math.min(w, 220)) / 2, y, w: Math.min(w, 220), h: Math.min(120, r.h - y - 8) }, 'lieferwagen', '', 70);
}
