/**
 * Ansicht „Wege vergleichen“: ein Produkt, zwei Herstellungswege nebeneinander,
 * darunter waagerechte Balken für Energie (MJ/kg) und CO₂ (kg/kg). Erst
 * vermuten, welcher Weg weniger CO₂ verursacht; die CO₂-Balken bleiben bis
 * dahin verdeckt. Bei Ammoniak ändert die Skala „CO₂ je kWh Strom“ das Ergebnis.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bigButton, card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { drawItem, itemTile, type ItemKey } from './icons';
import { breakEvenGrid, GRID_MARKS, lowerCo2, mixValues, PRODUCT_IDS, PRODUCTS, routeValues, type Product, type ProductId } from './model';

export interface WegeState {
  product: ProductId;
  /** Recyclinganteil 0 … 100 % */
  rc: number;
  /** Strom-CO₂ in g/kWh */
  gr: number;
  ask: boolean;
  guess: string;
  revealed: boolean;
  simple: boolean;
  warn: boolean;
  /** Aufgabenmodus: Lösung verdeckt */
  hide: boolean;
}

/** Bild je Produkt (Kacheln) und je Weg (Rohstoff, wie die Zeile „Rohstoff: …“ darunter) */
const PRODUCT_ITEM: Record<ProductId, ItemKey> = { pet: 'pet', alu: 'dose', nh3: 'duenger' };
const PRODUCT_SHORT: Record<ProductId, { de: string; en: string }> = {
  pet: { de: 'PET (Flasche)', en: 'PET (bottle)' },
  alu: { de: 'Aluminium (Dose)', en: 'Aluminium (can)' },
  nh3: { de: 'Ammoniak (Dünger)', en: 'Ammonia (fertiliser)' },
};
const ROUTE_ITEM: Record<ProductId, [ItemKey, ItemKey]> = { pet: ['rohoel', 'ballen'], alu: ['bauxit', 'schrott'], nh3: ['erdgas', 'windrad'] };

export const GUESS_NAME = {
  a: { de: 'Weg A', en: 'Route A' },
  b: { de: 'Weg B', en: 'Route B' },
  gleich: { de: 'beide gleich viel', en: 'both the same' },
} as const;

/** richtige Vermutung zum aktuellen Zustand */
export function rightGuess(p: Product, gr: number): 'a' | 'b' | 'gleich' {
  const w = lowerCo2(p, gr);
  return w === 0 ? 'a' : w === 1 ? 'b' : 'gleich';
}

interface Layout {
  tiles: Rect;
  /** Wegkarten; null: kein Platz, die Namen stehen dann in der Balkenkarte */
  cols: [Rect, Rect] | null;
  bars: Rect;
  side: Rect;
  narrow: boolean;
  /** enge Kacheln und Karten: Bild oben, Text darunter */
  stack: boolean;
  /** viel Höhe: hohe Wegkarten mit großem Rohstoffbild */
  tall: boolean;
}

