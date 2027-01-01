/** Ansichten: Kreuzung mit Kindern, Häufigkeit in der Bevölkerung, genetische Beratung. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, drawChromosome, fit, frame, handle, label, loc, measure, meter, mix, paragraph, pedigreeSymbol, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { affected, after, BEFORE, carrier, childRisk, children, COMMON, frequencies, genoText, isDom, isX, PRIOR, share, type Before, type Mode, type Sex, type Test } from './model';
import { BEFORE_NAMES, BEFORE_WHY, TEST_NAMES } from './names';

/** 0,25 → „1 von 4“, 2/3 → „2 von 3“ */
export function oneIn(v: PanelView, p: number): string {
  const of = T(v, 'von', 'in');
  if (p <= 0) return T(v, 'nicht möglich', 'not possible');
  if (p >= 1) return T(v, 'sicher', 'certain');
  if (Math.abs(p - 2 / 3) < 1e-9) return `2 ${of} 3`;
  if (p > 0.55) return `${v.fmt.num(p * 100, 0)} ${of} 100`;
  const n = 1 / p;
  const k = n < 1000 ? 1 : 10 ** (Math.floor(Math.log10(n)) - 1);
  return `1 ${of} ${v.fmt.num(Math.round(n / k) * k, n < 10 && Math.abs(n - Math.round(n)) > 0.05 ? 1 : 0)}`;
}

