/**
 * Ansicht „Explosion“ (einfach): warum eine Explosion gefährlich ist.
 *  - Gasbildung: aus wenig Feststoff (Airbag-Treibsatz) entsteht sehr schnell
 *    sehr viel Gas; Rechnung mit Stoffmenge und molarem Volumen.
 *  - Verbrennen oder Explodieren: gleiche Energie, aber Leistung = Energie : Zeit.
 *  - Staub: Würfel teilen, Oberfläche wächst (Zerteilungsgrad).
 * Keine Herstellung, keine Mengen oder Mischungen von Sprengstoffen.
 */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, T, wrap, type View } from './common';
import { AIRBAG_TIME, airbagGas, CUBE_EDGE_MM, DENSITY_NAN3, dust, energyJ, FUELS, fuel, hash01, logPosition, M_NAN3, POWER_REFS, powerW, timeFromExp, type FuelId } from './model';

export type Part = 'gas' | 'zeit' | 'staub';

export interface BoomState {
  part: Part;
  m: number;
  tg: number;
  /** Fortschritt der Gasbildung 0 … 1 (1 = fertig) */
  phase: number;
  /** Zeit in s für die Zitterbewegung der Teilchen */
  time: number;
  fuel: FuelId;
  te: number;
  ka: number;
}

/** Würfel in Schrägansicht; (x, y) = vordere untere linke Ecke. */
function cube(v: View, x: number, y: number, s: number, fill: string, edge: string, alpha = 1): { dx: number; dy: number } {
  const dx = s * 0.45;
  const dy = s * 0.3;
  const g = v.g;
  g.save();
  g.globalAlpha = alpha;
  g.lineJoin = 'round';
  g.lineWidth = 1.5;
  g.strokeStyle = edge;
  // vorne
  g.fillStyle = fill;
  g.beginPath();
  g.rect(x, y - s, s, s);
  g.fill();
  g.stroke();
  // oben
  g.fillStyle = mixColor(fill, '#ffffff', 0.35);
  g.beginPath();
  g.moveTo(x, y - s);
  g.lineTo(x + s, y - s);
  g.lineTo(x + s + dx, y - s - dy);
  g.lineTo(x + dx, y - s - dy);
  g.closePath();
  g.fill();
  g.stroke();
  // rechts
  g.fillStyle = mixColor(fill, '#000000', 0.18);
  g.beginPath();
  g.moveTo(x + s, y - s);
  g.lineTo(x + s + dx, y - s - dy);
  g.lineTo(x + s + dx, y - dy);
  g.lineTo(x + s, y);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  return { dx, dy };
}

function layout(r: Rect, split: number, share = 0.5): { a: Rect; b: Rect; wide: boolean } {
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const gap = 10;
  if (wide) {
    const aw = Math.round(r.w * split) - gap;
    return { wide, a: { x: r.x + gap, y: r.y + gap, w: aw, h: r.h - 2 * gap }, b: { x: r.x + aw + 2 * gap, y: r.y + gap, w: r.w - aw - 3 * gap, h: r.h - 2 * gap } };
  }
  const ah = Math.round(r.h * share) - gap;
  return { wide, a: { x: r.x + gap, y: r.y + gap, w: r.w - 2 * gap, h: ah }, b: { x: r.x + gap, y: r.y + ah + 2 * gap, w: r.w - 2 * gap, h: r.h - ah - 3 * gap } };
}

/* ------------------------------------------------------------------ */
/* Gasbildung                                                          */
/* ------------------------------------------------------------------ */

const DOTS = 110;