function layout(r: Rect, p: Product, s: WegeState): Layout {
  const pad = 10;
  const narrow = r.w < 600;
  if (!narrow) {
    const lw = Math.round((r.w - 3 * pad) * 0.64);
    const stack = lw < 480;
    const th = stack ? 60 : 58;
    // ohne Strom-Skala bleibt Höhe frei: Wegkarten und Bilder größer
    const tall = p.slider !== 'grid' && r.h >= 480;
    const ch = tall ? Math.round(Math.min(200, r.h * 0.37)) : stack ? 112 : Math.round(Math.max(116, Math.min(134, r.h * 0.24)));
    const cw = (lw - pad) / 2;
    const by = pad + th + pad + ch + pad;
    return {
      tiles: { x: pad, y: pad, w: lw, h: th },
      cols: [
        { x: pad, y: pad + th + pad, w: cw, h: ch },
        { x: pad + cw + pad, y: pad + th + pad, w: cw, h: ch },
      ],
      bars: { x: pad, y: by, w: lw, h: r.h - by - pad },
      side: { x: 2 * pad + lw, y: pad, w: r.w - 3 * pad - lw, h: r.h - 2 * pad },
      narrow,
      stack,
      tall,
    };
  }
  // schmal: bei niedrigem Bild (Telefon, etwa 330 × 590) keine Wegkarten
  const th = r.h < 660 ? 66 : 82;
  const showCols = r.h >= 780;
  const ch = showCols ? 166 : 0;
  const cw = (r.w - 3 * pad) / 2;
  const by = pad + th + pad + (showCols ? ch + pad : 0);
  const rest = r.h - by - pad;
  const nRows = 2 + (p.slider === 'mix' && s.rc > 0 ? 1 : 0);
  const need = 12 + (showCols ? 0 : 36) + 19 + nRows * 21 + 6 + 19 + nRows * 21 + 6 + (p.slider === 'grid' ? 96 : 0) + 8;
  const bh = Math.min(Math.max(need, rest - pad - 270), rest - pad - 190);
  return {
    tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th },
    cols: showCols
      ? [
          { x: pad, y: pad + th + pad, w: cw, h: ch },
          { x: pad + cw + pad, y: pad + th + pad, w: cw, h: ch },
        ]
      : null,
    bars: { x: pad, y: by, w: r.w - 2 * pad, h: bh },
    side: { x: pad, y: by + bh + pad, w: r.w - 2 * pad, h: rest - bh - pad },
    narrow,
    stack: true,
    tall: false,
  };
}

const co2Text = (v: View, kg: number): string => (kg < 1 ? `${v.fmt.num(kg * 1000, 0)} g CO₂` : `${v.fmt.num(kg, 1)} kg CO₂`);

export function drawWegeView(v: View, r: Rect, s: WegeState): void {
  const L = layout(r, PRODUCTS[s.product], s);
  const p = PRODUCTS[s.product];
  const colors = [v.th.series[0]!, v.th.series[3]!] as const;
  const mixColor = v.th.series[4]!;

  // Produktwahl
  PRODUCT_IDS.forEach((id, i) => {
    const w = (L.tiles.w - 2 * 8) / 3;
    itemTile(v, { x: L.tiles.x + i * (w + 8), y: L.tiles.y, w, h: L.tiles.h }, (L.stack ? loc(v, PRODUCT_SHORT[id]).replace(/ \(.*\)$/, '') : loc(v, PRODUCT_SHORT[id])), `pd:${id}`, id === s.product, v.th.series[0]!, PRODUCT_ITEM[id], L.stack);
  });

  // zwei Wege
  p.routes.forEach((route, i) => {
    if (!L.cols) return;
    const c = L.cols[i]!;
    card(v, c, colors[i]);
    const x0 = c.x + 14;
    const w = c.w - 28;
    label(v, i === 0 ? T(v, 'Weg A', 'Route A') : T(v, 'Weg B', 'Route B'), x0, c.y + 20, { size: 13, weight: 700, color: colors[i] });
    const icon = L.narrow ? 50 : Math.min(72, c.h - 24);
    if (L.tall) {
      const nh = paragraph(v, loc(v, route.name), x0, c.y + 34, w, { size: 15, weight: 650, maxH: 44 });
      const sh = paragraph(v, `${T(v, 'Rohstoff', 'Raw material')}: ${loc(v, route.source)}`, x0, c.y + 34 + nh + 4, w, { size: 13, color: v.th.muted, maxH: 54 });
      const top = c.y + 34 + nh + 4 + sh + 4;
      const big = Math.min(120, c.y + c.h - 8 - top, w);
      drawItem(v, ROUTE_ITEM[s.product][i]!, { x: c.x + c.w / 2 - big / 2, y: top + (c.y + c.h - 8 - top - big) / 2, w: big, h: big }, colors[i]!);
    } else if (L.stack && !L.narrow) {
      // enge breite Ansicht: kleines Bild neben dem Wegnamen
      const ic = 34;
      drawItem(v, ROUTE_ITEM[s.product][i]!, { x: c.x + c.w - ic - 10, y: c.y + 6, w: ic, h: ic }, colors[i]!);
      const nh = paragraph(v, loc(v, route.name), x0, c.y + 30, w - ic - 2, { size: 13.5, weight: 650, maxH: 56 });
      paragraph(v, `${T(v, 'Rohstoff', 'Raw material')}: ${loc(v, route.source)}`, x0, c.y + 30 + nh + 2, w, { size: 12, color: v.th.muted, maxH: c.h - 36 - nh });
    } else if (L.stack) {
      const ny = c.y + 34;
      const nh = paragraph(v, loc(v, route.name), x0, ny, w, { size: 13.5, weight: 650, maxH: 56 });
      paragraph(v, `${T(v, 'Rohstoff', 'Raw material')}: ${loc(v, route.source)}`, x0, ny + nh + 2, w, { size: 12, color: v.th.muted, maxH: 38 });
      drawItem(v, ROUTE_ITEM[s.product][i]!, { x: c.x + c.w / 2 - icon / 2, y: c.y + c.h - icon - 6, w: icon, h: icon }, colors[i]!);
    } else {
      const tw = w - icon - 8;
      const nh = paragraph(v, loc(v, route.name), x0, c.y + 32, tw, { size: 14, weight: 650, maxH: 44 });
      paragraph(v, `${T(v, 'Rohstoff', 'Raw material')}: ${loc(v, route.source)}`, x0, c.y + 32 + nh + 4, tw, { size: 12.5, color: v.th.muted, maxH: c.h - 40 - nh });
      drawItem(v, ROUTE_ITEM[s.product][i]!, { x: c.x + c.w - icon - 12, y: c.y + (c.h - icon) / 2 + 6, w: icon, h: icon }, colors[i]!);
    }
  });

  drawBars(v, L.bars, s, p, colors, mixColor, !L.cols, L.tall);
  drawSide(v, L.side, s, p, !L.cols);
}

