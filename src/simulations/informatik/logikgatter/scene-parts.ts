/**
 * Bausteine der Ansichten: Wahrheitstafel, KV-Diagramm, Stromkreis aus
 * Schaltern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { kvBlocks, kvLayout, rowInputs, signalText, type Signal, type Term } from '../../../sim-core/info';
import { heading, measure, text, type View } from './common';
import { conducts, contactCount, type Contacts } from './model';

/* ---------------------------- Wahrheitstafel --------------------------- */

export interface TableColumn {
  label: string;
  values: readonly Signal[];
  /** Haken oder Kreuz je Zeile (Vergleich mit dem Ziel). */
  marks?: readonly (boolean | null)[];
  /** Zellen antippbar (Präfix der Tippfläche, Nummer der Zeile folgt). */
  hit?: string;
}

export interface TableOptions {
  n: number;
  columns: readonly TableColumn[];
  /** Zeile der aktuellen Schalterstellung. */
  current: number | null;
  /** Zeilen antippen stellt die Schalter (Präfix). */
  rowHit?: string;
  names?: readonly string[];
}

/** Natürliche Größe der Tafel. */
export function tableSize(o: Pick<TableOptions, 'n' | 'columns'>, rowH: number): { w: number; h: number } {
  return { w: o.n * 30 + o.columns.length * 54 + 14, h: ((1 << o.n) + 1) * rowH };
}

/**
 * Tafel zeichnen; `from`/`to` begrenzen die Zeilen (geteilte Tafel am Handy).
 * Die aktuelle Zeile hat einen Rahmen und ein Dreieck, nicht nur eine Farbe.
 */
export function drawTable(v: View, r: Rect, o: TableOptions, from = 0, to = 1 << o.n): void {
  const g = v.g;
  const th = v.th;
  const rows = to - from;
  const rowH = r.h / (rows + 1);
  const lead = 14;
  const inW = Math.min(44, ((r.w - lead) * (o.n / (o.n + o.columns.length * 1.7))) / Math.max(1, o.n));
  const outW = (r.w - lead - inW * o.n) / Math.max(1, o.columns.length);
  const fs = Math.max(12, Math.min(16, rowH * 0.62));
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.14 : 0.07);
  roundRect(g, r.x + lead, r.y, r.w - lead, rowH, 5);
  g.fill();
  g.restore();
  const names = o.names ?? ['A', 'B', 'C', 'D'];
  for (let i = 0; i < o.n; i++) text(v, names[i]!, r.x + lead + inW * (i + 0.5), r.y + rowH / 2 + 1, { size: fs, weight: 700, align: 'center', base: 'middle' });
  o.columns.forEach((c, k) => text(v, c.label, r.x + lead + inW * o.n + outW * (k + 0.5), r.y + rowH / 2 + 1, { size: Math.min(fs, 13.5), weight: 700, align: 'center', base: 'middle' }));
  for (let k = from; k < to; k++) {
    const y = r.y + (k - from + 1) * rowH;
    const ins = rowInputs(k, o.n);
    const cur = o.current === k;
    if (cur) {
      g.save();
      roundRect(g, r.x + lead, y + 1, r.w - lead, rowH - 2, 5);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.3 : 0.14);
      g.fill();
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      text(v, '▶', r.x + 5, y + rowH / 2 + 1, { size: 11, align: 'center', base: 'middle', color: th.series[0]! });
    } else {
      g.fillStyle = th.grid;
      g.fillRect(r.x + lead, y + rowH - 0.5, r.w - lead, 1);
    }
    ins.forEach((b, i) => text(v, String(b), r.x + lead + inW * (i + 0.5), y + rowH / 2 + 1, { size: fs, mono: true, align: 'center', base: 'middle', color: b ? th.text : th.muted }));
    if (o.rowHit) v.hit(`${o.rowHit}${k}`, { x: r.x + lead, y, w: inW * o.n, h: rowH }, v.tr('kRow', { s: ins.map((b, i) => `${names[i]} = ${b}`).join(', ') }));
    o.columns.forEach((c, j) => {
      const val = c.values[k] ?? null;
      const x = r.x + lead + inW * o.n + outW * j;
      const m = c.marks?.[k] ?? null;
      if (val === 1 || c.hit) {
        g.save();
        roundRect(g, x + 4, y + 2.5, outW - 8, rowH - 5, 4);
        g.fillStyle = val === 1 ? withAlpha(th.series[3]!, th.dark ? 0.4 : 0.22) : withAlpha(th.text, 0.03);
        g.fill();
        if (c.hit) {
          g.strokeStyle = withAlpha(th.series[3]!, 0.7);
          g.lineWidth = 1;
          g.stroke();
        }
        g.restore();
      }
      const shift = m === null ? 0 : -8;
      text(v, signalText(val), x + outW / 2 + shift, y + rowH / 2 + 1, { size: fs, mono: true, weight: val === 1 ? 700 : 400, align: 'center', base: 'middle', color: val === null ? th.muted : th.text });
      if (m !== null) text(v, m ? '✓' : '✗', x + outW / 2 + 12, y + rowH / 2 + 1, { size: fs, weight: 700, align: 'center', base: 'middle', color: m ? th.series[2]! : th.series[1]! });
      if (c.hit) v.hit(`${c.hit}${k}`, { x, y, w: outW, h: rowH }, v.tr('kOut', { s: ins.join(''), v: val ?? 0 }));
    });
  }
}

