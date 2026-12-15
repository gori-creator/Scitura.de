/**
 * Ansicht „Energiebilanz“: Energieflussbild (Sankey-ähnlich) von links
 * „Aufwand“ nach rechts in „Mindestbedarf“ und „Abwärme“ (davon „genutzt“),
 * dazu Wirkungsgrad und der Vergleich der zwei Wege eines Produkts.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { molarMass, THERMO } from '../../../sim-core/chem';
import { card, cardTitle, label, legendItem, loc, measure, paragraph, T, type View } from './common';
import { itemTile, type ItemKey } from './icons';
import { C_AL, ENERGY_CASES, energyBalance, energyCase, H_FUS_AL, M_AL, T_MELT_AL, type EnergyBalance, type EnergyCase } from './model';

export interface EnergieState {
  ec: string;
  /** genutzter Anteil der Abwärme in % (0 … 60) */
  wr: number;
  simple: boolean;
  /** Aufgabenmodus: Lösung verdeckt */
  hide: boolean;
}

export const CASE_NAME: Record<string, { de: string; en: string }> = {
  'alu-prim': { de: 'Aluminium primär', en: 'Aluminium, primary' },
  'alu-rec': { de: 'Aluminium recycelt', en: 'Aluminium, recycled' },
  'nh3-grau': { de: 'Ammoniak grau', en: 'Ammonia, grey' },
  'nh3-gruen': { de: 'Ammoniak grün', en: 'Ammonia, green' },
};

/** Rohstoffbild je Fall */
const CASE_ITEM: Record<string, ItemKey> = { 'alu-prim': 'bauxit', 'alu-rec': 'schrott', 'nh3-grau': 'erdgas', 'nh3-gruen': 'windrad' };

const dHf = (species: string): number => THERMO.find((t) => t.species === species)?.dHf ?? 0;

/** Rechnung des Mindestbedarfs mit eingesetzten Zahlen (vertieft) */
export function minFormula(v: View, c: EnergyCase): string {
  const f = v.fmt;
  if (c.id === 'alu-prim') {
    const dh = -dHf('Al2O3(s)');
    return `${f.num(dh, 1)} kJ / (2 · ${f.num(M_AL, 2)} g) = ${f.num(c.min() , 2)} kJ/g ≈ ${f.num(c.min(), 1)} MJ/kg`;
  }
  if (c.id === 'alu-rec') {
    const heat = (C_AL * (T_MELT_AL - 25)) / 1000;
    return `${f.num(C_AL, 2)} J/(g·K) · ${f.num(T_MELT_AL - 25)} K = ${f.num(heat, 2)} kJ/g;  ${f.num(H_FUS_AL, 2)} kJ/mol / ${f.num(M_AL, 2)} g/mol = ${f.num(H_FUS_AL / M_AL, 2)} kJ/g;  ${T(v, 'Summe', 'sum')} ${f.num(c.min(), 2)} MJ/kg`;
  }
  return `(${f.num(1.5, 1)} · ${f.num(-dHf('H2O(g)'), 1)} − ${f.num(-dHf('NH3(g)'), 1)}) kJ/mol / ${f.num(molarMass('NH3'), 2)} g/mol = ${f.num(c.min(), 1)} MJ/kg`;
}

