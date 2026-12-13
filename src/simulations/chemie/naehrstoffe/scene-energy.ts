/**
 * Ansicht „Brennwert“: zwei Lebensmittel vergleichen. Balken für Fett,
 * Kohlenhydrate und Eiweiß (g) und für den Brennwert (kJ), aufgeteilt nach
 * der Herkunft der Energie; Rangliste je 100 g; vertieft mit Rechenweg und
 * kcal, einfach mit „so viel wie … Äpfel“.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cap, card, cardTitle, clipTo, label, legendItem, loc, measure, paragraph, type View } from './common';
import { drawFood, drawTiles } from './food-draw';
import { byEnergy, energy, FOOD, KJ_PER_G, TILES, type FoodId } from './model';

const T = (v: View, de: string, en: string) => (v.lang === 'de' ? de : en);

export interface EnergyState {
  a: FoodId;
  b: FoodId;
  /** Portionen (g) */
  ma: number;
  mb: number;
  /** Welche Seite eine angetippte Kachel bekommt */
  slot: 'a' | 'b';
  simple: boolean;
}

/** Farben der drei Nährstoffe */
export function nutrientColors(v: View): { fat: string; carbs: string; protein: string } {
  return { fat: v.th.series[3]!, carbs: v.th.series[0]!, protein: v.th.series[4]! };
}

export function drawEnergy(v: View, r: Rect, s: EnergyState): void {
  const pad = 10;
  const narrow = r.w < 560;
  const th = narrow ? Math.round(Math.max(130, Math.min(176, r.w * 0.42))) : Math.round(Math.max(64, Math.min(96, r.h * 0.17)));
  drawTiles(v, { x: pad, y: pad, w: r.w - 2 * pad, h: th }, TILES.brennwert, [s.a, s.b], { rows: narrow ? 2 : 1, marks: s.a === s.b ? { [s.a]: 'A' } : { [s.a]: 'A', [s.b]: 'B' } });
  const y = pad + th + pad;
  const h = r.h - y - pad;
  if (!narrow) {
    const lw = Math.round((r.w - 3 * pad) * 0.62);
    const left: Rect = { x: pad, y, w: lw, h };
    const right: Rect = { x: 2 * pad + lw, y, w: r.w - 3 * pad - lw, h };
    clipTo(v, left, () => drawCompare(v, left, s));
    clipTo(v, right, () => drawRanking(v, right, s));
  } else {
    const ch = Math.round((h - pad) * 0.64);
    const top: Rect = { x: pad, y, w: r.w - 2 * pad, h: ch };
    const bot: Rect = { x: pad, y: y + ch + pad, w: r.w - 2 * pad, h: h - ch - pad };
    clipTo(v, top, () => drawCompare(v, top, s));
    clipTo(v, bot, () => drawRanking(v, bot, s));
  }
}

/** Vergleichsfaktor als Text (ka ≥ kb): „etwa 10-mal so viel Energie wie“ */
export function ratioText(v: View, ka: number, kb: number): string {
  if (kb <= 0 || ka <= 0) return '';
  const q = ka / kb;
  if (q < 1.08) return T(v, 'etwa gleich viel Energie wie', 'about as much energy as');
  const n = q >= 3 ? v.fmt.num(Math.round(q), 0) : v.fmt.num(Math.round(q * 10) / 10, 1);
  return T(v, `etwa ${n}-mal so viel Energie wie`, `about ${n} times as much energy as`);
}