/** Beschriftete waagerechte Balkenzeile; gibt die Zeilenhöhe zurück */
function barRow(v: View, x: number, y: number, w: number, name: string, value: number, max: number, color: string, text: string, hidden = false, rowH = 23): number {
  const g = v.g;
  const labelW = 74;
  const valW = 104;
  const bw = Math.max(20, w - labelW - valW);
  label(v, name, x, y + rowH / 2, { size: 12.5, color: v.th.muted, weight: 600 });
  const bx = x + labelW;
  g.save();
  // verdeckte Zeile ohne Wert: Feld bis zum Rand, damit der Hinweis hineinpasst
  roundRect(g, bx, y + 3, hidden ? w - labelW : bw, rowH - 6, 4);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.045);
  g.fill();
  if (hidden) {
    g.setLineDash([4, 4]);
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    label(v, '?', bx + 10, y + rowH / 2, { size: 13, weight: 700, color: v.th.muted });
    return rowH;
  }
  const len = Math.max(2, (Math.max(0, value) / max) * bw);
  roundRect(g, bx, y + 3, len, rowH - 6, 4);
  g.fillStyle = color;
  g.fill();
  g.restore();
  label(v, text, bx + bw + 8, y + rowH / 2, { size: 13, weight: 700 });
  return rowH;
}

