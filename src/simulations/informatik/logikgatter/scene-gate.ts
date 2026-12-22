/**
 * Ansicht „Gatter“: Schaltzeichen mit Schaltern und Lampe, Regel,
 * Wahrheitstafel, Formel, Stromkreis aus Schaltern und Alltagsbild.
 */
import type { Rect } from '../../../sim-core';
import { drawCircuit, evaluate, fitGeom, gateTable, nodeRect, buildCircuit, type Circuit, type SymbolStyle } from '../../../sim-core/info';
import { card, chip, heading, paragraph, text, type View } from './common';
import { GATES, type GateInfo } from './model';
import { drawContacts, drawTable } from './scene-parts';
import { drawTile } from './tiles';

/** Schaltung aus einem Gatter mit seinen Schaltern und einer Lampe. */
export function singleGate(info: GateInfo): Circuit {
  return info.b
    ? buildCircuit([
        ['in', 0, 0],
        ['in', 0, 4],
        ['out', 13, 2, 3],
        [info.type, 6, 1.5, 0, 1],
      ])
    : buildCircuit([
        ['in', 0, 2],
        ['out', 13, 2, 2],
        [info.type, 6, 2, 0],
      ]);
}

export interface GateState {
  info: GateInfo;
  inputs: (0 | 1)[];
  style: SymbolStyle;
}

export function drawGateView(v: View, r: Rect, s: GateState): void {
  const { info } = s;
  const n = info.b ? 2 : 1;
  const ins = s.inputs.slice(0, n);
  const pad = 8;
  const accent = v.th.series[0]!;
  // Auswahl der Gatter
  const ch = v.compact ? 44 : 36;
  const gap = v.compact ? 4 : 6;
  const cw = (r.w - 2 * pad - gap * (GATES.length - 1)) / GATES.length;
  GATES.forEach((x, i) => {
    const cr: Rect = { x: r.x + pad + i * (cw + gap), y: r.y + pad, w: cw, h: ch };
    chip(v, cr, x.name[v.lang], { active: x.type === info.type, size: cw < 52 ? 11.5 : 13.5 });
    v.hit(`gt-${x.type}`, cr, v.tr('kGate', { n: x.name[v.lang] }));
  });
  const y0 = r.y + pad + ch + 8;
  const c = singleGate(info);
  const values = evaluate(c, ins);
  const on = values[c.nodes.findIndex((x) => x.type === 'out')] === 1;
  const row = ins.reduce<number>((a, b) => a * 2 + b, 0);
  const table = gateTable(info.type, n);

  const drawSymbol = (rr: Rect) => {
    const gm = fitGeom(rr, c, v.compact ? 21 : 24);
    drawCircuit(v.g, v.th, gm, c, { style: s.style, values });
    c.nodes.forEach((nd, i) => {
      if (nd.type !== 'in') return;
      const q = nodeRect(gm, nd);
      const m = Math.max(0, (46 - q.h) / 2);
      v.hit(`sw${i}`, { x: q.x - m, y: q.y - m, w: q.w + 2 * m, h: q.h + 2 * m }, v.tr('kSwitch', { n: 'AB'[i]!, v: ins[i]! }));
    });
  };
  const meanings = [`A = ${info.a[v.lang]}`, ...(info.b ? [`B = ${info.b[v.lang]}`] : []), `X = ${info.x[v.lang]}`];

  if (v.compact) {
    const w = r.w - 2 * pad;
    let y = y0;
    y += paragraph(v, info.rule[v.lang], r.x + pad, y, w, { size: 13.5, weight: 600, maxLines: 3 }) + 4;
    const symH = 128;
    drawSymbol({ x: r.x + pad, y, w, h: symH });
    y += symH + 6;
    // Tafel neben dem Bild
    const tw = w * 0.4;
    const th = Math.min(26 * (table.length + 1), 130);
    drawTable(v, { x: r.x + pad - 6, y, w: tw + 6, h: th }, { n, columns: [{ label: 'X', values: table }], current: row, rowHit: 'row' });
    text(v, info.formula, r.x + pad + tw / 2, y + th + 20, { size: 13, mono: true, weight: 700, align: 'center' });
    const rest = r.y + r.h - pad;
    const conH = 142;
    const tileH = rest - conH - 8 - y;
    drawTile(v, { x: r.x + pad + tw + 12, y, w: w - tw - 12, h: tileH - meanings.length * 17 }, info.image, info.title[v.lang], on);
    meanings.forEach((m, k) => paragraph(v, m, r.x + pad + tw + 12, y + tileH - (meanings.length - k) * 17 + 2, w - tw - 12, { size: 12, maxLines: 1 }));
    drawContacts(v, { x: r.x + pad, y: rest - conH, w, h: conH }, info.contacts, s.inputs);
    return;
  }

  const left: Rect = { x: r.x + pad, y: y0, w: (r.w - 3 * pad) * 0.56, h: r.h - (y0 - r.y) - pad };
  const right: Rect = { x: left.x + left.w + pad, y: y0, w: r.w - 3 * pad - left.w, h: left.h };
  card(v, left, accent);
  card(v, right);
  const lx = left.x + 14;
  const lw = left.w - 28;
  let y = left.y + 12;
  y += paragraph(v, info.rule[v.lang], lx, y, lw, { size: 15, weight: 600, maxLines: 2 }) + 6;
  const conH = Math.min(172, left.h * 0.42);
  const symH = left.y + left.h - 10 - conH - y - 8;
  drawSymbol({ x: lx, y, w: lw, h: symH });
  const conText = left.y + left.h - 8 - conH;
  drawContacts(v, { x: lx, y: conText, w: lw, h: conH }, info.contacts, s.inputs);

  const rx = right.x + 12;
  const rw = right.w - 24;
  const tw = Math.min(170, rw * 0.5);
  heading(v, v.tr('tableHead'), rx, right.y + 22);
  const th = 27 * (table.length + 1);
  drawTable(v, { x: rx - 8, y: right.y + 30, w: tw + 8, h: th }, { n, columns: [{ label: 'X', values: table }], current: row, rowHit: 'row' });
  const fx = rx + tw + 14;
  const fw = rw - tw - 14;
  heading(v, v.tr('formulaHead'), fx, right.y + 22);
  let fy = right.y + 32;
  fy += paragraph(v, info.formula, fx, fy, fw, { size: 15, mono: true, weight: 700, maxLines: 2 }) + 4;
  fy += paragraph(v, info.code, fx, fy, fw, { size: 13, mono: true, maxLines: 2 }) + 8;
  paragraph(v, v.tr('rowsHint'), fx, fy, fw, { size: 12, color: v.th.muted, maxLines: 3 });
  let ty = right.y + 30 + Math.max(th, 100) + 14;
  text(v, v.tr('example', { t: info.title[v.lang] }), rx, ty + 12, { size: 13.5, weight: 700 });
  ty += 20;
  const bottom = right.y + right.h - 10;
  const pw = Math.min(rw * 0.46, 150);
  drawTile(v, { x: rx, y: ty, w: pw, h: Math.min(bottom - ty, pw * 0.86) }, info.image, '', on);
  const sx = rx + pw + 12;
  let sy = ty;
  sy += paragraph(v, info.story[v.lang], sx, sy, rw - pw - 12, { size: 12.5, maxLines: 7 }) + 6;
  for (const m of meanings) sy += paragraph(v, m, sx, sy, rw - pw - 12, { size: 12, color: v.th.muted, maxLines: 2 });
}