export function drawEnergieView(v: View, r: Rect, s: EnergieState): void {
  const pad = 10;
  const narrow = r.w < 600;
  const c = energyCase(s.ec);
  const bal = energyBalance(c, s.wr / 100);

  // Fallwahl
  const tileH = narrow ? 44 : 46;
  const cols = narrow ? 2 : 4;
  const tw = (r.w - 2 * pad - (cols - 1) * 8) / cols;
  ENERGY_CASES.forEach((e, i) => {
    const rect = { x: pad + (i % cols) * (tw + 8), y: pad + Math.floor(i / cols) * (tileH + 8), w: tw, h: tileH };
    itemTile(v, rect, loc(v, CASE_NAME[e.id]!), `ec:${e.id}`, e.id === s.ec, v.th.series[0]!, CASE_ITEM[e.id] ?? null, false);
  });
  const top = pad + Math.ceil(ENERGY_CASES.length / cols) * (tileH + 8);
  const rest = r.h - top - pad;
  if (!narrow) {
    const lw = Math.round((r.w - 3 * pad) * 0.62);
    drawFlow(v, { x: pad, y: top, w: lw, h: rest }, c, bal, s, narrow);
    const rw = r.w - 3 * pad - lw;
    const ch = Math.round(rest * 0.42);
    drawCompare(v, { x: 2 * pad + lw, y: top, w: rw, h: ch }, c, s);
    drawText(v, { x: 2 * pad + lw, y: top + ch + pad, w: rw, h: rest - ch - pad }, c, s);
  } else {
    if (rest < 540) {
      // Telefon: Vergleichskarte entfällt, das Energieflussbild bekommt mehr Platz
      const fh = Math.round(rest * 0.64);
      drawFlow(v, { x: pad, y: top, w: r.w - 2 * pad, h: fh }, c, bal, s, narrow);
      drawText(v, { x: pad, y: top + fh + pad, w: r.w - 2 * pad, h: rest - fh - pad }, c, s);
      return;
    }
    const fh = Math.round(rest * 0.46);
    const ch = Math.round(rest * 0.2);
    drawFlow(v, { x: pad, y: top, w: r.w - 2 * pad, h: fh }, c, bal, s, narrow);
    drawCompare(v, { x: pad, y: top + fh + pad, w: r.w - 2 * pad, h: ch }, c, s);
    drawText(v, { x: pad, y: top + fh + ch + 2 * pad, w: r.w - 2 * pad, h: rest - fh - ch - 2 * pad }, c, s);
  }
}

/** Band von links (x1, y1 … y1 + h1) nach rechts (x2, y2 … y2 + h2) */
function ribbon(v: View, x1: number, y1: number, h1: number, x2: number, y2: number, h2: number, color: string): void {
  const g = v.g;
  const mx = (x1 + x2) / 2;
  g.save();
  g.beginPath();
  g.moveTo(x1, y1);
  g.bezierCurveTo(mx, y1, mx, y2, x2, y2);
  g.lineTo(x2, y2 + h2);
  g.bezierCurveTo(mx, y2 + h2, mx, y1 + h1, x1, y1 + h1);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.restore();
}

