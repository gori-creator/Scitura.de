/** Ansicht „Umrechnen“: Divisionsverfahren, größte Potenz und zurück ins Zehnersystem. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, measure, panel, paragraph, sub, text, titleRow, veilCard, type Base, type Message, type View } from './common';
import { digitChar, divisionSteps, hornerSteps, powerSteps, toBase, toDigits } from './model';
import { big } from './num';
import { drawTiles } from './tiles';

export type Way = 'div' | 'pot' | 'zurueck';
export interface ConvertState {
  way: Way;
  base: number;
  n: number;
  step: number;
}

/** Zahl der Schritte im gewählten Verfahren. */
export const convertSteps = (way: Way, n: number, base: number): number => (way === 'div' ? divisionSteps(n, base).length : toDigits(n, base).length);

export function convertMessage(b: Base, s: ConvertState): Message {
  const all = convertSteps(s.way, s.n, s.base);
  const done = s.step >= all;
  if (b.veiled) return { tone: 'info', text: b.say('Rechne zuerst selbst. Die Schritte sind ausgeblendet.', 'Work it out first. The steps are hidden.') };
  if (s.way === 'div') return { tone: 'info', text: done ? b.say('Lies die Reste von unten nach oben: Der letzte Rest ist die höchste Stelle.', 'Read the remainders from bottom to top: the last remainder is the highest place.') : b.say(`Teile durch ${s.base} und merke dir den Rest. Weiter, bis 0 übrig ist.`, `Divide by ${s.base} and keep the remainder. Carry on until 0 is left.`) };
  if (s.way === 'pot') return { tone: 'info', text: done ? b.say('Die Anzahlen von oben nach unten sind die Ziffern. Auch eine 0 wird aufgeschrieben.', 'The counts from top to bottom are the digits. A 0 is written down too.') : b.say('Beginne mit der größten Potenz, die noch hineinpasst.', 'Start with the largest power that still fits.') };
  return { tone: 'info', text: done ? b.say('So liest man eine Zahl in fremder Basis: Ziffer für Ziffer, nicht als „hundertundeins“.', 'This is how a number in another base is read: digit by digit, not as “one hundred and one”.') : b.say(`Bisheriges Ergebnis mal ${s.base}, dann die nächste Ziffer dazu.`, `Multiply the result so far by ${s.base}, then add the next digit.`) };
}

export function convertResult(b: Base, s: ConvertState): string {
  const code = `${toBase(s.n, s.base)}${sub(s.base)}`;
  return s.way === 'zurueck' ? `${code} = ${big(s.n)}` : `${big(s.n)} = ${code}`;
}

interface Row {
  text: string;
  mark: string;
}

export function convertRows(b: Pick<Base, 'say'>, s: ConvertState): Row[] {
  if (s.way === 'div') return divisionSteps(s.n, s.base).map((x) => ({ text: `${big(x.n)} : ${s.base} = ${big(x.q)} ${b.say('Rest', 'remainder')} ${x.r}`, mark: digitChar(x.r) }));
  if (s.way === 'pot') return powerSteps(s.n, s.base).map((x) => ({ text: `${s.base}^{${x.k}} = ${big(x.power)}: ${big(x.before)} = ${x.digit} · ${big(x.power)} + ${big(x.rest)}`, mark: digitChar(x.digit) }));
  return hornerSteps(toDigits(s.n, s.base), s.base).map((x) => ({ text: `${big(x.before)} · ${s.base} + ${x.digit} = ${big(x.after)}`, mark: digitChar(x.digit) }));
}