/** Tafel, bei vielen Zeilen und wenig Höhe in zwei Hälften nebeneinander. */
export function drawTableFit(v: View, r: Rect, o: TableOptions, maxRow = 30): number {
  const rows = 1 << o.n;
  const split = r.h / (rows + 1) < 17 && rows >= 8;
  if (!split) {
    const h = Math.min(r.h, maxRow * (rows + 1));
    drawTable(v, { ...r, h }, o);
    return h;
  }
  const half = rows / 2;
  const w = (r.w - 10) / 2;
  const h = Math.min(r.h, maxRow * (half + 1));
  drawTable(v, { x: r.x, y: r.y, w, h }, o, 0, half);
  drawTable(v, { x: r.x + w + 10, y: r.y, w, h }, o, half, rows);
  return h;
}

/* ----------------------------- KV-Diagramm ----------------------------- */

export interface KvOptions {
  n: number;
  table: readonly (0 | 1)[];
  /** Blöcke (vereinfachte Terme) oder leer. */
  terms: readonly Term[];
  current: number | null;
  hit?: string;
}

/** Farbe eines Blocks (dieselbe wie beim Term in der Formel). */
export const blockColor = (v: View, k: number): string => v.th.series[[4, 0, 2, 1, 5, 3][k % 6]!]!;

