/**
 * Ansicht „Atomökonomie und E-Faktor“: zwei Reaktionen für dasselbe Produkt
 * untereinander mit Gleichung, Massenbalken (im Produkt / im Nebenprodukt),
 * Atomökonomie und E-Faktor. Vertieft mit eingesetzten Formeln.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { equationText } from '../../../sim-core/chem';
import { card, label, loc, measure, paragraph, T, wrap, type View } from './common';
import { itemTile } from './icons';
import { eFactor, economy, PAIRS, pairById, parsed, type Reaction } from './model';

export interface AtomState {
  pair: string;
  /** Ausbeute in % */
  yi: number;
  /** Hilfsstoffe in kg je kg Produkt */
  ax: number;
  simple: boolean;
  /** Aufgabenmodus: Lösung verdeckt */
  hide: boolean;
}

export const PAIR_SHORT: Record<string, { de: string; en: string }> = {
  eo: { de: 'Ethylenoxid', en: 'Ethylene oxide' },
  ethanol: { de: 'Ethanol', en: 'Ethanol' },
  h2: { de: 'Wasserstoff', en: 'Hydrogen' },
  einzeln: { de: 'Ammoniak und ASS', en: 'Ammonia and aspirin' },
};

/** Zahl in Prozent mit höchstens einer Nachkommastelle */
const pct = (v: View, x: number) => `${v.fmt.num(x * 100, 1)} %`;

export function drawAtomView(v: View, r: Rect, s: AtomState): void {
  const pad = 10;
  const narrow = r.w < 600;
  const pair = pairById(s.pair);
  // Paarwahl
  const tileH = narrow ? 44 : 46;
  const cols = narrow ? 2 : 4;
  const rows = Math.ceil(PAIRS.length / cols);
  const tw = (r.w - 2 * pad - (cols - 1) * 8) / cols;
  PAIRS.forEach((p, i) => {
    const rect = { x: pad + (i % cols) * (tw + 8), y: pad + Math.floor(i / cols) * (tileH + 8), w: tw, h: tileH };
    itemTile(v, rect, loc(v, PAIR_SHORT[p.id]!), `rp:${p.id}`, p.id === s.pair, v.th.series[0]!, null, false);
  });
  const top = pad + rows * (tileH + 8);
  const lessonText = s.hide ? '' : loc(v, pair.lesson);
  const lessonNeed = s.hide ? 30 : paragraph(v, lessonText, 0, 0, r.w - 2 * pad - 32, { size: 14, weight: 650, draw: false }) + 26;
  const lessonH = Math.max(narrow ? 64 : 46, Math.min(96, lessonNeed));
  const cardH = (r.h - top - lessonH - 3 * pad) / 2;
  pair.reactions.forEach((re, i) => drawReaction(v, { x: pad, y: top + i * (cardH + pad), w: r.w - 2 * pad, h: cardH }, re, i, s, narrow));
  // Lehre des Paars
  const lr: Rect = { x: pad, y: top + 2 * (cardH + pad), w: r.w - 2 * pad, h: lessonH };
  card(v, lr, v.th.series[4]);
  const lesson = s.hide ? T(v, 'Die Folgerung zeigt sich nach dem Aufdecken der Lösung.', 'The conclusion appears once the answer is revealed.') : loc(v, pair.lesson);
  paragraph(v, lesson, lr.x + 18, lr.y + (narrow ? 12 : 13), lr.w - 32, { size: 14, weight: 650, maxH: lr.h - 16 });
}