function drawBars(v: View, r: Rect, s: WegeState, p: Product, colors: readonly [string, string], mixColor: string, legend: boolean, tall: boolean): void {
  card(v, r);
  const x0 = r.x + 14;
  const w = r.w - 28;
  let y = r.y + 12;
  const rc = s.rc / 100;
  const mixed = p.slider === 'mix';
  const rows = p.routes.map((route) => routeValues(route, s.gr));
  const mix = mixed && s.rc > 0 ? mixValues(p, rc) : null;
  const names = [T(v, 'Weg A', 'Route A'), T(v, 'Weg B', 'Route B')];
  const predicting = s.ask && !s.revealed;
  /** CO₂-Werte nicht zeigen: vor dem Vermuten oder im Aufgabenmodus */
  const locked = predicting || s.hide;
  const bottom = r.y + r.h - 8;

  // Zeilenhöhe: bei viel Platz etwas größer
  const nRows = 2 + (mix ? 1 : 0);
  const fixed = 12 + (legend ? 36 : 0) + 19 + 6 + 19 + 6 + (p.slider === 'grid' ? 96 : 0) + 8;
  const rowH = Math.max(20, Math.min(tall ? 38 : 30, Math.floor((r.h - fixed - (legend ? 0 : 55)) / (2 * nRows))));

  // ohne Wegkarten: Namen der Wege als Legende
  if (legend) {
    names.forEach((nm, i) => {
      const t = `${nm}: ${loc(v, p.routes[i]!.name)}`;
      const g2 = v.g;
      g2.save();
      roundRect(g2, x0, y + 3 + i * 16, 10, 10, 3);
      g2.fillStyle = colors[i]!;
      g2.fill();
      g2.restore();
      let size = 12.5;
      while (size > 11 && measure(v, t, size, 600) > w - 16) size -= 0.5;
      label(v, t, x0 + 16, y + 8 + i * 16, { size, weight: 600, color: v.th.muted });
    });
    y += 36;
  }

  // Energie
  const eMax = Math.max(...rows.map((x) => x.energy));
  label(v, T(v, 'Energie je Kilogramm (MJ/kg)', 'Energy per kilogram (MJ/kg)'), x0, y + 8, { size: 13, weight: 650 });
  y += 19;
  rows.forEach((row, i) => (y += barRow(v, x0, y, w, names[i]!, row.energy, eMax, colors[i]!, `${v.fmt.num(row.energy, 1)} MJ/kg`, false, rowH)));
  if (mix) y += barRow(v, x0, y, w, T(v, 'Mischung', 'Mix'), mix.energy, eMax, mixColor, `${v.fmt.num(mix.energy, 1)} MJ/kg`, false, rowH);
  y += 6;

  // CO₂
  label(v, T(v, 'Kohlenstoffdioxid je Kilogramm (kg CO₂/kg)', 'Carbon dioxide per kilogram (kg CO₂/kg)'), x0, y + 8, { size: 13, weight: 650 });
  y += 19;
  const cMax = p.slider === 'grid' ? routeValues(p.routes[1], 800).co2 : Math.max(...rows.map((x) => x.co2));
  const co2Y = y;
  rows.forEach((row, i) => (y += barRow(v, x0, y, w, names[i]!, row.co2, cMax, colors[i]!, `${v.fmt.fixed(row.co2, 1)} kg/kg`, locked, rowH)));
  if (mix) y += barRow(v, x0, y, w, T(v, 'Mischung', 'Mix'), mix.co2, cMax, mixColor, `${v.fmt.fixed(mix.co2, 1)} kg/kg`, locked, rowH);
  if (locked) {
    const room = w - 74 - 32;
    const long = predicting ? T(v, 'Erst vermuten, dann aufdecken.', 'Predict first, then reveal.') : T(v, 'Ergebnis verdeckt.', 'Result hidden.');
    const short = predicting ? T(v, 'Erst vermuten.', 'Predict first.') : T(v, 'Verdeckt.', 'Hidden.');
    label(v, measure(v, long, 12.5, 600) <= room ? long : short, x0 + 74 + 26, co2Y + rowH / 2, { size: 12.5, color: v.th.muted, weight: 600 });
  }
  y += 6;

  // Strom-Skala (nur Ammoniak): so hoch wie nötig, höchstens der Rest
  if (p.slider === 'grid') y = drawGridScale(v, { x: x0, y, w, h: Math.max(62, Math.min(104, bottom - y - 4)) }, s, locked) + 2;

  // Rest des Platzes: erst „pro Stück“, dann Formel (vertieft)
  const mixPiece = p.slider === 'mix' && mix ? mix : null;
  const pieceE = rows.map((row) => row.energy * p.pieceKg);
  const parts = rows.map((row, i) => `${names[i]}: ${v.fmt.num(pieceE[i]!, 1)} MJ${locked ? '' : `, ${co2Text(v, row.co2 * p.pieceKg)}`}`);
  if (mixPiece) parts.push(`${T(v, 'Mischung', 'Mix')}: ${v.fmt.num(mixPiece.energy * p.pieceKg, 1)} MJ${locked ? '' : `, ${co2Text(v, mixPiece.co2 * p.pieceKg)}`}`);
  const pieceText = `${T(v, 'Pro Stück', 'Per item')} (${loc(v, p.piece)}): ${parts.join(' · ')}`;
  const pieceH = paragraph(v, pieceText, x0, y, w, { size: 12.5, maxH: 50, draw: false });
  if (bottom - y >= pieceH) {
    paragraph(v, pieceText, x0, y, w, { size: 12.5, maxH: 50 });
    y += pieceH + 4;
  }
  if (!s.simple && !predicting && bottom - y >= 17) {
    const q = (x: string) => (s.hide ? '?' : x);
    const f = mixed
      ? `CO₂ = (1 − ${v.fmt.num(rc, 2)}) · ${v.fmt.num(p.routes[0].co2, 1)} + ${v.fmt.num(rc, 2)} · ${v.fmt.num(p.routes[1].co2, 1)} = ${q(v.fmt.num(mixValues(p, rc).co2, 2))} kg/kg`
      : `CO₂ = ${v.fmt.num(p.routes[1].electricity!, 1)} kWh/kg · ${v.fmt.num(s.gr / 1000, 2)} kg/kWh = ${q(v.fmt.fixed(rows[1]!.co2, 2))} kg/kg`;
    paragraph(v, f, x0, y, w, { size: 12.5, color: v.th.muted, maxH: bottom - y });
  }
}

