/**
 * Ansicht „Lebensmittel-Detektiv“: ein Lebensmittel (oder eine unbekannte
 * Probe) nacheinander mit allen drei Proben untersuchen. Die Ergebnistabelle
 * füllt sich; am Ende Vergleich mit der Nährwerttabelle der Verpackung bzw.
 * Raten, welches Lebensmittel es war.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bigButton, cap, card, cardTitle, clipTo, label, loc, measure, paragraph, type View } from './common';
import { drawFood, drawTiles } from './food-draw';
import { dropColor, DROP_T, FOOD, levelSign, mysteryChoices, spot, STRIP_COLORS, STRIP_WAIT, stripColor, TEST_KINDS, testLevel, TILES, type FoodId, type TestKind } from './model';
import { paperWithSpot } from './scene-fat';
import { stripAt } from './scene-sugar';
import { levelColor } from './scene-test';

const T = (v: View, de: string, en: string) => (v.lang === 'de' ? de : en);

export interface DetectiveState {
  food: FoodId;
  /** Zahl der erledigten Proben (0 … 3) */
  done: number;
  /** unbekannte Probe */
  unknown: boolean;
  /** Nummer der unbekannten Probe */
  n: number;
  /** geratenes Lebensmittel oder 'offen' */
  guess: string;
  simple: boolean;
}

const KIND_NAME: Record<TestKind, [string, string]> = {
  staerke: ['Stärke', 'starch'],
  fett: ['Fett', 'fat'],
  zucker: ['Traubenzucker', 'glucose'],
};
const KIND_TEST: Record<TestKind, [string, string]> = {
  staerke: ['Iod-Kaliumiodid', 'iodine'],
  fett: ['Fettfleck', 'grease spot'],
  zucker: ['Teststreifen', 'test strip'],
};

export function drawDetective(v: View, r: Rect, s: DetectiveState): void {
  const pad = 10;
  const narrow = r.w < 560;
  const th = narrow ? Math.round(Math.max(130, Math.min(176, r.w * 0.42))) : Math.round(Math.max(64, Math.min(96, r.h * 0.17)));
  const tiles: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: th };
  if (s.unknown) drawMysteryBar(v, tiles, s);
  else drawTiles(v, tiles, TILES.detektiv, [s.food], { rows: narrow ? 2 : 1 });
  const y = tiles.y + th + pad;
  const h = r.h - y - pad;
  if (!narrow) {
    const lw = Math.round((r.w - 3 * pad) * 0.56);
    const left: Rect = { x: pad, y, w: lw, h };
    const right: Rect = { x: 2 * pad + lw, y, w: r.w - 3 * pad - lw, h };
    clipTo(v, left, () => drawBench(v, left, s));
    clipTo(v, right, () => drawTable(v, right, s));
  } else {
    const bh = Math.round((h - pad) * 0.46);
    const top: Rect = { x: pad, y, w: r.w - 2 * pad, h: bh };
    const bot: Rect = { x: pad, y: y + bh + pad, w: r.w - 2 * pad, h: h - bh - pad };
    clipTo(v, top, () => drawBench(v, top, s));
    clipTo(v, bot, () => drawTable(v, bot, s));
  }
}

/** Leiste der unbekannten Probe: Schale mit Fragezeichen */
function drawMysteryBar(v: View, r: Rect, s: DetectiveState): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.2 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[4]!, 0.6);
  g.setLineDash([6, 5]);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  const cx = r.x + Math.min(70, r.h * 0.6);
  const rad = Math.min(r.h * 0.34, 30);
  g.save();
  g.beginPath();
  g.ellipse(cx, r.y + r.h / 2 + rad * 0.3, rad * 1.3, rad * 0.55, 0, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#3a4352' : '#dfe4ea';
  g.fill();
  g.restore();
  label(v, '?', cx, r.y + r.h / 2 - rad * 0.15, { size: Math.max(18, rad * 1.1), align: 'center', weight: 800, color: v.th.series[4] });
  const tx = cx + rad * 1.6 + 10;
  const head = T(v, `Unbekannte Probe Nr. ${s.n}`, `Unknown sample no. ${s.n}`);
  label(v, head, tx, r.y + r.h / 2 - 10, { size: 15, weight: 700 });
  paragraph(v, T(v, 'Finde mit den drei Proben heraus, welches Lebensmittel es ist.', 'Use the three tests to find out which food it is.'), tx, r.y + r.h / 2 + 2, r.x + r.w - tx - 10, { size: 13, color: v.th.muted, maxH: r.h / 2 - 6 });
}

