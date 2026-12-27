/**
 * Ansicht „Addieren“: schriftliche Addition Spalte für Spalte von rechts,
 * Übertrag sichtbar, daneben die Dezimalprobe. Beim Selbstrechnen wählt man
 * Ziffer und Übertrag und bekommt je Spalte eine Rückmeldung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { formatHex } from '../../../sim-core/info';
import { bitBox, bits, card, chip, columnLayout, measure, paragraph, placeHeader, text, verdict, type View } from './common';
import { addColumns, type Addition, type Column } from './model';
import { captionHeight, drawTile } from './tiles';

export interface AddState {
  x: number;
  y: number;
  n: number;
  /** Zahl der schon gerechneten Spalten (0 … n). */
  st: number;
  /** „Selbst rechnen“. */
  diy: boolean;
  /** Gewählte Ziffer und gewählter Übertrag („“ = noch nichts). */
  dz: string;
  cz: string;
}

/** Rückmeldung zur Eingabe einer Spalte. */
export type ColumnVerdict = 'open' | 'ok' | 'digit' | 'carry' | 'both' | 'two';

export function judge(col: Column, dz: string, cz: string): ColumnVerdict {
  if (dz === '2') return 'two';
  if (dz === '' || cz === '') return 'open';
  const d = Number(dz) === col.sum;
  const c = Number(cz) === col.cout;
  return d && c ? 'ok' : !d && !c ? 'both' : d ? 'carry' : 'digit';
}

/** Zerlegung in Stellenwerte: „8 + 2 + 1“ (für 0: „0“). */
export function placeSum(value: number): string {
  const parts: number[] = [];
  for (let i = 31; i >= 0; i--) if (Math.floor(value / 2 ** i) % 2) parts.push(2 ** i);
  return parts.length ? parts.join(' + ') : '0';
}

/** Ein Satz zur Spalte: „0 + 1 + Übertrag 1 = 2 = 10₂, also Ziffer 0, Übertrag 1.“ */
export function columnSentence(v: View, col: Column): string {
  const total = col.a + col.b + col.cin;
  return v.tr('addColumn', { i: col.i, a: col.a, b: col.b, c: col.cin, t: total, bin: total.toString(2), d: col.sum, o: col.cout });
}

const rowH = (compact: boolean, avail: number) => (compact ? 31 : Math.max(40, Math.min(52, avail / 9.5)));