/**
 * Skala 0 … 800 g CO₂ je kWh mit Markierungen; Tippen setzt den Wert. Die
 * Namen stehen auf so vielen Zeilen wie nötig (nach Platz begrenzt).
 * `lock`: kein grüner Bereich und keine Gleichstand-Marke (Lösung).
 * Gibt das Ende (y) zurück.
 */
function drawGridScale(v: View, r: Rect, s: WegeState, lock: boolean): number {
  const g = v.g;
  const labelW = 74;
  const x0 = r.x + labelW;
  const w = r.w - labelW - 14;
  const MAX = 800;
  const X = (gv: number) => x0 + (gv / MAX) * w;
  const ty = r.y + 38;
  label(v, T(v, 'Strom', 'Electricity'), r.x, ty, { size: 12.5, color: v.th.muted, weight: 600 });
  g.save();
  roundRect(g, x0, ty - 3, w, 6, 3);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  const be = breakEvenGrid();
  if (!lock) {
    roundRect(g, x0, ty - 3, X(be) - x0, 6, 3);
    g.fillStyle = withAlpha(v.th.series[2]!, 0.55);
    g.fill();
  }
  g.restore();
  // Markierungen: Namen auf der ersten Zeile, auf der sie nicht anstoßen
  const maxRows = Math.max(1, Math.min(3, Math.floor((r.y + r.h - (ty + 20)) / 12) + 1));
  const rowEnd: number[] = [];
  let usedRows = 1;
  GRID_MARKS.forEach((m) => {
    const x = X(m.g);
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x, ty - 7);
    g.lineTo(x, ty + 7);
    g.stroke();
    g.restore();
    const name = `${loc(v, m.name)} ${v.fmt.num(m.g)}`;
    const wTxt = measure(v, name, 12, 500);
    const lx = Math.max(x0 - 10 + wTxt / 2, Math.min(r.x + r.w - wTxt / 2, x));
    v.hit(`gr:${m.g}`, { x: x - 18, y: ty - 12, w: 36, h: 24 }, name);
    let row = 0;
    while (row < maxRows && (rowEnd[row] ?? -1e9) + 8 > lx - wTxt / 2) row++;
    if (row >= maxRows) {
      // kein Platz: nur der Wert unter dem Strich
      label(v, v.fmt.num(m.g), x, ty + 20, { size: 11, align: 'center', color: v.th.muted });
      return;
    }
    rowEnd[row] = lx + wTxt / 2;
    usedRows = Math.max(usedRows, row + 1);
    label(v, name, lx, ty + 20 + row * 12, { size: 12, align: 'center', color: v.th.muted });
  });
  if (!lock) {
    const bx = X(be);
    g.save();
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 2;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(bx, ty - 12);
    g.lineTo(bx, ty + 8);
    g.stroke();
    g.restore();
    const beText = `${T(v, 'Gleichstand', 'break-even')} ${v.fmt.num(be, 0)}`;
    const beW = measure(v, beText, 12, 650);
    const beLeft = bx - 5 - beW < x0 - 6;
    label(v, beText, beLeft ? bx + 5 : bx - 5, ty - 12, { size: 12, align: beLeft ? 'left' : 'right', color: v.th.series[2], weight: 650 });
  }
  // aktueller Wert
  const cx = X(Math.max(0, Math.min(MAX, s.gr)));
  g.save();
  g.fillStyle = v.th.text;
  g.beginPath();
  g.moveTo(cx, ty + 1);
  g.lineTo(cx - 6, ty + 13);
  g.lineTo(cx + 6, ty + 13);
  g.closePath();
  g.fill();
  g.restore();
  label(v, `${v.fmt.num(s.gr, 0)} g CO₂/kWh`, Math.max(r.x + labelW + 30, Math.min(cx, r.x + r.w - 44)), ty - 28, { size: 12, align: 'center', weight: 700 });
  return ty + 20 + (usedRows - 1) * 12 + 8;
}