/* ---------- Kreuzung ---------- */
/** Chromosom mit Allel; `y` = Y-Chromosom ohne dieses Gen */
export function drawAllele(v: PanelView, x: number, y: number, len: number, allele: 'A' | 'a' | 'Y' | '?', color: string): void {
  const th = v.th;
  const n = allele === 'Y' ? 0.5 : 1;
  const wd = len * 0.17;
  const gray = allele === 'Y' || allele === '?';
  const base = withAlpha(color, 0.45);
  drawChromosome(v.g, th, x, y, { length: len * n, width: wd, centromere: 0.38, chromatids: [gray ? [{ to: 1, color: th.muted }] : [{ to: 0.62, color: base }, { to: 0.8, color }, { to: 1, color: base }]] });
  label(v, allele, x + wd * 0.5 + 9, y + (allele === 'Y' ? 0 : len * 0.32), { size: Math.max(13, len * 0.26), weight: 750, color: gray ? th.muted : color });
}
/** Allele der Keimzellen: Merkmalsallele stehen hinten */
function gametes(m: Mode, sex: Sex, n: number): ('A' | 'a' | 'Y')[] {
  const hit = isDom(m) ? 'A' : 'a';
  const other = isDom(m) ? 'a' : 'A';
  if (isX(m) && sex === 'm') return [n ? hit : other, 'Y'];
  return [n === 2 ? hit : other, n >= 1 ? hit : other];
}
export function drawCross(v: PanelView, r: Rect, m: Mode, mother: number, father: number, seed: number, drawn: boolean): void {
  const g = v.g;
  const th = v.th;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.5);
  const hitColor = th.series[4]!;
  const otherColor = th.series[2]!;
  const colorOf = (k: 'A' | 'a' | 'Y') => ((k === 'A') === isDom(m) ? hitColor : otherColor);
  card(v, a, th.series[4]!);
  const y = cardTitle(v, a, T(v, 'Welche Chromosomen bekommen die Kinder?', 'Which chromosomes do the children get?'), th.series[4]!, T(v, 'Chromosomen der Kinder', 'The children’s chromosomes'));
  const x = a.x + f.inner;
  const w = a.w - 2 * f.inner;
  const h = a.y + a.h - f.inner - y;
  const side = Math.min(88, w * 0.24);
  const head = Math.min(70, h * 0.2);
  const cw = (w - side) / 2;
  const ch = (h - head - 4) / 2;
  const ma = gametes(m, 'f', mother);
  const fa = gametes(m, 'm', father);
  label(v, T(v, 'Vater', 'Father'), x, y + head * 0.3, { size: 14, weight: 700 });
  const ft = genoText(m, 'm', father);
  label(v, ft, x, y + head * 0.3 + 20, { size: 14, color: th.muted });
  label(v, T(v, 'Mutter', 'Mother'), x, y + head + 16, { size: 14, weight: 700 });
  label(v, genoText(m, 'f', mother), x, y + head + 36, { size: 14, color: th.muted });
  fa.forEach((k, i) => drawAllele(v, x + side + cw * (i + 0.5) - 6, y + head * 0.56, head * 0.62, k, colorOf(k)));
  ma.forEach((k, j) => drawAllele(v, x + side * 0.4, y + head + 50 + (j === 0 ? 0 : ch) + Math.min(40, (ch - 50) * 0.5) - (j ? 24 : 0), Math.min(50, ch * 0.42), k, colorOf(k)));
  ma.forEach((mk, j) =>
    fa.forEach((fk, i) => {
      const q: Rect = { x: x + side + i * cw + 3, y: y + head + j * ch + 3, w: cw - 6, h: ch - 6 };
      const sex: Sex = isX(m) ? (fk === 'Y' ? 'm' : 'f') : 'f';
      const hitA = isDom(m) ? 'A' : 'a';
      const n = (mk === hitA ? 1 : 0) + (fk === hitA ? 1 : 0);
      const on = affected(m, sex, n);
      const car = carrier(m, sex, n);
      roundRect(g, q.x, q.y, q.w, q.h, 10);
      g.fillStyle = v.hide ? withAlpha(th.text, 0.05) : on ? withAlpha(hitColor, th.dark ? 0.34 : 0.2) : withAlpha(otherColor, th.dark ? 0.2 : 0.1);
      g.fill();
      if (v.hide) {
        label(v, '?', q.x + q.w / 2, q.y + q.h / 2, { size: 30, weight: 700, align: 'center', color: th.muted });
        return;
      }
      const len = Math.min(64, q.h - 54);
      if (len > 18) {
        drawAllele(v, q.x + q.w * 0.3, q.y + 8 + len / 2, len, mk, colorOf(mk));
        drawAllele(v, q.x + q.w * 0.66, q.y + 8 + len / 2, len, fk, colorOf(fk));
      }
      const who = isX(m) ? (sex === 'm' ? T(v, 'Sohn', 'Son') : T(v, 'Tochter', 'Daughter')) : '';
      const t = `${who ? `${who} ` : ''}${genoText(m, sex, n)}`;
      label(v, t, q.x + q.w / 2, q.y + q.h - 30, { size: fit(v, t, 15, q.w - 8, 700), weight: 700, align: 'center' });
      const s = on ? T(v, 'mit Merkmal', 'with trait') : car ? T(v, 'Überträgerin', 'carrier') : T(v, 'ohne Merkmal', 'without trait');
      const s2 = car && !isX(m) ? T(v, 'Überträger/in', 'carrier') : s;
      label(v, s2, q.x + q.w / 2, q.y + q.h - 12, { size: fit(v, s2, 13, q.w - 6), align: 'center' });
    }),
  );

  card(v, b, th.series[0]!);
  const bx = b.x + f.inner;
  const bw = b.w - 2 * f.inner;
  let cy = cardTitle(v, b, T(v, 'Anteil der Kinder mit Merkmal', 'Share of children with the trait'), th.series[0]!) + 2;
  const sons = share(m, mother, father, 'm', affected);
  const daughters = share(m, mother, father, 'f', affected);
  const pct = (p: number) => `${v.fmt.num(p * 100, 0)} %`;
  meter(v, bx, cy, bw, T(v, 'Söhne', 'Sons'), pct(sons), v.hide ? null : sons, hitColor);
  meter(v, bx, cy + 34, bw, T(v, 'Töchter', 'Daughters'), pct(daughters), v.hide ? null : daughters, hitColor);
  cy += 76;
  const kids = children(m, mother, father, 100, seed);
  const area = b.y + b.h - f.inner - cy;
  if (!drawn || v.hide) {
    paragraph(v, T(v, 'Jedes Kind ist ein neuer Zufall. Der Anteil gilt für sehr viele Kinder, in einer einzelnen Familie kann es ganz anders kommen. Lose 100 Kinder aus.', 'Every child is a new chance event. The share holds for very many children, a single family can turn out quite differently. Draw 100 children.'), bx, cy, bw, { size: 14, maxH: area });
    return;
  }
  const cols = bw > area * 1.1 ? 20 : 14;
  const rows = Math.ceil(100 / cols);
  const s = Math.min(bw / cols, (area - 46) / rows);
  const x0 = bx + (bw - s * cols) / 2;
  kids.forEach((k, i) => {
    const px = x0 + ((i % cols) + 0.5) * s;
    const py = cy + (Math.floor(i / cols) + 0.5) * s;
    g.beginPath();
    if (k.sex === 'm') g.rect(px - s * 0.34, py - s * 0.34, s * 0.68, s * 0.68);
    else g.arc(px, py, s * 0.37, 0, Math.PI * 2);
    g.fillStyle = affected(m, k.sex, k.n) ? hitColor : withAlpha(th.text, 0.1);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.5);
    g.lineWidth = 1;
    g.stroke();
  });
  const count = (sex: Sex) => `${kids.filter((k) => k.sex === sex && affected(m, sex, k.n)).length} ${T(v, 'von', 'of')} ${kids.filter((k) => k.sex === sex).length}`;
  const t = T(v, `Gelost: ${count('m')} Söhnen und ${count('f')} Töchtern mit Merkmal.`, `Drawn: ${count('m')} sons and ${count('f')} daughters with the trait.`);
  paragraph(v, t, bx, cy + s * rows + 8, bw, { size: 13.5, maxH: 40 });
}

