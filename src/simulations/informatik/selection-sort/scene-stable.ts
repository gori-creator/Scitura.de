/** Ansicht „Stabilität“: erst vorhersagen, dann den Weg gleicher Werte durch die Durchläufe sehen. */
import type { Rect } from '../../../sim-core';
import { cardRects, drawCard1 } from './cards';
import { chip, paragraph, text, type View } from './common';
import { twinLetter, type StabTable } from './model';
import { badColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface StableState {
  table: StabTable;
  shift: boolean;
  /** Vorhersage: „j“ = Reihenfolge bleibt, „n“ = ändert sich, leer = noch keine. */
  guess: '' | 'j' | 'n';
  hidden: boolean;
  /** Eigene Zahlen wurden nicht wörtlich übernommen. */
  dropped?: boolean;
}
const open = (s: StableState): boolean => !s.hidden && (s.guess !== '' || !s.table.twins);

function stableMessageText(v: Tv, s: StableState): Message {
  const { table } = s;
  if (!table.rows[0]!.f.length) return { text: v.tr('noInput'), tone: 'no' };
  if (!table.twins) return { text: v.tr('tNoTwins'), tone: 'info' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (!s.guess) return { text: v.tr('tAsk'), tone: 'info' };
  const ok = (s.guess === 'j') === table.stable;
  const why = v.tr(s.shift ? 'tWhyShift' : table.stable ? 'tWhyLuck' : 'tWhySwap');
  return { text: `${v.tr(ok ? 'bRight' : 'bWrong')} ${why}`, tone: ok ? 'ok' : 'no' };
}
/** Wurde von den eigenen Zahlen etwas weggelassen, steht das in der Meldung. */
export function stableMessage(v: Tv, s: StableState): Message {
  const m = stableMessageText(v, s);
  return s.dropped && !s.hidden ? { ...m, text: `${m.text} ${v.tr('ownDropped')}` } : m;
}

/** Herkunft aller Werte, die mehrfach vorkommen. */
const twinIds = (f: readonly number[]): number[] => f.flatMap((x, i) => (f.indexOf(x) !== f.lastIndexOf(x) ? [i] : []));

export function drawStable(v: View, r: Rect, s: StableState): void {
  const wide = !v.compact;
  const { rows } = s.table;
  const input = rows[0]!.f;
  const n = input.length;
  const shown = open(s) ? rows.length : 1;
  titleRow(v, v.tr(s.shift ? 'tTitleShift' : 'tTitle'), r.w, `n = ${n}`);
  const bottom = footer(v, r, stableMessage(v, s));
  const side = wide ? 236 : 0;
  const label = wide ? 92 : 24;
  const lower = wide ? 0 : 58;
  const table: Rect = { x: 8 + label, y: 44, w: r.w - 16 - label - side, h: bottom - lower - 44 };
  const rowH = Math.min(wide ? 52 : 46, table.h / Math.max(4, rows.length));
  const h = Math.min(34, rowH - 10);
  const at = (i: number) => cardRects({ x: table.x, y: table.y + i * rowH, w: table.w, h }, n, 52, 6, true);
  const twins = twinIds(input);
  const colors = [mainColor(v), warmColor(v), v.th.series[4]!];
  // Eine Farbe je Wert; der zweite Zwilling ist gestrichelt
  const values = [...new Set(twins.map((id) => input[id]!))];
  const colorOf = (id: number) => colors[values.indexOf(input[id]!) % colors.length]!;
  const g = v.g;
  // Wege der gleichen Werte hinter den Karten; der zweite gestrichelt
  twins.forEach((id) => {
    g.save();
    g.strokeStyle = colorOf(id);
    g.lineWidth = 3;
    g.setLineDash(twinLetter(input, id) === 'a' ? [] : [6, 4]);
    g.beginPath();
    rows.slice(0, shown).forEach((row, i) => {
      const c = at(i)[row.ids.indexOf(id)]!;
      if (i) g.lineTo(c.x + c.w / 2, c.y);
      g.moveTo(c.x + c.w / 2, c.y + c.h);
    });
    g.stroke();
    g.restore();
  });
  for (let i = 0; i < shown; i++) {
    const row = rows[i]!;
    text(v, i ? (wide ? v.tr('tRow', { i }) : String(i)) : wide ? v.tr('tInput') : '0', 8, table.y + i * rowH + h / 2, { size: 12.5, weight: 600, base: 'middle', color: v.th.muted });
    at(i).forEach((c, k) => {
      const id = row.ids[k]!;
      const twin = twins.includes(id);
      drawCard1(v, c, twin ? `${row.f[k]}${twinLetter(input, id)}` : String(row.f[k]), { color: twin ? colorOf(id) : i > 0 && (k < i || i === n - 1) ? okColor(v) : undefined, strong: twin, dashed: twin && twinLetter(input, id) !== 'a' });
    });
  }
  if (!open(s) && s.table.twins && !s.hidden) {
    const y = table.y + rowH + 14;
    const w = table.w + label - (wide ? 24 : 0);
    const used = paragraph(v, v.tr('tQuestion'), 8, y, w, { size: 14.5, weight: 600, maxLines: 3 });
    (['j', 'n'] as const).forEach((k, i) => {
      const b: Rect = { x: 8, y: y + used + 8 + i * 56, w: Math.min(w, 420), h: 48 };
      chip(v, b, v.tr(`tBtn_${k}`), { size: 14 });
      v.hit(`v-${k}`, b, v.tr(`tBtn_${k}`));
    });
  }
  const q = (x: string) => (open(s) ? x : '?');
  const items = [
    { label: v.tr(s.shift ? 'tShifts' : 'stSwap'), value: q(String(s.table.moves)), color: warmColor(v) },
    { label: v.tr('tStable'), value: s.table.twins ? q(v.tr(s.table.stable ? 'tYes' : 'tNo')) : '–', color: open(s) && s.table.twins ? (s.table.stable ? okColor(v) : badColor(v)) : undefined },
  ];
  if (!wide) {
    stats(v, { x: 8, y: bottom - 50, w: r.w - 16, h: 50 }, items);
    return;
  }
  const x = r.w - side + 8;
  const w = side - 16;
  stats(v, { x, y: 40, w, h: 62 }, items);
  drawTile(v, { x, y: 112, w, h: 150 }, s.shift ? 'kisten' : 'enten', v.tr(s.shift ? 'tBoxes' : 'tDucks'));
  paragraph(v, v.tr('tNote'), x, 272, w, { size: 13, maxLines: Math.max(2, Math.floor((bottom - 272) / 18)) });
}