function drawFlow(v: View, rc: Rect, c: EnergyCase, b: EnergyBalance, s: EnergieState, narrow: boolean): void {
  const g = v.g;
  card(v, rc, v.th.series[0]);
  const head = cardTitle(v, rc, T(v, 'Wohin geht die Energie?', 'Where does the energy go?'), v.th.series[0]);
  const x0 = rc.x + 16;
  const w = rc.w - 32;
  const bottomText = narrow ? 100 : 84;
  const hide = s.hide;
  const areaTop = head + 22;
  const H = Math.max(60, rc.y + rc.h - bottomText - areaTop - 28);
  const barW = 26;
  const nameUn = T(v, 'Abwärme (ungenutzt)', 'Waste heat (unused)');
  const nameW = Math.max(measure(v, T(v, 'Mindestbedarf', 'Minimum demand'), 12.5, 650), measure(v, nameUn, 12.5, 650), measure(v, T(v, 'Abwärme genutzt', 'Waste heat used'), 12.5, 650), measure(v, '99,9 MJ/kg', 13, 700));
  const wrapNames = nameW + 6 > w * 0.5;
  const labW = Math.min(w * 0.5, wrapNames ? Math.max(measure(v, T(v, 'Mindestbedarf', 'Minimum demand'), 12.5, 650), measure(v, '(ungenutzt)', 12.5, 650)) + 6 : nameW + 6);
  const xr = x0 + w - labW - barW - 8;
  const cMin = v.th.series[0]!;
  const cLoss = v.th.series[3]!;
  const cUse = v.th.series[2]!;
  const unit = (x: number) => `${v.fmt.num(x, x < 10 ? 2 : 1)} MJ/kg`;

  // links: Aufwand
  label(v, `${T(v, 'Aufwand', 'Input')}: ${unit(b.input)}`, x0, head + 6, { size: 13, weight: 700 });
  const sc = H / b.input;
  const hMin = b.min * sc;
  const hLoss = b.loss * sc;
  const hRec = b.recovered * sc;
  const hUn = hLoss - hRec;
  g.save();
  if (hide) {
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fillRect(x0, areaTop, barW, H);
  } else {
    g.fillStyle = cMin;
    g.fillRect(x0, areaTop, barW, hMin);
    g.fillStyle = cLoss;
    g.fillRect(x0, areaTop + hMin, barW, hLoss);
  }
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.strokeRect(x0, areaTop, barW, H);
  g.restore();

  // rechts: Blöcke mit Lücken
  const gap = 10;
  const yMin = areaTop;
  const yUn = yMin + hMin + gap;
  const yRec = yUn + hUn + (hRec > 0.5 ? gap : 0);
  const xl = x0 + barW;
  if (hide) {
    label(v, `${T(v, 'Mindestbedarf', 'Minimum demand')}: ?`, xr, areaTop + 10, { size: 12.5, weight: 650, color: v.th.muted });
    label(v, `${T(v, 'Abwärme', 'Waste heat')}: ?`, xr, areaTop + 32, { size: 12.5, weight: 650, color: v.th.muted });
  }
  if (!hide) ribbon(v, xl, areaTop, hMin, xr, yMin, hMin, withAlpha(cMin, 0.45));
  if (!hide) ribbon(v, xl, areaTop + hMin, hUn, xr, yUn, hUn, withAlpha(cLoss, 0.4));
  if (!hide && hRec > 0.5) ribbon(v, xl, areaTop + hMin + hUn, hRec, xr, yRec, hRec, withAlpha(cUse, 0.5));
  if (!hide) {
    g.save();
    g.fillStyle = cMin;
    g.fillRect(xr, yMin, barW, hMin);
    g.fillStyle = cLoss;
    g.fillRect(xr, yUn, barW, hUn);
    if (hRec > 0.5) {
      g.fillStyle = cUse;
      g.fillRect(xr, yRec, barW, hRec);
    }
    g.restore();
  }

  // Beschriftungen rechts (nicht übereinander)
  const items: { y: number; name: string; value: string; color: string }[] = [
    { y: yMin + hMin / 2, name: T(v, 'Mindestbedarf', 'Minimum demand'), value: unit(b.min), color: cMin },
    { y: yUn + hUn / 2, name: nameUn, value: unit(b.loss - b.recovered), color: cLoss },
  ];
  if (hRec > 0.5) items.push({ y: yRec + hRec / 2, name: T(v, 'Abwärme genutzt', 'Waste heat used'), value: unit(b.recovered), color: cUse });
  const spacing = wrapNames ? 46 : 36;
  for (let i = 1; i < items.length; i++) items[i]!.y = Math.max(items[i]!.y, items[i - 1]!.y + spacing);
  if (!hide)
    for (const it of items) {
      const lx = xr + barW + 8;
      const cut = wrapNames ? it.name.indexOf(' ') : -1;
      if (cut > 0) {
        label(v, it.name.slice(0, cut), lx, it.y - 14, { size: 12.5, weight: 650, color: it.color });
        label(v, it.name.slice(cut + 1), lx, it.y, { size: 12.5, weight: 650, color: it.color });
        label(v, it.value, lx, it.y + 15, { size: 13, weight: 700 });
      } else {
        label(v, it.name, lx, it.y - 8, { size: 12.5, weight: 650, color: it.color });
        label(v, it.value, lx, it.y + 8, { size: 13, weight: 700 });
      }
    }

  // unten: Wirkungsgrad und Mindestbedarf
  let y = areaTop + H + 2 * 10 + 14;
  const used = b.recovered > 0.0005;
  const effName = used ? T(v, 'Wirkungsgrad = Mindestbedarf : Aufwand (netto)', 'Efficiency = minimum demand : net input') : T(v, 'Wirkungsgrad = Mindestbedarf : Aufwand', 'Efficiency = minimum demand : input');
  const effVal = hide ? '?' : `${v.fmt.num(b.min, b.min < 10 ? 2 : 1)} / ${v.fmt.num(b.net, 1)} = ${v.fmt.num(b.efficiency * 100, 0)} %`;
  y += paragraph(v, `${effName} = ${effVal}`, x0, y - 6, w, { size: 14, weight: 700, maxH: 40 }) - 2;
  if (used && !hide) {
    label(v, `${T(v, 'Aufwand netto', 'Net input')}: ${v.fmt.num(b.input, 1)} − ${v.fmt.num(b.recovered, 1)} = ${v.fmt.num(b.net, 1)} MJ/kg`, x0, y + 4, { size: 12.5, color: v.th.muted });
    y += 18;
  }
  const avail = rc.y + rc.h - y - 6;
  if (avail > 16 && !hide) paragraph(v, `${T(v, 'Mindestbedarf', 'Minimum demand')}: ${loc(v, c.minText)}`, x0, y, w, { size: 12.5, color: v.th.muted, maxH: avail });
}

