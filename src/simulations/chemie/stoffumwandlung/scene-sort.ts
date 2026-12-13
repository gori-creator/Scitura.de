/**
 * Ansicht „Sortieren“: zwölf Alltagskarten in zwei Körbe legen – „neuer
 * Stoff“ oder „gleicher Stoff“. Karte antippen, dann Korb antippen (kein
 * Ziehen nötig, auch mit der Tastatur). „Prüfen“ zeigt Häkchen und die
 * Begründung zur gewählten Karte.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, T, wrap, type View } from './common';
import { cardIcon } from './devices';
import { CARDS, sortScore } from './model';

export interface SortState {
  placed: ('0' | 'n' | 'g')[];
  /** gewählte Karte (Index) oder −1 */
  sel: number;
  checked: boolean;
  warn: boolean;
}

export function drawSortView(v: View, r: Rect, s: SortState): void {
  const pad = 10;
  const narrow = r.w < 560;
  const open = s.placed.map((c, i) => (c === '0' ? i : -1)).filter((i) => i >= 0);
  if (!narrow) {
    const lw = Math.round((r.w - 3 * pad) * 0.5);
    const left: Rect = { x: pad, y: pad, w: lw, h: r.h - 2 * pad };
    const right: Rect = { x: 2 * pad + lw, y: pad, w: r.w - 3 * pad - lw, h: r.h - 2 * pad };
    drawPile(v, left, s, open);
    const infoH = Math.round(Math.min(150, right.h * 0.3));
    const bh = (right.h - infoH - 2 * pad) / 2;
    drawBasket(v, { x: right.x, y: right.y, w: right.w, h: bh }, 'n', s);
    drawBasket(v, { x: right.x, y: right.y + bh + pad, w: right.w, h: bh }, 'g', s);
    drawInfo(v, { x: right.x, y: right.y + 2 * (bh + pad), w: right.w, h: infoH }, s);
    return;
  }
  const pileH = Math.round((r.h - 4 * pad) * 0.42);
  const pile: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: pileH };
  drawPile(v, pile, s, open);
  const by = pad + pileH + pad;
  const infoH = Math.round((r.h - 4 * pad) * 0.2);
  const bh = r.h - by - infoH - 2 * pad;
  const bw = (r.w - 3 * pad) / 2;
  drawBasket(v, { x: pad, y: by, w: bw, h: bh }, 'n', s);
  drawBasket(v, { x: 2 * pad + bw, y: by, w: bw, h: bh }, 'g', s);
  drawInfo(v, { x: pad, y: by + bh + pad, w: r.w - 2 * pad, h: infoH }, s);
}

/** Stapel der noch nicht sortierten Karten */
function drawPile(v: View, r: Rect, s: SortState, open: number[]): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, `Karten (${open.length} übrig)`, `Cards (${open.length} left)`), accent, T(v, 'Karten', 'Cards'));
  const area: Rect = { x: r.x + 10, y: y0 + 2, w: r.w - 20, h: r.y + r.h - y0 - 12 };
  if (open.length === 0) {
    paragraph(v, T(v, 'Alle Karten liegen in den Körben. Tippe „Prüfen“. Eine Karte im Korb antippen holt sie zurück.', 'All cards are in the baskets. Tap “Check”. Tapping a card in a basket takes it back.'), area.x, area.y + 6, area.w, { size: 14, color: v.th.muted });
    return;
  }
  const cols = area.w >= 420 ? 3 : area.w >= 300 ? 3 : 2;
  const rows = Math.ceil(CARDS.length / cols);
  const gap = 6;
  const cw = (area.w - (cols - 1) * gap) / cols;
  const ch = Math.min(84, (area.h - (rows - 1) * gap) / rows);
  // Karten behalten ihren festen Platz, damit nichts springt
  CARDS.forEach((c, i) => {
    if (s.placed[i] !== '0') return;
    const x = area.x + (i % cols) * (cw + gap);
    const y = area.y + Math.floor(i / cols) * (ch + gap);
    drawCard(v, { x, y, w: cw, h: ch }, i, s.sel === i, null);
  });
}

