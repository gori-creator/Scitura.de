/**
 * Ansicht „Tafel → Schaltung“: Ergebnisspalte vorgeben, Normalform oder
 * vereinfachte Form (KV-Diagramm) lesen, fertige Schaltung dazu.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { circuitFromTerms, drawCircuit, drawLamp, evaluate, fitGeom, strokeSignal, termGateCount, termRows, termSize, termText, type Circuit, type SymbolStyle, type Term } from '../../../sim-core/info';
import { heading, measure, paragraph, text, type View } from './common';
import { blockColor, drawKv, drawTableFit } from './scene-parts';

export interface TableState {
  n: number;
  table: (0 | 1)[];
  terms: Term[];
  form: 'dnf' | 'kurz';
  inputs: (0 | 1)[];
  style: SymbolStyle;
}

/** Formel mit farbigen Termen (Farbe = Block im KV-Diagramm), umgebrochen. */
function drawTerms(v: View, r: Rect, s: TableState, current: number): number {
  // Schmale Spalte: ohne Leerzeichen
  const and = r.w < 200 ? '∧' : ' ∧ ';
  const parts = s.terms.map((t) => (s.terms.length > 1 && termSize(t) > 1 ? `(${termText(t, and)})` : termText(t, and)));
  let size = 15;
  const layout = (z: number) => {
    const out: { x: number; row: number; w: number }[] = [];
    let x = measure(v, 'X = ', z, 700, true);
    let row = 0;
    parts.forEach((p, i) => {
      const w = measure(v, p + (i < parts.length - 1 ? ' ∨ ' : ''), z, 700, true);
      if (x + w > r.w && x > 14) {
        x = 14;
        row++;
      }
      out.push({ x, row, w });
      x += w;
    });
    return out;
  };
  let pos = layout(size);
  const wide = () => Math.max(...pos.map((q) => q.x + q.w)) > r.w + 4;
  while (size > 11 && ((pos.at(-1)!.row + 1) * (size + 8) > r.h || wide())) pos = layout((size -= 0.5));
  const lh = size + (size > 11 ? 8 : 6);
  const maxRows = Math.max(1, Math.floor(r.h / lh));
  const cut = pos.at(-1)!.row + 1 > maxRows ? pos.findIndex((q) => q.row >= maxRows - 1) : parts.length;
  text(v, 'X = ', r.x, r.y + size, { size, mono: true, weight: 700 });
  if (cut < parts.length) text(v, v.tr('moreTerms', { k: parts.length - cut }), r.x + 14, r.y + size + (maxRows - 1) * lh, { size: 11.5, color: v.th.muted });
  parts.slice(0, cut).forEach((p, i) => {
    const q = pos[i]!;
    const y = r.y + size + q.row * lh;
    const w = measure(v, p, size, 700, true);
    const live = termRows(s.terms[i]!).includes(current);
    if (live) {
      v.g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.4 : 0.25);
      v.g.fillRect(r.x + q.x - 1, y - size, w + 2, size + 5);
    }
    text(v, p, r.x + q.x, y, { size, mono: true, weight: 700 });
    v.g.fillStyle = blockColor(v, i);
    v.g.fillRect(r.x + q.x, y + 4, w, 2.5);
    if (i < parts.length - 1) text(v, '∨', r.x + q.x + w + measure(v, ' ', size, 700, true), y, { size, mono: true, weight: 700 });
  });
  return Math.min(maxRows, pos.at(-1)!.row + 1) * lh;
}

const cache: { key: string; c: Circuit } = { key: '', c: { nodes: [] } };
function circuitOf(s: TableState): Circuit {
  const key = `${s.n}|${JSON.stringify(s.terms)}`;
  if (cache.key !== key) {
    cache.key = key;
    cache.c = circuitFromTerms(s.terms, s.n);
  }
  return cache.c;
}

/**
 * Große Schaltungen als Raster: senkrechte Leitungen A, ¬A, B, ¬B …, je Zeile
 * ein UND-Gatter, Punkte zeigen die Verbindungen, rechts sammelt ein ODER.
 */
