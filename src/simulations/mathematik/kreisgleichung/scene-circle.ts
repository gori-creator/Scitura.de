/**
 * Ansicht „Kreisgleichung“: M und r festlegen den Kreis, der Punkt P wird mit
 * dem Satz des Pythagoras geprüft. Schalter zeigen die beiden typischen Fehler
 * (Vorzeichen, r statt r²) und die beiden Halbkreise als Funktionsgraphen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, pt, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { circleEq, rootText, square } from './formulas';
import { onCircle, pointPosition, round, type Circle, type Pt } from './model';
import { boundsOf, dot, drawPlane, name, ring, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export type Mistake = 'keiner' | 'vorz' | 'radius';
export interface CircleState {
  c: Circle;
  p: Pt;
  /** 0: freier Punkt, 1–12: P läuft auf dem Kreis */
  ph: number;
  fz: Mistake;
  hk: boolean;
}

export const pointOf = (s: CircleState): Pt => (s.ph > 0 ? onCircle(s.c, s.ph - 1) : s.p);

/** Kreis, den der typische Fehler beschreibt. */
export function wrongCircle(s: CircleState): Circle | null {
  if (s.fz === 'vorz') return { a: -s.c.a || 0, b: -s.c.b || 0, r: s.c.r };
  if (s.fz === 'radius') return { a: s.c.a, b: s.c.b, r: Math.sqrt(s.c.r) };
  return null;
}

const paren = (v: View, x: number) => (x < 0 ? `(${nf(v, x, 4)})` : nf(v, x, 4));

export function circleMessage(v: View, s: CircleState): Message {
  if (s.fz === 'vorz') {
    if (s.c.a === 0 && s.c.b === 0) return { tone: 'info', text: v.say('Bei M(0 | 0) fällt der Vorzeichenfehler nicht auf. Verschiebe den Mittelpunkt.', 'With M(0 | 0) the sign mistake goes unnoticed. Move the centre.') };
    return { tone: 'no', text: v.say(`Vorzeichenfalle: In der Gleichung steht $${square(v, 'x', s.c.a)}$, der Mittelpunkt hat also x = ${nf(v, s.c.a)}, nicht ${nf(v, -s.c.a)}.`, `Sign trap: the equation contains $${square(v, 'x', s.c.a)}$, so the centre has x = ${nf(v, s.c.a)}, not ${nf(v, -s.c.a)}.`) };
  }
  if (s.fz === 'radius') {
    if (s.c.r === 1) return { tone: 'info', text: v.say('Bei r = 1 ist r² = r. Wähle einen anderen Radius.', 'For r = 1 we have r² = r. Choose another radius.') };
    return { tone: 'no', text: v.say(`Rechts steht r² = ${nf(v, s.c.r ** 2)}, nicht r. Mit ${nf(v, s.c.r)} rechts wäre nur noch r ${rootText(v, s.c.r)}.`, `The right side is r² = ${nf(v, s.c.r ** 2)}, not r. With ${nf(v, s.c.r)} on the right we would only have r ${rootText(v, s.c.r)}.`) };
  }
  if (s.hk) return { tone: 'info', text: v.say('Ein Kreis ist kein Funktionsgraph: Zu einem x gehören oft zwei y-Werte. Erst jede Hälfte für sich ist eine Funktion.', 'A circle is not the graph of a function: one x often has two y values. Each half on its own is a function.') };
  if (v.veiled) return { tone: 'info', text: v.say('Setze P in die linke Seite ein und vergleiche mit r².', 'Substitute P into the left side and compare with r².') };
  const info = pointPosition(s.c, ...pointOf(s));
  const r2 = nf(v, s.c.r ** 2, 4);
  if (info.pos === 'on') return { tone: 'ok', text: v.say(`Links kommt genau r² = ${r2} heraus: P liegt auf dem Kreis.`, `The left side is exactly r² = ${r2}: P lies on the circle.`) };
  return {
    tone: 'info',
    text:
      info.pos === 'in'
        ? v.say(`Links steht ${nf(v, info.value, 4)} < ${r2}: P liegt innerhalb des Kreises.`, `The left side is ${nf(v, info.value, 4)} < ${r2}: P lies inside the circle.`)
        : v.say(`Links steht ${nf(v, info.value, 4)} > ${r2}: P liegt außerhalb des Kreises.`, `The left side is ${nf(v, info.value, 4)} > ${r2}: P lies outside the circle.`),
  };
}

