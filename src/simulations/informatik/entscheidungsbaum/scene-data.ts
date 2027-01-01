/** Ansicht „Daten“: Tabelle der Beispiele mit Merkmalen und Beschriftung, dazu ein Beispiel im Bild. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, measure, paragraph, text, wrap, type View } from './common';
import type { DataItem, DataSet } from './datasets';
import { valueText } from './model';
import { banner, classTag, legend, mainColor, marker, titleRow, type Message, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface DataState {
  rows: readonly DataItem[];
  test: boolean;
  /** Gewähltes Beispiel. */
  at: number;
  hidden: boolean;
}

const words = (v: Tv) => ({ yes: v.tr('yes'), no: v.tr('no') });

/** Beispiel in einem Satz: Merkmale, dann die Beschriftung. */
export function dataMessage(v: Tv, ds: DataSet, s: DataState): Message {
  const row = s.rows[s.at]!;
  const list = ds.features.map((f, i) => `${f.short[v.lang]}: ${valueText(ds, i, row.x[i]!, words(v), v.fmt)}`).join(', ');
  return { text: v.tr(s.hidden ? 'dRowHidden' : 'dRow', { name: row.name[v.lang], list, label: ds.classes[row.label]!.one[v.lang] }), tone: 'info' };
}

export function drawData(v: View, r: Rect, ds: DataSet, s: DataState): void {
  titleRow(v, v.tr(s.test ? 'dTitleTest' : 'dTitleTrain', { n: s.rows.length }), r.w, v.compact ? '' : ds.goal[v.lang]);
  const row = s.rows[s.at]!;
  if (!v.compact) {
    const tw = 500;
    const h = banner(v, 8, r.h - 58, r.w - 16, dataMessage(v, ds, s), 50);
    const area: Rect = { x: 8, y: 34, w: tw, h: r.h - h - 52 };
    if (s.rows.length > 14) drawFruitGrid(v, area, ds, s, 4);
    else drawTable(v, area, ds, s);
    const px = tw + 22;
    const pw = r.w - px - 8;
    drawTile(v, { x: px, y: 34, w: pw, h: 176 }, row.image);
    drawExample(v, { x: px, y: 218, w: pw, h: area.h - 184 }, ds, row, s.hidden);
    return;
  }
  const many = s.rows.length > 14;
  legend(v, ds, 8, 36);
  const bottom = r.h - 8;
  const bh = banner(v, 8, bottom - 74, r.w - 16, dataMessage(v, ds, s), 74);
  const navY = bottom - bh - 54;
  const half = (r.w - 24) / 2;
  chip(v, { x: 8, y: navY, w: half, h: 46 }, v.tr('dPrev'));
  chip(v, { x: 16 + half, y: navY, w: half, h: 46 }, v.tr('dNext'));
  v.hit('row-prev', { x: 8, y: navY, w: half, h: 46 }, v.tr('dPrev'));
  v.hit('row-next', { x: 16 + half, y: navY, w: half, h: 46 }, v.tr('dNext'));
  const tileH = 96;
  const area: Rect = { x: 8, y: 48, w: r.w - 16, h: navY - 48 - tileH - 14 };
  if (many) drawFruitGrid(v, area, ds, s, 4);
  else drawTable(v, area, ds, s);
  drawTile(v, { x: 8, y: navY - tileH - 6, w: r.w - 16, h: tileH }, row.image);
}