/** Eine Karte mit Bildzeichen und Name */
function drawCard(v: View, r: Rect, i: number, sel: boolean, mark: boolean | null): void {
  const g = v.g;
  const c = CARDS[i]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = sel ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
  g.fill();
  g.strokeStyle = sel ? v.th.series[0]! : mark === null ? withAlpha(v.th.text, 0.18) : mark ? v.th.series[2]! : v.th.series[1]!;
  g.lineWidth = sel || mark !== null ? 2.2 : 1;
  g.stroke();
  g.restore();
  const name = loc(v, c.name);
  let icon = Math.min(r.h - 30, r.w * 0.45, 44);
  const textW = r.w - 10;
  let size = 12.5;
  while (size > 11 && measure(v, name, size, 600) > textW * 2) size -= 0.5;
  const lines = wrap(v, name, textW, size, 600).slice(0, 2);
  const textH = lines.length * size * 1.2;
  icon = Math.min(icon, r.h - textH - 14);
  if (icon > 14 && r.h - textH > 24) cardIcon(v, c, r.x + r.w / 2, r.y + 6 + icon / 2, icon);
  const ty = icon > 14 && r.h - textH > 24 ? r.y + r.h - 6 - textH + size * 0.6 : r.y + r.h / 2 - textH / 2 + size * 0.6;
  lines.forEach((ln, k) => label(v, ln, r.x + r.w / 2, ty + k * size * 1.2, { size, align: 'center', weight: 600 }));
  if (mark !== null) {
    g.save();
    g.beginPath();
    g.arc(r.x + r.w - 10, r.y + 10, 8, 0, Math.PI * 2);
    g.fillStyle = mark ? v.th.series[2]! : v.th.series[1]!;
    g.fill();
    g.restore();
    label(v, mark ? '✓' : '✗', r.x + r.w - 10, r.y + 10.5, { size: 10.5, align: 'center', weight: 700, color: '#ffffff' });
  }
  v.hit(`card:${i}`, r, name);
}