export function circleResult(v: View, s: CircleState): string {
  const p = pointOf(s);
  const info = pointPosition(s.c, p[0], p[1]);
  const word = info.pos === 'on' ? v.say('auf dem Kreis', 'on the circle') : info.pos === 'in' ? v.say('innerhalb', 'inside') : v.say('außerhalb', 'outside');
  return v.say(`P${pt(v, p)}: d² = ${nf(v, info.value, 4)}, r² = ${nf(v, s.c.r ** 2, 4)}, P liegt ${word}`, `P${pt(v, p)}: d² = ${nf(v, info.value, 4)}, r² = ${nf(v, s.c.r ** 2, 4)}, P lies ${word}`);
}

function cardLines(v: View, s: CircleState): Line[] {
  const { c } = s;
  const p = pointOf(s);
  const info = pointPosition(c, p[0], p[1]);
  const lines: Line[] = [{ s: `$${circleEq(v, c)}$`, weight: 700, color: v.th.series[0] }];
  lines.push({ s: v.say(`Mittelpunkt M${pt(v, [c.a, c.b])}, Radius r = ${nf(v, c.r)}`, `Centre M${pt(v, [c.a, c.b])}, radius r = ${nf(v, c.r)}`) });
  const wrong = wrongCircle(s);
  if (wrong) {
    lines.push({ s: s.fz === 'vorz' ? v.say(`Falsch gelesen: M${pt(v, [wrong.a, wrong.b])} (gestrichelt). Richtig: Vorzeichen umdrehen.`, `Misread: M${pt(v, [wrong.a, wrong.b])} (dashed). Correct: flip the signs.`) : v.say(`Falsch: rechts nur ${nf(v, c.r)} ergibt den gestrichelten Kreis mit r ${rootText(v, c.r)}.`, `Wrong: only ${nf(v, c.r)} on the right gives the dashed circle with r ${rootText(v, c.r)}.`), color: v.th.series[1], gap: 6 });
    const w = pointPosition(c, p[0], p[1]);
    lines.push({ s: v.say(`Richtiger Kreis durch P? $d^2$ = ${nf(v, w.value, 4)}, $r^2$ = ${nf(v, c.r ** 2, 4)}.`, `Does P lie on the right circle? $d^2$ = ${nf(v, w.value, 4)}, $r^2$ = ${nf(v, c.r ** 2, 4)}.`) });
    return lines;
  }
  if (s.hk) {
    const h = c.r * c.r - (p[0] - c.a) ** 2;
    lines.push({ s: v.say('Oben: $y = b + \\r{r^2 − (x − a)^2}$', 'Upper: $y = b + \\r{r^2 − (x − a)^2}$'), color: v.th.series[2], gap: 6 });
    lines.push({ s: v.say('Unten: $y = b − \\r{r^2 − (x − a)^2}$', 'Lower: $y = b − \\r{r^2 − (x − a)^2}$'), color: v.th.series[3] });
    if (!v.veiled) {
      if (h < -1e-9) lines.push({ s: v.say(`Zu x = ${nf(v, p[0])} gibt es keinen Kreispunkt.`, `There is no point of the circle with x = ${nf(v, p[0])}.`), weight: 700, gap: 6 });
      else {
        const w = Math.sqrt(Math.max(0, h));
        const q = eqs(c.b + w);
        lines.push({ s: v.say(`Bei x = ${nf(v, p[0])}: y ${q} ${nf(v, c.b + w)} oder y ${q} ${nf(v, c.b - w)}.`, `At x = ${nf(v, p[0])}: y ${q} ${nf(v, c.b + w)} or y ${q} ${nf(v, c.b - w)}.`), weight: 700, gap: 6 });
      }
    }
    return lines;
  }
  lines.push({ s: v.say(`Punkt P${pt(v, p)}`, `Point P${pt(v, p)}`), gap: 6, color: v.th.series[1], weight: 700 });
  lines.push({ s: `$Δx = ${nf(v, p[0], 4)} − ${paren(v, c.a)} = ${nf(v, info.dx, 4)}$` });
  lines.push({ s: `$Δy = ${nf(v, p[1], 4)} − ${paren(v, c.b)} = ${nf(v, info.dy, 4)}$` });
  if (v.veiled) return [...lines, veiledLine(v)];
  lines.push({ s: v.say('Satz des Pythagoras:', 'Pythagoras:'), gap: 6 });
  lines.push({ s: `$d^2 = ${paren(v, info.dx)}^2 + ${paren(v, info.dy)}^2 = ${nf(v, info.value, 4)}$`, weight: 700 });
  lines.push({ s: `$d$ ${rootText(v, info.value)}` });
  const rel = info.pos === 'on' ? '=' : info.pos === 'in' ? '<' : '>';
  lines.push({ s: `$d^2 ${rel} r^2 = ${nf(v, c.r ** 2, 4)}$`, weight: 700 });
  return lines;
}

