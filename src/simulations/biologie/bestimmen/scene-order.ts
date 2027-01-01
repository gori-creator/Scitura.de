/** Ansichten „Nach was ordnen?“ und „Vom Reich zur Art“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, fit, frame, label, loc, measure, paragraph, plate, type PanelView } from '../../../sim-core/bio';
import { picture } from './leaves';
import { BEINGS, CRITERIA, GROUPS, KINDS_OF, RANKS, shared, SYSTEM, type Criterion, type Kind } from './model';
import { CRIT, GROUP_NAMES, NAMES, RANK_NAMES, TAXA } from './names';

interface Box {
  id: string;
  who: readonly string[];
  cols: number;
  r: Rect;
}
/** Gruppen in Zeilen setzen, Bilder so groß wie möglich */
function pack(v: PanelView, r: Rect, list: readonly { id: string; who: readonly string[] }[], gap: number): { boxes: Box[]; s: number } {
  for (let s = 130; ; s -= 2) {
    const boxes: Box[] = [];
    let x = r.x;
    let y = r.y;
    let h = 0;
    for (const q of list) {
      const max = Math.max(1, Math.floor((r.w - 12) / s));
      const cols = Math.min(max, q.who.length <= 3 ? q.who.length : Math.ceil(q.who.length / 2));
      const w = Math.max(cols * s + 12, measure(v, loc(v, GROUP_NAMES[q.id]!), 14, 700) + 22);
      const bh = Math.ceil(q.who.length / cols) * s + 34;
      if (x > r.x && x + w > r.x + r.w + 0.5) {
        x = r.x;
        y += h + gap;
        h = 0;
      }
      boxes.push({ ...q, cols, r: { x, y, w, h: bh } });
      x += w + gap;
      h = Math.max(h, bh);
    }
    if (y + h > r.y + r.h && s > 26) continue;
    // Reihen auf gleiche Höhe und volle Breite ziehen, Rest oben und unten verteilen
    const rows = [...new Set(boxes.map((b) => b.r.y))];
    const off = Math.min(14, (r.y + r.h - y - h) / (rows.length + 1));
    rows.forEach((yy, i) => {
      const row = boxes.filter((b) => b.r.y === yy);
      const tall = Math.max(...row.map((b) => b.r.h));
      const free = r.x + r.w - Math.max(...row.map((b) => b.r.x + b.r.w));
      row.forEach((b, k) => {
        b.r = { x: b.r.x + (free * k) / row.length, y: yy + off * (i + 1), w: b.r.w + free / row.length, h: tall };
      });
    });
    return { boxes, s };
  }
}

export function drawOrder(v: PanelView, r: Rect, c: Criterion): void {
  const g = v.g;
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const cols = f.narrow ? 3 : 5;
  const cw = (W - (cols - 1) * 8) / cols;
  CRITERIA.forEach((k, i) => {
    const q: Rect = { x: r.x + f.pad + (i % cols) * (cw + 8), y: r.y + f.pad + Math.floor(i / cols) * 39, w: cw, h: 33 };
    chip(v, q, loc(v, CRIT[k].name), k === c, v.th.series[0]!, 13.5);
    v.hit(`nach-${k}`, q, loc(v, CRIT[k].name));
  });
  const top = r.y + f.pad + (f.narrow ? 78 : 39) + 6;
  const th = f.narrow ? 92 : 62;
  const area: Rect = { x: r.x + f.pad, y: top, w: W, h: r.y + r.h - f.pad - th - 8 - top };
  // verdeckt liegen alle in einem Haufen, die Gruppen sind selbst zu finden
  const list = v.hide ? [{ id: 'alle', who: BEINGS }] : GROUPS[c];
  const { boxes, s } = v.hide ? pile(area) : pack(v, area, list, 8);
  boxes.forEach((b, i) => {
    const col = v.th.series[i % 5]!;
    roundRect(g, b.r.x, b.r.y, b.r.w, b.r.h, 14);
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
    g.fill();
    g.strokeStyle = withAlpha(col, 0.6);
    g.lineWidth = 1.5;
    g.stroke();
    const name = v.hide ? T(v, 'Bilde selbst Gruppen', 'Form groups yourself') : loc(v, GROUP_NAMES[b.id]!);
    label(v, name, b.r.x + b.r.w / 2, b.r.y + 17, { size: 14, weight: 700, align: 'center' });
    const rows = Math.ceil(b.who.length / b.cols);
    const gapX = (b.r.w - b.cols * s) / (b.cols + 1);
    const gapY = (b.r.h - 32 - rows * s) / (rows + 1);
    b.who.forEach((w, k) => {
      const inRow = Math.min(b.cols, b.who.length - Math.floor(k / b.cols) * b.cols);
      const shift = ((b.cols - inRow) * (s + gapX)) / 2;
      picture(v, { x: b.r.x + gapX + shift + (k % b.cols) * (s + gapX) + 4, y: b.r.y + 30 + gapY + Math.floor(k / b.cols) * (s + gapY) + 3, w: s - 8, h: s - 6 }, w);
    });
  });
  const t: Rect = { x: r.x + f.pad, y: r.y + r.h - f.pad - th, w: W, h: th };
  card(v, t);
  paragraph(v, v.hide ? T(v, 'Ordne die Tiere nach dem gewählten Merkmal. Welche Gruppen entstehen? Zeigen sie Verwandtschaft?', 'Sort the animals by the chosen feature. Which groups appear? Do they show relationship?') : loc(v, CRIT[c].text), t.x + 14, t.y + 10, t.w - 28, { size: 14, maxH: th - 14 });
}
function pile(r: Rect): { boxes: Box[]; s: number } {
  let cols = 4;
  let s = 0;
  for (const c of [3, 4, 6]) {
    const q = Math.min((r.w - 12) / c, (r.h - 36) / Math.ceil(BEINGS.length / c));
    if (q > s) [s, cols] = [q, c];
  }
  return { boxes: [{ id: 'alle', who: BEINGS, cols, r }], s: Math.min(130, s) };
}