/* ---------- Häufigkeit ---------- */
export function drawFrequency(v: PanelView, r: Rect, q: number, x: boolean, set: (q: number) => void): void {
  const g = v.g;
  const th = v.th;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.46);
  const car = th.series[3]!;
  const hit = th.series[4]!;
  const men = th.series[0]!;
  const ax = chart(v, a, { title: T(v, 'Überträger und Merkmalsträger', 'Carriers and people with the trait'), short: T(v, 'Wie viele Menschen?', 'How many people?'), accent: hit, x1: 50, y1: 50, xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 10, 20, 30, 40, 50], xLabel: T(v, 'Anteil des Merkmalsallels (%)', 'share of the trait allele (%)'), yLabel: '%' });
  curve(v, ax, 50, (k) => 2 * k * (1 - k / 100), car);
  curve(v, ax, 50, (k) => (k * k) / 100, hit);
  if (x) curve(v, ax, 50, (k) => k, men);
  const name = (t: string, k: number, y: number, color: string, align: CanvasTextAlign = 'left') => label(v, t, ax.X(k), ax.Y(y), { size: 13, weight: 650, color, align, halo: true });
  name(x ? T(v, 'Überträgerinnen', 'female carriers') : T(v, 'Überträger', 'carriers'), 22, 45, car, 'right');
  name(x ? T(v, 'Frauen', 'women') : T(v, 'mit Merkmal', 'with trait'), 49, 5, hit, 'right');
  if (x) name(T(v, 'Männer', 'men'), 38, 31, men);
  handle(v, ax, q * 100, 200 * q * (1 - q), car);
  v.grab('q', { x: ax.left, y: ax.top, w: ax.right - ax.left, h: ax.bottom - ax.top }, (px) => set(Math.min(50, Math.max(1, Math.round(ax.invX(px))))));

  card(v, b, car);
  const bx = b.x + f.inner;
  const bw = b.w - 2 * f.inner;
  let cy = cardTitle(v, b, x ? T(v, '250 Männer und 250 Frauen', '250 men and 250 women') : T(v, '500 Menschen', '500 people'), car) + 2;
  const bottom = b.y + b.h - f.inner;
  const rnd = seededRandom(17);
  const field = (px: number, w: number, n: number, sex: Sex) => {
    const w3 = frequencies(q, x, sex);
    const on = x && sex === 'm' ? w3[1] : w3[2];
    const ca = x && sex === 'm' ? 0 : w3[1];
    const h = Math.max(60, bottom - cy - 92);
    const cols = Math.max(5, Math.round(Math.sqrt((n * w) / h)));
    const s = Math.min(w / cols, h / Math.ceil(n / cols));
    const nOn = Math.round(on * n);
    const nCa = Math.round(ca * n);
    const order = mix(rnd, Array.from({ length: n }, (_, i) => i));
    for (let i = 0; i < n; i++) {
      const cx = px + ((i % cols) + 0.5) * s;
      const yy = cy + (Math.floor(i / cols) + 0.5) * s;
      const k = order[i]!;
      g.beginPath();
      if (x && sex === 'm') g.rect(cx - s * 0.34, yy - s * 0.34, s * 0.68, s * 0.68);
      else g.arc(cx, yy, s * 0.37, 0, Math.PI * 2);
      g.fillStyle = v.hide ? withAlpha(th.text, 0.12) : k < nOn ? (x && sex === 'm' ? men : hit) : k < nOn + nCa ? car : withAlpha(th.text, 0.13);
      g.fill();
    }
  };
  if (x) {
    field(bx, bw / 2 - 8, 250, 'm');
    field(bx + bw / 2 + 8, bw / 2 - 8, 250, 'f');
  } else field(bx, bw, 500, 'f');
  cy = bottom - 84;
  if (v.hide) {
    veil(v, { x: bx, y: cy, w: bw, h: 80 }, T(v, 'Rechne selbst', 'Work it out yourself'));
    return;
  }
  const w3 = frequencies(q, x, 'f');
  const rows: [string, number, string][] = x
    ? [[T(v, 'Männer mit Merkmal: q', 'Men with trait: q'), q, men], [T(v, 'Frauen mit Merkmal: q²', 'Women with trait: q²'), w3[2], hit], [T(v, 'Überträgerinnen: 2 · p · q', 'Female carriers: 2 · p · q'), w3[1], car]]
    : [[T(v, 'mit Merkmal: q²', 'with trait: q²'), w3[2], hit], [T(v, 'Überträger: 2 · p · q', 'carriers: 2 · p · q'), w3[1], car], [T(v, 'ohne das Allel: p²', 'without the allele: p²'), w3[0], th.muted]];
  rows.forEach(([t, p, color], i) => {
    const yy = cy + 14 + i * 28;
    g.fillStyle = color;
    g.beginPath();
    g.arc(bx + 6, yy, 6, 0, Math.PI * 2);
    g.fill();
    const val = oneIn(v, p);
    label(v, t, bx + 20, yy, { size: fit(v, t, 14, bw - 28 - measure(v, val, 15, 700)) });
    label(v, val, bx + bw, yy, { size: 15, weight: 700, align: 'right' });
  });
}

