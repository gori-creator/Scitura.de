/**
 * Ansichten „Zeilen und Spalten“ und „Gartenzaun“: Tabelle der Plätze, Klartext
 * und Geheimtext Zeichen für Zeichen.
 */
import type { Rect } from '../../../sim-core';
import { banner, cipherColor, grid, gridWidth, label, paragraph, plainColor, strip, stripLayout, text, type Tone, type View } from './common';
import { columnNumbers, type Arrangement } from './model';
import { drawTile, type ImageKey } from './tiles';
import type { Direction, Walk } from './walk';

export interface GridState {
  kind: 'spalten' | 'zaun';
  dir: Direction;
  walk: Walk;
  a: Arrangement;
  /** Schlüsselwort (nur Spalten). */
  word: string;
  /** Zeilen des Zauns. */
  rails: number;
  /** Aufgefüllt mit X. */
  filled: boolean;
  /** Was ein Empfänger mit falscher Annahme liest ('' = kein Hinweis). */
  naive: string;
  message: string;
  tone: Tone;
}

/** Zeichen je Gruppe im Geheimtext (Spaltenlängen bzw. Zeilenlängen). */
export function groupEnds(a: Arrangement, kind: 'spalten' | 'zaun', colOrder: readonly number[]): number[] {
  const lengths =
    kind === 'spalten'
      ? colOrder.map((c) => a.cells.filter((x) => x.col === c).length)
      : Array.from({ length: a.rows }, (_, r) => a.cells.filter((x) => x.row === r).length);
  let sum = 0;
  return lengths.map((n) => (sum += n));
}

export function drawGridView(v: View, r: Rect, s: GridState): void {
  const pad = 8;
  const x = r.x + pad;
  const full = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;
  let y = r.y + pad;
  y += banner(v, x, y, full, s.message, s.tone, v.compact ? 56 : 40) + 8;
  const rail = s.kind === 'zaun';
  const side = v.compact || rail ? 0 : 220;
  const left = side ? full - side - 14 : full;

  const inName = v.tr(s.dir === 'ver' ? 'plain' : 'cipher');
  const outName = v.tr(s.dir === 'ver' ? 'cipher' : 'plain');
  const inChars = s.dir === 'ver' ? s.walk.plain : s.walk.cipher;
  const outChars = s.dir === 'ver' ? s.walk.cipher : s.walk.plain;
  const inAt = s.walk.phase === 1 ? s.walk.pos - 1 : null;
  const outAt = s.walk.phase === 2 ? s.walk.pos - s.walk.n - 1 : null;
  const inColor = s.dir === 'ver' ? plainColor(v) : cipherColor(v);
  const outColor = s.dir === 'ver' ? cipherColor(v) : plainColor(v);
  const strips = (sx: number, sy: number, sw: number): number => {
    let yy = sy;
    yy += label(v, sx, yy, inName, inColor);
    yy += strip(v, sx, yy, sw, inChars, { color: inColor, at: inAt }) + 6;
    yy += label(v, sx, yy, outName, outColor);
    yy += strip(v, sx, yy, sw, outChars, { color: outColor, at: outAt }) + 6;
    return yy - sy;
  };
  const stripsH = 2 * (24 + stripLayout(side || full, s.walk.n).rows * 26);

  // Tabelle
  y += label(v, x, y, rail ? v.tr('kRail', { r: s.rails }) : v.tr('kColumns', { w: s.word }), undefined, left);
  let heads: string[][] | undefined;
  let column: number | null = null;
  if (!rail) {
    heads = [[...s.word], columnNumbers(s.word).map(String)];
    if (s.walk.current && s.walk.phase === 2) column = s.a.cells[s.walk.current.i]!.col;
    if (s.dir === 'ent' && s.walk.phase === 1 && s.walk.current) column = s.a.cells[s.walk.current.i]!.col;
  }
  const rowLabels = Array.from({ length: s.a.rows }, (_, i) => String(i + 1));
  const room = v.compact || rail ? bottom - y - stripsH - 40 : bottom - y - 50;
  const opts = { rowLabels, heads, column, minCell: rail ? 20 : 17, maxCell: rail ? 30 : 38, maxCh: rail ? 28 : 34, maxH: Math.max(s.a.rows * 18, room) };
  const tableW = gridWidth(s.a, left, opts);
  const h = grid(v, x, y, left, s.a, s.walk, opts);
  const beside = side > 0 && left - tableW >= 150;
  if (beside) drawTile(v, { x: x + tableW + 16, y, w: left - tableW - 16, h: Math.max(100, Math.min(200, h)) }, 'karo');
  y += Math.max(h, beside ? 100 : 0) + 8;
  if (!rail) y += paragraph(v, v.tr(s.filled ? 'kOrderFilled' : s.walk.n % s.a.cols ? 'kOrder' : 'kOrderEven'), x, y, left, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;

  const naive = (nx: number, ny: number, nw: number): number => {
    if (!s.naive) return 0;
    return banner(v, nx, ny, nw, v.tr('kNaive', { t: s.naive }), 'no') + 6;
  };
  const tile: ImageKey = rail ? 'zaun' : s.filled ? 'karo' : 'stuehle';
  const caption = v.tr(rail ? 'capRail' : s.filled ? 'capFilled' : 'capColumns');

  if (side) {
    const sx = x + left + 14;
    let sy = r.y + pad + 48;
    sy += strips(sx, sy, side);
    sy += naive(sx, sy, side);
    drawTile(v, { x: sx, y: sy, w: side, h: Math.min(170, bottom - sy) }, tile, caption);
    if (bottom - y >= 90) drawTile(v, { x, y, w: left, h: Math.min(140, bottom - y) }, beside ? 'perlen' : 'karo');
    return;
  }
  y += strips(x, y, full);
  y += naive(x, y, full);
  if (bottom - y >= 80) {
    const two = !v.compact && rail;
    const w = two ? (full - 12) / 2 : full;
    drawTile(v, { x, y, w, h: Math.min(170, bottom - y) }, tile, bottom - y > 110 ? caption : '');
    if (two) drawTile(v, { x: x + w + 12, y, w, h: Math.min(170, bottom - y) }, 'perlen', bottom - y > 110 ? v.tr('capPearls') : '');
  } else if (!v.compact) text(v, caption, x, bottom - 2, { size: 12, color: v.th.muted });
}