export function drawConvert(v: View, r: Rect, s: ConvertState): void {
  const code = toBase(s.n, s.base);
  const title =
    s.way === 'zurueck'
      ? v.say(`${code}_{${s.base}} ins Zehnersystem`, `${code}_{${s.base}} into base ten`)
      : v.say(`${big(s.n)} zur Basis ${s.base}`, `${big(s.n)} in base ${s.base}`);
  titleRow(v, title, r.w);
  const bottom = footer(v, r, convertMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['notizblock', 'rechenbrett']);
  let m = a.main;
  if (v.veiled) {
    veilCard(v, m);
    return;
  }
  const rows = convertRows(v, s);
  const shown = Math.min(s.step, rows.length);
  const g = v.g;
  const head = s.way === 'div' ? v.say('Rest', 'rest') : s.way === 'pot' ? v.say('Ziffer', 'digit') : v.say('Ziffer', 'digit');
  const endH = v.compact ? 118 : 104;
  const lh = Math.max(19, Math.min(54, (m.h - endH - 24) / Math.max(rows.length, 4)));
  const size = Math.max(12, Math.min(v.compact ? 16 : 21, lh * 0.55));
  const chipW = 38;
  const col = v.th.series[1]!;
  const textW = m.w - chipW - 34;
  const widest = Math.min(textW, Math.max(...rows.map((x) => measure(v, x.text, size, 600))) + 4);
  const x = m.x + Math.max(6, (m.w - widest - chipW - 30) / 2);
  const chipX = x + widest + 14;
  // Block in der Fläche mittig
  m = { ...m, y: m.y + Math.max(0, (m.h - (24 + rows.length * lh + endH)) / 2) };
  panel(v, { x: m.x, y: m.y, w: m.w, h: 24 + rows.length * lh + 4 }, 0.03);
  text(v, head, chipX + chipW / 2, m.y + 17, { size: 12, weight: 700, color: v.th.muted, align: 'center' });
  rows.forEach((row, i) => {
    const y = m.y + 24 + i * lh;
    if (i >= shown) return;
    text(v, row.text, x, y + lh / 2 + size * 0.34, { size: fitSize(v, row.text, widest, size, 600), weight: 600 });
    g.save();
    g.fillStyle = withAlpha(col, 0.16);
    roundRect(g, chipX, y + 2, chipW, lh - 4, 6);
    g.fill();
    g.restore();
    text(v, row.mark, chipX + chipW / 2, y + lh / 2 + size * 0.34, { size: size + 1, weight: 800, align: 'center', color: col });
  });
  const ey = m.y + 24 + rows.length * lh + 10;
  // Leserichtung als Pfeil neben den Resten
  if (s.way !== 'zurueck' && shown === rows.length && rows.length > 1) {
    const ax = chipX + chipW + 9;
    if (ax + 6 < m.x + m.w) {
      const up = s.way === 'div';
      const y0 = m.y + 28;
      const y1 = m.y + 20 + rows.length * lh;
      g.save();
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(ax, y0);
      g.lineTo(ax, y1);
      g.stroke();
      const tip = up ? y0 - 6 : y1 + 6;
      const back = up ? y0 + 4 : y1 - 4;
      g.beginPath();
      g.moveTo(ax, tip);
      g.lineTo(ax - 5, back);
      g.lineTo(ax + 5, back);
      g.closePath();
      g.fill();
      g.restore();
    }
  }
  if (shown === rows.length) {
    const end = s.way === 'zurueck' ? `${code}_{${s.base}} = ${big(s.n)}` : `${big(s.n)} = ${code}_{${s.base}}`;
    text(v, end, m.x + m.w / 2, ey + 20, { size: fitSize(v, end, m.w - 10, v.compact ? 19 : 23, 800), weight: 800, align: 'center', color: col });
    const digits = toDigits(s.n, s.base);
    const probe = `${v.say('Probe', 'Check')}: ${digits.map((d, i) => `${d} · ${big(s.base ** (digits.length - 1 - i))}`).join(' + ')} = ${big(s.n)}`;
    if (s.way !== 'zurueck') paragraph(v, probe, m.x, ey + 34, m.w, { size: v.compact ? 13 : 15, align: 'center', maxLines: 3 });
  } else paragraph(v, v.say(`Schritt ${shown} von ${rows.length}`, `Step ${shown} of ${rows.length}`), m.x, ey + 4, m.w, { size: 13, color: v.th.muted, align: 'center' });
}
