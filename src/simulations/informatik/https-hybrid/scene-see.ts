/**
 * Ansicht „Wer sieht was?“: Weg vom Laptop zum Server (Beobachter antippbar),
 * Tabelle für alle Beobachter und die Sicht des gewählten.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, paragraph, table, text, title, type Cell, type Tone, type View } from './common';
import { ITEMS, OBSERVERS, SHOP, visibility, type Observer, type Protocol, type Visible } from './model';
import { drawTile, drawTiles, type ImageKey } from './tiles';

export interface SeeState {
  pr: Protocol;
  ob: Observer;
  hidden: boolean;
}

export function seeMessage(v: Pick<View, 'tr'>, s: SeeState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('sHidden'), tone: 'info' };
  if (s.ob === 'server') return { text: v.tr('seeServer'), tone: 'info' };
  return s.pr === 'https' ? { text: v.tr('seeNoteHttps'), tone: 'ok' } : { text: v.tr('seeNoteHttp'), tone: 'bad' };
}

export const visibleWord = (v: Pick<View, 'tr'>, x: Visible): string => (x === 'yes' ? `✓ ${v.tr('vYes')}` : x === 'no' ? `✗ ${v.tr('vNo')}` : `~ ${v.tr('vMostly')}`);

export function seeRows(v: Pick<View, 'tr'>, s: SeeState): string[][] {
  return ITEMS.map((it) => [v.tr(`it_${it}`), ...OBSERVERS.map((o) => (s.hidden ? '?' : visibleWord(v, visibility(s.pr, o, it))))]);
}

/** Beispielanfrage, wie sie die Stelle erkennt: Verborgenes als Balken. */
export function seenLines(v: Pick<View, 'tr'>, s: SeeState): [string, string][] {
  const show = (item: (typeof ITEMS)[number], value: string) => (s.hidden ? '?' : visibility(s.pr, s.ob, item) === 'no' ? v.tr('hiddenPart') : value);
  return [
    [v.tr('it_address'), show('address', '192.168.0.12 → 198.51.100.7')],
    [v.tr('it_host'), show('host', SHOP)],
    [v.tr('it_path'), show('path', v.tr('exPath'))],
    [v.tr('it_content'), show('content', v.tr('exContent'))],
    [v.tr('it_time'), show('time', '14:05:12')],
    [v.tr('it_amount'), show('amount', '12 kB')],
  ];
}

const NODES: [Observer | 'laptop', ImageKey, string][] = [
  ['laptop', 'laptop', 'laptop'],
  ['wlan', 'router', 'wlan'],
  ['isp', 'netz', 'isp'],
  ['server', 'server', 'server'],
];

