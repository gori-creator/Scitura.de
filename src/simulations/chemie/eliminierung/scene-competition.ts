/**
 * Ansicht „Konkurrenz“: Substitution oder Eliminierung? Substrat, Reagenz
 * und Temperatur bestimmen die Anteile von SN2, SN1, E2 und E1 (Modell).
 * Gestapelter Balken mit Tippflächen, Begründungen, Hauptprodukt mit
 * Skelettformel und Verlauf des Eliminierungsanteils über der Temperatur.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, legend, loc, miniPlot, paragraph, type View } from './common';
import { COMP_PATHS, COMP_SUBSTRATE, competition, competitionReasons, eliminationShare, mainPath, REAGENT, type CompPath, type CompSubstrate, type Reagent } from './model';
import { drawSkeleton, SKELETONS } from './skeleton';

export interface CompState {
  substrate: CompSubstrate;
  reagent: Reagent;
  temp: number;
  numbers: boolean;
  selected: CompPath | null;
}

export function pathColor(v: View, p: CompPath): string {
  return { SN2: v.th.series[0]!, SN1: v.th.series[3]!, E2: v.th.series[1]!, E1: v.th.series[4]! }[p];
}

export function drawCompetition(v: View, r: Rect, s: CompState): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const pad = 10;
  const leftW = narrow ? r.w : r.w * 0.58;
  const topH = narrow ? Math.min(430, r.h * 0.62) : r.h;
  const left: Rect = { x: r.x, y: r.y, w: leftW, h: topH };
  const right: Rect = narrow ? { x: r.x, y: r.y + topH + pad, w: r.w, h: r.h - topH - pad } : { x: r.x + leftW + 12, y: r.y, w: r.w - leftW - 12, h: r.h };
  const shares = competition(s.substrate, s.reagent, s.temp);
  const main = mainPath(s.substrate, s.reagent, s.temp);
  const sub = COMP_SUBSTRATE[s.substrate];

  card(v, left);
  let y = cardTitle(v, left, v.tr('compTitle'), v.th.series[1]);
  // Ausgangslage in einer Zeile
  const line = `${loc(v, sub.name)}  +  ${loc(v, REAGENT[s.reagent].name)}  ·  ${v.fmt.num(s.temp, 0)}\u00a0°C`;
  y += paragraph(v, line, left.x + 14, y, left.w - 28, { size: 13.5, weight: 600, maxLines: 2 }) + 8;
  label(v, sub.formula, left.x + 14, y + 6, { size: 12.5, color: v.th.muted });
  y += 22;

  // gestapelter Balken
  const bx = left.x + 14;
  const bw = left.w - 28;
  const bh = 34;
  let x = bx;
  g.save();
  roundRect(g, bx, y, bw, bh, 8);
  g.clip();
  for (const p of COMP_PATHS) {
    const w = shares[p] * bw;
    if (w <= 0.5) continue;
    g.fillStyle = withAlpha(pathColor(v, p), s.selected && s.selected !== p ? 0.35 : 0.9);
    g.fillRect(x, y, w, bh);
    if (w > 46) label(v, `${p} ${v.fmt.num(shares[p] * 100, 0)} %`, x + w / 2, y + bh / 2, { size: 12, align: 'center', weight: 650, color: v.th.dark ? '#0b1018' : '#ffffff' });
    x += w;
  }
  g.restore();
  // Tippflächen je Abschnitt (mindestens 24 px breit)
  x = bx;
  for (const p of COMP_PATHS) {
    const w = shares[p] * bw;
    if (w > 0.5) v.hit(`cp-${p}`, { x: x + w / 2 - Math.max(12, w / 2), y, w: Math.max(24, w), h: bh }, `${p}: ${v.fmt.num(shares[p] * 100, 0)} %`);
    x += w;
  }
  y += bh + 8;
  legend(v, bx, y + 6, COMP_PATHS.map((p) => ({ color: pathColor(v, p), text: `${p} ${v.fmt.num(shares[p] * 100, s.numbers ? 1 : 0)} %` })), bw);
  y += 30;
  // Ergebnis
  const isE = main === 'E1' || main === 'E2';
  const prodName = loc(v, sub.product[isE ? 'E' : 'S']);
  label(v, v.tr('compMain', { p: main, x: prodName }), left.x + 14, y + 8, { size: 14, weight: 700, color: pathColor(v, main) });
  y += 24;
  // Erklärung zum angetippten Weg oder Begründungen
  const maxY = left.y + left.h - 10;
  if (s.selected) {
    y += paragraph(v, v.tr(`cpExplain${s.selected}`), left.x + 14, y, left.w - 28, { size: 12.5, maxLines: Math.max(2, Math.floor((maxY - y) / 17)) });
  } else {
    for (const key of competitionReasons(s.substrate, s.reagent, s.temp)) {
      if (y + 18 > maxY) break;
      g.save();
      g.fillStyle = v.th.muted;
      g.beginPath();
      g.arc(left.x + 19, y + 9, 2.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      y += paragraph(v, v.tr(key), left.x + 28, y, left.w - 42, { size: 12.5, maxLines: 3 }) + 4;
    }
  }

  // rechte Karte: Produkt und Temperaturverlauf
  card(v, right);
  let ry = cardTitle(v, right, v.tr('compProduct'), pathColor(v, main));
  const skH = narrow ? 0 : Math.min(100, right.h * 0.22);
  if (skH > 0) {
    const skName = isE ? (s.substrate === 'tert' ? 'isobutene' : 'propene') : { prim: 'p1ol', sek: 'p2ol', tert: 'tbuol' }[s.substrate];
    drawSkeleton(v, SKELETONS[skName]!, right.x + right.w / 2, ry + skH / 2, Math.min(skH / 2.3, 40), { doubleColor: pathColor(v, main), width: 2.4 });
    ry += skH;
    label(v, `${prodName} (${v.tr(isE ? 'compElim' : 'compSubst')})`, right.x + right.w / 2, ry + 6, { size: 13.5, align: 'center', weight: 650 });
    ry += 20;
  }
  const plotR: Rect = { x: right.x + 6, y: ry + 4, w: right.w - 12, h: Math.max(120, right.y + right.h - ry - 40) };
  const reagents: Reagent[] = ['aq', 'eth', 'tbu'];
  const cols = [v.th.series[0]!, v.th.series[1]!, v.th.series[4]!];
  const series = reagents.map((rg, i) => ({
    points: Array.from({ length: 31 }, (_, k) => {
      const T = 20 + k * 2;
      return [T - 20, eliminationShare(s.substrate, rg, T) * 100] as [number, number];
    }),
    color: cols[i]!,
    width: rg === s.reagent ? 3 : 1.4,
    dash: rg === s.reagent ? undefined : [5, 4],
  }));
  miniPlot(v, plotR, {
    xMax: 60,
    yMax: 100,
    xLabel: 'ϑ in °C',
    yLabel: v.tr('compEShare'),
    series,
    xTicks: [0, 20, 40, 60],
    xFmt: (t) => v.fmt.num(t + 20, 0),
    yTicks: [0, 50, 100],
    yFmt: (y0) => v.fmt.num(y0, 0),
    marker: s.temp - 20,
  });
  legend(v, right.x + 14, right.y + right.h - 22, reagents.map((rg, i) => ({ color: cols[i]!, text: REAGENT[rg].short, dash: rg !== s.reagent })), right.w - 28);
}