function drawCompare(v: View, rc: Rect, c: EnergyCase, s: EnergieState): void {
  card(v, rc);
  const y0 = cardTitle(v, rc, T(v, 'Beide Wege im Vergleich', 'Both routes compared'));
  const cases = ENERGY_CASES.filter((e) => e.product === c.product);
  const balances = cases.map((e) => energyBalance(e, s.wr / 100));
  const max = Math.max(...balances.map((x) => x.input));
  const x0 = rc.x + 14;
  const w = rc.w - 28;
  const legendH = 24;
  const rowH = Math.min(46, (rc.y + rc.h - y0 - 8 - legendH) / cases.length);
  cases.forEach((e, i) => {
    const bal = balances[i]!;
    const y = y0 + i * rowH;
    const sel = e.id === c.id;
    label(v, loc(v, CASE_NAME[e.id]!), x0, y + 8, { size: 12.5, weight: sel ? 700 : 500, color: sel ? v.th.text : v.th.muted });
    const bw = Math.max(20, w - 100);
    const len = Math.max(3, (bal.input / max) * bw);
    const minLen = (bal.min / bal.input) * len;
    const g = v.g;
    g.save();
    g.fillStyle = v.th.series[3]!;
    g.fillRect(x0, y + 19, len, 12);
    if (!s.hide) {
      g.fillStyle = v.th.series[0]!;
      g.fillRect(x0, y + 19, minLen, 12);
    }
    if (sel) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.6;
      g.strokeRect(x0 - 1, y + 18, len + 2, 14);
    }
    g.restore();
    label(v, `${v.fmt.num(bal.input, 1)} MJ/kg`, x0 + Math.min(bw, len) + 8, y + 25, { size: 12.5, weight: 700 });
    v.hit(`ec:${e.id}`, { x: rc.x + 6, y, w: rc.w - 12, h: rowH }, loc(v, CASE_NAME[e.id]!));
  });
  const ly = rc.y + rc.h - 16;
  if (s.hide) {
    legendItem(v, x0, ly, v.th.series[3]!, T(v, 'Aufwand (Aufteilung verdeckt)', 'input (split hidden)'), 'box');
    return;
  }
  const wd = legendItem(v, x0, ly, v.th.series[0]!, T(v, 'Mindestbedarf', 'minimum demand'), 'box');
  legendItem(v, x0 + wd, ly, v.th.series[3]!, T(v, 'Abwärme', 'waste heat'), 'box');
}

function drawText(v: View, rc: Rect, c: EnergyCase, s: EnergieState): void {
  card(v, rc, v.th.series[2]);
  let y = cardTitle(v, rc, T(v, 'Merke', 'Remember'), v.th.series[2]);
  const x0 = rc.x + 14;
  const w = rc.w - 28;
  y += paragraph(v, T(v, 'Energie geht nicht verloren, sie wird zu Abwärme. Nur ein Teil der Abwärme lässt sich nutzen. Den Mindestbedarf spart man nie.', 'Energy is not lost, it becomes waste heat. Only part of the waste heat can be used. The minimum demand can never be saved.'), x0, y, w, { size: 13.5, weight: 600, maxH: rc.y + rc.h - y - 8 }) + 6;
  if (!s.simple && !s.hide && rc.y + rc.h - y > 30) {
    paragraph(v, `${T(v, 'Rechnung', 'Calculation')}: ${minFormula(v, c)}`, x0, y, w, { size: 12.5, color: v.th.muted, maxH: rc.y + rc.h - y - 8 });
  }
}