/** Korb „neuer Stoff“ bzw. „gleicher Stoff“ mit den abgelegten Karten als kleine Schilder */
function drawBasket(v: View, r: Rect, which: 'n' | 'g', s: SortState): void {
  const g = v.g;
  const accent = which === 'n' ? v.th.series[4]! : v.th.series[2]!;
  const title = which === 'n' ? T(v, 'Neuer Stoff (Reaktion)', 'New substance (reaction)') : T(v, 'Gleicher Stoff', 'Same substance');
  card(v, r, accent);
  const y0 = cardTitle(v, r, title, accent, which === 'n' ? T(v, 'Neuer Stoff', 'New') : T(v, 'Gleicher Stoff', 'Same'));
  // ganze Karte ist Ablagefläche, wenn eine Karte gewählt ist
  const ready = s.sel >= 0;
  if (ready) {
    g.save();
    roundRect(g, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10);
    g.setLineDash([6, 5]);
    g.strokeStyle = withAlpha(accent, 0.8);
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
  v.hit(`basket:${which}`, r, title);
  const items = s.placed.map((c, i) => (c === which ? i : -1)).filter((i) => i >= 0);
  const x0 = r.x + 10;
  const w = r.w - 20;
  let x = x0;
  let y = y0 + 2;
  const chipH = 26;
  for (const i of items) {
    const full = loc(v, CARDS[i]!.name);
    const pad = 22 + (s.checked ? 18 : 0);
    let name = full;
    let size = 12.5;
    // zu breit: erst kleinere Schrift, dann Wörter von hinten kürzen (ganzer Name bleibt Hit-Beschriftung)
    while (size > 10 && measure(v, name, size, 600) + pad > w) size -= 0.5;
    let words = full.split(' ');
    while (measure(v, name, size, 600) + pad > w && words.length > 1) {
      words = words.slice(0, -1);
      name = words.join(' ') + ' …';
    }
    while (measure(v, name, size, 600) + pad > w && name.length > 2) name = name.replace(/ ?…$/, '').slice(0, -1) + '…';
    const cw = Math.min(w, measure(v, name, size, 600) + pad);
    if (x + cw > x0 + w && x > x0) {
      x = x0;
      y += chipH + 5;
    }
    if (y + chipH > r.y + r.h - 6) {
      label(v, '…', x + 6, y + chipH / 2, { size: 14, color: v.th.muted });
      break;
    }
    const ok = (which === 'n') === (CARDS[i]!.kind === 'neu');
    const chip: Rect = { x, y, w: cw, h: chipH };
    g.save();
    roundRect(g, chip.x, chip.y, chip.w, chip.h, 13);
    g.fillStyle = s.sel === i ? withAlpha(v.th.series[0]!, 0.2) : withAlpha(accent, v.th.dark ? 0.2 : 0.1);
    g.fill();
    g.strokeStyle = s.sel === i ? v.th.series[0]! : s.checked ? (ok ? v.th.series[2]! : v.th.series[1]!) : withAlpha(accent, 0.6);
    g.lineWidth = s.sel === i || s.checked ? 2 : 1;
    g.stroke();
    g.restore();
    label(v, name, chip.x + 11, chip.y + chipH / 2, { size, weight: 600 });
    if (s.checked) label(v, ok ? '✓' : '✗', chip.x + chip.w - 13, chip.y + chipH / 2, { size: 13, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    v.hit(`card:${i}`, chip, full);
    x += cw + 6;
  }
  if (items.length === 0) label(v, ready ? T(v, 'Hier ablegen', 'Drop here') : T(v, 'noch leer', 'still empty'), r.x + r.w / 2, (y0 + r.y + r.h) / 2, { size: 13, align: 'center', color: v.th.muted });
}

/** Hinweis- und Begründungsfeld */
function drawInfo(v: View, r: Rect, s: SortState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const sc = sortScore(s.placed);
  const x0 = r.x + 14;
  const w = r.w - 28;
  let y = r.y + 12;
  const bottom = r.y + r.h - 8;
  let head: string;
  let color: string | undefined;
  if (s.checked && sc.placed > 0) {
    head = T(v, `${sc.right} von ${sc.placed} richtig`, `${sc.right} of ${sc.placed} right`);
    color = sc.wrong === 0 ? v.th.series[2] : v.th.series[1];
  } else if (s.sel >= 0) {
    head = T(v, 'Jetzt einen Korb antippen.', 'Now tap a basket.');
  } else {
    head = T(v, 'Karte antippen, dann einen Korb.', 'Tap a card, then a basket.');
  }
  label(v, head, x0, y + 6, { size: 14.5, weight: 700, color: s.warn ? v.th.series[1] : color });
  y += 22;
  let text = '';
  if (s.sel >= 0 && s.checked && s.placed[s.sel] !== '0') {
    const c = CARDS[s.sel]!;
    text = `${loc(v, c.name)}: ${loc(v, c.why)}`;
  } else if (s.checked && sc.placed > 0) {
    text = sc.wrong === 0 ? (sc.placed === CARDS.length ? T(v, 'Alle richtig! Merke: Ein neuer Stoff hat neue Eigenschaften.', 'All right! Remember: a new substance has new properties.') : T(v, 'Bisher alles richtig. Sortiere die übrigen Karten.', 'All right so far. Sort the remaining cards.')) : T(v, 'Tippe eine Karte mit ✗ an: Die Begründung erscheint hier. Dann in den anderen Korb legen.', 'Tap a card with ✗: the reason appears here. Then put it in the other basket.');
  } else {
    text = T(v, 'Frage dich: Hat der Stoff nachher neue Eigenschaften? Lässt er sich leicht zurückholen?', 'Ask yourself: does the substance have new properties afterwards? Can it easily be got back?');
  }
  if (y < bottom - 12) paragraph(v, text, x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
}