function drawRails(v: View, r: Rect, s: TableState, current: number): void {
  const g = v.g;
  const th = v.th;
  // Beim Umschalten der Größe kann kurz kein Platz bleiben
  if (r.h < 60 || r.w < 180) return;
  const n = s.n;
  const k = s.terms.length;
  const used = Array.from({ length: n }, (_, i) => i).flatMap((i) => [{ i, v: 1 as 0 | 1 }, ...(s.terms.some((t) => t[i] === 0) ? [{ i, v: 0 as 0 | 1 }] : [])]);
  const w = Math.min(r.w, 460);
  const x0 = r.x + 12;
  const top = r.y + 22;
  const step = Math.min(24, (r.h - 44) / k);
  const colW = Math.min(30, (w - 156) / used.length);
  const andX = x0 + used.length * colW + 6;
  const orX = andX + 58;
  const h = step * k;
  const wire = (pts: { x: number; y: number }[], on: boolean) => strokeSignal(g, th, pts, on ? 1 : 0, 11);
  // senkrechte Leitungen, 0 zuerst, damit 1 oben liegt
  const railX = (c: number) => x0 + colW * (c + 0.5);
  used.forEach((u, c) => {
    const on = s.inputs[u.i] === u.v;
    wire(
      [
        { x: railX(c), y: top - 4 },
        { x: railX(c), y: top + h - step / 2 },
      ],
      on,
    );
    text(v, `${u.v ? '' : '¬'}${'ABCD'[u.i]}`, railX(c), r.y + 13, { size: 12.5, weight: 700, mono: true, align: 'center', color: on ? th.series[3]! : th.text });
  });
  const live = s.terms.map((t) => termRows(t).includes(current));
  const gh = Math.max(10, step - 4);
  s.terms.forEach((t, j) => {
    const y = top + step * (j + 0.5);
    const cols = used.flatMap((u, c) => (t[u.i] === u.v ? [c] : []));
    wire(
      [
        { x: railX(cols[0]!), y },
        { x: andX, y },
      ],
      live[j]!,
    );
    for (const c of cols) {
      const u = used[c]!;
      g.beginPath();
      g.arc(railX(c), y, Math.min(4.5, step * 0.27), 0, Math.PI * 2);
      g.fillStyle = s.inputs[u.i] === u.v ? th.series[3]! : th.text;
      g.fill();
    }
    wire(
      [
        { x: andX + 20, y },
        { x: orX, y },
      ],
      live[j]!,
    );
    g.save();
    g.fillStyle = th.bg;
    g.fillRect(andX, y - gh / 2, 20, gh);
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.22 : 0.1);
    g.fillRect(andX, y - gh / 2, 20, gh);
    g.strokeStyle = th.text;
    g.lineWidth = 1.4;
    g.strokeRect(andX, y - gh / 2, 20, gh);
    g.restore();
    text(v, '&', andX + 10, y + 1, { size: Math.min(13, gh), weight: 700, align: 'center', base: 'middle' });
  });
  const any = live.some(Boolean);
  const or: Rect = { x: orX, y: top, w: 30, h };
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.22 : 0.1);
  g.fillRect(or.x, or.y, or.w, or.h);
  g.strokeStyle = th.text;
  g.lineWidth = 1.8;
  g.strokeRect(or.x, or.y, or.w, or.h);
  text(v, '≥1', or.x + 15, or.y + h / 2, { size: 14, weight: 700, align: 'center', base: 'middle' });
  wire(
    [
      { x: orX + 30, y: top + h / 2 },
      { x: orX + 46, y: top + h / 2 },
    ],
    any,
  );
  drawLamp(g, th, { x: orX + 44, y: top + h / 2 - 15, w: 30, h: 30 }, 'X', any ? 1 : 0);
  paragraph(v, v.tr('railHint'), r.x, top + h + 4, r.w, { size: 11.5, color: th.muted, maxLines: 1 });
}

