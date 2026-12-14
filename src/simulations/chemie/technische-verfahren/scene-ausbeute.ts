import { bar, drawCard, fateColors, font, text, textCard, tx, withAlpha, type Row, type V } from './common';
import { equationOf, mainLoss, massOf, pretty, REACTION_INFO, type ReactionId, type YieldResult } from './model';

export interface AusbeuteState {
  re: ReactionId;
  res: YieldResult;
}

/** Masse in kg: ab 100 ohne, darunter eine Nachkommastelle */
const kg = (v: V, x: number): string => `${v.fmt.num(x, x >= 100 ? 0 : 1)} kg`;
const q = (v: V, s: string): string => (v.hid ? '?' : s);

/** Teilchenreihe, Balken und Ausbeute: der „Stoff“-Teil der Ansicht */
function resultCard(v: V, s: AusbeuteState, x: number, y: number, w: number): number {
  const g = v.g;
  const t = v.th;
  const r = REACTION_INFO[s.re];
  const res = s.res;
  const c = fateColors(t);
  const inner = w - 28;
  const bx = x + 14;
  const pitch = w < 400 ? 38 : 44;
  const h = 14 + 22 + 46 + 3 * pitch + 12 + 18 + 26 + 2 * 20 + 14;
  drawCard(g, { x, y, w, h }, t, c.product);
  let yy = y + 14;
  text(v, tx(v, 'Bilanz', 'Balance'), bx, yy + 11, { size: 13, weight: 800, color: c.product });
  yy += 22;
  text(v, tx(v, 'Ausbeute', 'Yield'), bx, yy + 30, { size: 13, weight: 600, color: t.muted });
  text(v, q(v, `${v.fmt.num(res.yield * 100, 1)} %`), bx + inner, yy + 34, { size: 32, weight: 800, color: c.product, align: 'right' });
  yy += 46;
  const max = v.hid ? Math.max(res.mIn, 1e-9) : Math.max(res.mIn, res.mTheo, 1e-9);
  const scale = inner / max;
  const rows: Array<{ label: string; seg: Array<[number, string]>; show: boolean }> = [
    { label: `${tx(v, 'eingesetzt', 'used')}: ${kg(v, res.mIn)} ${pretty(r.reactant.formula)}`, seg: [[res.mIn, withAlpha(t.text, 0.4)]], show: true },
    { label: `${tx(v, 'theoretisch möglich', 'theoretically possible')}: ${q(v, kg(v, res.mTheo))} ${pretty(r.product.formula)}`, seg: [[res.mTheo, withAlpha(t.text, 0.18)]], show: !v.hid },
    { label: `${tx(v, 'tatsächlich erhalten', 'actually obtained')}: ${q(v, kg(v, res.mOut))} ${pretty(r.product.formula)}`, seg: [[res.mOut, c.product]], show: !v.hid },
  ];
  rows.forEach((row, i) => {
    text(v, row.label, bx, yy + 12, { size: 12, weight: 600 });
    const by = yy + 18;
    g.save();
    g.fillStyle = withAlpha(t.text, 0.06);
    g.fillRect(bx, by, inner, 16);
    g.restore();
    if (i === 1 && !v.hid) {
      // theoretische Masse in die vier Verbleib-Teile zerlegen
      let px = bx;
      const parts: Array<[number, string]> = [
        [res.parts.product, c.product],
        [res.parts.unreacted, c.unreacted],
        [res.parts.side, c.side],
        [res.parts.lost, c.lost],
      ];
      for (const [m, col] of parts) {
        bar(v, px, by, m * scale, 16, col);
        px += m * scale;
      }
    } else if (row.show) {
      bar(v, bx, by, row.seg[0]![0] * scale, 16, i === 0 ? withAlpha(t.text, 0.5) : row.seg[0]![1]);
    } else if (i >= 1) {
      text(v, '?', bx + 6, by + 12, { size: 13, weight: 800, color: t.muted });
    }
    yy += pitch;
  });
  yy += 12;
  // Teilchenreihe: 20 Portionen
  text(v, tx(v, '20 Portionen des Einsatzstoffs', '20 portions of the starting material'), bx, yy + 11, { size: 11, weight: 600, color: t.muted });
  yy += 18;
  const rad = Math.min(8.5, inner / 20 / 2 - 1);
  const list: string[] = [];
  if (!v.hid) {
    for (let i = 0; i < res.dots.product; i++) list.push(c.product);
    for (let i = 0; i < res.dots.unreacted; i++) list.push(c.unreacted);
    for (let i = 0; i < res.dots.side; i++) list.push(c.side);
    for (let i = 0; i < res.dots.lost; i++) list.push(c.lost);
  }
  const step = inner / 20;
  for (let i = 0; i < 20; i++) {
    g.save();
    g.beginPath();
    g.arc(bx + step * (i + 0.5), yy + 12, rad, 0, Math.PI * 2);
    g.fillStyle = list[i] ?? withAlpha(t.text, 0.12);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.25);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  yy += 26;
  const leg: Array<[string, string, number]> = [
    [c.product, tx(v, 'Produkt', 'product'), res.parts.product],
    [c.unreacted, tx(v, 'nicht umgesetzt', 'not converted'), res.parts.unreacted],
    [c.side, tx(v, 'Nebenprodukt', 'by-product'), res.parts.side],
    [c.lost, tx(v, 'verloren', 'lost'), res.parts.lost],
  ];
  leg.forEach(([col, lab, m], i) => {
    const lx = bx + (i % 2) * (inner / 2);
    const ly = yy + Math.floor(i / 2) * 20;
    g.save();
    g.fillStyle = col;
    g.beginPath();
    g.arc(lx + 5, ly + 8, 4.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    text(v, `${lab}${v.hid ? '' : ` (${v.fmt.num(m, m >= 100 ? 0 : 1)})`}`, lx + 14, ly + 12, { size: 11, weight: 500 });
  });
  return h;
}

export function drawAusbeute(v: V, s: AusbeuteState): void {
  const g = v.g;
  const t = v.th;
  const narrow = v.W < 600;
  const M = 12;
  const r = REACTION_INFO[s.re];
  const res = s.res;
  // Kopf: Name und Gleichung
  const eq = equationOf(s.re);
  const hh = narrow ? 54 : 62;
  drawCard(g, { x: M, y: M, w: v.W - 2 * M, h: hh }, t, t.series[0]);
  text(v, `${r.name[v.lang]} · ${r.where[v.lang]}`, v.W / 2, M + (narrow ? 17 : 19), { size: 12, weight: 700, color: t.muted, align: 'center' });
  let size = 18;
  g.font = font(v, size, 800);
  while (size > 11 && g.measureText(eq).width > v.W - 2 * M - 24) {
    size -= 1;
    g.font = font(v, size, 800);
  }
  text(v, eq, v.W / 2, M + (narrow ? 40 : 46), { size, weight: 800, align: 'center' });

  const fmt = v.fmt;
  const mr = massOf(r.reactant.formula);
  const mp = massOf(r.product.formula);
  const yl = tx(v, 'Ausbeute', 'Yield');
  const steps: Row[] = narrow
    ? [
        { t: `n(${pretty(r.reactant.formula)}) = ${kg(v, res.mIn)} ÷ ${fmt.num(mr, 2)} g/mol = ${fmt.num(res.nIn, 2)} kmol`, weight: 600 },
        { t: `${r.reactant.nu} mol ${pretty(r.reactant.formula)} → ${r.product.nu} mol ${pretty(r.product.formula)}: n(${pretty(r.product.formula)}) = ${q(v, `${fmt.num(res.nTheo, 2)} kmol`)}`, weight: 600, gap: 3 },
        { t: `m(${pretty(r.product.formula)}) = ${q(v, fmt.num(res.nTheo, 2))} kmol · ${fmt.num(mp, 2)} g/mol = ${q(v, kg(v, res.mTheo))}`, weight: 600, gap: 3 },
        { t: `${yl} = ${q(v, kg(v, res.mOut))} ÷ ${q(v, kg(v, res.mTheo))} = ${q(v, `${fmt.num(res.yield * 100, 1)} %`)}`, weight: 700, gap: 3, color: fateColors(t).product },
      ]
    : [
        { t: `1. n(${pretty(r.reactant.formula)}) = m ÷ M = ${kg(v, res.mIn)} ÷ ${fmt.num(mr, 2)} g/mol = ${fmt.num(res.nIn, 2)} kmol`, weight: 600 },
        { t: `2. ${tx(v, 'Aus der Gleichung', 'From the equation')}: ${r.reactant.nu} mol ${pretty(r.reactant.formula)} → ${r.product.nu} mol ${pretty(r.product.formula)}. n(${pretty(r.product.formula)}) = ${q(v, `${fmt.num(res.nTheo, 2)} kmol`)}`, weight: 600, gap: 3 },
        { t: `3. m(${pretty(r.product.formula)}) ${tx(v, 'theoretisch', 'theoretical')} = n · M = ${q(v, fmt.num(res.nTheo, 2))} kmol · ${fmt.num(mp, 2)} g/mol = ${q(v, kg(v, res.mTheo))}`, weight: 600, gap: 3 },
        { t: `4. ${yl} = m(${tx(v, 'erhalten', 'obtained')}) ÷ m(${tx(v, 'theoretisch', 'theoretical')}) = ${q(v, kg(v, res.mOut))} ÷ ${q(v, kg(v, res.mTheo))} = ${q(v, `${fmt.num(res.yield * 100, 1)} %`)}`, weight: 700, gap: 3, color: fateColors(t).product },
      ];
  const why: Row[] = [];
  const reasons = [
    ['unreacted', res.parts.unreacted, fateColors(t).unreacted, narrow ? tx(v, 'Nicht umgesetzt', 'Not converted') : tx(v, 'Nicht vollständig umgesetzt', 'Not fully converted')],
    ['side', res.parts.side, fateColors(t).side, tx(v, 'Nebenreaktion', 'Side reaction')],
    ['lost', res.parts.lost, fateColors(t).lost, tx(v, 'Verlust beim Abtrennen', 'Loss in separation')],
  ] as const;
  for (const [key, amount, col, name] of reasons) {
    if (amount > 1e-9 || v.hid) why.push({ t: `${name}: ${(narrow ? r.brief : r.reasons)[key][v.lang]}`, dot: col, gap: why.length ? 4 : 0 });
  }
  if (!why.length) why.push({ t: tx(v, 'Alle Verluste stehen auf 0 %: Die Ausbeute ist 100 %. In der Praxis wird das nie erreicht.', 'All losses are set to 0 %: the yield is 100 %. In practice this is never reached.') });
  else if (!narrow && !v.hid && mainLoss(res)) why.push({ t: tx(v, `Größter Verlust: ${reasons.find((x) => x[0] === mainLoss(res))![3].toLowerCase()}.`, `Largest loss: ${reasons.find((x) => x[0] === mainLoss(res))![3].toLowerCase()}.`), weight: 700, gap: 6 });

  const title1 = tx(v, 'Rechenweg', 'Calculation');
  const title2 = tx(v, 'Wohin geht der Rest?', 'Where does the rest go?');
  if (narrow) {
    let y = M + hh + 10;
    y += resultCard(v, s, M, y, v.W - 2 * M) + 10;
    y += textCard(v, M, y, v.W - 2 * M, title1, steps, t.series[0]) + 10;
    textCard(v, M, y, v.W - 2 * M, title2, why, t.series[3]);
  } else {
    const lw = Math.floor((v.W - 3 * M) * 0.5);
    const rx = 2 * M + lw;
    const y0 = M + hh + 10;
    const h1 = textCard(v, M, y0, lw, title1, steps, t.series[0]);
    textCard(v, M, y0 + h1 + 10, lw, title2, why, t.series[3]);
    resultCard(v, s, rx, y0, v.W - rx - M);
  }
}
