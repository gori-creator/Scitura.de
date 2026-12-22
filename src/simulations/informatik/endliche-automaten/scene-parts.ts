/**
 * Bausteine mehrerer Ansichten: Diagramm mit Rahmen, Eingabeband,
 * Übergangstabelle, Meldung, Knopfreihe.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { dfaFit, drawDfa, layoutDfa, monoFont, stateName, symbolName, type Dfa, type DfaDrawOptions } from '../../../sim-core/info';
import { chip, measure, paragraph, text, wrap, type View } from './common';

export type Tone = 'ok' | 'no' | 'plain';

/** Diagramm in ein Rechteck einpassen. */
export function drawGraph(v: View, r: Rect, d: Dfa, o: DfaDrawOptions & { events?: readonly string[] } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.035 : 0.018);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  g.lineWidth = 1;
  g.stroke();
  const gm = dfaFit(r, d);
  const font = o.events ? `600 14px ${v.th.font}` : monoFont(14, 600);
  g.font = font;
  const lay = layoutDfa(
    d,
    gm,
    (s) => g.measureText(s).width,
    (k) => o.events?.[k] ?? symbolName(d.alphabet[k]!, v.lang),
    r,
    o.names,
  );
  drawDfa(g, v.th, d, lay, { ...o, mono: font.replace(/^.*?px /, '') });
  g.restore();
}

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : '') + s;
  const size = v.compact ? 13 : 13.5;
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * Math.round(size * 1.4) + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * Math.round(size * 1.4)) / 2, w - 20, { size, weight: 600 });
  return h;
}

/** Eingabeband: gelesene Zeichen blass, das nächste mit Lesekopf. Gibt die Höhe zurück. */
export function drawTape(v: View, x: number, y: number, w: number, word: string, pos: number, o: { path?: readonly (number | null)[]; hit?: boolean } = {}): number {
  const g = v.g;
  const n = word.length;
  const cell = Math.min(v.compact ? 40 : 38, (w - 4) / Math.max(1, n));
  const h = 36;
  const top = y + 16;
  if (!n) {
    text(v, v.tr('emptyWord'), x + 2, top + h / 2, { size: 14, weight: 600, base: 'middle', color: v.th.muted });
    return h + 34;
  }
  [...word].forEach((c, i) => {
    const r: Rect = { x: x + i * cell, y: top, w: cell, h };
    const read = i < pos;
    const next = i === pos;
    g.save();
    roundRect(g, r.x + 1.5, r.y, r.w - 3, r.h, 5);
    g.fillStyle = next ? withAlpha(v.th.series[3]!, v.th.dark ? 0.4 : 0.25) : withAlpha(v.th.text, read ? 0.03 : v.th.dark ? 0.12 : 0.07);
    g.fill();
    g.strokeStyle = next ? v.th.series[3]! : withAlpha(v.th.text, read ? 0.2 : 0.4);
    g.lineWidth = next ? 2.5 : 1;
    g.stroke();
    if (next) {
      // Lesekopf
      g.fillStyle = v.th.series[3]!;
      g.beginPath();
      g.moveTo(r.x + r.w / 2, r.y - 3);
      g.lineTo(r.x + r.w / 2 - 6, r.y - 12);
      g.lineTo(r.x + r.w / 2 + 6, r.y - 12);
      g.closePath();
      g.fill();
    }
    g.restore();
    text(v, c, r.x + r.w / 2, r.y + h / 2 + 1, { size: cell < 28 ? 14 : 17, weight: 700, mono: true, align: 'center', base: 'middle', color: read ? v.th.muted : v.th.text });
    if (o.path && i < pos) {
      const q = o.path[i + 1]!;
      text(v, q === null ? '✗' : stateName(q), r.x + r.w / 2, r.y + h + 13, { size: 11.5, align: 'center', color: q === null ? v.th.series[1]! : v.th.muted, weight: i === pos - 1 ? 700 : 400 });
    }
    if (o.hit) v.hit(`pos${i + 1}`, { x: r.x, y: r.y - 6, w: r.w, h: h + 22 }, v.tr('tapeCell', { k: i + 1, c }));
  });
  return h + 34;
}

export interface TableOptions {
  /** Zellinhalt je Zelle; `null` = noch leer. */
  cell: (state: number, sym: number) => string | null;
  mark?: (state: number, sym: number) => 'ok' | 'no' | null;
  selected?: { state: number; sym: number } | null;
  current?: number | null;
  /** Zuletzt benutzte Zelle. */
  active?: { from: number; sym: number } | null;
  hit?: boolean;
  names?: readonly string[];
  heads?: readonly string[];
  rowH?: number;
}