function drawGas(v: View, r: Rect, s: BoomState): void {
  const { a, b } = layout(r, 0.54);
  const res = airbagGas(s.m, s.tg);
  const f = v.fmt;
  card(v, a, v.th.series[3]);
  const top = cardTitle(v, a, T(v, 'Aus wenig Feststoff wird viel Gas', 'A little solid becomes a lot of gas'), v.th.series[3], T(v, 'Feststoff wird Gas', 'Solid becomes gas'));
  const aw = a.w - 28;
  // verfügbare Höhe zwischen Überschrift und den beiden Zeilen unten
  const ah = a.y + a.h - 50 - top;
  // Gaswürfel so groß wie möglich; der Feststoff bleibt maßstäblich dazu
  const gapX = Math.max(20, aw * 0.08);
  const bigS = Math.max(40, Math.min((aw - gapX) / (1.45 * (1 + 1 / res.edgeRatio)), (ah - 56) / 1.3));
  const smallS = Math.max(6, bigS / res.edgeRatio);
  const baseY = top + 8 + bigS * 1.3 + Math.max(0, (ah - 56 - bigS * 1.3) / 2);
  const x0 = a.x + 14 + Math.max(0, (aw - gapX - (smallS + bigS) * 1.45) / 2);
  const gasX = x0 + smallS * 1.45 + gapX;
  const hot = Math.max(0, Math.min(1, (s.tg - 25) / 500));
  const gasCol = mixColor(v.th.series[0]!, v.th.series[3]!, hot);
  const p = s.phase;
  // Gaswürfel
  const gd = cube(v, gasX, baseY, bigS, mixColor(gasCol, v.th.bg, 0.78), gasCol, 0.3 + 0.7 * p);
  // Feststoff
  const sd = cube(v, x0, baseY, smallS, v.th.dark ? '#7b8798' : '#aab4c3', v.th.text, 1 - 0.55 * p);
  // Teilchen: vom Feststoff in den Gaswürfel
  const g = v.g;
  g.save();
  g.fillStyle = gasCol;
  const t = v.time;
  for (let i = 0; i < DOTS; i++) {
    const delay = hash01(i + 1) * 0.5;
    const q = Math.max(0, Math.min(1, (p * 1.5 - delay) / 0.5));
    const eq = 1 - (1 - q) * (1 - q);
    const u = hash01(i * 3 + 11);
    const w = hash01(i * 3 + 12);
    const hgt = hash01(i * 3 + 13);
    const tx = gasX + u * bigS + w * gd.dx;
    const ty = baseY - hgt * bigS - w * gd.dy;
    const sx = x0 + smallS / 2 + sd.dx / 2;
    const sy = baseY - smallS / 2 - sd.dy / 2;
    const jx = Math.sin(t * (2 + hash01(i) * 3) + i) * 3 * eq;
    const jy = Math.cos(t * (2 + hash01(i + 5) * 3) + i * 1.7) * 3 * eq;
    const px = sx + (tx - sx) * eq + jx;
    const py = sy + (ty - sy) * eq + jy;
    if (q > 0 || p >= 1) {
      g.beginPath();
      g.arc(px, py, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  // Beschriftung
  label(v, T(v, `Feststoff: ${f.sig(res.vSolid, 3)} cm³`, `Solid: ${f.sig(res.vSolid, 3)} cm³`), x0, baseY + 38, { size: 12.5, weight: 650 });
  label(v, T(v, `Gas: ${f.sig(res.vGas, 3)} L bei ${f.num(s.tg, 0)} °C`, `Gas: ${f.sig(res.vGas, 3)} L at ${f.num(s.tg, 0)} °C`), gasX, baseY + 16, { size: 12.5, weight: 650, color: gasCol });
  label(v, T(v, `Das Gas braucht rund ${f.sig(res.factor, 3)}-mal so viel Platz`, `The gas needs about ${f.sig(res.factor, 3)} times the space`), a.x + 14, a.y + a.h - 18, { size: 13, weight: 700, color: v.th.series[3] });
  // Zeitlupen-Hinweis
  const hint = T(v, `Zeitlupe: In Wirklichkeit dauert es etwa ${f.num(AIRBAG_TIME * 1000, 0)} ms.`, `Slow motion: in reality it takes about ${f.num(AIRBAG_TIME * 1000, 0)} ms.`);
  if (measure(v, hint, 11.5) < a.w - 28 && baseY + 52 < a.y + a.h - 40) label(v, hint, a.x + 14, a.y + a.h - 40, { size: 11.5, color: v.th.muted });

  /* ---------------- Rechnung ---------------- */
  card(v, b, v.th.series[0]);
  let y = cardTitle(v, b, T(v, 'Rechnung', 'Calculation'), v.th.series[0]);
  const x1 = b.x + 14;
  const w = b.w - 28;
  const lines = [
    { t: '2 NaN₃(s) → 2 Na(s) + 3 N₂(g)', c: v.th.text, wgt: 700 },
    { t: T(v, `n(NaN₃) = m : M = ${f.num(s.m, 0)} g : ${f.num(M_NAN3, 2)} g/mol = ${f.num(res.nSolid, 2)} mol`, `n(NaN₃) = m : M = ${f.num(s.m, 0)} g : ${f.num(M_NAN3, 2)} g/mol = ${f.num(res.nSolid, 2)} mol`), c: v.th.text, wgt: 500 },
    { t: T(v, `n(N₂) = 1,5 · n(NaN₃) = ${f.num(res.nGas, 2)} mol`, `n(N₂) = 1.5 · n(NaN₃) = ${f.num(res.nGas, 2)} mol`), c: v.th.text, wgt: 500 },
    { t: T(v, `V(N₂) = n · V_m = ${f.num(res.nGas, 2)} mol · ${f.num(res.vm, 1)} L/mol = ${f.num(res.vGas, 1)} L`, `V(N₂) = n · V_m = ${f.num(res.nGas, 2)} mol · ${f.num(res.vm, 1)} L/mol = ${f.num(res.vGas, 1)} L`), c: v.th.text, wgt: 500 },
    { t: T(v, `V(Feststoff) = m : ρ = ${f.num(s.m, 0)} g : ${f.num(DENSITY_NAN3, 3)} g/cm³ = ${f.num(res.vSolid, 1)} cm³`, `V(solid) = m : ρ = ${f.num(s.m, 0)} g : ${f.num(DENSITY_NAN3, 3)} g/cm³ = ${f.num(res.vSolid, 1)} cm³`), c: v.th.text, wgt: 500 },
    { t: T(v, `Faktor = ${f.num(res.vGas, 1)} L : ${f.num(res.vSolid, 1)} cm³ ≈ ${f.sig(res.factor, 3)}`, `Factor = ${f.num(res.vGas, 1)} L : ${f.num(res.vSolid, 1)} cm³ ≈ ${f.sig(res.factor, 3)}`), c: v.th.series[3]!, wgt: 750 },
  ];
  const room = b.y + b.h - y - 8;
  const size = b.w < 360 || room < 230 ? 12 : 13;
  for (const ln of lines) y += paragraph(v, ln.t, x1, y, w, { size, color: ln.c, weight: ln.wgt, maxH: room / 4 }) + 3;
  const note = T(
    v,
    `V_m = R·T : p bei ${f.num(s.tg, 0)} °C und 1 bar. Je heißer das Gas, desto mehr Raum: V ist proportional zu T. Im Airbag bindet der Treibsatz das entstehende Natrium mit weiteren Stoffen. Echte Explosionen: Druck und Temperatur sind viel höher.`,
    `V_m = R·T : p at ${f.num(s.tg, 0)} °C and 1 bar. The hotter the gas, the more space: V is proportional to T. In an airbag the propellant binds the sodium formed with other substances. Real explosions: pressure and temperature are much higher.`,
  );
  paragraph(v, note, x1, y + 4, w, { size: 11.5, color: v.th.muted, maxH: Math.max(24, b.y + b.h - y - 12) });
}

/* ------------------------------------------------------------------ */
/* Verbrennen oder explodieren                                         */
/* ------------------------------------------------------------------ */

function drawZeit(v: View, r: Rect, s: BoomState): void {
  const { a, b } = layout(r, 0.42);
  const f = v.fmt;
  const fl = fuel(s.fuel);
  const t = timeFromExp(s.te);
  const P = powerW(fl, t);
  const E = energyJ(fl) / 1e6;
  const timeText = t >= 1 ? `${f.sig(t, 3)} s` : t >= 1e-3 ? `${f.sig(t * 1e3, 3)} ms` : `${f.sig(t * 1e6, 3)} µs`;
  const powText = P >= 1e9 ? `${f.sig(P / 1e9, 3)} GW` : P >= 1e6 ? `${f.sig(P / 1e6, 3)} MW` : P >= 1e3 ? `${f.sig(P / 1e3, 3)} kW` : `${f.sig(P, 3)} W`;

  /* links: Energie und Rechnung */
  card(v, a, v.th.series[3]);
  let y = cardTitle(v, a, T(v, 'Energie in 1 kg', 'Energy in 1 kg'), v.th.series[3]);
  const x0 = a.x + 14;
  const w = a.w - 28;
  const barMax = 45;
  FUELS.forEach((fu) => {
    const sel = fu.id === s.fuel;
    const bh = 18;
    const lw = Math.min(150, w * 0.42);
    const bwMax = w - lw - 62;
    paragraph(v, loc(v, fu.name).replace(/ \(.*\)$/, ''), x0, y - 2, lw - 4, { size: 12, weight: sel ? 700 : 500, maxH: 30, lineHeight: 13 });
    v.g.save();
    roundRect(v.g, x0 + lw, y + 1, Math.max(3, (fu.mjPerKg / barMax) * bwMax), bh, 4);
    v.g.fillStyle = sel ? v.th.series[3]! : withAlpha(v.th.series[0]!, 0.6);
    v.g.fill();
    v.g.restore();
    label(v, `${f.num(fu.mjPerKg, fu.mjPerKg % 1 ? 1 : 0)} MJ`, x0 + lw + Math.max(3, (fu.mjPerKg / barMax) * bwMax) + 5, y + 1 + bh / 2, { size: 11.5, weight: 650 });
    v.hit(`fuel:${fu.id}`, { x: x0, y: y - 4, w, h: 30 }, loc(v, fu.name));
    y += 30;
  });
  y += 4;
  const bf = fuel('benzin');
  const tnt = fuel('tnt');
  y += paragraph(v, T(v, `Benzin enthält je kg etwa ${f.num(bf.mjPerKg / tnt.mjPerKg, 0)}-mal so viel Energie wie der TNT-Vergleichswert.`, `Petrol contains about ${f.num(bf.mjPerKg / tnt.mjPerKg, 0)} times as much energy per kg as the TNT reference value.`), x0, y, w, { size: 12, color: v.th.muted, maxH: 44 }) + 6;
  const room = a.y + a.h - y - 8;
  const lines = [
    T(v, `E = 1 kg · ${f.num(fl.mjPerKg, fl.mjPerKg % 1 ? 3 : 0)} MJ/kg = ${f.num(E, E % 1 ? 3 : 0)} MJ`, `E = 1 kg · ${f.num(fl.mjPerKg, fl.mjPerKg % 1 ? 3 : 0)} MJ/kg = ${f.num(E, E % 1 ? 3 : 0)} MJ`),
    T(v, `P = E : t = ${f.num(E, E % 1 ? 3 : 0)} MJ : ${timeText}`, `P = E : t = ${f.num(E, E % 1 ? 3 : 0)} MJ : ${timeText}`),
    T(v, `P ≈ ${powText}`, `P ≈ ${powText}`),
  ];
  lines.forEach((ln, i) => {
    y += paragraph(v, ln, x0, y, w, { size: 13, weight: i === 2 ? 800 : 600, color: i === 2 ? v.th.series[3] : v.th.text, maxH: room / 3 }) + 2;
  });
  paragraph(v, loc(v, fl.typical), x0, y + 4, w, { size: 11.5, color: v.th.muted, maxH: Math.max(20, a.y + a.h - y - 10) });

  /* rechts: Leistung auf Log-Skala */
  card(v, b, v.th.series[0]);
  const top = cardTitle(v, b, T(v, 'Leistung P = Energie : Zeit (Log-Skala)', 'Power P = energy : time (log scale)'), v.th.series[0], T(v, 'Leistung (Log-Skala)', 'Power (log scale)'));
  const LO = 10;
  const HI = 1e13;
  const rows: { name: string; w: number; me: boolean }[] = [...POWER_REFS.map((p) => ({ name: loc(v, p.name), w: p.w, me: false })), { name: T(v, `${loc(v, fl.name).replace(/ \(.*\)$/, '')} in ${timeText}`, `${loc(v, fl.name).replace(/ \(.*\)$/, '')} in ${timeText}`), w: P, me: true }];
  rows.sort((p, q) => p.w - q.w);
  const nameW = Math.min(wide(b) ? 170 : 120, b.w * 0.4);
  const axX0 = b.x + 12 + nameW;
  const axX1 = b.x + b.w - 16;
  const axY0 = top + 6;
  const axY1 = b.y + b.h - 44;
  const rh = (axY1 - axY0) / rows.length;
  rows.forEach((row, i) => {
    const cy = axY0 + i * rh + rh / 2;
    const bw = Math.max(3, logPosition(row.w, LO, HI) * (axX1 - axX0));
    if (row.me) {
      v.g.save();
      roundRect(v.g, b.x + 6, cy - rh / 2 + 1, b.w - 12, rh - 2, 6);
      v.g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.1);
      v.g.fill();
      v.g.restore();
    }
    const bh = Math.max(10, Math.min(20, rh - 8));
    v.g.save();
    roundRect(v.g, axX0, cy - bh / 2, bw, bh, 4);
    v.g.fillStyle = row.me ? v.th.series[3]! : withAlpha(v.th.series[0]!, 0.6);
    v.g.fill();
    v.g.restore();
    paragraph(v, row.name, b.x + 12, cy - 8, nameW - 4, { size: 12, weight: row.me ? 700 : 500, maxH: 30, lineHeight: 13 });
    const txt = row.w >= 1e9 ? `${f.sig(row.w / 1e9, 3)} GW` : row.w >= 1e6 ? `${f.sig(row.w / 1e6, 3)} MW` : row.w >= 1e3 ? `${f.sig(row.w / 1e3, 3)} kW` : `${f.sig(row.w, 3)} W`;
    const tw = measure(v, txt, 11.5, 650);
    const inside = bw > tw + 14;
    label(v, txt, inside ? axX0 + bw - 6 : axX0 + bw + 5, cy, { size: 11.5, weight: 650, align: inside ? 'right' : 'left', color: inside ? '#ffffff' : v.th.text });
  });
  v.g.save();
  v.g.strokeStyle = v.th.muted;
  v.g.beginPath();
  v.g.moveTo(axX0, axY1);
  v.g.lineTo(axX1, axY1);
  v.g.stroke();
  v.g.restore();
  const ticks: [number, string][] = [
    [1e1, '10 W'],
    [1e4, '10 kW'],
    [1e7, '10 MW'],
    [1e10, '10 GW'],
    [1e13, '10 TW'],
  ];
  ticks.forEach(([val, txt], i) => {
    if (b.w < 500 && i % 2 === 1) return;
    const x = axX0 + logPosition(val, LO, HI) * (axX1 - axX0);
    v.g.save();
    v.g.strokeStyle = v.th.muted;
    v.g.beginPath();
    v.g.moveTo(x, axY1);
    v.g.lineTo(x, axY1 + 4);
    v.g.stroke();
    v.g.restore();
    label(v, txt, x, axY1 + 14, { size: 11, color: v.th.muted, align: i === 0 ? 'left' : i === ticks.length - 1 ? 'right' : 'center' });
  });
  const ratio = P / 1e9;
  const long = T(v, `≈ ${f.sig(ratio, 3)} Kraftwerksblöcke (je 1 GW) – nur für Bruchteile einer Sekunde`, `≈ ${f.sig(ratio, 3)} power plant units (1 GW each) – for only a fraction of a second`);
  const brief = T(v, `≈ ${f.sig(ratio, 3)} Kraftwerksblöcke (je 1 GW)`, `≈ ${f.sig(ratio, 3)} power plant units (1 GW each)`);
  // schmal: kurze Fassung, damit die Zeile nicht über die Karte hinausragt
  const msg = ratio >= 1 ? (measure(v, long, 12, 650) <= b.w - 28 ? long : brief) : T(v, 'Gleiche Energie, viel längere Zeit: kleine Leistung', 'Same energy, much longer time: small power');
  label(v, msg, b.x + 14, b.y + b.h - 12, { size: 12, weight: 650, color: v.th.series[3] });
}

function wide(r: Rect): boolean {
  return r.w >= 360;
}

/* ------------------------------------------------------------------ */
/* Staub                                                               */
/* ------------------------------------------------------------------ */

const AREA_REFS: { cm2: number; de: string; en: string }[] = [
  { cm2: 150, de: 'Handfläche', en: 'palm of a hand' },
  { cm2: 623.7, de: 'DIN-A4-Blatt', en: 'A4 sheet' },
  { cm2: 41785, de: 'Tischtennisplatte', en: 'table tennis table' },
];

function dustName(v: View, edgeMm: number): string {
  if (edgeMm >= 5) return T(v, 'Holzklotz', 'wooden block');
  if (edgeMm >= 0.5) return T(v, 'Späne', 'shavings');
  if (edgeMm >= 0.05) return T(v, 'Sägemehl, Mehl', 'sawdust, flour');
  if (edgeMm >= 0.005) return T(v, 'feiner Staub', 'fine dust');
  return T(v, 'feinster Staub', 'finest dust');
}

function drawStaub(v: View, r: Rect, s: BoomState): void {
  const { a, b, wide } = layout(r, 0.46, 0.37);
  const f = v.fmt;
  const d = dust(s.ka);
  card(v, a, v.th.series[3]);
  const top = cardTitle(v, a, T(v, 'Einen Würfel immer feiner teilen', 'Dividing a cube ever finer'), v.th.series[3], T(v, 'Würfel teilen', 'Dividing a cube'));
  const n = Math.max(1, Math.min(14, Math.round(Math.pow(10, s.ka))));
  const side = Math.max(60, Math.min(a.w - 40, a.h - (top - a.y) - 84));
  const bx = a.x + (a.w - side) / 2;
  const by = top + 6;
  const gapF = n > 1 ? 0.22 : 0;
  const cell = side / n;
  const sq = cell * (1 - gapF);
  const col = mixColor(v.th.series[3]!, v.th.bg, 0.25);
  v.g.save();
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      roundRect(v.g, bx + i * cell + (cell - sq) / 2, by + j * cell + (cell - sq) / 2, sq, sq, Math.min(3, sq / 4));
      v.g.fillStyle = col;
      v.g.fill();
      v.g.strokeStyle = withAlpha(v.th.text, 0.4);
      v.g.lineWidth = 1;
      v.g.stroke();
    }
  }
  v.g.restore();
  const capY = by + side + 16;
  label(v, T(v, `Kante ${f.sig(d.edgeMm, 2)} mm · ${f.sig(d.count, 3)} Würfel`, `Edge ${f.sig(d.edgeMm, 2)} mm · ${f.sig(d.count, 3)} cubes`), a.x + a.w / 2, capY, { size: 12.5, weight: 650, align: 'center' });
  label(v, dustName(v, d.edgeMm), a.x + a.w / 2, capY + 17, { size: 12.5, color: v.th.series[3], weight: 700, align: 'center' });
  if (Math.pow(10, s.ka) > n + 0.5) {
    const note = T(v, 'Gezeichnet sind nur wenige Würfel – in Wirklichkeit viel mehr.', 'Only a few cubes are drawn – in reality there are many more.');
    wrap(v, note, a.w - 24, 11).forEach((ln, i) => label(v, ln, a.x + a.w / 2, capY + 33 + i * 13, { size: 11, color: v.th.muted, align: 'center' }));
  }

  card(v, b, v.th.series[0]);
  let y = cardTitle(v, b, T(v, 'Oberfläche des Stoffs (Log-Skala)', 'Surface of the material (log scale)'), v.th.series[0], T(v, 'Oberfläche (Log-Skala)', 'Surface (log scale)'));
  const x0 = b.x + 14;
  const w = b.w - 28;
  const LO = 1;
  const HI = 1e5;
  const rows: { name: string; v: number; me: boolean }[] = [
    { name: T(v, 'ganzer Würfel', 'whole cube'), v: 6, me: false },
    ...AREA_REFS.map((q) => ({ name: T(v, q.de, q.en), v: q.cm2, me: false })),
    { name: T(v, 'dein Stoff', 'your material'), v: d.areaCm2, me: true },
  ].sort((p, q) => p.v - q.v);
  const nameW = Math.min(130, w * 0.36);
  const axX0 = x0 + nameW;
  const axX1 = b.x + b.w - 16;
  const rh = Math.min(wide ? 30 : 24, Math.max(20, (b.h - (y - b.y) - 150) / rows.length));
  rows.forEach((row, i) => {
    const cy = y + i * rh + rh / 2;
    const bw = Math.max(3, logPosition(row.v, LO, HI) * (axX1 - axX0));
    v.g.save();
    roundRect(v.g, axX0, cy - 8, bw, 16, 4);
    v.g.fillStyle = row.me ? v.th.series[3]! : withAlpha(v.th.series[0]!, 0.6);
    v.g.fill();
    v.g.restore();
    label(v, row.name, x0, cy, { size: 12, weight: row.me ? 700 : 500 });
    const txt = `${f.sig(row.v, 3)} cm²`;
    const tw = measure(v, txt, 11.5, 650);
    const inside = bw > tw + 14;
    label(v, txt, inside ? axX0 + bw - 6 : axX0 + bw + 5, cy, { size: 11.5, weight: 650, align: inside ? 'right' : 'left', color: inside ? '#ffffff' : v.th.text });
  });
  y += rows.length * rh + 8;
  const lines = [
    T(v, `Oberfläche = ${f.sig(d.count, 3)} · 6 · (${f.sig(d.edgeMm, 2)} mm)² = ${f.sig(d.areaCm2, 3)} cm²`, `Surface = ${f.sig(d.count, 3)} · 6 · (${f.sig(d.edgeMm, 2)} mm)² = ${f.sig(d.areaCm2, 3)} cm²`),
    T(v, `Das ist das ${f.sig(d.factor, 3)}-Fache des ganzen Würfels (${f.num(6 * (CUBE_EDGE_MM / 10) ** 2, 0)} cm²).`, `That is ${f.sig(d.factor, 3)} times the whole cube (${f.num(6 * (CUBE_EDGE_MM / 10) ** 2, 0)} cm²).`),
  ];
  lines.forEach((ln, i) => {
    y += paragraph(v, ln, x0, y, w, { size: 12.5, weight: i === 0 ? 650 : 750, color: i === 0 ? v.th.text : v.th.series[3], maxH: 40 }) + 2;
  });
  paragraph(
    v,
    T(
      v,
      'Verbrennen läuft an der Oberfläche, wo der Stoff Sauerstoff aus der Luft trifft. Feiner Staub (Mehl, Kohle, Holz) in der Luft hat eine riesige Oberfläche: Dann kann ein Funke eine Staubexplosion auslösen. Deshalb gibt es in Mühlen und Silos Absaugung und Funkenschutz. Nicht nachmachen!',
      'Burning takes place at the surface, where the material meets oxygen from the air. Fine dust (flour, coal, wood) in the air has a huge surface: then a spark can set off a dust explosion. That is why mills and silos have extraction and spark protection. Do not try this!',
    ),
    x0,
    y + 4,
    w,
    { size: 11.5, color: v.th.muted, maxH: Math.max(24, b.y + b.h - y - 12) },
  );
}

export function drawBoomView(v: View, r: Rect, s: BoomState): void {
  if (s.part === 'gas') drawGas(v, r, s);
  else if (s.part === 'zeit') drawZeit(v, r, s);
  else drawStaub(v, r, s);
}