/** Labortisch mit drei kleinen Versuchen nebeneinander */
function drawBench(v: View, r: Rect, s: DetectiveState): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  const name = s.unknown ? T(v, 'Probe ?', 'sample ?') : loc(v, FOOD[s.food].short);
  const y0 = cardTitle(v, r, T(v, `Drei Proben: ${name}`, `Three tests: ${name}`), v.th.series[0], T(v, 'Drei Proben', 'Three tests'));
  const colW = (r.w - 24) / 3;
  const bottom = r.y + r.h - 12;
  const h = bottom - y0;
  TEST_KINDS.forEach((kind, i) => {
    const x = r.x + 12 + i * colW;
    const cx = x + colW / 2;
    const active = i < s.done;
    const next = i === s.done;
    g.save();
    roundRect(g, x + 4, y0, colW - 8, h, 10);
    g.fillStyle = next ? withAlpha(v.th.series[0]!, v.th.dark ? 0.16 : 0.06) : withAlpha(v.th.text, v.th.dark ? 0.04 : 0.02);
    g.fill();
    if (next) {
      g.strokeStyle = withAlpha(v.th.series[0]!, 0.7);
      g.setLineDash([5, 4]);
      g.lineWidth = 1.5;
      g.stroke();
    }
    g.restore();
    const tName = KIND_TEST[kind][v.lang === 'de' ? 0 : 1];
    let size = 12.5;
    while (size > 11 && measure(v, tName, size, 650) > colW - 14) size -= 0.5;
    const head = `${i + 1}. ${tName}`;
    label(v, measure(v, head, size, 650) <= colW - 14 ? head : tName, cx, y0 + 14, { size, align: 'center', weight: 650 });
    const area: Rect = { x: x + 10, y: y0 + 28, w: colW - 20, h: h - 60 };
    const sz = Math.max(4, Math.min(area.w, area.h));
    if (area.h < 20) return;
    if (kind === 'staerke') {
      // Fleck auf weißer Tüpfelplatte
      g.save();
      g.beginPath();
      g.arc(cx, area.y + area.h / 2, sz * 0.36, 0, Math.PI * 2);
      g.fillStyle = v.th.dark ? '#dfe3e8' : '#f4f6f8';
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.25);
      g.stroke();
      g.beginPath();
      g.arc(cx, area.y + area.h / 2, sz * 0.24, 0, Math.PI * 2);
      g.fillStyle = active ? dropColor(s.food, DROP_T) : withAlpha(v.th.muted, 0.15);
      g.fill();
      g.restore();
    } else if (kind === 'fett') {
      const pw = Math.min(area.w, sz * 1.1);
      const ph = Math.min(area.h, pw * 0.75);
      paperWithSpot(v, { x: cx - pw / 2, y: area.y + (area.h - ph) / 2, w: pw, h: ph }, active ? spot(s.food, 30) : { wet: 0, fat: 0 }, active, 3);
    } else {
      stripAt(v, cx, area.y + 4, Math.max(30, area.h - 8), Math.max(10, Math.min(16, area.w * 0.18)), active ? stripColor(s.food, STRIP_WAIT) : STRIP_COLORS[0]);
    }
    const lvl = testLevel(kind, s.food);
    const res = active ? (lvl > 0 ? T(v, 'positiv', 'positive') : T(v, 'negativ', 'negative')) : next ? T(v, 'als Nächstes', 'next') : '–';
    label(v, res, cx, bottom - 16, { size: 13, align: 'center', weight: active ? 700 : 400, color: active ? (lvl > 0 ? v.th.series[2] : v.th.text) : v.th.muted });
  });
}

