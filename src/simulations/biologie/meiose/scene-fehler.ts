/**
 * Ansicht „Fehlverteilung“: ein Baum von der Vorläuferzelle über Meiose I und II
 * bis zur befruchteten Eizelle. Fehler beim kurzen Chromosomenpaar.
 */
import { mixColor, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, drawChromosome, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { originColor } from './cell';
import { inset, swatch } from './common';
import { fault, zygoteCount, type Fault, type Unit } from './model';

export interface FaultState {
  where: Fault;
  hidden: boolean;
}

/** Eine Zelle mit ihren Chromosomen; `two`: je zwei Chromatiden; `extra`: Chromosomen des Partners */
function cell(v: BioView, cx: number, cy: number, rad: number, units: readonly Unit[], two: boolean, mark: boolean, extra = false): void {
  const g = v.g;
  const c = bioColors(v.th);
  const grad = g.createRadialGradient(cx - rad * 0.35, cy - rad * 0.4, rad * 0.1, cx, cy, rad * 1.15);
  grad.addColorStop(0, mixColor(c.cytoplasm, '#ffffff', v.th.dark ? 0.06 : 0.6));
  grad.addColorStop(1, mixColor(c.cytoplasm, c.protein, 0.14));
  g.save();
  softShadow(g, v.th.dark, rad * 0.25, rad * 0.08);
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.restore();
  g.strokeStyle = mark ? v.th.series[3]! : c.membrane;
  g.lineWidth = mark ? Math.max(3, rad * 0.09) : Math.max(1.5, rad * 0.045);
  g.stroke();
  const partner: { pair: Unit[0]; color: string }[] = extra
    ? (['lang', 'kurz'] as const).map((pair) => ({ pair, color: mixColor(v.th.text, v.th.bg, 0.45) }))
    : [];
  const all = [...units.map(([pair, origin]) => ({ pair, color: originColor(v, origin) })), ...partner].sort((a, b) => (a.pair === b.pair ? 0 : a.pair === 'lang' ? -1 : 1));
  const step = (rad * 1.7) / Math.max(2, all.length);
  all.forEach((u, i) => {
    const piece = [{ to: 1, color: u.color }];
    const len = rad * (u.pair === 'lang' ? 1.1 : 0.68);
    drawChromosome(g, v.th, cx + (i - (all.length - 1) / 2) * step, cy - len * 0.08, {
      length: len,
      width: Math.max(2, Math.min(rad * 0.15, step * (two ? 0.3 : 0.5))),
      chromatids: two ? [piece, piece] : [piece],
      centromere: 0.42,
    });
  });
}

function line(v: BioView, x1: number, y1: number, x2: number, y2: number, wrong: boolean): void {
  const g = v.g;
  g.strokeStyle = wrong ? v.th.series[3]! : withAlpha(v.th.text, 0.35);
  g.lineWidth = wrong ? 3 : 1.5;
  g.beginPath();
  g.moveTo(x1, y1);
  g.bezierCurveTo(x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2);
  g.stroke();
}

const kurz = (units: readonly Unit[]) => units.filter((u) => u[0] === 'kurz').length;

export function drawFaultView(v: BioView, r: Rect, s: FaultState): void {
  const inner = inset(r, 12);
  card(v, inner, v.th.series[4]!);
  const top = cardTitle(v, inner, T(v, 'Fehlverteilung beim kurzen Chromosomenpaar', 'Nondisjunction of the short chromosome pair'), v.th.series[4]!, T(v, 'Fehlverteilung', 'Nondisjunction'));
  const res = fault(s.where);
  const narrow = r.w < 640;
  const foot = narrow ? 112 : 70;
  const label0 = narrow ? 0 : 128;
  const x0 = inner.x + 8 + label0;
  const w = inner.w - 16 - label0;
  const h = inner.y + inner.h - top - foot;
  const col = w / 4;
  const rows = 4;
  const rh = h / rows;
  const head = narrow ? 16 : 0;
  const rad = Math.max(14, Math.min(col * 0.46, (rh - head - 22) / 2, 54));
  const yc = (i: number) => top + rh * i + head + (rh - head) / 2 - 7;
  const names = [
    T(v, 'Vorläuferzelle', 'Precursor cell'),
    T(v, 'nach Meiose I', 'after meiosis I'),
    T(v, 'Keimzellen', 'Gametes'),
    T(v, 'nach der Befruchtung', 'after fertilisation'),
  ];
  names.forEach((n, i) => {
    if (narrow) label(v, n, inner.x + 14, top + rh * i + 9, { size: 12, color: v.th.muted });
    else paragraph(v, n, inner.x + 14, yc(i) - 9, label0 - 16, { size: 13, color: v.th.muted, maxH: 36 });
  });
  const gx = (i: number) => x0 + col * (i + 0.5);
  const mx = [(gx(0) + gx(1)) / 2, (gx(2) + gx(3)) / 2];
  const root = (mx[0]! + mx[1]!) / 2;
  const m1 = s.where === 'm1';
  for (let k = 0; k < 2; k++) line(v, root, yc(0) + rad, mx[k]!, yc(1) - rad, m1);
  for (let i = 0; i < 4; i++) {
    line(v, mx[i < 2 ? 0 : 1]!, yc(1) + rad, gx(i), yc(2) - rad, !m1 && i < 2);
    line(v, gx(i), yc(2) + rad, gx(i), yc(3) - rad, false);
  }
  const start: Unit[] = [['lang', 'p'], ['lang', 'm'], ['kurz', 'p'], ['kurz', 'm']];
  cell(v, root, yc(0), rad, start, true, false);
  res.first.forEach((units, k) => cell(v, mx[k]!, yc(1), rad, units, true, !s.hidden && m1));
  res.gametes.forEach((units, i) => {
    cell(v, gx(i), yc(2), rad, units, false, !s.hidden && kurz(units) !== 1);
    cell(v, gx(i), yc(3), rad, units, false, kurz(units) !== 1, true);
    const n = units.length;
    const z = zygoteCount(units);
    const tag = (text: string, y: number) => label(v, s.hidden ? '?' : text, gx(i), y, { size: 12.5, weight: 700, align: 'center', halo: true });
    tag(n === 2 ? 'n' : n > 2 ? 'n + 1' : 'n − 1', yc(2) + rad + 10);
    tag(z === 4 ? '2n' : z > 4 ? '2n + 1' : '2n − 1', yc(3) + rad + 10);
  });
  // Stelle des Fehlers
  const fx = m1 ? root : mx[0]!;
  const fy = m1 ? (yc(0) + yc(1)) / 2 : (yc(1) + yc(2)) / 2;
  const what = m1 ? T(v, 'Paar trennt sich nicht', 'pair does not separate') : T(v, 'Chromatiden trennen sich nicht', 'chromatids do not separate');
  // am Handy rechts neben die Zeilenüberschrift, sonst neben die fehlerhafte Verzweigung
  if (narrow) label(v, what, inner.x + inner.w - 12, top + rh * (m1 ? 1 : 2) + 9, { size: 12, weight: 700, align: 'right', halo: true });
  else label(v, what, m1 ? fx + 8 : Math.max(inner.x + 10, fx - 40), fy, { size: 12.5, weight: 700, halo: true });
  const ty = inner.y + inner.h - foot + 8;
  const text = s.hidden
    ? T(v, 'Zähle die kurzen Chromosomen: Welche Keimzellen weichen ab, und was folgt nach der Befruchtung?', 'Count the short chromosomes: which gametes differ, and what follows after fertilisation?')
    : (m1
        ? T(v, 'Fehler in Meiose I: Alle vier Keimzellen weichen ab (zweimal n + 1, zweimal n − 1).', 'Error in meiosis I: all four gametes differ (two n + 1, two n − 1).')
        : T(v, 'Fehler in Meiose II: zwei Keimzellen sind normal, eine hat n + 1, eine n − 1.', 'Error in meiosis II: two gametes are normal, one has n + 1, one n − 1.')) +
      ' ' +
      T(v, 'Beim Menschen führt ein dreifaches Chromosom 21 zur Trisomie 21.', 'In humans, three copies of chromosome 21 result in trisomy 21.');
  paragraph(v, text, inner.x + 14, ty, inner.w - 28, { size: 13.5, maxH: foot - 30 });
  let x = inner.x + 14;
  for (const [color, text] of [
    [originColor(v, 'p'), T(v, 'vom Vater', 'from the father')],
    [originColor(v, 'm'), T(v, 'von der Mutter', 'from the mother')],
    [mixColor(v.th.text, v.th.bg, 0.45), T(v, 'vom Partner', 'from the partner')],
  ] as const) {
    x += swatch(v, x, inner.y + inner.h - 12, color, text, narrow ? 11 : 12.5) + (narrow ? 8 : 16);
  }
}