/** Rechengitter: Stellenwerte, Übertrag, A, B, Strich, Summe. Gibt die Höhe zurück. */
export function drawColumnGrid(v: View, r: Rect, add: Addition, st: number, o: { tap?: boolean; labels?: [string, string]; signed?: boolean; current?: boolean } = {}): number {
  const g = v.g;
  const n = add.n;
  const h = rowH(v.compact, r.h);
  // viele Stellen auf schmaler Bühne: kurze Zeilennamen lassen den Spalten Platz
  const tight = v.compact && n > 10;
  const carryName = v.tr(tight ? 'carryShort' : 'carryRow');
  const labelW = tight ? 30 : Math.max(44, measure(v, carryName, 12.5, 700) + 6);
  const cols = columnLayout(r.x + labelW, r.w - labelW, n + 1, v.compact ? 36 : 56);
  const headY = r.y + 12;
  const y = (row: number) => r.y + 18 + row * h;
  const done = st >= n;
  // aktuelle Spalte hinterlegen
  if (st < n && o.current !== false) {
    const x = cols.cx[st]!;
    roundRect(g, x - cols.cw / 2 + 1, y(0) - 2, cols.cw - 2, 4 * h + 4, 8);
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.24 : 0.12);
    g.fill();
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 1.6;
    g.stroke();
  }
  // Trennstrich zur Übertragsspalte (n-te Stelle)
  const sep = (cols.cx[n]! + cols.cx[n - 1]!) / 2;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(sep, y(0));
  g.lineTo(sep, y(4));
  g.stroke();
  g.restore();
  placeHeader(v, (i) => cols.cx[i]!, cols.cw, headY, n, o.signed === true);
  const lx = cols.left - 6;
  text(v, carryName, lx, y(0) + h / 2, { size: 12.5, weight: 700, align: 'right', base: 'middle', color: v.th.series[4]! });
  text(v, o.labels?.[0] ?? 'A', lx, y(1) + h / 2, { size: 14, weight: 700, align: 'right', base: 'middle' });
  text(v, o.labels?.[1] ?? '+ B', lx, y(2) + h / 2, { size: 14, weight: 700, align: 'right', base: 'middle' });
  text(v, v.tr(tight ? 'sumShort' : 'sumRow'), lx, y(3) + h / 2 + 4, { size: 14, weight: 700, align: 'right', base: 'middle' });
  const cell = (i: number, row: number) => {
    const w = Math.min(cols.cw - (tight ? 2 : 4), v.compact ? 30 : 40);
    return { x: cols.cx[i]! - w / 2, y: y(row) + 3 + (row === 3 ? 4 : 0), w, h: h - 8 };
  };
  for (let i = 0; i <= n; i++) {
    const col = add.columns[i];
    // Übertrag in die Stelle i (ganz rechts gibt es keinen)
    if (i > 0) {
      const known = i <= st && !v.hidden;
      const value = i === n ? add.carry : col!.cin;
      const c = cell(i, 0);
      const cy = c.y + c.h / 2;
      g.beginPath();
      g.arc(cols.cx[i]!, cy, Math.min(c.w, c.h) / 2, 0, Math.PI * 2);
      g.fillStyle = known && value ? withAlpha(v.th.series[4]!, 0.3) : withAlpha(v.th.text, 0.04);
      g.fill();
      g.strokeStyle = known && value ? v.th.series[4]! : withAlpha(v.th.text, 0.3);
      g.setLineDash(known ? [] : [3, 3]);
      g.lineWidth = known && value ? 2 : 1;
      g.stroke();
      g.setLineDash([]);
      text(v, known ? String(value) : '·', cols.cx[i]!, cy + 1, { size: tight ? 12 : 14, mono: true, weight: known && value ? 700 : 400, align: 'center', base: 'middle', color: known ? v.th.text : v.th.muted });
    }
    if (col) {
      bitBox(v, cell(i, 1), col.a, { color: v.th.series[0] });
      bitBox(v, cell(i, 2), col.b, { color: v.th.series[2] });
      if (o.tap) {
        const tall = Math.max(h, 30);
        v.hit(`xa${i}`, { x: cols.cx[i]! - cols.cw / 2, y: y(1), w: cols.cw, h: tall }, v.tr('kBit', { n: 'A', i, v: col.a }));
        v.hit(`yb${i}`, { x: cols.cx[i]! - cols.cw / 2, y: y(2), w: cols.cw, h: tall }, v.tr('kBit', { n: 'B', i, v: col.b }));
      }
    }
    // Ergebnis: Stelle n ist der Übertrag aus der höchsten Stelle
    const solved = i < n ? i < st : done;
    const value = i < n ? col!.sum : add.carry;
    if (i === n && done && !add.carry && !v.hidden) continue;
    bitBox(v, cell(i, 3), solved && !v.hidden ? value : null, { color: i === n ? v.th.series[1] : v.th.series[3] });
    if (o.tap) v.hit(`sum${i}`, { x: cols.cx[i]! - cols.cw / 2, y: y(3), w: cols.cw, h: h + 4 }, v.tr('kColumn', { i }));
  }
  // Rechenstrich
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(cols.left - labelW + 4, y(3) + 1);
  g.lineTo(cols.right + 2, y(3) + 1);
  g.stroke();
  g.restore();
  return 18 + 4 * h + 6;
}

/** Ziffer und Übertrag antippen. Gibt die Höhe zurück. */
function drawChooser(v: View, r: Rect, s: AddState, add: Addition): number {
  const col = add.columns[s.st]!;
  const res = judge(col, s.dz, s.cz);
  let y = r.y;
  y += paragraph(v, v.tr('addAsk', { i: col.i, a: col.a, b: col.b, c: col.cin }), r.x, y, r.w, { size: 14, weight: 600, maxLines: 3 }) + 6;
  const bh = 44;
  const lw = measure(v, v.tr('carryRow'), 13.5, 700) + 10;
  const bw = Math.min(60, (r.w - lw - 16) / 3);
  const rows: [string, string, string[], string][] = [
    ['dz', v.tr('digitWord'), ['0', '1', '2'], s.dz],
    ['cz', v.tr('carryRow'), ['0', '1'], s.cz],
  ];
  for (const [id, label, values, chosen] of rows) {
    text(v, label, r.x, y + bh / 2, { size: 13.5, weight: 700, base: 'middle' });
    values.forEach((value, k) => {
      const br = { x: r.x + lw + k * (bw + 8), y, w: bw, h: bh };
      chip(v, br, value, { active: chosen === value, mono: true, size: 18 });
      v.hit(`${id}${value}`, br, `${label} ${value}`);
    });
    y += bh + 8;
  }
  if (res === 'open' && s.st > 0 && s.dz === '' && s.cz === '') y += verdict(v, true, v.tr('addFb_prev', { i: s.st - 1 }), r.x, y, r.w, { size: 13.5, maxLines: 2 }) + 4;
  if (res !== 'open') y += verdict(v, res === 'ok', v.tr(`addFb_${res}`, { t: col.a + col.b + col.cin }), r.x, y, r.w, { size: 13.5, maxLines: 4 }) + 4;
  return y - r.y;
}