export function drawKv(v: View, r: Rect, o: KvOptions): void {
  const g = v.g;
  const th = v.th;
  const kv = kvLayout(o.n);
  const left = kv.rowVars.length > 1 ? 34 : 26;
  const top = 34;
  const cell = Math.min((r.w - left) / kv.cols, (r.h - top) / kv.rows, 54);
  const x0 = r.x + left;
  const y0 = r.y + top;
  text(v, kv.colVars, x0 + (cell * kv.cols) / 2, r.y + 11, { size: 13, weight: 700, align: 'center' });
  text(v, kv.rowVars, r.x + left - 6, y0 - 7, { size: 13, weight: 700, align: 'right' });
  kv.colCodes.forEach((c, i) => text(v, c, x0 + cell * (i + 0.5), y0 - 6, { size: 12, mono: true, align: 'center', color: th.muted }));
  kv.rowCodes.forEach((c, i) => text(v, c, x0 - 6, y0 + cell * (i + 0.5) + 1, { size: 12, mono: true, align: 'right', base: 'middle', color: th.muted }));
  for (let i = 0; i < kv.rows; i++)
    for (let j = 0; j < kv.cols; j++) {
      const k = kv.cell(i, j);
      const c: Rect = { x: x0 + j * cell, y: y0 + i * cell, w: cell, h: cell };
      const one = o.table[k] === 1;
      g.fillStyle = one ? withAlpha(th.series[3]!, th.dark ? 0.32 : 0.16) : th.bg;
      g.fillRect(c.x, c.y, c.w, c.h);
      g.strokeStyle = withAlpha(th.text, 0.3);
      g.lineWidth = 1;
      g.strokeRect(c.x, c.y, c.w, c.h);
      if (o.current === k) {
        g.strokeStyle = th.series[0]!;
        g.lineWidth = 2.5;
        g.strokeRect(c.x + 2, c.y + 2, c.w - 4, c.h - 4);
      }
      text(v, one ? '1' : '0', c.x + c.w / 2, c.y + c.h / 2 + 1, { size: Math.min(18, cell * 0.42), mono: true, weight: one ? 700 : 400, align: 'center', base: 'middle', color: one ? th.text : th.muted });
      if (o.hit) v.hit(`${o.hit}${k}`, c, v.tr('kKv', { s: rowInputs(k, o.n).join(''), v: o.table[k]! }));
    }
  // Blöcke mit versetzten Rahmen, damit sich überlappende unterscheiden
  g.save();
  g.beginPath();
  g.rect(x0 - 3, y0 - 3, cell * kv.cols + 6, cell * kv.rows + 6);
  g.clip();
  o.terms.forEach((t, k) => {
    const d = 4 + (k % 4) * (cell < 46 ? 1.8 : 3);
    g.strokeStyle = blockColor(v, k);
    g.lineWidth = 2.6;
    g.setLineDash(k % 2 ? [7, 3] : []);
    for (const b of kvBlocks(t)) {
      const far = cell;
      const bx = x0 + b.c * cell + (b.open.l ? -far : d);
      const by = y0 + b.r * cell + (b.open.t ? -far : d);
      const ex = x0 + (b.c + b.w) * cell + (b.open.r ? far : -d);
      const ey = y0 + (b.r + b.h) * cell + (b.open.b ? far : -d);
      roundRect(g, bx, by, ex - bx, ey - by, 9);
      g.stroke();
    }
  });
  g.restore();
}

/* --------------------------- Stromkreis -------------------------------- */

/**
 * Stromkreis mit Batterie, Schaltern und Lampe. Schließer: drücken schließt;
 * Öffner: drücken öffnet. Leitende Wege sind dick und farbig.
 */
