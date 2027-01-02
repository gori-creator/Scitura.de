/** Ansicht „Mahlzeit“: Lebensmittel auf den Teller legen, Nährstoffe und Gruppen verfolgen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, fit, frame, label, loc, measure, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { drawFood, plateDisc, table, thumbFood } from './draw';
import { chosen, FOOD, FOODS, GROUP, GROUPS, meal, missing, PLATE_CM, plateFull, type FoodId, type Nutrients } from './model';

/** Plätze auf dem Teller in cm ab der Mitte */
const PLACES: readonly (readonly (readonly [number, number])[])[] = [
  [],
  [[0, 0]],
  [[-7, 0], [7, 0]],
  [[-7, -5], [7, -5], [0, 7]],
  [[-7, -6.5], [7, -6.5], [-7, 6.5], [7, 6.5]],
  [[-8, -6], [8, -6], [0, 0], [-7, 8], [7, 8]],
  [[-7.5, -8.5], [7.5, -8.5], [-8, 0.5], [8, 0.5], [-6.5, 9], [6.5, 9]],
];

export const NUTRIENT_BARS: readonly { key: keyof Nutrients; de: string; en: string; series: number }[] = [
  { key: 'kh', de: 'Kohlenhydrate', en: 'carbs', series: 1 },
  { key: 'fett', de: 'Fett', en: 'fat', series: 3 },
  { key: 'eiweiss', de: 'Eiweiß', en: 'protein', series: 4 },
  { key: 'ballast', de: 'Ballaststoffe', en: 'fibre', series: 2 },
];

function drawPlate(v: PanelView, m: Rect, list: readonly FoodId[]): void {
  const g = v.g;
  table(v, m);
  const items = list.filter((f) => f !== 'wasser');
  const water = list.includes('wasser');
  // rechts neben dem Teller bleibt Platz für ein Glas (9 cm)
  const k = Math.min((m.w - 10) / (PLATE_CM + 9.5), (m.h - 10) / (PLATE_CM + 1));
  const cx = m.x + (m.w - 9.5 * k) / 2;
  const cy = m.y + m.h / 2;
  plateDisc(v, cx, cy, (PLATE_CM / 2) * k);
  const places = PLACES[items.length]!;
  items
    .map((f, i) => ({ f, at: places[i]! }))
    .sort((a, b) => a.at[1] - b.at[1])
    .forEach(({ f, at }) => {
      const x = cx + at[0] * k;
      const y = cy + at[1] * k;
      const w = FOOD[f].cm * k;
      drawFood(v, f, x, y, w);
      v.hit(`weg-${f}`, { x: x - w * 0.4, y: y - Math.min(w, 9 * k) / 2, w: w * 0.8, h: Math.min(w, 9 * k) }, T(v, `${FOOD[f].name.de} vom Teller nehmen`, `Take ${FOOD[f].name.en} off the plate`));
    });
  if (!items.length)
    [T(v, 'Tippe', 'Tap'), T(v, 'Lebensmittel an.', 'some food.')].forEach((s, i) => label(v, s, cx, cy - 9 + i * 19, { size: fit(v, s, 14, 20 * k), align: 'center', color: '#4a5568' }));
  if (water) {
    const x = cx + (PLATE_CM / 2 + 4.8) * k;
    drawFood(v, 'wasser', x, cy - 5 * k, FOOD.wasser.cm * k);
    v.hit('weg-wasser', { x: x - 4 * k, y: cy - 11 * k, w: 8 * k, h: 12 * k }, T(v, 'Wasserglas wegnehmen', 'Take away the glass of water'));
  }
  // Maßstab
  const bx = m.x + m.w - 10 * k - 8;
  const by = m.y + m.h - 10;
  g.strokeStyle = v.th.dark ? '#ecdfc8' : '#4a3418';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(bx, by - 4);
  g.lineTo(bx, by);
  g.lineTo(bx + 10 * k, by);
  g.lineTo(bx + 10 * k, by - 4);
  g.stroke();
  label(v, '10 cm', bx + 5 * k, by - 9, { size: 11, align: 'center', color: v.th.dark ? '#ecdfc8' : '#4a3418' });
}

/** Stapel der Nährstoffe als Balken, darunter die Werte */
function drawStack(v: PanelView, x: number, y: number, w: number, n: Nutrients): number {
  const g = v.g;
  label(v, T(v, 'Nährstoffe auf dem Teller', 'Nutrients on the plate'), x, y + 7, { size: 13, weight: 650 });
  const total = NUTRIENT_BARS.reduce((a, b) => a + n[b.key], 0);
  const full = Math.max(150, total);
  roundRect(g, x, y + 17, w, 16, 8);
  g.fillStyle = withAlpha(v.th.text, 0.09);
  g.fill();
  g.save();
  roundRect(g, x, y + 17, w, 16, 8);
  g.clip();
  let cx = x;
  for (const b of NUTRIENT_BARS) {
    const bw = (n[b.key] / full) * w;
    g.fillStyle = v.th.series[b.series]!;
    g.fillRect(cx, y + 17, bw, 16);
    cx += bw;
  }
  g.restore();
  const col = w / 2;
  NUTRIENT_BARS.forEach((b, i) => {
    const lx = x + (i % 2) * col;
    const ly = y + 45 + Math.floor(i / 2) * 18;
    g.fillStyle = v.th.series[b.series]!;
    roundRect(g, lx, ly - 5, 10, 10, 3);
    g.fill();
    const s = `${v.lang === 'de' ? b.de : b.en}: ${v.fmt.num(Math.round(n[b.key]))} g`;
    label(v, s, lx + 15, ly, { size: fit(v, s, 13, col - 18) });
  });
  return 72;
}

