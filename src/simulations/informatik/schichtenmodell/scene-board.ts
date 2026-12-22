/**
 * Zuordnungstafel: Karten werden angetippt und dann in eine der vier Schichten
 * gelegt. Benutzt für „Aufgaben der Schichten“, das OSI-Modell und das
 * Zuordnen der Kopffelder.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, layerColor, measure, okColor, badColor, paragraph, text, textHeight, wrap, type View } from './common';
import { LAYERS, scoreSort, type SortItem, type SortSet } from './model';
import { maybeTile, type ImageKey } from './tiles';

export interface BoardState {
  set: SortSet;
  items: readonly SortItem[];
  placement: readonly number[];
  /** Gewählte Karte (Index) oder −1. */
  selected: number;
  checked: boolean;
  hidden: boolean;
  round: number;
}

export function boardMessage(v: Pick<View, 'tr' | 'lang'>, s: BoardState): { text: string; tone: 'info' | 'ok' | 'no' } {
  const { right, placed } = scoreSort(s.items, s.placement);
  const sel = s.selected >= 0 ? s.items[s.selected] : undefined;
  if (s.checked && !s.hidden) {
    if (sel && s.placement[s.selected]) {
      const ok = s.placement[s.selected] === sel.layer + 1;
      return { text: `${sel.label[v.lang]}: ${sel.why[v.lang]}`, tone: ok ? 'ok' : 'no' };
    }
    return { text: v.tr('bScore', { k: right, n: s.items.length }), tone: right === s.items.length ? 'ok' : 'no' };
  }
  if (sel) return { text: v.tr('bPick', { c: sel.label[v.lang] }), tone: 'info' };
  return { text: v.tr(placed === s.items.length ? 'bFull' : 'bStart', { p: placed, n: s.items.length }), tone: 'info' };
}

/** Karten als Zeilen-Raster; liefert die neue y-Position. */
function cards(v: View, x: number, y: number, w: number, list: readonly number[], s: BoardState, cols: number): number {
  const gap = 6;
  const cw = (w - gap * (cols - 1)) / cols;
  for (let k = 0; k < list.length; k += cols) {
    const part = list.slice(k, k + cols);
    const texts = part.map((i) => {
      const mark = s.checked && !s.hidden && s.placement[i] ? (s.placement[i] === s.items[i]!.layer + 1 ? ' ✓' : ' ✗') : '';
      return wrap(v, s.items[i]!.label[v.lang] + mark, cw - 10, 12.5, 600);
    });
    const h = Math.max(32, Math.max(...texts.map((t) => t.length)) * 16 + 10);
    part.forEach((i, c) => {
      const rr: Rect = { x: x + c * (cw + gap), y, w: cw, h };
      const layer = s.placement[i]! - 1;
      const ok = s.checked && !s.hidden && layer >= 0 ? layer === s.items[i]!.layer : null;
      const col = ok === null ? (layer >= 0 ? layerColor(v, layer) : v.th.text) : ok ? okColor(v) : badColor(v);
      const active = i === s.selected;
      box(v, rr, { fill: active || ok !== null ? col : undefined, alpha: active ? 0.3 : 0.14, stroke: active || ok !== null ? col : withAlpha(v.th.text, 0.3), width: active ? 3 : 1, dash: ok === false ? [5, 3] : [] });
      texts[c]!.forEach((ln, j) => text(v, ln, rr.x + rr.w / 2, rr.y + rr.h / 2 + (j - (texts[c]!.length - 1) / 2) * 16 + 0.5, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
      v.hit(`card-${i}`, rr, `${s.items[i]!.label[v.lang]}${layer >= 0 ? `: ${LAYERS[layer]!.name[v.lang]}` : ''}`);
    });
    y += h + gap;
  }
  return y;
}

const BAND_IMAGE: Record<SortSet, ImageKey> = { prot: 'headset', osi: 'matroschka', feld: 'briefkaesten' };

export function drawBoard(v: View, r: Rect, s: BoardState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const title = v.tr(s.set === 'osi' ? 'bTitleOsi' : s.set === 'prot' ? 'bTitleProt' : 'bTitleField');
  let y = 6;
  y += paragraph(v, title, x, y, w, { size: v.compact ? 14.5 : 16, weight: 700 }) + 4;
  y += paragraph(v, v.tr(s.set === 'osi' ? 'bHowOsi' : 'bHow'), x, y, w, { size: 12.5, color: v.th.muted }) + 8;

  const pool = s.items.map((_, i) => i).filter((i) => !s.placement[i]);
  const cols = v.compact ? 2 : 4;
  if (pool.length) y = cards(v, x, y, w, pool, s, cols) + 4;

  // Die vier Schichten als Ablageflächen
  const bandCols = v.compact ? 2 : 3;
  const nameW = v.compact ? 0 : 170;
  LAYERS.forEach((layer, k) => {
    const inside = s.items.map((_, i) => i).filter((i) => s.placement[i] === k + 1);
    const col = layerColor(v, k);
    const inner = w - 16 - nameW;
    const jobH = textHeight(v, layer.job[v.lang], (v.compact ? w - 16 : nameW - 10), 12);
    const rows = Math.ceil(inside.length / bandCols);
    const headH = v.compact ? 18 + jobH + 4 : 6;
    const h = v.compact ? headH + Math.max(14, rows * 38) + 4 : Math.max(26 + jobH, rows * 38 + 12);
    const band: Rect = { x, y, w, h };
    box(v, band, { fill: col, alpha: 0.08, stroke: col, width: s.selected >= 0 ? 2 : 1 });
    if (s.selected >= 0) v.hit(`band-${k}`, band, v.tr('bPut', { c: s.items[s.selected]!.label[v.lang], s: layer.name[v.lang] }));
    text(v, `${layer.name[v.lang]}`, x + 8, y + 17, { size: 13.5, weight: 700 });
    paragraph(v, layer.job[v.lang], x + 8, y + 22, v.compact ? w - 16 : nameW - 10, { size: 12, color: v.th.muted });
    if (inside.length) cards(v, x + 8 + nameW, y + (v.compact ? headH : 7), inner, inside, s, bandCols);
    y += h + 6;
  });

  const m = boardMessage(v, s);
  y += banner(v, x, y, w, m.text, m.tone) + 8;
  if (s.set === 'osi' && s.checked && !s.hidden) {
    const note = v.tr('osiNote');
    y += paragraph(v, note, x, y, w, { size: 12.5, color: v.th.muted }) + 8;
  }
  const room = r.h - y - 8;
  const tw = Math.min(w, Math.max(160, measure(v, title, 14)));
  maybeTile(v, { x: x + (w - tw) / 2, y, w: tw, h: Math.min(150, room) }, BAND_IMAGE[s.set], s.set === 'prot' ? v.tr('cap_translate') : '', 72);
}