export function drawRanks(v: PanelView, r: Rect, a: Kind, b: Kind): void {
  const g = v.g;
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const n = KINDS_OF.length;
  const cw = (W - (n - 1) * 5) / n;
  const ch = f.narrow ? 44 : 66;
  KINDS_OF.forEach((k, i) => {
    const q: Rect = { x: r.x + f.pad + i * (cw + 5), y: r.y + f.pad, w: cw, h: ch };
    chip(v, q, '', k === b, v.th.series[3]!);
    picture(v, { x: q.x + 3, y: q.y + 4, w: q.w - 6, h: q.h - 8 }, k);
    v.hit(`art-${k}`, q, loc(v, NAMES[k]));
  });
  const c: Rect = { x: r.x + f.pad, y: r.y + f.pad + ch + 8, w: W, h: r.h - 2 * f.pad - ch - 8 };
  const acc = v.th.series[2]!;
  card(v, c, acc);
  const m = shared(a, b);
  const last = m ? loc(v, TAXA[SYSTEM[a][m - 1]!]!) : '';
  const rank = m ? loc(v, RANK_NAMES[RANKS[m - 1]!]) : '';
  const title = v.hide
    ? T(v, 'Bis zu welcher Stufe gehören beide zusammen?', 'Down to which level do both belong together?')
    : a === b
      ? T(v, 'Zweimal dieselbe Art', 'The same species twice')
      : m
        ? T(v, `Gemeinsam bis: ${rank} ${last}`, `Shared down to: ${rank} ${last}`)
        : T(v, 'Keine gemeinsame Stufe: Tier und Pflanze', 'No shared level: animal and plant');
  const y0 = cardTitle(v, c, title, acc, v.hide ? T(v, 'Bis wohin gemeinsam?', 'Shared down to where?') : undefined);
  const lw = f.narrow ? 66 : 110;
  const x = c.x + 14 + lw;
  const w = (c.x + c.w - 14 - x - 10) / 2;
  const ph = f.narrow ? 78 : Math.min(112, (c.h - 60) * 0.28);
  for (const [i, k] of [a, b].entries()) {
    const q: Rect = { x: x + i * (w + 10), y: y0, w, h: ph };
    picture(v, { ...q, h: ph - 22 }, k);
    const t = loc(v, NAMES[k]);
    label(v, t, q.x + w / 2, q.y + ph - 9, { size: fit(v, t, 14.5, w, 700), weight: 700, align: 'center' });
  }
  const y = y0 + ph + 4;
  const rh = Math.min(50, (c.y + c.h - 8 - y) / 7);
  RANKS.forEach((k, i) => {
    const yy = y + i * rh;
    label(v, loc(v, RANK_NAMES[k]), c.x + 14, yy + rh / 2, { size: 13.5, weight: 600, color: v.th.muted });
    const names = [a, b].map((q) => loc(v, TAXA[SYSTEM[q][i]!]!));
    const same = !v.hide && i < m;
    const size = f.narrow ? 13 : 14;
    if (same) plate(v, { x, y: yy + 2, w: 2 * w + 10, h: rh - 5 }, names[0]!, acc, size, true);
    else for (const j of [0, 1]) plate(v, { x: x + j * (w + 10), y: yy + 2, w, h: rh - 5 }, v.hide && j === 1 ? '?' : names[j]!, v.th.series[j ? 3 : 0]!, size);
  });
  // Verbindung zwischen den Stufen
  g.strokeStyle = withAlpha(v.th.text, 0.15);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - 6, y + 4);
  g.lineTo(x - 6, y + 7 * rh - 6);
  g.stroke();
}
