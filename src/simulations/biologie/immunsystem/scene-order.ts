/** „Schritte ordnen“: Karten der Reihe nach antippen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { cellColor, drawAntibody, drawCell, drawVirus } from './cells';
import { antigen, CARDS, type CardId } from './model';

export interface OrderState {
  cards: readonly CardId[];
  /** Karte je Nummer; null = Nummer ist frei */
  picked: readonly (CardId | null)[];
  /** geprüft? */
  checked: boolean;
}

function icon(v: PanelView, id: CardId, x: number, y: number, r: number): void {
  const ag = antigen(1);
  if (id === 'eindringen') drawVirus(v, x, y, r * 0.55, ag);
  else if (id === 'fressen') {
    drawCell(v, 'fress', x, y, r * 0.95);
    drawVirus(v, x + r * 0.55, y + r * 0.2, r * 0.22, ag);
  } else if (id === 'zeigen') drawCell(v, 'fress', x, y + r * 0.12, r * 0.85, { shows: ag });
  else if (id === 'erkennen') drawCell(v, 'helfer', x, y, r * 0.75);
  else if (id === 'teilen') {
    drawCell(v, 'bzelle', x - r * 0.45, y, r * 0.45, { receptor: ag });
    drawCell(v, 'bzelle', x + r * 0.45, y, r * 0.45, { receptor: ag });
  } else if (id === 'bilden') {
    drawCell(v, 'plasma', x - r * 0.15, y, r * 0.68);
    drawAntibody(v, x + r * 0.85, y - r * 0.35, r * 0.8, 0.5, ag);
  } else drawCell(v, 'memory', x, y, r * 0.65, { receptor: ag });
}

export function drawOrder(v: PanelView, r: Rect, s: OrderState): void {
  const f = frame(r);
  const { pad, inner } = f;
  const all: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const g = v.g;
  const done = s.checked && CARDS.every((id, i) => id === s.picked[i]);
  const right = s.picked.filter((id, i) => id === CARDS[i]).length;
  const accent = s.checked ? (done ? v.th.series[2]! : v.th.series[1]!) : cellColor(v, 'antikoerper');
  card(v, all, accent);
  let y = cardTitle(v, all, v.tr('orderTitle'), accent, v.tr('orderShort'));
  const x = all.x + inner;
  const w = all.w - 2 * inner;
  const text = s.checked ? (done ? v.tr('orderOk') : v.tr('orderNo', { n: right })) : v.tr('orderHow');
  y += paragraph(v, text, x, y, w, { size: 13.5, color: s.checked ? accent : undefined, maxH: 40 }) + 8;
  const cols = f.narrow ? 1 : 2;
  const rows = Math.ceil(s.cards.length / cols);
  const gap = f.narrow ? 6 : 10;
  const cw = (w - (cols - 1) * gap) / cols;
  const ch = Math.min(86, (all.y + all.h - y - 10 - (rows - 1) * gap) / rows);
  // gelöst: in der richtigen Reihenfolge zeigen
  const list = done ? CARDS : s.cards;
  list.forEach((id, i) => {
    const b: Rect = { x: x + Math.floor(i / rows) * (cw + gap), y: y + (i % rows) * (ch + gap), w: cw, h: ch };
    const at = s.picked.indexOf(id);
    const on = at >= 0;
    const ok = CARDS[at] === id;
    const c = !on ? v.th.muted : s.checked ? v.th.series[ok ? 2 : 1]! : cellColor(v, 'antikoerper');
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.fillStyle = withAlpha(c, on ? 0.16 : 0.07);
    g.fill();
    g.strokeStyle = withAlpha(c, on ? 0.9 : 0.35);
    g.lineWidth = on ? 1.8 : 1;
    g.stroke();
    const cy = b.y + b.h / 2;
    g.beginPath();
    g.arc(b.x + 22, cy, 13, 0, Math.PI * 2);
    g.fillStyle = on ? c : withAlpha(v.th.text, 0.08);
    g.fill();
    if (on) label(v, String(at + 1), b.x + 22, cy + 0.5, { size: 14, weight: 750, align: 'center', color: v.th.dark ? '#0f1620' : '#ffffff' });
    icon(v, id, b.x + 66, cy, Math.min(25, ch * 0.4));
    const tx = b.x + 102;
    const tw = b.x + b.w - tx - 8;
    const h = paragraph(v, v.tr(`ca_${id}`), tx, 0, tw, { size: 13.5, draw: false, maxH: b.h - 4 });
    paragraph(v, v.tr(`ca_${id}`), tx, cy - h / 2, tw, { size: 13.5, maxH: b.h - 4 });
    if (!done) v.hit(`o_${id}`, b, v.tr(`ca_${id}`));
  });
}