export function drawSee(v: View, r: Rect, s: SeeState): void {
  const x = 8;
  const w = r.w - 16;
  const bottom = r.h - 8;
  let y = title(v, v.tr('sTitle'), x, w);

  /* Protokoll-Umschalter */
  const cw = Math.min(110, (w - 8) / 2);
  (['http', 'https'] as const).forEach((p, i) => {
    const rr = { x: x + i * (cw + 8), y: y - 4, w: cw, h: v.compact ? 44 : 30 };
    const col = p === 'http' ? v.th.series[1]! : v.th.series[2]!;
    box(v, rr, { fill: s.pr === p ? withAlpha(col, 0.22) : undefined, stroke: s.pr === p ? col : undefined, width: s.pr === p ? 2.5 : 1 });
    fitted(v, p, rr.x + rr.w / 2, rr.y + rr.h / 2, rr.w - 8, { size: 14, weight: 700, mono: true, align: 'center', base: 'middle' });
    v.hit(`pr-${p}`, rr, p);
  });
  drawTile(v, { x: x + w - (v.compact ? 80 : 110), y: y - 6, w: v.compact ? 80 : 110, h: v.compact ? 46 : 36 }, s.pr === 'http' ? 'postkarte' : 'umschlag');
  y += (v.compact ? 44 : 30) + 4;

  /* Weg */
  const gap = v.compact ? 10 : 26;
  const nw = (w - 3 * gap) / 4;
  const nh = v.compact ? 62 : 82;
  NODES.forEach(([id, photo, key], i) => {
    const rr = { x: x + i * (nw + gap), y, w: nw, h: nh };
    const active = id === s.ob;
    if (i) {
      v.g.fillStyle = withAlpha(v.th.text, 0.5);
      v.g.fillRect(rr.x - gap + 1, y + nh / 2 - 9, gap - 2, 2);
    }
    box(v, rr, { fill: active ? withAlpha(v.th.series[3]!, 0.22) : undefined, stroke: active ? v.th.series[3]! : undefined, width: active ? 2.5 : 1 });
    drawTile(v, { x: rr.x + 4, y: rr.y + 4, w: nw - 8, h: nh - 24 }, photo);
    fitted(v, v.tr(key), rr.x + nw / 2, rr.y + nh - 10, nw - 4, { size: 12.5, weight: active ? 700 : 400, align: 'center', base: 'middle' });
    if (id !== 'laptop') v.hit(`ob-${id}`, rr, v.tr(`obs_${id}`));
  });
  y += nh + 8;

  /* Tabelle */
  text(v, v.tr('sTableHead', { p: s.pr }), x, y + 12, { size: 13, weight: 700 });
  y += 18;
  const cols = [{ title: v.tr('sItem'), share: v.compact ? 1.75 : 2, align: 'left' as const }, ...OBSERVERS.map((o) => ({ title: v.tr(o), share: 1 }))];
  const rows: Cell[][] = seeRows(v, s).map((row, i) =>
    row.map((cell, j): Cell => {
      if (!j) return { s: cell, weight: 700 };
      const o = OBSERVERS[j - 1]!;
      const val = visibility(s.pr, o, ITEMS[i]!);
      const col = val === 'no' ? v.th.series[2]! : val === 'mostly' ? v.th.series[3]! : v.th.series[1]!;
      return { s: cell, fill: s.hidden ? undefined : withAlpha(col, o === s.ob ? 0.28 : 0.1), weight: o === s.ob ? 700 : 400 };
    }),
  );
  const tw = v.compact ? w : Math.min(w, 560);
  const th = table(v, x, y, tw, cols, rows, v.compact ? 21 : 22);
  y += th + 8;

  /* Sicht der gewählten Stelle */
  const lines = seenLines(v, s);
  const msg = seeMessage(v, s);
  // Knappe Höhe auf breiter Bühne: die Angaben in zwei Spalten, damit Kasten und Meldung passen
  const two = !v.compact && w - tw <= 160 && y + 26 + lines.length * 18 + 6 + 54 > bottom;
  const perCol = two ? Math.ceil(lines.length / 2) : lines.length;
  // links die langen Werte (Adressen), deshalb breiter
  const colW = (i: number) => (!two ? tw : i < perCol ? tw * 0.6 : tw * 0.4);
  const bh = 26 + perCol * 18 + 6;
  box(v, { x, y, w: tw, h: bh }, { radius: 8 });
  fitted(v, v.tr('seen', { o: v.tr(`obs_${s.ob}`) }), x + 10, y + 16, tw - 20, { size: 13, weight: 700 });
  lines.forEach(([k, val], i) => {
    const yy = y + 36 + (i % perCol) * 18;
    const cw = colW(i);
    const cx = x + (i < perCol ? 0 : colW(0));
    const at = v.compact ? 0.33 : two && i < perCol ? 0.3 : two ? 0.5 : 0.42;
    fitted(v, k, cx + 10, yy, cw * at - 14, { size: 12.5, color: v.th.muted });
    fitted(v, val, cx + cw * at, yy, cw * (1 - at) - 6, { size: 12.5, mono: true });
  });
  y += bh + 8;
  if (w - tw > 160) {
    const rx = x + tw + 12;
    const used = banner(v, rx, y - bh - 8 - th - 8, w - tw - 12, msg.text, msg.tone);
    const ty = y - bh - th - 16 + used + 8;
    drawTiles(v, { x: rx, y: ty, w: w - tw - 12, h: bottom - ty }, ['schloss', 'postkarte'], 120);
  } else {
    y += banner(v, x, y, w, msg.text, msg.tone) + 6;
  }
  if (bottom - y > 56) drawTiles(v, { x, y, w, h: bottom - y }, ['schloss', 'postkarte', 'briefkasten'], 180);
}