/** Tabelle: eine Zeile je Beispiel, eine Spalte je Merkmal, rechts die Beschriftung. */
export function drawTable(v: View, r: Rect, ds: DataSet, s: DataState, tap = true): number {
  const g = v.g;
  const th = v.th;
  const headH = 32;
  const rowH = Math.min(s.rows.length < 8 ? 46 : 36, (r.h - headH) / s.rows.length);
  const size = v.compact ? 12 : 13;
  const nameW = v.compact ? 80 : 116;
  const labelW = v.compact ? 22 : 104;
  const colW = (r.w - nameW - labelW) / ds.features.length;
  const colX = (i: number) => r.x + nameW + i * colW + colW / 2;
  ds.features.forEach((f, i) => {
    const lines = wrap(v, f.short[v.lang], colW + 3, v.compact ? 11 : 11.5, 700).slice(0, 2);
    lines.forEach((l, k) => text(v, l, colX(i), r.y + headH - 8 - (lines.length - 1 - k) * 13, { size: v.compact ? 11 : 11.5, weight: 700, align: 'center', color: th.muted }));
  });
  if (!v.compact) text(v, v.tr('dLabel'), r.x + r.w - labelW + 8, r.y + headH - 8, { size: 11.5, weight: 700, color: th.muted });
  s.rows.forEach((row, k) => {
    const y = r.y + headH + k * rowH;
    const mid = y + rowH / 2;
    g.save();
    roundRect(g, r.x, y + 1, r.w, rowH - 2, 5);
    g.fillStyle = k === s.at ? withAlpha(mainColor(v), th.dark ? 0.28 : 0.13) : withAlpha(th.text, k % 2 ? 0.02 : th.dark ? 0.07 : 0.045);
    g.fill();
    if (k === s.at) {
      g.strokeStyle = mainColor(v);
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    text(v, row.name[v.lang], r.x + 8, mid + 0.5, { size, weight: 600, base: 'middle' });
    ds.features.forEach((f, i) => {
      const on = f.kind === 'number' || row.x[i]! > 0;
      text(v, valueText(ds, i, row.x[i]!, words(v), v.fmt, false), colX(i), mid + 0.5, { size, weight: on ? 700 : 400, align: 'center', base: 'middle', color: on ? th.text : th.muted });
    });
    const lx = r.x + r.w - labelW + (v.compact ? 3 : 8);
    if (s.hidden) text(v, '?', lx + 6, mid + 0.5, { size, weight: 700, align: 'center', base: 'middle', color: th.muted });
    else if (v.compact) marker(v, row.label, lx + 8, mid, 5);
    else classTag(v, ds, row.label, lx, mid);
    if (tap && !v.compact) v.hit(`row-${k}`, { x: r.x, y, w: r.w, h: rowH }, row.name[v.lang]);
  });
  return headH + s.rows.length * rowH;
}

/** Viele Messwerte: Karten in Spalten, jede mit Zeichen, Breite und Höhe. */
function drawFruitGrid(v: View, r: Rect, ds: DataSet, s: DataState, cols: number): void {
  const g = v.g;
  const th = v.th;
  text(v, v.tr('dFruitHead', { a: ds.features[0]!.ask[v.lang], b: ds.features[1]!.ask[v.lang], u: ds.features[0]!.unit ?? '' }), r.x, r.y + 13, { size: 12, weight: 600, color: th.muted });
  const y0 = r.y + 24;
  const rows = Math.ceil(s.rows.length / cols);
  const cw = r.w / cols;
  const rh = Math.min(38, (r.y + r.h - y0) / rows);
  s.rows.forEach((row, k) => {
    const x = r.x + (k % cols) * cw;
    const y = y0 + Math.floor(k / cols) * rh;
    const b: Rect = { x: x + 2, y: y + 1.5, w: cw - 4, h: rh - 3 };
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 5);
    g.fillStyle = k === s.at ? withAlpha(mainColor(v), th.dark ? 0.28 : 0.13) : withAlpha(th.text, th.dark ? 0.07 : 0.045);
    g.fill();
    if (k === s.at) {
      g.strokeStyle = mainColor(v);
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    if (s.hidden) text(v, '?', b.x + 11, y + rh / 2, { size: 12, weight: 700, align: 'center', base: 'middle', color: th.muted });
    else marker(v, row.label, b.x + 11, y + rh / 2, 4.5);
    text(v, `${row.x[0]} | ${row.x[1]}`, b.x + 22 + (b.w - 24) / 2, y + rh / 2 + 0.5, { size: v.compact ? 12 : 13, weight: 600, align: 'center', base: 'middle' });
    if (!v.compact) v.hit(`row-${k}`, { x, y, w: cw, h: rh }, row.name[v.lang]);
  });
}

/** Karte rechts: Merkmale einzeln, unten die Beschriftung. */
function drawExample(v: View, r: Rect, ds: DataSet, row: DataItem, hidden: boolean): void {
  card(v, r, mainColor(v));
  let y = r.y + 10;
  y += paragraph(v, row.name[v.lang], r.x + 14, y, r.w - 24, { size: 15, weight: 700 }) + 3;
  // Passt Wort und Klasse nicht nebeneinander, rückt die Klasse darunter und die Zeilen werden enger
  const name = ds.classes[row.label]!.one[v.lang];
  const word = v.tr('dLabel');
  const tagW = 17 + measure(v, name, 13, 700);
  const below = measure(v, word, 13) + tagW + 40 > r.w;
  ds.features.forEach((f, i) => {
    text(v, f.short[v.lang], r.x + 14, y + 13, { size: 13, color: v.th.muted });
    text(v, valueText(ds, i, row.x[i]!, words(v), v.fmt), r.x + r.w - 12, y + 13, { size: 13, weight: 700, align: 'right' });
    y += below ? 18 : 20;
  });
  y += below ? 2 : 8;
  text(v, word, r.x + 14, y + 8, { size: 13, color: v.th.muted });
  if (hidden) text(v, '?', r.x + r.w - 16, y + 8, { size: 14, weight: 700, align: 'right' });
  else {
    classTag(v, ds, row.label, r.x + r.w - 12 - tagW, y + (below ? 22 : 4), 13, 700);
  }
}