/** Dezimalprobe: A, B und (wenn fertig gerechnet) die Summe als Zahlen. */
function drawProbe(v: View, r: Rect, s: AddState, add: Addition): number {
  const done = s.st >= add.n && !v.hidden;
  const w = add.n;
  let y = r.y;
  text(v, v.tr('probeHead'), r.x, y + 12, { size: 13, weight: 700, color: v.th.muted });
  y += 20;
  const rows: [string, string][] = [
    ['A', `${bits(add.a, w)}₂ = ${placeSum(add.a)} = ${add.a}`],
    ['B', `${bits(add.b, w)}₂ = ${placeSum(add.b)} = ${add.b}`],
  ];
  if (done) rows.push(['Σ', `${bits(add.total, add.carry ? w + 1 : w)}₂ = ${placeSum(add.total)} = ${add.total}`]);
  // eine einzelne Zweierpotenz nicht doppelt schreiben („16 = 16“)
  for (const [name, raw] of rows) {
    const line = raw.replace(/= (\d+) = \1$/, '= $1');
    text(v, name, r.x, y + 13, { size: 14, weight: 700 });
    y += paragraph(v, line, r.x + 22, y, r.w - 22, { size: 13.5, maxLines: 3 }) + 2;
  }
  if (done) y += verdict(v, true, v.tr('probeOk', { a: add.a, b: add.b, s: add.total }), r.x, y + 2, r.w, { size: 13.5, maxLines: 2 }) + 6;
  else y += paragraph(v, v.tr(v.hidden ? 'probeHidden' : 'probeOpen'), r.x, y + 2, r.w, { size: 13, color: v.th.muted, maxLines: 2 }) + 6;
  if (w === 8 && done) {
    y += paragraph(v, v.tr('hexLine', { a: formatHex(add.a, 2), b: formatHex(add.b, 2), s: formatHex(add.total, add.carry ? 3 : 2) }), r.x, y, r.w, { size: 13, color: v.th.muted, maxLines: 3 }) + 4;
  }
  return y - r.y;
}

export function drawAddView(v: View, r: Rect, s: AddState): void {
  const add = addColumns(s.x, s.y, s.n);
  const pad = v.compact ? 8 : 16;
  const wide = !v.compact;
  if (wide) card(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 }, v.th.series[0]);
  const inner: Rect = { x: r.x + pad + 4, y: r.y + pad, w: r.w - 2 * pad - 8, h: r.h - 2 * pad };
  const leftW = wide ? inner.w * 0.56 : inner.w;
  let y = inner.y;
  y += drawColumnGrid(v, { x: inner.x, y, w: leftW, h: s.diy ? 380 : inner.h }, add, s.st, { tap: true });
  y += 6;
  const active = s.diy && s.st < add.n && !v.hidden;
  if (active) y += drawChooser(v, { x: inner.x, y, w: leftW, h: inner.h }, s, add);
  else {
    // Erklärung zur zuletzt gerechneten Spalte
    let line: string;
    if (v.hidden) line = v.tr(v.blocked ? 'locked' : 'addHidden');
    else if (s.st <= 0) line = v.tr('addStart');
    else line = columnSentence(v, add.columns[Math.min(s.st, add.n) - 1]!);
    y += paragraph(v, line, inner.x, y, leftW, { size: 14.5, weight: 600, maxLines: 4 }) + 6;
    if (s.st >= add.n && !v.hidden) y += paragraph(v, v.tr(add.carry ? 'addDoneCarry' : 'addDone', { n: add.n }), inner.x, y, leftW, { size: 13.5, color: v.th.muted, maxLines: 4 }) + 4;
    else if (s.st > 0 && !v.hidden) y += paragraph(v, v.tr('addNote'), inner.x, y, leftW, { size: 13, color: v.th.muted, maxLines: 3 }) + 4;
  }

  const px = wide ? inner.x + leftW + 24 : inner.x;
  const pw = wide ? inner.x + inner.w - px : inner.w;
  let py = wide ? inner.y : y + 8;
  const bottom = inner.y + inner.h;
  if (!wide && active) return tileUnder(v, { x: px, y: py, w: pw, h: bottom - py }, s);
  py += drawProbe(v, { x: px, y: py, w: pw, h: bottom - py }, s, add) + 8;
  tileUnder(v, { x: px, y: py, w: pw, h: bottom - py }, s);
}

/** Alltagsbild unten, sofern Platz ist. */
function tileUnder(v: View, r: Rect, s: AddState): void {
  if (r.h < 74) return;
  const key = s.diy ? 'heft' : s.n === 8 ? 'speicher' : 'zaehlwerk';
  const cap = v.tr(s.diy ? 'capNotebook' : s.n === 8 ? 'capMemory' : 'capCounter');
  const w = Math.min(r.w, 320);
  const h = Math.min(r.h, w * 0.7 + captionHeight(v, cap, w));
  drawTile(v, { x: r.x + (r.w - w) / 2, y: r.y, w, h }, key, cap);
}