function drawCompare(v: View, r: Rect, s: EnergyState): void {
  const g = v.g;
  card(v, r, v.th.series[3]);
  let y = cardTitle(v, r, s.simple ? T(v, 'Wie viel Energie steckt drin?', 'How much energy is in it?') : T(v, 'Brennwert vergleichen', 'Comparing energy values'), v.th.series[3], T(v, 'Brennwert', 'Energy value'));
  const col = nutrientColors(v);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const ea = energy(s.a, s.ma);
  const eb = energy(s.b, s.mb);
  const maxKj = Math.max(ea.kj, eb.kj, 1);
  const bottom = r.y + r.h - 12;
  // Legende
  let lx = x0;
  for (const [c, t] of [
    [col.fat, T(v, 'aus Fett', 'from fat')],
    [col.carbs, T(v, 'aus Kohlenhydraten', 'from carbohydrates')],
    [col.protein, T(v, 'aus Eiweiß', 'from protein')],
  ] as const) {
    const need = 15 + measure(v, t, 12) + 14;
    if (lx + need > x0 + w) {
      lx = x0;
      y += 16;
    }
    lx += legendItem(v, lx, y + 4, c, t, 'box');
  }
  y += 18;
  const foot = s.simple ? 40 : 62;
  const rowH = Math.max(54, Math.min(96, (bottom - y - foot) / 2));
  const iconS = Math.min(rowH - 12, 64);
  ([['a', s.a, s.ma, ea], ['b', s.b, s.mb, eb]] as const).forEach(([slot, id, m, e], i) => {
    const ry = y + i * rowH;
    const active = s.slot === slot;
    // Kachel des Lebensmittels: antippen wählt die Seite
    const tile: Rect = { x: x0, y: ry + 2, w: iconS + 8, h: rowH - 8 };
    g.save();
    roundRect(g, tile.x, tile.y, tile.w, tile.h, 9);
    g.fillStyle = active ? withAlpha(v.th.series[slot === 'a' ? 0 : 3]!, v.th.dark ? 0.22 : 0.1) : withAlpha(v.th.text, 0.03);
    g.fill();
    g.strokeStyle = active ? v.th.series[slot === 'a' ? 0 : 3]! : withAlpha(v.th.text, 0.15);
    g.lineWidth = active ? 2 : 1;
    g.stroke();
    g.restore();
    drawFood(v, id, tile.x + tile.w / 2, tile.y + tile.h / 2, Math.min(iconS, tile.h - 6));
    label(v, slot.toUpperCase(), tile.x + 9, tile.y + 10, { size: 11.5, weight: 700, align: 'center', color: v.th.series[slot === 'a' ? 0 : 3] });
    v.hit(`slot:${slot}`, tile, T(v, `Seite ${slot.toUpperCase()} wählen`, `choose side ${slot.toUpperCase()}`));
    const bx = tile.x + tile.w + 12;
    const bw = x0 + w - bx;
    const name = `${cap(loc(v, FOOD[id].short))} · ${v.fmt.num(m, 0)} g`;
    label(v, name, bx, ry + 12, { size: 14, weight: 700 });
    // Energiebalken
    const barY = ry + 24;
    const barH = Math.min(22, rowH * 0.3);
    // Platz für die Beschriftung rechts neben dem Balken freihalten
    const reserve = measure(v, s.simple ? '8888 kJ' : '8888 kJ · 888 kcal', 13.5, 700) + 10;
    const full = Math.max(bw * 0.45, bw - 4 - reserve);
    let xx = bx;
    for (const [k, c] of [
      ['fat', col.fat],
      ['carbs', col.carbs],
      ['protein', col.protein],
    ] as const) {
      const ww = (e[k] / maxKj) * full;
      if (ww <= 0.3) continue;
      g.save();
      g.fillStyle = c;
      g.fillRect(xx, barY, ww, barH);
      g.restore();
      xx += ww;
    }
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.strokeRect(bx, barY, Math.max(1, xx - bx), barH);
    g.restore();
    const kjText = `${v.fmt.num(Math.round(e.kj), 0)} kJ${s.simple ? '' : ` · ${v.fmt.num(Math.round(e.kcal), 0)} kcal`}`;
    const kjW = measure(v, kjText, 13.5, 700);
    if (xx + 8 + kjW <= bx + bw) label(v, kjText, xx + 8, barY + barH / 2, { size: 13.5, weight: 700 });
    else label(v, kjText, xx - 6, barY + barH / 2, { size: 13.5, weight: 700, align: 'right', color: '#ffffff' });
    // Nährstoffe in g
    const gy = barY + barH + 12;
    if (gy + 6 < ry + rowH) {
      const items = [
        [T(v, 'Fett', 'fat'), e.grams.fat],
        [T(v, 'Kohlenhydrate', 'carbs'), e.grams.carbs],
        [T(v, 'Eiweiß', 'protein'), e.grams.protein],
      ] as const;
      let gx = bx;
      for (const [n, val] of items) {
        const t = `${n} ${v.fmt.num(val, val < 10 && val % 1 ? 1 : 0)} g`;
        const tw = measure(v, t, 12);
        if (gx + tw > bx + bw) break;
        label(v, t, gx, gy, { size: 12, color: v.th.muted });
        gx += tw + 14;
      }
    }
  });
  // Fuß: Vergleich und Rechenweg
  let fy = y + 2 * rowH + 4;
  if (s.a !== s.b || s.ma !== s.mb) {
    const aFirst = ea.kj >= eb.kj;
    const [big, small] = aFirst ? [s.a, s.b] : [s.b, s.a];
    const [kb, ks] = aFirst ? [ea.kj, eb.kj] : [eb.kj, ea.kj];
    const ratio = ratioText(v, kb, ks);
    const tag = (first: boolean) => (first === aFirst ? '(A)' : '(B)');
    if (ratio) fy += paragraph(v, `${cap(loc(v, FOOD[big].short))} ${tag(true)} ${T(v, 'liefert', 'gives')} ${ratio} ${loc(v, FOOD[small].short)} ${tag(false)}.`, x0, fy, w, { size: 13.5, weight: 600, maxH: Math.max(18, bottom - fy) }) + 4;
  }
  if (!s.simple && fy + 16 < bottom) {
    const e = s.slot === 'a' ? ea : eb;
    const gm = (x: number) => v.fmt.num(x, x < 10 && x % 1 ? 1 : 0);
    const calc = `${s.slot.toUpperCase()}: ${gm(e.grams.fat)} g · ${KJ_PER_G.fat} + ${gm(e.grams.carbs)} g · ${KJ_PER_G.carbs} + ${gm(e.grams.protein)} g · ${KJ_PER_G.protein} = ${v.fmt.num(Math.round(e.kj), 0)} kJ`;
    paragraph(v, calc + T(v, ' (Faktoren in kJ je g)', ' (factors in kJ per g)'), x0, fy, w, { size: 12.5, color: v.th.muted, maxH: bottom - fy });
  } else if (s.simple && fy + 16 < bottom) {
    const apples = ea.kj / energy('apfel', 100).kj;
    if (s.a !== 'apfel') paragraph(v, T(v, `So viel Energie wie in ${v.fmt.num(Math.max(0.1, Math.round(apples * 10) / 10), apples < 10 ? 1 : 0)} kleinen Äpfeln (je 100 g).`, `As much energy as ${v.fmt.num(Math.max(0.1, Math.round(apples * 10) / 10), apples < 10 ? 1 : 0)} small apples (100 g each).`), x0, fy, w, { size: 13, color: v.th.muted, maxH: bottom - fy });
  }
}

