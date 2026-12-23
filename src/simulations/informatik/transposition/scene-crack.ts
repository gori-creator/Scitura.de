/**
 * Ansicht „Knacken“: alle Stabdicken bzw. Zaunhöhen durchprobieren oder die
 * Spalten tauschen. Dazu die Zahl der Schlüssel.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, cipherColor, grid, label, measure, paragraph, plainColor, strip, stripLayout, text, wrap, type Tone, type View } from './common';
import { columnar, columnKeys, decrypt, railFence, skytale, type Method } from './model';
import { drawTile } from './tiles';

export interface CrackState {
  method: Method;
  cipher: string;
  /** Gewählte Stabdicke bzw. Zaunhöhe. */
  key: number;
  keys: number[];
  tried: ReadonlySet<number>;
  /** Spalten: Reihenfolge, in der die Stücke in die Tabellenspalten kommen. */
  order: number[];
  picked: number | null;
  message: string;
  tone: Tone;
}

/** Entschlüsselung des Geheimtexts mit Stabdicke bzw. Zaunhöhe k. */
export function tryKeyText(method: Method, cipher: string, k: number): string {
  return decrypt(cipher, method === 'zaun' ? railFence(cipher.length, k) : skytale(cipher.length, k));
}

export function drawCrack(v: View, r: Rect, s: CrackState): void {
  const pad = 8;
  const x = r.x + pad;
  const full = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;
  let y = r.y + pad;
  y += banner(v, x, y, full, s.message, s.tone, v.compact ? 56 : 40) + 8;
  y += label(v, x, y, v.tr('cipher'), cipherColor(v));
  y += strip(v, x, y, full, [...s.cipher], { color: cipherColor(v) }) + 8;
  if (s.method === 'spalten') return drawColumns(v, r, s, x, y, full, bottom);

  const side = v.compact ? 0 : 190;
  const left = side ? full - side - 14 : full;
  y += label(v, x, y, v.tr(s.method === 'zaun' ? 'cTryRail' : 'cTryStick'));
  const rowH = Math.max(26, Math.min(34, (bottom - y - (v.compact ? 110 : 20)) / s.keys.length));
  const nameW = v.compact ? 62 : 92;
  s.keys.forEach((k) => {
    const rr: Rect = { x, y, w: left, h: rowH - 3 };
    const active = k === s.key;
    const g = v.g;
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 7);
    g.fillStyle = withAlpha(active ? cipherColor(v) : v.th.text, active ? (v.th.dark ? 0.28 : 0.16) : 0.04);
    g.fill();
    g.strokeStyle = active ? cipherColor(v) : withAlpha(v.th.text, 0.2);
    g.lineWidth = active ? 2 : 1;
    g.stroke();
    g.restore();
    const name = v.tr(s.method === 'zaun' ? (v.compact ? 'cRowsShort' : 'cRows') : v.compact ? 'cStickShort' : 'cStick', { k });
    text(v, name, rr.x + 8, rr.y + rr.h / 2 + 1, { size: 12.5, weight: 700, base: 'middle' });
    const out = s.tried.has(k) ? tryKeyText(s.method, s.cipher, k) : '?';
    const room = rr.w - nameW - 8;
    const lines = wrap(v, out, room, 13, 700, true);
    const show = rr.h >= 30 ? lines.slice(0, 2) : lines.slice(0, 1);
    const size = lines.length > show.length ? 12 : 13;
    const fitted = wrap(v, out, room, size, 700, true).slice(0, 2);
    fitted.forEach((ln, i) => text(v, ln, rr.x + nameW, rr.y + rr.h / 2 + 1 + (i - (fitted.length - 1) / 2) * 13, { size, mono: true, weight: 700, base: 'middle' }));
    v.hit(`key${k}`, rr, s.tried.has(k) ? `${name}: ${out}` : name);
    y += rowH;
  });
  const count = v.tr(s.method === 'zaun' ? 'cCountRail' : 'cCountStick', { n: s.cipher.length, k: Math.max(0, s.cipher.length - 2) });
  if (side) {
    const sx = x + left + 14;
    let sy = r.y + pad + 48 + 18 + stripLayout(full, s.cipher.length).rows * 26 + 8;
    sy += paragraph(v, count, sx, sy, side, { size: 13 }) + 10;
    drawTile(v, { x: sx, y: sy, w: side, h: Math.min(180, bottom - sy) }, s.method === 'zaun' ? 'zaun' : 'bund', v.tr('capKeys'));
  } else {
    y += 4;
    y += paragraph(v, count, x, y, full, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 6;
    if (bottom - y >= 70) drawTile(v, { x, y, w: full, h: Math.min(140, bottom - y) }, 'bund');
  }
}

function drawColumns(v: View, r: Rect, s: CrackState, x: number, top: number, full: number, bottom: number): void {
  const n = s.cipher.length;
  const w = s.order.length;
  const a = columnar(n, s.order);
  const plain = decrypt(s.cipher, a);
  const side = v.compact ? 0 : 250;
  const left = side ? full - side - 14 : full;
  let y = top;
  y += label(v, x, y, v.tr('cSwap'));
  const chunk = Array.from({ length: w }, (_, col) => String(s.order.indexOf(col) + 1));
  const h = grid(v, x, y, left, a, { grid: [...plain], read: [], current: null }, {
    heads: [chunk],
    maxCell: v.compact ? 40 : 46,
    picked: s.picked,
    tapColumns: (col) => v.tr('cTapColumn', { k: col + 1, p: chunk[col]! }),
    maxH: Math.max(a.rows * 20 + 20, v.compact ? 190 : 200),
  });
  y += h + 8;
  y += paragraph(v, v.tr('cHeadNote'), x, y, left, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
  y += label(v, x, y, v.tr('cReadRows'), plainColor(v));
  y += strip(v, x, y, left, [...plain], { color: plainColor(v) }) + 8;

  // Zahl der Reihenfolgen
  const box = (bx: number, by: number, bw: number): number => {
    let yy = by;
    yy += label(v, bx, yy, v.tr('cFactTitle'));
    const cols = measure(v, `10! = ${v.fmt.num(columnKeys(10))}`, 12, 700) > bw / 3 - 8 ? 2 : 3;
    const cw = bw / cols;
    for (let k = 2; k <= 10; k++) {
      const cx = bx + ((k - 2) % cols) * cw;
      const cy = yy + Math.floor((k - 2) / cols) * 20;
      if (k === w) {
        v.g.save();
        roundRect(v.g, cx, cy, cw - 4, 19, 5);
        v.g.fillStyle = withAlpha(v.th.series[0]!, 0.22);
        v.g.fill();
        v.g.restore();
      }
      text(v, `${k}! = ${v.fmt.num(columnKeys(k))}`, cx + 4, cy + 14, { size: 12, weight: k === w ? 700 : 400 });
    }
    return yy + Math.ceil(9 / cols) * 20 - by;
  };
  if (side) {
    const sx = x + left + 14;
    let sy = top;
    sy += box(sx, sy, side) + 10;
    drawTile(v, { x: sx, y: sy, w: side, h: Math.min(170, bottom - sy) }, 'puzzle', v.tr('capPuzzle'));
  } else {
    if (bottom - y >= 82) y += box(x, y, full) + 6;
    if (bottom - y >= 70) drawTile(v, { x, y, w: full, h: Math.min(130, bottom - y) }, 'puzzle');
  }
}