const TILES: Record<'normal' | 'fehler' | 'halb', [ImageKey, ImageKey]> = {
  normal: ['zirkel', 'uhr'],
  fehler: ['dartscheibe', 'teller'],
  halb: ['ball', 'windrad'],
};

export function drawCircleView(v: View, r: Rect, s: CircleState, pl: Plane): void {
  const { c } = s;
  const p = pointOf(s);
  titleRow(v, v.say('Kreisgleichung aus dem Pythagoras', 'The circle equation from Pythagoras'), r.w, `$${square(v, 'x', c.a)} + ${square(v, 'y', c.b)} = r^2$`);
  const bottom = footer(v, r, circleMessage(v, s));
  const a = areas(v, r, bottom, 0.46);
  drawTiles(v, a.tiles, TILES[s.fz !== 'keiner' ? 'fehler' : s.hk ? 'halb' : 'normal']);
  const [c1, c2, c3, c4] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[3]!];
  const wrong = wrongCircle(s);
  drawPlane(v, pl, a.plot, boundsOf(wrong ? [c, wrong] : [c], [p]), () => {
    const plot = pl.plot;
    if (s.hk) {
      plot.circle(c.a, c.b, c.r, { fill: c1, alpha: 0.06 });
      plot.arc(c.a, c.b, c.r, 0, Math.PI, { stroke: c3, width: 3 });
      plot.arc(c.a, c.b, c.r, Math.PI, 2 * Math.PI, { stroke: c4, width: 3 });
      plot.vline(p[0], { color: c2, width: 1.5, dash: [5, 4] });
      const h = c.r * c.r - (p[0] - c.a) ** 2;
      if (h >= -1e-9 && !v.veiled) {
        const w = Math.sqrt(Math.max(0, h));
        dot(pl, [p[0], c.b + w], '', c3);
        dot(pl, [p[0], c.b - w], '', c4);
      }
      dot(pl, [c.a, c.b], 'M', c1, [-8, -8]);
      return;
    }
    ring(pl, c, c1, { fill: 0.08 });
    if (wrong) ring(pl, wrong, c2, { dash: [7, 5], width: 2 });
    const corner: Pt = [p[0], c.b];
    plot.polygon([[c.a, c.b], corner, p], { fill: withAlpha(c2, 0.1) });
    plot.segment([c.a, c.b], corner, { color: c2, width: 1.8, dash: [6, 4] });
    plot.segment(corner, p, { color: c2, width: 1.8, dash: [6, 4] });
    plot.segment([c.a, c.b], p, { color: v.th.text, width: 2 });
    if (p[0] !== c.a && p[1] !== c.b) {
      // Zeichen für den rechten Winkel
      const u = Math.min(0.5, Math.abs(p[0] - c.a), Math.abs(p[1] - c.b));
      const sx = -Math.sign(p[0] - c.a) * u;
      const sy = Math.sign(p[1] - c.b) * u;
      plot.polyline([[p[0] + sx, c.b], [p[0] + sx, c.b + sy], [p[0], c.b + sy]], { color: v.th.muted, width: 1.2 });
    }
    if (Math.abs(p[0] - c.a) >= 1.5) plot.text((c.a + p[0]) / 2, c.b, 'Δx', { color: c2, size: 13, weight: 'bold', align: 'center', offset: [0, p[1] >= c.b ? 17 : -8], avoid: 24 });
    if (Math.abs(p[1] - c.b) >= 1.5) plot.text(p[0], (c.b + p[1]) / 2, 'Δy', { color: c2, size: 13, weight: 'bold', align: p[0] >= c.a ? 'left' : 'right', offset: [p[0] >= c.a ? 8 : -8, 4], avoid: 24 });
    if (distance(c, p) >= 2) name(pl, round((c.a + p[0]) / 2, 2), round((c.b + p[1]) / 2, 2), 'd', v.th.text, [p[0] >= c.a ? -7 : 7, -6]);
    if (wrong) dot(pl, [wrong.a, wrong.b], 'M′', c2, [-8, 16], 3.5);
    dot(pl, [c.a, c.b], 'M', c1, [-8, -8]);
    dot(pl, p, 'P', !v.veiled && pointPosition(c, p[0], p[1]).pos === 'on' ? c3 : c2, [p[0] >= c.a ? 9 : -9, p[1] >= c.b ? -10 : 18], 5.5);
    if (!v.veiled && s.ph > 0) {
      plot.text(c.a, c.b - c.r, `r ${eqs(c.r)} ${nf(v, c.r)}`, { color: c1, size: 13, align: 'center', offset: [0, 17], avoid: 24 });
    }
  });
  rows(v, a.card, cardLines(v, s));
}

const distance = (c: Circle, p: Pt): number => pointPosition(c, p[0], p[1]).d;