function drawSide(v: View, r: Rect, s: WegeState, p: Product, compact: boolean): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const open = !s.ask || s.revealed;
  let y = cardTitle(v, r, open ? T(v, 'Ergebnis', 'Result') : T(v, 'Deine Vermutung', 'Your prediction'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  // Hinweis zu den Modellwerten: klein, aber immer sichtbar
  const modelNote = T(v, 'Modellwerte, Größenordnung aus Ökobilanzen (±\u00a030\u00a0%).', 'Model values, order of magnitude from life-cycle studies (±\u00a030\u00a0%).');
  const nh = paragraph(v, modelNote, 0, 0, r.w - 28, { size: 12, draw: false });
  paragraph(v, modelNote, r.x + 14, r.y + r.h - 10 - nh, r.w - 28, { size: 12, color: v.th.muted });
  const bottom = r.y + r.h - 16 - nh;
  if (!open) {
    y += paragraph(v, T(v, 'Welcher Weg verursacht weniger Kohlenstoffdioxid (CO₂) je Kilogramm?', 'Which route causes less carbon dioxide (CO₂) per kilogram?'), x0, y, w, { size: 14, weight: 600, maxH: 76 }) + 8;
    const opts: ['a' | 'b' | 'gleich', string][] = [
      ['a', `${loc(v, GUESS_NAME.a)}: ${loc(v, p.routes[0].name)}`],
      ['b', `${loc(v, GUESS_NAME.b)}: ${loc(v, p.routes[1].name)}`],
      ['gleich', loc(v, GUESS_NAME.gleich)],
    ];
    if (compact) {
      // Namen stehen in der Balkenkarte: drei kurze Schaltflächen nebeneinander
      const bw = (w - 12) / 3;
      const shortText = { a: loc(v, GUESS_NAME.a), b: loc(v, GUESS_NAME.b), gleich: T(v, 'beide gleich', 'the same') };
      opts.forEach(([id], i) => bigButton(v, { x: x0 + i * (bw + 6), y, w: bw, h: 40 }, shortText[id], `guess:${id}`, s.guess === id ? 1 : 0, accent));
      y += 40 + 8;
    } else {
      const room = bottom - y - 24;
      const bh = Math.max(30, Math.min(54, (room - 12) / 3));
      opts.forEach(([id, text], i) => {
        bigButton(v, { x: x0, y: y + i * (bh + 6), w, h: bh }, text, `guess:${id}`, s.guess === id ? 1 : 0, accent);
      });
      y += 3 * (bh + 6) + 2;
    }
    const hint = s.guess === 'offen' ? T(v, 'Tippe erst deine Vermutung an.', 'Tap your prediction first.') : T(v, 'Jetzt „CO₂ aufdecken“ drücken.', 'Now press “Reveal CO₂”.');
    if (y < bottom - 18) paragraph(v, hint, x0, y, w, { size: 13.5, color: s.warn ? v.th.series[1] : v.th.muted, weight: s.warn ? 700 : 400, maxH: bottom - y });
    return;
  }
  if (s.hide) {
    paragraph(v, T(v, 'Ergebnis verdeckt: erst selbst rechnen, dann die Lösung aufdecken.', 'Result hidden: work it out yourself first, then reveal the answer.'), x0, y, w, { size: 14, weight: 600, color: v.th.muted, maxH: bottom - y });
    return;
  }
  const lw = lowerCo2(p, s.gr);
  const head = lw === -1 ? T(v, 'Beide Wege verursachen etwa gleich viel CO₂.', 'Both routes cause about the same CO₂.') : `${T(v, 'Weniger CO₂ verursacht', 'Less CO₂ is caused by')}: ${loc(v, lw === 0 ? GUESS_NAME.a : GUESS_NAME.b)}, ${loc(v, p.routes[lw === 0 ? 0 : 1].name)}.`;
  y += paragraph(v, head, x0, y, w, { size: 15, weight: 700, maxH: 80 }) + 6;
  if (s.ask && s.guess !== 'offen') {
    const ok = s.guess === rightGuess(p, s.gr);
    label(v, ok ? T(v, '✓ Deine Vermutung stimmt.', '✓ Your prediction is right.') : T(v, '✗ Deine Vermutung stimmt nicht.', '✗ Your prediction is not right.'), x0, y + 8, { size: 14, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 24;
  }
  const a = routeValues(p.routes[0], s.gr);
  const b = routeValues(p.routes[1], s.gr);
  let text: string;
  if (p.slider === 'grid') {
    const be = breakEvenGrid();
    text = T(
      v,
      `Bei ${v.fmt.num(s.gr)} g CO₂ je kWh Strom: grau ${v.fmt.fixed(a.co2, 1)} kg, grün ${v.fmt.fixed(b.co2, 1)} kg CO₂ je kg Ammoniak. Unter etwa ${v.fmt.num(be, 0)} g/kWh ist grün besser, darüber grau. „Grün“ ist nicht immer „besser“: Es kommt auf den Strom an.`,
      `At ${v.fmt.num(s.gr)} g CO₂ per kWh of electricity: grey ${v.fmt.fixed(a.co2, 1)} kg, green ${v.fmt.fixed(b.co2, 1)} kg CO₂ per kg of ammonia. Below about ${v.fmt.num(be, 0)} g/kWh green is better, above it grey is. “Green” is not always “better”: it depends on the electricity.`,
    );
  } else {
    const eSave = (1 - p.routes[1].energy / p.routes[0].energy) * 100;
    const cSave = (1 - b.co2 / a.co2) * 100;
    text = T(
      v,
      `Recycling spart etwa ${v.fmt.num(eSave, 0)} % Energie und ${v.fmt.num(cSave, 0)} % CO₂ gegenüber der Neuherstellung. ${s.product === 'alu' ? 'Beim Aluminium ist der Unterschied besonders groß.' : 'Beim PET ist die Ersparnis deutlich kleiner als beim Aluminium.'}`,
      `Recycling saves about ${v.fmt.num(eSave, 0)} % of the energy and ${v.fmt.num(cSave, 0)} % of the CO₂ compared with making it new. ${s.product === 'alu' ? 'For aluminium the difference is especially large.' : 'For PET the saving is clearly smaller than for aluminium.'}`,
    );
  }
  if (s.product === 'alu') {
    text += T(
      v,
      ' Der Wert für neues Aluminium hängt stark vom Strom der Elektrolyse ab (Europa etwa 7, weltweit etwa 16 kg CO₂/kg).',
      ' The value for new aluminium depends strongly on the electricity used for electrolysis (Europe about 7, world about 16 kg CO₂/kg).',
    );
  }
  paragraph(v, text, x0, y, w, { size: 13.5, maxH: bottom - y });
}
