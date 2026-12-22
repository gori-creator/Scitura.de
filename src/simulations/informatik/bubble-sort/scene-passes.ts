/** Ansicht „Durchläufe“: die Liste nach jedem Durchlauf und der Weg eines Werts. */
import { withAlpha, type Rect } from '../../../sim-core';
import { cardRects, drawCard1 } from './cards';
import { paragraph, text, type View } from './common';
import { pathOf, type PassTable } from './model';
import { footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface PassesState {
  table: PassTable;
  /** Herkunft des verfolgten Werts. */
  follow: number;
  stop: boolean;
  hidden: boolean;
  /** Eigene Zahlen wurden nicht wörtlich übernommen. */
  dropped?: boolean;
}

/** Weg des verfolgten Werts: Start, Ziel, weitester Sprung in einem Durchlauf. */
export function pathInfo(s: PassesState): { value: number; from: number; to: number; leap: number } {
  const p = pathOf(s.table, s.follow);
  const first = s.table.rows[0]!;
  const steps = p.slice(1).map((x, i) => Math.abs(x - p[i]!));
  return { value: first.f[s.follow]!, from: p[0]!, to: p[p.length - 1]!, leap: Math.max(0, ...steps) };
}
function passesMessageText(v: Tv, s: PassesState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (!s.table.rows[0]!.f.length) return { text: v.tr('noInput'), tone: 'no' };
  const { value, from, to, leap } = pathInfo(s);
  const d = Math.abs(to - from);
  if (from === to) return { text: v.tr(leap ? 'pBack' : 'pStay', { a: value, i: from }), tone: 'info' };
  const right = to > from;
  return { text: v.tr(right ? (leap === 1 ? 'pRight1' : 'pRight') : 'pLeft', { a: value, d, l: leap }), tone: 'info' };
}
/** Wurde von den eigenen Zahlen etwas weggelassen, steht das in der Meldung. */
export function passesMessage(v: Tv, s: PassesState): Message {
  const m = passesMessageText(v, s);
  return s.dropped && !s.hidden ? { ...m, text: `${m.text} ${v.tr('ownDropped')}` } : m;
}

export function drawPasses(v: View, r: Rect, s: PassesState): void {
  const { rows, needed } = s.table;
  const n = rows[0]!.f.length;
  const wide = !v.compact;
  titleRow(v, v.tr('pTitle'), r.w, `n = ${n}`);
  const bottom = footer(v, r, passesMessage(v, s));
  const side = wide ? 214 : 0;
  const label = wide ? 92 : 30;
  const statH = 50;
  const top = 40;
  const table: Rect = { x: 8 + label, y: top, w: r.w - 16 - label - side - (wide ? 56 : 34), h: (wide ? bottom : bottom - statH - 10) - top };
  const count = s.hidden ? 1 : rows.length;
  const rowH = Math.min(wide ? 46 : 40, table.h / Math.max(3, rows.length));
  const h = Math.min(30, rowH - 5);
  const at = (i: number) => cardRects({ x: table.x, y: table.y + i * rowH, w: table.w, h }, n, 44, 4, true);
  const g = v.g;
  // Wege hinter den Karten
  const line = (id: number, color: string, width: number) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.beginPath();
    pathOf(s.table, id)
      .slice(0, count)
      .forEach((p, i) => {
        const c = at(i)[p]!;
        const x = c.x + c.w / 2;
        if (i) g.lineTo(x, c.y);
        else g.moveTo(x, c.y + c.h);
        g.lineTo(x, c.y + c.h);
      });
    g.stroke();
    g.restore();
  };
  for (let id = 0; id < n; id++) if (id !== s.follow) line(id, withAlpha(v.th.text, 0.13), 1);
  if (n) line(s.follow, mainColor(v), 4);
  for (let i = 0; i < count; i++) {
    const row = rows[i]!;
    const off = s.stop && i > needed;
    const cells = at(i);
    const mid = table.y + i * rowH + h / 2;
    text(v, i === 0 ? v.tr(wide ? 'pStart' : 'pStart0') : wide ? v.tr('pRow', { i }) : String(i), 8, mid, { size: 12.5, weight: 600, base: 'middle', color: off ? withAlpha(v.th.muted, 0.6) : v.th.muted });
    row.f.forEach((x, k) => {
      const me = row.ids[k] === s.follow;
      // Ist alles sortiert (letzter Durchlauf oder Abbruch), steht auch der vorderste Wert fest
      const fixed = i > 0 && (k >= n - i || i === n - 1 || (s.stop && i === needed && row.swaps === 0));
      drawCard1(v, cells[k]!, String(x), { color: me ? mainColor(v) : fixed ? okColor(v) : undefined, strong: me, faded: off });
    });
    if (i) text(v, `⇄${row.swaps}`, cells[n - 1]!.x + cells[n - 1]!.w + (wide ? 42 : 32), mid, { size: 12.5, weight: 700, mono: true, align: 'right', base: 'middle', color: off ? withAlpha(v.th.muted, 0.6) : warmColor(v) });
  }
  // Startzeile zum Antippen (mindestens 44 px, das nächste Element zählt)
  if (!s.hidden) at(0).forEach((c, k) => v.hit(`f-${k}`, { x: c.x + c.w / 2 - 24, y: c.y + c.h / 2 - 24, w: 48, h: 48 }, v.tr('pFollow', { a: rows[0]!.f[k]! })));
  const box = [
    { label: v.tr('pPasses'), value: s.hidden ? '?' : String(s.stop ? needed : Math.max(0, n - 1)), color: mainColor(v) },
    { label: v.tr('stSwap'), value: s.hidden ? '?' : String(rows.reduce((a, x) => a + x.swaps, 0)), color: warmColor(v) },
  ];
  if (!wide) {
    stats(v, { x: 8, y: bottom - statH, w: r.w - 16, h: statH }, box);
    return;
  }
  const x = r.w - side;
  const w = side - 8;
  stats(v, { x, y: 40, w, h: 62 }, box);
  const info = n ? pathInfo(s) : null;
  const right = info ? info.to >= info.from : true;
  drawTile(v, { x, y: 112, w, h: 158 }, right ? 'hase' : 'schildkroete', v.tr(right ? 'tHare' : 'tTurtle'));
  paragraph(v, v.tr(s.stop ? 'pNoteStop' : 'pNote'), x, 280, w, { size: 13, maxLines: Math.max(2, Math.floor((bottom - 280) / 18)) });
}