/** Ergebnistabelle, Nährwerte und Raten */
function drawTable(v: View, r: Rect, s: DetectiveState): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  let y = cardTitle(v, r, T(v, 'Ergebnistabelle', 'Results table'), v.th.series[2]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const rowH = 24;
  // Kopf
  const c1 = x0;
  const cw = w / 3;
  TEST_KINDS.forEach((k, i) => {
    const txt = KIND_NAME[k][v.lang === 'de' ? 0 : 1];
    let size = 12.5;
    while (size > 11 && measure(v, txt, size, 650) > cw - 4) size -= 0.5;
    label(v, measure(v, txt, size, 650) <= cw - 2 ? txt : txt.slice(0, 6) + '.', c1 + i * cw + cw / 2, y + rowH / 2, { size, align: 'center', weight: 650, color: v.th.muted });
  });
  g.save();
  g.strokeStyle = v.th.grid;
  g.beginPath();
  g.moveTo(x0, y + rowH);
  g.lineTo(x0 + w, y + rowH);
  g.stroke();
  g.restore();
  y += rowH;
  TEST_KINDS.forEach((k, i) => {
    const cx = c1 + i * cw + cw / 2;
    if (i < s.done) {
      const lvl = testLevel(k, s.food);
      g.save();
      roundRect(g, cx - 24, y + 4, 16, 16, 4);
      g.fillStyle = levelColor(v, k, lvl);
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.25);
      g.stroke();
      g.restore();
      label(v, levelSign(lvl), cx + 2, y + 12, { size: 15, weight: 700, color: lvl > 0 ? v.th.series[2] : v.th.text });
    } else label(v, '?', cx, y + 12, { size: 15, align: 'center', color: v.th.muted });
  });
  y += rowH + 8;
  label(v, T(v, '+ deutlich · (+) schwach · − nichts', '+ clear · (+) faint · − nothing'), x0, y, { size: 11.5, color: v.th.muted });
  y += 16;
  const bottom = r.y + r.h - 12;
  if (s.done < 3) {
    paragraph(v, T(v, 'Tippe auf „Nächste Probe“ oder „Alle Proben“.', 'Tap “Next test” or “All tests”.'), x0, y, w, { size: 13.5, color: v.th.muted, maxH: bottom - y });
    return;
  }
  if (s.unknown) {
    const correct = s.guess === s.food;
    const guessed = s.guess !== 'offen' && s.guess !== '';
    label(v, guessed ? (correct ? T(v, '✓ Richtig erkannt!', '✓ Correct!') : T(v, '✗ Passt nicht zu den Ergebnissen.', '✗ Does not match the results.')) : T(v, 'Welches Lebensmittel war es?', 'Which food was it?'), x0, y + 8, {
      size: 14,
      weight: 700,
      color: guessed ? (correct ? v.th.series[2] : v.th.series[1]) : v.th.text,
    });
    y += 22;
    const choices = mysteryChoices(s.n);
    const cols = w > 300 ? 2 : 1;
    const bw = (w - (cols - 1) * 6) / cols;
    const bh = Math.max(32, Math.min(42, (bottom - y - 6) / Math.ceil(choices.length / cols) - 6));
    choices.forEach((c, i) => {
      const bx = x0 + (i % cols) * (bw + 6);
      const by = y + Math.floor(i / cols) * (bh + 6);
      if (by + bh > bottom + 2) return;
      const st: 0 | 1 | 2 | 3 = guessed && s.guess === c ? (correct ? 2 : 3) : 0;
      bigButton(v, { x: bx, y: by, w: bw, h: bh }, cap(loc(v, FOOD[c].short)), `rt:${c}`, st, v.th.series[4]!);
    });
    return;
  }
  // Nährwerttabelle der Verpackung
  const f = FOOD[s.food];
  label(v, T(v, 'Auf der Verpackung (je 100 g):', 'On the packet (per 100 g):'), x0, y + 6, { size: 12.5, weight: 650 });
  y += 18;
  const rows: [string, number][] = [
    [T(v, 'Fett', 'fat'), f.fat],
    [T(v, 'Kohlenhydrate', 'carbohydrates'), f.carbs],
    [T(v, '  davon Stärke', '  of which starch'), f.starch],
    [T(v, '  davon Zucker', '  of which sugars'), f.sugar],
    [T(v, 'Eiweiß', 'protein'), f.protein],
  ];
  const lh = Math.min(18, (bottom - y - 4) / rows.length);
  if (lh < 13) return;
  rows.forEach(([n, val], i) => {
    const yy = y + i * lh + lh / 2;
    label(v, n.trim(), x0 + (n.startsWith('  ') ? 12 : 0), yy, { size: 12.5, color: n.startsWith('  ') ? v.th.muted : v.th.text });
    label(v, `${v.fmt.num(val, val < 10 && val % 1 ? 1 : 0)} g`, x0 + w, yy, { size: 12.5, align: 'right', weight: 600 });
  });
  const after = y + rows.length * lh + 6;
  if (!s.simple && after + 30 < bottom) paragraph(v, T(v, 'Die Proben zeigen Stärke, Fett und Traubenzucker. Andere Zucker und Eiweiß bleiben unsichtbar.', 'The tests show starch, fat and glucose. Other sugars and protein stay invisible.'), x0, after, w, { size: 12.5, color: v.th.muted, maxH: bottom - after });
}

/** Lebensmittel klein mit Namen (für Rückmeldungen) */
export function foodBadge(v: View, id: FoodId, x: number, y: number, s: number): void {
  drawFood(v, id, x + s / 2, y + s / 2, s);
  label(v, cap(loc(v, FOOD[id].short)), x + s + 6, y + s / 2, { size: 13, weight: 600 });
}
