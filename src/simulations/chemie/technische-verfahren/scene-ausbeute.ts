import { bar, drawCard, fateColors, floorCard, font, pill, stand, text, textCard, tx, withAlpha, type Row, type V } from './common';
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
  text(v, tx(v, '20 Portionen des Einsatzstoffs', '20 portions of the starting material'), bx, yy + 11, { size: 12, weight: 600, color: t.muted });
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
    text(v, `${lab}${v.hid ? '' : ` (${v.fmt.num(m, m >= 100 ? 0 : 1)})`}`, lx + 14, ly + 12, { size: 12, weight: 500 });
  });
  return h;
}

/** Fotos: Einsatzstoff, Anlage, Produkt (Kupferoxid und Tiegel werden gezeichnet) */
const PHOTOS: Record<ReactionId, { from: string | null; plant: string | null; to: string }> = {
  kalk: { from: 'kalkstein', plant: 'kalkofen', to: 'branntkalk' },
  eisen: { from: 'erz', plant: 'hochofen', to: 'eisen' },
  kupfer: { from: null, plant: null, to: 'kupfer' },
};

/** Pulverhaufen (Ersatz ohne Foto) */
function heap(v: V, cx: number, base: number, w: number, color: string): void {
  const g = v.g;
  const h = w * 0.42;
  g.save();
  const grad = g.createLinearGradient(cx - w / 2, base - h, cx + w / 2, base);
  grad.addColorStop(0, withAlpha(color, 0.72));
  grad.addColorStop(1, color);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(cx - w / 2, base);
  g.quadraticCurveTo(cx - w * 0.22, base - h * 0.55, cx - w * 0.07, base - h * 0.95);
  g.quadraticCurveTo(cx, base - h * 1.06, cx + w * 0.08, base - h * 0.93);
  g.quadraticCurveTo(cx + w * 0.24, base - h * 0.5, cx + w / 2, base);
  g.closePath();
  g.fill();
  // Körner
  for (let i = 0; i < 46; i++) {
    const u = ((i * 37) % 46) / 46;
    const d = ((i * 17) % 23) / 23;
    const top = h * 0.9 * (1 - Math.abs(u - 0.5) * 2);
    g.fillStyle = withAlpha(i % 3 ? '#ffffff' : '#000000', 0.16);
    g.beginPath();
    g.arc(cx + (u - 0.5) * w * 0.9, base - top * d * 0.9 - 2, 1.1, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Glühender Schmelztiegel (Ersatz ohne Foto) */
function crucible(v: V, cx: number, base: number, h: number): void {
  const g = v.g;
  const top = h * 0.42;
  const bot = h * 0.27;
  g.save();
  const glow = g.createRadialGradient(cx, base - h, 4, cx, base - h, h * 0.75);
  glow.addColorStop(0, 'rgba(255, 170, 60, 0.55)');
  glow.addColorStop(1, 'rgba(255, 150, 40, 0)');
  g.fillStyle = glow;
  g.fillRect(cx - h, base - h * 1.8, 2 * h, h * 1.8);
  const wall = g.createLinearGradient(cx - top, 0, cx + top, 0);
  wall.addColorStop(0, '#4b4643');
  wall.addColorStop(0.35, '#8a817b');
  wall.addColorStop(1, '#37322f');
  g.fillStyle = wall;
  g.beginPath();
  g.moveTo(cx - top, base - h * 0.92);
  g.quadraticCurveTo(cx - top * 0.95, base - h * 0.2, cx - bot, base);
  g.lineTo(cx + bot, base);
  g.quadraticCurveTo(cx + top * 0.95, base - h * 0.2, cx + top, base - h * 0.92);
  g.closePath();
  g.fill();
  g.fillStyle = '#6d6560';
  g.beginPath();
  g.ellipse(cx, base - h * 0.92, top, h * 0.09, 0, 0, Math.PI * 2);
  g.fill();
  const melt = g.createRadialGradient(cx, base - h * 0.91, 2, cx, base - h * 0.91, top * 0.86);
  melt.addColorStop(0, '#fff0b8');
  melt.addColorStop(0.5, '#ffb04a');
  melt.addColorStop(1, '#e0641c');
  g.fillStyle = melt;
  g.beginPath();
  g.ellipse(cx, base - h * 0.91, top * 0.86, h * 0.065, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Bühne oben: Einsatzstoff → Anlage → Produkt, darüber die Gleichung */
function stage(v: V, s: AusbeuteState, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const t = v.th;
  const narrow = v.W < 600;
  const r = REACTION_INFO[s.re];
  const ph = PHOTOS[s.re];
  const base = y + h - (narrow ? 40 : 46);
  floorCard(v, x, y, w, h, base - (narrow ? 10 : 16), t.series[0]);
  const eq = equationOf(s.re);
  let size = narrow ? 16 : 19;
  g.font = font(v, size, 800);
  while (size > 12 && g.measureText(eq).width > w - 24) {
    size -= 1;
    g.font = font(v, size, 800);
  }
  text(v, eq, x + w / 2, y + (narrow ? 24 : 30), { size, weight: 800, align: 'center' });
  const top = y + (narrow ? 36 : 44);
  const maxH = base - top;
  const c1 = x + w * 0.17;
  const c2 = x + w * 0.5;
  const c3 = x + w * 0.83;
  // Größe wächst mit der dritten Wurzel der Masse (Volumen), bezogen auf 2000 kg
  const f = (m: number) => Math.max(0.35, Math.min(1, Math.cbrt(m / 2000)));
  const full = Math.min(w * 0.27, maxH * 1.15);
  const w1 = full * f(s.res.mIn);
  if (!ph.from) heap(v, c1, base, w1, '#2b2a2c');
  else if (!stand(v, ph.from, c1, base, w1, maxH)) heap(v, c1, base, w1, s.re === 'eisen' ? '#8c3f2c' : '#a9a59c');
  const plant = ph.plant ? stand(v, ph.plant, c2, base, w * 0.24, maxH) : null;
  if (!plant) crucible(v, c2, base, maxH * 0.72);
  if (v.hid) text(v, '?', c3, base - maxH * 0.25, { size: 40, weight: 800, color: t.muted, align: 'center' });
  else if (!stand(v, ph.to, c3, base, full * f(s.res.mOut), maxH)) heap(v, c3, base, full * f(s.res.mOut), s.re === 'kalk' ? '#cfcfca' : s.re === 'eisen' ? '#7d8288' : '#b8632f');
  // Pfeile zur Anlage und weiter zum Produkt
  const half = plant ? plant.w / 2 : maxH * 0.3;
  const ay = base - maxH * 0.42;
  for (const [a, b] of [
    [c1 + full * 0.52, c2 - half - 8],
    [c2 + half + 8, c3 - full * 0.52],
  ] as const) {
    if (b - a < 14) continue;
    g.save();
    g.strokeStyle = t.series[0]!;
    g.fillStyle = t.series[0]!;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a, ay);
    g.lineTo(b - 9, ay);
    g.stroke();
    g.beginPath();
    g.moveTo(b, ay);
    g.lineTo(b - 11, ay - 7);
    g.lineTo(b - 11, ay + 7);
    g.closePath();
    g.fill();
    g.restore();
  }
  const ly = y + h - (narrow ? 18 : 20);
  const ps = narrow ? 12 : 13;
  pill(v, `${kg(v, s.res.mIn)} ${pretty(r.reactant.formula)}`, c1, ly, { size: ps });
  // „Schulversuch / Schmelzofen“ ist für die Plakette zu lang
  pill(v, s.re === 'kupfer' ? tx(v, 'Schmelztiegel', 'crucible') : r.where[v.lang], c2, ly, { size: ps, color: t.muted });
  pill(v, `${q(v, kg(v, s.res.mOut))} ${pretty(r.product.formula)}`, c3, ly, { size: ps, color: fateColors(t).product });
}

export function drawAusbeute(v: V, s: AusbeuteState): void {
  const t = v.th;
  const narrow = v.W < 600;
  const M = 12;
  const r = REACTION_INFO[s.re];
  const res = s.res;
  const hh = narrow ? 172 : 204;
  stage(v, s, M, M, v.W - 2 * M, hh);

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