function drawReaction(v: View, c: Rect, re: Reaction, idx: number, s: AtomState, narrow: boolean): void {
  const accent = idx === 0 ? v.th.series[0]! : v.th.series[3]!;
  card(v, c, accent);
  const g = v.g;
  const x0 = c.x + 16;
  const w = c.w - 32;
  const eco = economy(re);
  const waste = eco.massIn - eco.massProduct;
  const e = eFactor(eco.ae, s.yi / 100, s.ax);
  let y = c.y + 14;

  // Kopf: Weg A/B und Name
  const single = s.pair === 'einzeln';
  const tag = single ? (idx === 0 ? T(v, 'Reaktion 1', 'Reaction 1') : T(v, 'Reaktion 2', 'Reaction 2')) : idx === 0 ? T(v, 'Weg A', 'Route A') : T(v, 'Weg B', 'Route B');
  label(v, tag, x0, y + 8, { size: 13, weight: 700, color: accent });
  let ns = 14;
  while (ns > 12 && measure(v, tag, 13, 700) + 10 + measure(v, loc(v, re.name), ns, 650) > w) ns -= 0.5;
  label(v, loc(v, re.name), x0 + measure(v, tag, 13, 700) + 10, y + 8, { size: ns, weight: 650 });
  // Hinweis rechts in der Kopfzeile, wenn er neben den Namen passt (sonst unten)
  const note = loc(v, re.note);
  const noteRight = measure(v, note, 12.5) < w - (measure(v, tag, 13, 700) + 10 + measure(v, loc(v, re.name), ns, 650)) - 24;
  if (noteRight) label(v, note, x0 + w, y + 8, { size: 12.5, align: 'right', color: v.th.muted });
  y += 26;

  // Gleichung
  let eqTxt = equationText(parsed(re));
  let es = 17;
  while (es > 12 && measure(v, eqTxt, es, 500) > w) es -= 0.5;
  // zu lang: ohne Aggregatzustände
  if (measure(v, eqTxt, es, 500) > w) {
    eqTxt = equationText(parsed(re), { state: false });
    while (es > 11 && measure(v, eqTxt, es, 500) > w) es -= 0.5;
  }
  label(v, eqTxt, x0, y + 9, { size: es, weight: 500 });
  y += 24;

  // Massenbalken
  const bh = 20;
  const share = eco.massProduct / eco.massIn;
  g.save();
  roundRect(g, x0, y, w, bh, 5);
  if (!s.hide) {
    g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.5 : 0.45);
    g.fill();
  }
  if (s.hide) {
    roundRect(g, x0, y, w, bh, 5);
    g.setLineDash([4, 4]);
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
  } else {
    roundRect(g, x0, y, Math.max(6, w * share), bh, 5);
    g.fillStyle = v.th.series[2]!;
    g.fill();
  }
  g.restore();
  y += bh + 14;
  const q = (x: string) => (s.hide ? '?' : x);
  const lp = `${T(v, 'im Produkt', 'in the product')}: ${q(`${v.fmt.num(eco.massProduct, 1)} g`)}`;
  const lw = s.hide ? `${T(v, 'im Nebenprodukt', 'in the by-product')}: ?` : waste > 0.005 ? `${T(v, 'im Nebenprodukt', 'in the by-product')}: ${v.fmt.num(waste, 1)} g` : T(v, 'kein Nebenprodukt', 'no by-product');
  label(v, lp, x0, y, { size: 12.5, weight: 650, color: v.th.series[2] });
  label(v, lw, x0 + w, y, { size: 12.5, weight: 650, align: 'right', color: v.th.series[3] });
  y += 18;

  // Teilchenebene (einfach): Atome der Edukte; im Produkt farbig, im Nebenprodukt grau
  const peq = parsed(re);
  const atomsOf = (t: { coefficient: number; formula: { atoms: Record<string, number> } }) => t.coefficient * Object.values(t.formula.atoms).reduce((a, b) => a + b, 0);
  const nAll = peq.reactants.reduce((a, t) => a + atomsOf(t), 0);
  const nProd = atomsOf(peq.products[re.product]!);
  if (s.simple && !s.hide && nAll > 0 && nAll <= 40 && c.y + c.h - 10 - y >= (narrow ? 118 : 74)) {
    const lab = T(v, 'Atome', 'Atoms');
    const lx = x0 + measure(v, lab, 12, 600) + 10;
    const step = Math.min(14, (w - (lx - x0)) / nAll);
    label(v, lab, x0, y + 2, { size: 12, color: v.th.muted, weight: 600 });
    for (let k = 0; k < nAll; k++) {
      g.beginPath();
      g.arc(lx + step * k + step / 2, y + 2, Math.min(5, step / 2 - 0.5), 0, Math.PI * 2);
      g.fillStyle = k < nProd ? v.th.series[2]! : withAlpha(v.th.muted, 0.55);
      g.fill();
    }
    y += 18;
  }

  // Kennzahlen
  const half = narrow ? w : w / 2 - 8;
  const ae = `${T(v, 'Atomökonomie', 'Atom economy')} ${q(pct(v, eco.ae))}`;
  const ef = `${T(v, 'E-Faktor', 'E factor')} ${q(Number.isFinite(e) ? v.fmt.num(e, 2) : '–')}`;
  const f1 = T(
    v,
    `AE = m(Produkt) / m(Edukte) je Formelumsatz = ${q(`${v.fmt.num(eco.massProduct, 2)} / ${v.fmt.num(eco.massIn, 2)}`)}`,
    `AE = m(product) / m(reactants) per formula unit = ${q(`${v.fmt.num(eco.massProduct, 2)} / ${v.fmt.num(eco.massIn, 2)}`)}`,
  );
  const f2 = `E = 1 / (${q(v.fmt.num(eco.ae, 3))} · ${v.fmt.num(s.yi / 100, 2)}) − 1 + ${v.fmt.num(s.ax, 1)} = ${q(v.fmt.num(e, 2))}`;
  const w1 = T(v, 'Anteil der Masse, der im Produkt landet', 'Share of the mass that ends up in the product');
  const w2 = T(v, 'kg Abfall je kg Produkt', 'kg of waste per kg of product');
  const bottom = c.y + c.h - 10;
  let noteH = noteRight ? 0 : narrow ? 34 : 18;
  // zu wenig Platz: Hinweis entfällt, die Kennzahlen gehen vor
  if (!noteRight && (bottom - noteH - y) / (narrow ? 2 : 1) < 26) noteH = 0;
  const metricH = (bottom - noteH - y) / (narrow ? 2 : 1);
  const m1: Rect = { x: x0, y, w: half, h: metricH };
  const m2: Rect = narrow ? { x: x0, y: y + metricH, w: half, h: metricH } : { x: x0 + w / 2 + 8, y, w: half, h: metricH };
  for (const [m, head, formula, strong] of [
    [m1, ae, s.simple ? w1 : f1, accent],
    [m2, ef, s.simple ? w2 : f2, v.th.series[4]!],
  ] as [Rect, string, string, string][]) {
    label(v, head, m.x, m.y + 10, { size: 16, weight: 700, color: strong });
    if (m.h > 30) paragraph(v, formula, m.x, m.y + 24, m.w, { size: 12, color: v.th.muted, maxH: m.h - 22 });
  }
  if (!noteRight && noteH > 0) paragraph(v, note, x0, bottom - noteH + 4, w, { size: 12.5, color: v.th.muted, maxH: noteH });
}