/** Rangliste der Kachel-Lebensmittel nach Brennwert je 100 g */
function drawRanking(v: View, r: Rect, s: EnergyState): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  const y0 = cardTitle(v, r, T(v, 'Rangliste je 100 g', 'Ranking per 100 g'), v.th.series[0]);
  const ids = byEnergy(TILES.brennwert);
  const bottom = r.y + r.h - 10;
  const x0 = r.x + 14;
  const w = r.w - 28;
  const n = ids.length;
  const rowH = Math.min(30, (bottom - y0) / n);
  if (rowH < 13) return;
  const maxKj = energy(ids[0]!).kj;
  const nameW = Math.min(w * 0.42, Math.max(...ids.map((id) => measure(v, cap(loc(v, FOOD[id].short)), 12.5))) + 8);
  const col = nutrientColors(v);
  ids.forEach((id, i) => {
    const y = y0 + i * rowH;
    const hl = id === s.a || id === s.b;
    const e = energy(id);
    label(v, cap(loc(v, FOOD[id].short)), x0, y + rowH / 2, { size: 12.5, weight: hl ? 700 : 400 });
    const bx = x0 + nameW;
    const bw = w - nameW;
    const bh = Math.max(6, rowH * 0.5);
    let xx = bx;
    for (const k of ['fat', 'carbs', 'protein'] as const) {
      const ww = (e[k] / maxKj) * (bw * 0.62);
      g.save();
      g.fillStyle = hl ? col[k] : withAlpha(col[k], 0.45);
      g.fillRect(xx, y + (rowH - bh) / 2, ww, bh);
      g.restore();
      xx += ww;
    }
    label(v, `${v.fmt.num(Math.round(e.kj), 0)} kJ`, xx + 6, y + rowH / 2, { size: 12, color: hl ? v.th.text : v.th.muted, weight: hl ? 700 : 400 });
  });
}