export function drawContacts(v: View, r: Rect, net: Contacts, inputs: readonly number[] | null, o: { title?: boolean } = {}): void {
  const g = v.g;
  const th = v.th;
  let y = r.y;
  if (o.title !== false) {
    heading(v, v.tr('contactHead'), r.x, y + 12);
    y += 20;
  }
  const h = r.y + r.h - y;
  const ins = inputs ?? [0, 0];
  const on = inputs !== null && conducts(net, ins);
  const width = Math.min(r.w, 460);
  const x0 = r.x + (r.w - width) / 2 + 26;
  const x1 = x0 + width - 56;
  const midY = y + h * 0.36;
  const lowY = y + h - 16;
  const live = (yes: boolean) => ({ c: yes ? th.series[3]! : th.text, w: yes ? 3.5 : 1.8 });
  const line = (pts: [number, number][], yes: boolean) => {
    const s = live(yes);
    g.strokeStyle = s.c;
    g.lineWidth = s.w;
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.stroke();
  };
  const contact = (x: number, yy: number, w: number, input: number, kind: 'no' | 'nc', yes: boolean) => {
    const pressed = ins[input] === 1;
    const closed = pressed === (kind === 'no');
    const a = x + w / 2 - 15;
    const b = x + w / 2 + 15;
    line(
      [
        [x, yy],
        [a, yy],
      ],
      yes,
    );
    line(
      [
        [b, yy],
        [x + w, yy],
      ],
      yes,
    );
    const s = live(yes);
    g.strokeStyle = s.c;
    g.lineWidth = Math.max(2.4, s.w);
    g.beginPath();
    g.moveTo(a, yy);
    if (closed) g.lineTo(b, yy);
    else g.lineTo(b - 3, yy - 13);
    g.stroke();
    if (kind === 'nc') {
      // Anschlag des Öffners
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(b, yy);
      g.lineTo(b, yy - 6);
      g.stroke();
    }
    for (const px of [a, b]) {
      g.beginPath();
      g.arc(px, yy, 3, 0, Math.PI * 2);
      g.fillStyle = s.c;
      g.fill();
    }
    text(v, `${'AB'[input]}${kind === 'nc' ? ` (${v.tr('nc')})` : ''}`, x + w / 2, yy + 17, { size: w < 74 ? 11 : 12.5, weight: 700, align: 'center' });
  };
  const depth = (n: Contacts): number => (n.op === 'contact' ? 1 : n.op === 'parallel' ? n.items.reduce((a, x) => a + depth(x), 0) : Math.max(...n.items.map(depth)));
  const gapY = Math.min(48, h * 0.4);
  const go = (n: Contacts, x: number, w: number, yy: number, yes: boolean): void => {
    if (n.op === 'contact') return contact(x, yy, w, n.input, n.kind, yes);
    if (n.op === 'series') {
      const tot = contactCount(n);
      let cx = x;
      for (const it of n.items) {
        const iw = (w * contactCount(it)) / tot;
        go(it, cx, iw, yy, yes);
        cx += iw;
      }
      return;
    }
    const rows = depth(n);
    let k = 0;
    const ys = n.items.map((it) => {
      const py = yy + (k - (rows - 1) / 2) * gapY;
      k += depth(it);
      return py;
    });
    n.items.forEach((it, i) => {
      const ok = yes && conducts(it, ins);
      go(it, x + 10, w - 20, ys[i]!, ok);
      line(
        [
          [x + 10, yy],
          [x + 10, ys[i]!],
        ],
        ok,
      );
      line(
        [
          [x + w - 10, yy],
          [x + w - 10, ys[i]!],
        ],
        ok,
      );
    });
    line(
      [
        [x, yy],
        [x + 10, yy],
      ],
      yes,
    );
    line(
      [
        [x + w - 10, yy],
        [x + w, yy],
      ],
      yes,
    );
  };
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const nx = x0 + 10;
  const nw = x1 - x0 - 56;
  go(net, nx, nw, midY, on);
  line(
    [
      [x0, midY],
      [nx, midY],
    ],
    on,
  );
  const lx = x1 - 22;
  line(
    [
      [nx + nw, midY],
      [lx - 13, midY],
    ],
    on,
  );
  line(
    [
      [lx + 13, midY],
      [x1, midY],
      [x1, lowY],
      [x0 + 6, lowY],
    ],
    on,
  );
  line(
    [
      [x0, midY],
      [x0, lowY],
      [x0 - 4 + 4, lowY],
    ],
    on,
  );
  // Batterie unten links
  const bx = x0 + (x1 - x0) * 0.42;
  g.fillStyle = th.bg;
  g.fillRect(bx - 5, lowY - 13, 10, 26);
  line(
    [
      [bx - 5, lowY - 12],
      [bx - 5, lowY + 12],
    ],
    on,
  );
  g.lineWidth = 5;
  g.strokeStyle = live(on).c;
  g.beginPath();
  g.moveTo(bx + 5, lowY - 7);
  g.lineTo(bx + 5, lowY + 7);
  g.stroke();
  line(
    [
      [x0, lowY],
      [bx - 5, lowY],
    ],
    on,
  );
  // Lampe: Kreis mit Kreuz (Schaltzeichen)
  if (on) {
    g.beginPath();
    g.arc(lx, midY, 21, 0, Math.PI * 2);
    g.fillStyle = withAlpha(th.series[3]!, 0.3);
    g.fill();
  }
  g.beginPath();
  g.arc(lx, midY, 13, 0, Math.PI * 2);
  g.fillStyle = th.bg;
  g.fill();
  if (on) {
    g.fillStyle = withAlpha(th.series[3]!, 0.5);
    g.fill();
  }
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.stroke();
  const q = 13 * Math.SQRT1_2;
  g.beginPath();
  g.moveTo(lx - q, midY - q);
  g.lineTo(lx + q, midY + q);
  g.moveTo(lx + q, midY - q);
  g.lineTo(lx - q, midY + q);
  g.stroke();
  if (inputs) text(v, v.tr(on ? 'lampOn' : 'lampOff'), Math.min(lx, x1 - measure(v, v.tr('lampOff'), 12) / 2 + 14), midY - 24, { size: 12, weight: 700, align: 'center', color: on ? th.text : th.muted });
  g.restore();
}