/** Übergangstabelle: Zeile = Zustand (→ Start, * Endzustand), Spalte = Zeichen. Gibt die Höhe zurück. */
export function drawTable(v: View, x: number, y: number, w: number, d: Dfa, o: TableOptions): number {
  const g = v.g;
  const n = d.states.length;
  const k = d.alphabet.length;
  const rowH = o.rowH ?? 30;
  const headH = 26;
  const nameW = o.names ? Math.min(w * 0.34, Math.max(...o.names.map((s) => measure(v, s, 12)), 0) + 8) : 0;
  const first = 62 + nameW;
  const colW = Math.min(110, (w - first) / k);
  const full = first + colW * k;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.09 : 0.05);
  g.fillRect(x, y, full, headH);
  g.restore();
  text(v, v.tr('tblState'), x + 8, y + headH / 2, { size: 12, weight: 700, base: 'middle', color: v.th.muted });
  d.alphabet.forEach((c, s) => {
    const label = o.heads?.[s] ?? symbolName(c, v.lang);
    text(v, label, x + first + (s + 0.5) * colW, y + headH / 2 + 1, { size: label.length > 1 ? 12.5 : 15, weight: 700, mono: label.length === 1, align: 'center', base: 'middle' });
  });
  for (let i = 0; i < n; i++) {
    const ry = y + headH + i * rowH;
    if (o.current === i) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.13);
      g.fillRect(x, ry, full, rowH);
      g.restore();
    }
    const mid = ry + rowH / 2 + 1;
    if (d.start === i) text(v, '→', x + 6, mid, { size: 15, weight: 700, base: 'middle' });
    text(v, stateName(i) + (d.states[i]!.accept ? '*' : ''), x + 25, mid, { size: 14, weight: 700, mono: true, base: 'middle' });
    if (o.names) text(v, o.names[i] ?? '', x + 56, mid, { size: 12, base: 'middle', color: v.th.muted });
    for (let s = 0; s < k; s++) {
      const r: Rect = { x: x + first + s * colW, y: ry, w: colW, h: rowH };
      const sel = o.selected?.state === i && o.selected.sym === s;
      const act = o.active?.from === i && o.active.sym === s;
      const mark = o.mark?.(i, s) ?? null;
      if (o.hit || sel || act) {
        g.save();
        roundRect(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 6);
        const col = act ? v.th.series[0]! : v.th.series[4]!;
        g.fillStyle = withAlpha(sel || act ? col : v.th.text, sel || act ? (v.th.dark ? 0.35 : 0.2) : v.th.dark ? 0.07 : 0.035);
        g.fill();
        g.strokeStyle = sel || act ? col : withAlpha(v.th.text, 0.18);
        g.lineWidth = sel || act ? 2 : 1;
        g.stroke();
        g.restore();
      }
      const t = o.cell(i, s);
      const shift = mark ? 8 : 0;
      text(v, t ?? '?', r.x + r.w / 2 - shift, mid, { size: 14.5, weight: act || sel ? 700 : 600, mono: true, align: 'center', base: 'middle', color: t === null ? v.th.muted : v.th.text });
      if (mark) text(v, mark === 'ok' ? '✓' : '✗', r.x + r.w / 2 + 16, mid, { size: 15, weight: 700, align: 'center', base: 'middle', color: mark === 'ok' ? v.th.series[2]! : v.th.series[1]! });
      if (o.hit) v.hit(`cell${i}-${s}`, r, v.tr('tblCell', { q: stateName(i), c: o.heads?.[s] ?? d.alphabet[s]!, t: t ?? '?' }));
    }
    g.save();
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, ry + rowH);
    g.lineTo(x + full, ry + rowH);
    g.stroke();
    g.restore();
  }
  return headH + n * rowH;
}

/** Knöpfe gleicher Breite in einer Reihe; gibt die Höhe zurück. */
export function buttonRow(v: View, x: number, y: number, w: number, items: { id: string; label: string; aria?: string; active?: boolean; disabled?: boolean; accent?: string }[], maxW = 130): number {
  const gap = 6;
  const h = v.compact ? 48 : 36;
  const bw = Math.min(maxW, (w - gap * (items.length - 1)) / items.length);
  items.forEach((q, i) => {
    const r: Rect = { x: x + i * (bw + gap), y, w: bw, h };
    let size = 14;
    while (size > 11 && measure(v, q.label, size, 600) > bw - 10) size -= 0.5;
    chip(v, r, q.label, { size, active: q.active, disabled: q.disabled, accent: q.accent });
    if (!q.disabled) v.hit(q.id, r, q.aria ?? q.label);
  });
  return h;
}