export function drawMeal(v: PanelView, r: Rect, text: string): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.6, 0.57);
  const list = chosen(text);
  const accent = v.th.series[2]!;
  card(v, p, accent);
  const top = cardTitle(v, p, T(v, 'Dein Teller', 'Your plate'), accent);
  const bottom = f.narrow ? 150 : 162;
  const m: Rect = { x: p.x + 10, y: top, w: p.w - 20, h: p.y + p.h - bottom - top };
  drawPlate(v, m, list);
  const info: Rect = { x: p.x + 12, y: m.y + m.h + 8, w: p.w - 24, h: bottom - 16 };
  if (v.hide) {
    veil(v, info, T(v, 'Welche Nährstoffe? Was fehlt?', 'Which nutrients? What is missing?'));
  } else {
    let y = info.y + drawStack(v, info.x, info.y, info.w, meal(list));
    // Gruppen als Häkchen
    const miss = missing(list);
    const cols = 2;
    const gw = info.w / cols;
    const size = 12;
    GROUPS.forEach((grp, i) => {
      const ok = !miss.includes(grp);
      const gx = info.x + (i % cols) * gw;
      const gy = y + 6 + Math.floor(i / cols) * 16;
      const s = `${ok ? '✓' : '○'} ${loc(v, GROUP[grp].name)}`;
      label(v, s, gx, gy, { size: fit(v, s, size, gw - 4), color: ok ? v.th.text : v.th.muted, weight: ok ? 650 : 400 });
    });
    y += 36;
    const msg = !list.length ? T(v, 'Noch ist der Teller leer.', 'The plate is still empty.') : miss.length ? loc(v, GROUP[miss[0]!].missing) : T(v, 'Alle vier Gruppen sind dabei.', 'All four groups are there.');
    paragraph(v, plateFull(list) ? `${T(v, 'Der Teller ist voll.', 'The plate is full.')} ${msg}` : msg, info.x, y, info.w, { size: 13, maxH: info.y + info.h - y + 6 });
  }

  card(v, q);
  const y1 = cardTitle(v, q, T(v, 'Lebensmittel', 'Food'), undefined);
  const note = f.narrow ? T(v, 'Antippen zum Wählen', 'Tap to choose') : T(v, 'Antippen: dazulegen oder wegnehmen', 'Tap to add or remove');
  if (!f.narrow) label(v, note, q.x + 14, y1, { size: fit(v, note, 12, q.w - 28), color: v.th.muted });
  else {
    const room = q.w - 28 - measure(v, T(v, 'Lebensmittel', 'Food'), 15, 650) - 10;
    label(v, note, q.x + q.w - 14, q.y + 22.5, { size: fit(v, note, 12, room), color: v.th.muted, align: 'right' });
  }
  const cols = f.narrow ? 5 : 4;
  const rows = Math.ceil(FOODS.length / cols);
  const gy = y1 + (f.narrow ? -2 : 14);
  const gap = f.narrow ? 4 : 6;
  const tw = (q.w - 16 - (cols - 1) * gap) / cols;
  const th = (q.y + q.h - 8 - gy - (rows - 1) * gap) / rows;
  FOODS.forEach((id, i) => {
    const t: Rect = { x: q.x + 8 + (i % cols) * (tw + gap), y: gy + Math.floor(i / cols) * (th + gap), w: tw, h: th };
    const on = list.includes(id);
    roundRect(g, t.x, t.y, t.w, t.h, 9);
    g.fillStyle = on ? withAlpha(accent, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.045);
    g.fill();
    g.strokeStyle = on ? accent : withAlpha(v.th.text, 0.14);
    g.lineWidth = on ? 2.2 : 1;
    g.stroke();
    const s = loc(v, FOOD[id].short);
    const pic = Math.min(t.w - 6, t.h - 15);
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 9);
    g.clip();
    thumbFood(v, id, t.x + t.w / 2, t.y + 2 + pic / 2, pic);
    g.restore();
    label(v, s, t.x + t.w / 2, t.y + t.h - 8, { size: fit(v, s, 12, t.w - 4), align: 'center', weight: on ? 650 : 400 });
    v.hit(`food-${id}`, t, loc(v, FOOD[id].name));
  });
}
