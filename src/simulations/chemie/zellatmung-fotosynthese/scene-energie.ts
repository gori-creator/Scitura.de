/**
 * Ansicht „Energie“: Energiepfeil-Diagramm Licht → chemische Energie im
 * Traubenzucker → Bewegung und Wärme. Zwei Balken (Aufteilung in Prozent),
 * dazwischen Bänder; Zahlen in kJ nur „vertieft“. Richtwerte, kein Messwert.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, paragraph, T, wrap, type View } from './common';
import { energySplit, GLUCOSE_DH, KJ_PER_GRAM, LIGHT_USE, MOVE_MAX } from './model';
import { drawMouse, drawParticle, drawSun } from './shapes';

export interface EnergyState {
  grams: number;
  movePct: number;
  deep: boolean;
}

/** Band mit senkrechten Tangenten von (a0…a1 bei y0) nach (b0…b1 bei y1); wandernde Punkte in der Mitte */
function ribbon(v: View, a0: number, a1: number, y0: number, b0: number, b1: number, y1: number, color: string): void {
  const g = v.g;
  const my = (y0 + y1) / 2;
  g.save();
  g.beginPath();
  g.moveTo(a0, y0);
  g.bezierCurveTo(a0, my, b0, my, b0, y1);
  g.lineTo(b1, y1);
  g.bezierCurveTo(b1, my, a1, my, a1, y0);
  g.closePath();
  g.fillStyle = withAlpha(color, v.th.dark ? 0.4 : 0.3);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.85);
  g.lineWidth = 1.5;
  g.stroke();
  // wandernde Punkte entlang der Mitte
  const cx0 = (a0 + a1) / 2;
  const cx1 = (b0 + b1) / 2;
  const phase = v.still ? 0.35 : (v.time * 0.4) % 1;
  g.fillStyle = '#ffffff';
  g.globalAlpha = 0.9;
  for (let i = 0; i < 3; i++) {
    const t = (i + phase) / 3;
    const u = 1 - t;
    const x = u * u * u * cx0 + 3 * u * u * t * cx0 + 3 * u * t * t * cx1 + t * t * t * cx1;
    const y = u * u * u * y0 + 3 * u * u * t * my + 3 * u * t * t * my + t * t * t * y1;
    g.beginPath();
    g.arc(x, y, 2.4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function segment(v: View, x: number, y: number, w: number, h: number, color: string, round: 'l' | 'r' | 'both' | 'none'): void {
  const g = v.g;
  g.save();
  g.beginPath();
  const rl = round === 'l' || round === 'both' ? 8 : 0;
  const rr = round === 'r' || round === 'both' ? 8 : 0;
  g.moveTo(x + rl, y);
  g.lineTo(x + w - rr, y);
  g.arcTo(x + w, y, x + w, y + rr, rr);
  g.lineTo(x + w, y + h - rr);
  g.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  g.lineTo(x + rl, y + h);
  g.arcTo(x, y + h, x, y + h - rl, rl);
  g.lineTo(x, y + rl);
  g.arcTo(x, y, x + rl, y, rl);
  g.closePath();
  g.fillStyle = withAlpha(color, v.th.dark ? 0.75 : 0.85);
  g.fill();
  g.restore();
}

function diagram(v: View, r: Rect, s: EnergyState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Wohin geht die Energie?', 'Where does the energy go?'), accent);
  const e = energySplit(s.grams, s.movePct);
  const nf = (x: number) => v.fmt.num(x, x >= 100 ? 0 : x >= 10 ? 0 : 1);
  const W = Math.min(r.w - 44, 560);
  const x0 = r.x + (r.w - W) / 2;
  const c = r.x + r.w / 2;
  const avail = r.y + r.h - y0 - 8;
  const u = Math.max(0.7, Math.min(1, avail / 400)); // Höhen leicht stauchen
  let y = y0 + 4;
  const chem = v.th.series[2]!;
  const heat = v.th.series[1]!;
  const move = v.th.series[0]!;

  const nar = W < 400;
  // 1. Sonne
  drawSun(v, x0 + 18, y + 18 * u, 11, true, v.time);
  label(v, nar ? T(v, 'Sonnenlicht: 100 %', 'Sunlight: 100%') : T(v, 'Sonnenlicht (Strahlungsenergie): 100 %', 'Sunlight (radiant energy): 100%'), x0 + 46, y + 10, { size: 13.5, weight: 700 });
  if (s.deep) label(v, `${T(v, 'nötig:', 'needed:')} ${nf(e.light)} kJ`, x0 + 46, y + 28, { size: 12.5, color: v.th.muted });
  y += 46 * u;
  label(v, T(v, '▼ Fotosynthese im Blatt', '▼ photosynthesis in the leaf'), c, y + 4, { size: 12.5, weight: 650, align: 'center', color: v.th.muted });
  y += 22 * u;

  // 2. Balken 1: 2 % gespeichert, 98 % Wärme
  const bh = 30;
  const gw = Math.max(16, W * LIGHT_USE);
  label(v, T(v, `${nar ? 'Wärme' : 'Wärme und ungenutztes Licht'}: ${v.fmt.num(100 - LIGHT_USE * 100, 0)} %`, `${nar ? 'heat' : 'heat and unused light'}: ${v.fmt.num(100 - LIGHT_USE * 100, 0)}%`), x0, y + 6, { size: 12.5, weight: 650, color: heat });
  label(v, T(v, `gespeichert: ${v.fmt.num(LIGHT_USE * 100, 0)} %`, `stored: ${v.fmt.num(LIGHT_USE * 100, 0)}%`), x0 + W, y + 6, { size: 12.5, weight: 650, color: chem, align: 'right' });
  y += 16;
  segment(v, x0, y, W - gw, bh, heat, 'l');
  segment(v, x0 + W - gw, y, gw, bh, chem, 'r');
  const by1 = y + bh;
  y = by1 + 42 * u;

  // 3. Traubenzucker
  const nw = Math.min(W, 330);
  const nh = 60;
  ribbon(v, x0 + W - gw, x0 + W, by1, c + nw / 2 - 90, c + nw / 2, y, chem);
  if (!nar) label(v, T(v, 'Ausschnitt vergrößert', 'enlarged detail'), x0 + 4, by1 + 22 * u, { size: 11.5, color: v.th.muted, halo: true });
  segment(v, c - nw / 2, y, nw, nh, chem, 'both');
  drawParticle(v, 'glc', c - nw / 2 + 40, y + nh / 2, 8.4);
  label(v, T(v, `Traubenzucker: ${v.fmt.num(s.grams, 0)} g`, `Glucose: ${v.fmt.num(s.grams, 0)} g`), c - nw / 2 + 82, y + 20, { size: 14, weight: 700, color: v.th.dark ? '#0b1118' : '#ffffff' });
  label(v, s.deep ? `${T(v, 'chemische Energie:', 'chemical energy:')} ${nf(e.chem)} kJ` : T(v, 'chemische Energie', 'chemical energy'), c - nw / 2 + 82, y + 41, { size: 13, weight: 650, color: v.th.dark ? '#0b1118' : '#ffffff' });
  y += nh;

  // 4. Tier
  const ry = y + 48 * u;
  ribbon(v, c - 45, c + 45, y, x0, x0 + W, ry, chem);
  drawMouse(v, c - W / 2 + 36, y + 24 * u, 17);
  label(v, nar ? T(v, 'Zellatmung', 'respiration') : T(v, 'Zellatmung im Tier', 'respiration in the animal'), nar ? x0 + W - 6 : c + W * 0.27, nar ? y + 24 * u : ry - 16, { size: 12.5, weight: 650, color: v.th.muted, align: nar ? 'right' : 'center', halo: true });
  y = ry;
  const mw = (W * Math.max(0, Math.min(MOVE_MAX, s.movePct))) / 100;
  if (mw > 0.5) segment(v, x0, y, mw, bh, move, mw >= W - 0.5 ? 'both' : 'l');
  if (W - mw > 0.5) segment(v, x0 + mw, y, W - mw, bh, heat, mw > 0.5 ? 'r' : 'both');
  y += bh + 16;
  if (mw > 0.5) label(v, `${T(v, 'Bewegung', 'movement')} ${v.fmt.num(s.movePct, 0)} %${s.deep && !nar ? ` (${nf(e.move)} kJ)` : ''}`, x0, y, { size: 12.5, weight: 650, color: move });
  label(v, `${T(v, 'Wärme', 'heat')} ${v.fmt.num(100 - s.movePct, 0)} %${s.deep && !nar ? ` (${nf(e.heat)} kJ)` : ''}`, x0 + W, y, { size: 12.5, weight: 650, color: heat, align: 'right' });
}

/** Merksätze der Karte „Das merkst du dir“ */
function infoTexts(v: View, s: EnergyState): string[] {
  const e = energySplit(s.grams, s.movePct);
  const texts = [
    T(v, 'Energie geht nicht verloren, sie wird umgewandelt: Licht → chemische Energie → Bewegung und Wärme.', 'Energy is not lost, it is converted: light → chemical energy → movement and heat.'),
    T(v, 'Das Blatt speichert nur einen kleinen Teil des Lichts im Traubenzucker.', 'The leaf stores only a small part of the light in glucose.'),
    s.movePct > 0 ? T(v, 'Ein Tier nutzt bei Bewegung höchstens etwa ein Viertel der Energie zum Bewegen, der Rest wird Wärme.', 'An animal uses at most about a quarter of the energy for movement, the rest becomes heat.') : T(v, 'Auch in Ruhe wird Traubenzucker umgesetzt: Die ganze Energie wird zu Wärme und hält den Körper warm.', 'Glucose is also used at rest: all the energy becomes heat and keeps the body warm.'),
  ];
  if (s.deep) texts.push(T(v, `Traubenzucker: ${v.fmt.num(KJ_PER_GRAM, 1)} kJ je g (Δ_cH = ${v.fmt.num(GLUCOSE_DH, 0)} kJ/mol). ${v.fmt.num(s.grams, 0)} g ≈ ${v.fmt.num(e.chem, 0)} kJ. Anteile sind Richtwerte.`, `Glucose: ${v.fmt.num(KJ_PER_GRAM, 1)} kJ per g (Δ_cH = ${v.fmt.num(GLUCOSE_DH, 0)} kJ/mol). ${v.fmt.num(s.grams, 0)} g ≈ ${v.fmt.num(e.chem, 0)} kJ. Shares are typical values.`));
  return texts;
}

/** Höhe der Merk-Karte, wenn jeder Satz in 11 px gesetzt wird */
function infoNeed(v: View, s: EnergyState, w: number): number {
  return 40 + infoTexts(v, s).reduce((a, t) => a + wrap(v, t, w - 32, 11).length * 13 + 8, 0) + 8;
}

function info(v: View, r: Rect, s: EnergyState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Das merkst du dir', 'Remember'), accent);
  const texts = infoTexts(v, s);
  let y = y0 + 4;
  const bottom = r.y + r.h - 8;
  // jeder Satz bekommt seinen Anteil der Höhe; Schrift wird nötigenfalls bis 11 px kleiner
  texts.forEach((t, i) => {
    const left = texts.length - i;
    const used = paragraph(v, t, r.x + 16, y, r.w - 32, { size: 13, maxH: Math.max(26, (bottom - y) - (left - 1) * 30), lineHeight: 17 });
    y += used + 8;
  });
}

export function drawEnergyView(v: View, r: Rect, s: EnergyState): void {
  const pad = 12;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (r.w >= 640) {
    const dw = Math.round(inner.w * 0.62);
    diagram(v, { x: inner.x, y: inner.y, w: dw, h: inner.h }, s);
    info(v, { x: inner.x + dw + pad, y: inner.y, w: inner.w - dw - pad, h: inner.h }, s);
  } else {
    // Merk-Karte bekommt, was ihre Sätze brauchen (Diagramm mindestens 55 %, höchstens 72 %)
    const dh = Math.round(Math.max(inner.h * 0.55, Math.min(inner.h * 0.72, inner.h - infoNeed(v, s, inner.w) - pad)));
    diagram(v, { x: inner.x, y: inner.y, w: inner.w, h: dh }, s);
    info(v, { x: inner.x, y: inner.y + dh + pad, w: inner.w, h: inner.h - dh - pad }, s);
  }
}