/* ---------- Beratung ---------- */
export interface Partner {
  before: Before;
  test: Test;
}
export function drawCounsel(v: PanelView, r: Rect, pa: Partner, pb: Partner): void {
  const g = v.g;
  const th = v.th;
  const f = frame(r);
  const [a, b] = split(r, f, 0.55, 0.56);
  card(v, a, th.series[4]!);
  const y = cardTitle(v, a, T(v, 'Ein Paar fragt nach: autosomal-rezessives Merkmal', 'A couple asks: autosomal recessive trait'), th.series[4]!, T(v, 'Ein Paar fragt nach', 'A couple asks'));
  const inner = a.w - 2 * f.inner;
  const cw = (inner - 14) / 2;
  const risks = [pa, pb].map((p) => after(PRIOR[p.before], p.test));
  const size = f.narrow ? 30 : 40;
  ([[pa, 'm', 'a'], [pb, 'f', 'b']] as const).forEach(([p, sex, key], i) => {
    const x = a.x + f.inner + i * (cw + 14);
    let cy = y + size * 0.7 + 2;
    const cx = x + cw / 2;
    if (p.before === 'geschwister') {
      // Geschwisterlinie: Bruder oder Schwester mit Merkmal
      g.strokeStyle = withAlpha(th.text, 0.7);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx - size, cy);
      g.lineTo(cx - size, cy - size * 0.72);
      g.lineTo(cx + size, cy - size * 0.72);
      g.lineTo(cx + size, cy);
      g.stroke();
      pedigreeSymbol(v, { id: 0, sex: sex === 'm' ? 'f' : 'm', affected: true }, cx + (i ? size : -size), cy + 3, size, { color: th.series[4]!, text: ' ' });
      pedigreeSymbol(v, { id: 0, sex, affected: false }, cx + (i ? -size : size), cy + 3, size, { color: th.series[4]!, text: i ? 'B' : 'A' });
    } else pedigreeSymbol(v, { id: 0, sex, affected: false }, cx, cy + 3, size, { color: th.series[4]!, text: i ? 'B' : 'A' });
    cy += size * 0.5 + 14;
    label(v, i ? T(v, 'Partnerin B', 'Partner B') : T(v, 'Partner A', 'Partner A'), cx, cy, { size: 14, weight: 700, align: 'center' });
    cy += 14;
    const ch = f.narrow ? 27 : 31;
    BEFORE.forEach((k) => {
      const q: Rect = { x, y: cy, w: cw, h: ch };
      chip(v, q, loc(v, BEFORE_NAMES[k]), p.before === k, th.series[0]!, 13);
      v.hit(`vor-${key}-${k}`, q, loc(v, BEFORE_NAMES[k]));
      cy += ch + 5;
    });
    const tests: Test[] = ['offen', 'neg', 'pos'];
    // Handy: Foto links neben den Tests, sonst darüber
    const side = f.narrow ? 46 : 0;
    const sh = f.narrow ? 0 : Math.min(84, a.y + a.h - f.inner - cy - 3 * (ch + 5) - 6);
    if (side) photo(v, i ? 'blutroehrchen' : 'speichelprobe', { x: x - 2, y: cy + 8, w: side - 4, h: 3 * (ch + 5) - 5 });
    if (sh > 30) photo(v, i ? 'blutroehrchen' : 'speichelprobe', { x: cx - sh / 2, y: cy + 2, w: sh, h: sh });
    cy += Math.max(0, sh) + 8;
    tests.forEach((k) => {
      const q: Rect = { x: x + side, y: cy, w: cw - side, h: ch };
      chip(v, q, loc(v, TEST_NAMES[k]), p.test === k, th.series[3]!, 13);
      v.hit(`test-${key}-${k}`, q, loc(v, TEST_NAMES[k]));
      cy += ch + 5;
    });
  });

  card(v, b, th.series[0]!);
  const x = b.x + f.inner;
  const w = b.w - 2 * f.inner;
  let cy = cardTitle(v, b, T(v, 'Wie wahrscheinlich?', 'How likely?'), th.series[0]!) + 2;
  const show = (p: number): number | null => (v.hide ? null : p);
  meter(v, x, cy, w, T(v, 'A ist Überträger', 'A is a carrier'), oneIn(v, risks[0]!), show(risks[0]!), th.series[3]!);
  meter(v, x, cy + 36, w, T(v, 'B ist Überträgerin', 'B is a carrier'), oneIn(v, risks[1]!), show(risks[1]!), th.series[3]!);
  const risk = childRisk(risks[0]!, risks[1]!);
  meter(v, x, cy + 72, w, T(v, 'Kind mit Merkmal', 'Child with the trait'), oneIn(v, risk), show(risk), th.series[4]!);
  cy += 112;
  // Rechenweg als drei Kärtchen und Ergebnis
  const tiles: [string, string, string][] = [['A', oneIn(v, risks[0]!), th.series[3]!], ['B', oneIn(v, risks[1]!), th.series[3]!], [T(v, 'beide a', 'both a'), oneIn(v, 0.25), th.series[5]!], [T(v, 'Kind', 'child'), oneIn(v, risk), th.series[4]!]];
  const tw = (w - 3 * 18) / 4;
  tiles.forEach(([name, val, color], i) => {
    const q: Rect = { x: x + i * (tw + 18), y: cy, w: tw, h: 52 };
    roundRect(g, q.x, q.y, q.w, q.h, 9);
    g.fillStyle = withAlpha(color, th.dark ? 0.26 : 0.13);
    g.fill();
    const s = v.hide && i !== 2 ? '?' : val;
    label(v, name, q.x + tw / 2, cy + 15, { size: fit(v, name, 13, tw - 6), align: 'center', color: th.muted });
    label(v, s, q.x + tw / 2, cy + 36, { size: fit(v, s, 15, tw - 6, 700), weight: 700, align: 'center' });
    if (i) label(v, i === 3 ? '=' : '×', q.x - 9, cy + 26, { size: 17, weight: 700, align: 'center' });
  });
  cy += 64;
  const h = b.y + b.h - f.inner - cy;
  const t = v.hide
    ? T(v, 'Rechne: Wahrscheinlichkeit von A mal Wahrscheinlichkeit von B mal 1/4.', 'Work it out: probability of A times probability of B times 1/4.')
    : `${T(v, 'Kind: A × B × 1/4, denn beide müssen ihr a weitergeben.', 'Child: A × B × 1/4, because both have to pass on their a.')} ${
        pa.test === 'neg' || pb.test === 'neg' ? T(v, 'Ein negativer Test senkt das Risiko, aber nicht auf null: Er findet hier 9 von 10 Überträgern.', 'A negative test lowers the risk, but not to zero: here it finds 9 out of 10 carriers.') : pa.test === 'pos' || pb.test === 'pos' ? T(v, 'Ein positiver Test macht den Überträger sicher, nicht das Merkmal beim Kind.', 'A positive test makes the carrier certain, not the trait in the child.') : loc(v, BEFORE_WHY[pa.before])
      } ${T(v, `Ohne jede Vorgeschichte wären es ${oneIn(v, childRisk(COMMON, COMMON))}. Beratung informiert, entscheiden müssen die Menschen selbst.`, `Without any family history it would be ${oneIn(v, childRisk(COMMON, COMMON))}. Counselling informs, people decide for themselves.`)}`;
  paragraph(v, t, x, cy, w, { size: 14, maxH: h });
}