export function drawTableView(v: View, r: Rect, s: TableState): void {
  const pad = 8;
  const cur = s.inputs.slice(0, s.n).reduce<number>((a, b) => a * 2 + b, 0);
  const constant = !s.terms.length || s.terms.some((t) => termSize(t) === 0);
  const count = constant ? 0 : termGateCount(s.terms, s.n).total;
  const formHead = v.tr((s.form === 'dnf' ? 'dnfHead' : 'minHead') + (s.terms.length === 1 ? '1' : ''), { k: s.terms.length });
  const opts = { n: s.n, columns: [{ label: 'X', values: s.table, hit: 'out' }], current: cur, rowHit: 'row' };

  const drawFormula = (rr: Rect, why: boolean) => {
    let y = rr.y;
    heading(v, constant ? 'X' : rr.w < 200 ? v.tr(s.terms.length === 1 ? 'termsShort1' : 'termsShort', { k: s.terms.length }) : formHead, rr.x, y + 11);
    y += 18;
    if (constant) {
      paragraph(v, v.tr(s.terms.length ? 'always1' : 'always0'), rr.x, y, rr.w, { size: 14, weight: 700, maxLines: 2 });
      return;
    }
    // Am Handy reichen zwei Zeilen Erklärung, sonst bleibt für die Terme kein Platz
    const whyH = why ? (v.compact ? 36 : 70) : 0;
    y += drawTerms(v, { x: rr.x, y, w: rr.w, h: Math.max(24, rr.h - 18 - whyH) }, s, cur) + 6;
    if (why && rr.y + rr.h - y > 30) paragraph(v, v.tr(s.form === 'dnf' ? 'dnfWhy' : 'minWhy'), rr.x, y, rr.w, { size: 12.5, color: v.th.muted, maxLines: Math.floor((rr.y + rr.h - y) / 16) });
  };
  const drawNet = (rr: Rect) => {
    if (constant) return;
    heading(v, v.tr('circHead', { g: count }), rr.x, rr.y + 11);
    if (s.terms.length > 4) {
      drawRails(v, { x: rr.x, y: rr.y + 18, w: rr.w, h: rr.h - 18 }, s, cur);
      return;
    }
    const c = circuitOf(s);
    const gm = fitGeom({ x: rr.x, y: rr.y + 18, w: rr.w, h: rr.h - 18 }, c, 20);
    drawCircuit(v.g, v.th, gm, c, { style: s.style, values: evaluate(c, s.inputs), digits: gm.u >= 11 });
  };

  if (v.compact) {
    const w = r.w - 2 * pad;
    const x = r.x + pad;
    let y = r.y + 6;
    const rows = 1 << s.n;
    if (s.n === 4) {
      const h = 9 * 21;
      drawTableFit(v, { x: x - 6, y, w: w + 6, h }, opts);
      y += h + 8;
      const kvW = 188;
      drawKv(v, { x, y, w: kvW, h: 186 }, { n: s.n, table: s.table, terms: s.form === 'kurz' ? s.terms : [], current: cur, hit: 'kv' });
      drawFormula({ x: x + kvW + 10, y, w: w - kvW - 10, h: 186 }, false);
      y += 192;
    } else {
      const h = Math.min(rows + 1, 9) * (s.n === 2 ? 34 : 24);
      const tw = w * 0.42;
      drawTableFit(v, { x: x - 6, y, w: tw + 6, h }, opts, 36);
      drawKv(v, { x: x + tw + 12, y: y + 4, w: w - tw - 12, h: h - 4 }, { n: s.n, table: s.table, terms: s.form === 'kurz' ? s.terms : [], current: cur, hit: 'kv' });
      y += h + 6;
      drawFormula({ x, y, w, h: 118 }, true);
      y += 124;
    }
    drawNet({ x, y, w, h: r.y + r.h - 6 - y });
    return;
  }

  const tw = s.n === 4 ? 200 : 180;
  const x = r.x + pad;
  heading(v, v.tr('tableHead'), x + 6, r.y + pad + 12);
  const th = r.h - 2 * pad - 20 - 34;
  const rows = (1 << s.n) + 1;
  const h = Math.min(th, rows * 34);
  // 16 Zeilen passen untereinander (je 25 px), deshalb hier ohne Teilung
  drawTableFit(v, { x: x - 6, y: r.y + pad + 20, w: tw + 6, h }, opts, 34);
  paragraph(v, v.tr('outHint'), x + 6, r.y + pad + 24 + h, tw, { size: 12, color: v.th.muted, maxLines: 2 });
  const mx = x + tw + 18;
  const mw = r.w - pad - (mx - r.x);
  const kvW = Math.min(250, mw * 0.44);
  const topH = Math.min(250, r.h * 0.46);
  heading(v, v.tr('kvHead'), mx, r.y + pad + 12);
  drawKv(v, { x: mx, y: r.y + pad + 20, w: kvW, h: topH - 20 }, { n: s.n, table: s.table, terms: s.form === 'kurz' ? s.terms : [], current: cur, hit: 'kv' });
  drawFormula({ x: mx + kvW + 14, y: r.y + pad, w: mw - kvW - 14, h: topH }, true);
  const ny = r.y + pad + topH + 10;
  drawNet({ x: mx, y: ny, w: mw, h: r.y + r.h - pad - ny });
}
