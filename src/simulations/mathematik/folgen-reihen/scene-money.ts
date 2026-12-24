/**
 * Anwendungen mit Geld: Sparplan und Kredit. Beide Konten werden Jahr für Jahr
 * auf Cent gerundet (wie ein Kontoauszug), daneben steht die Formel.
 */
import type { Rect } from '../../../sim-core';
import { areas, euro, footer, panel, text, formulaBox, formulaHeight, legend, stack, titleRow, veilCard, type Message, type View } from './common';
import { drawChart, ticks, niceStep } from './chart';
import { cent, loanFormula, loanLedger, loanYears, savingsFormula, savingsLedger, type YearRow } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface SavingState {
  rate: number;
  percent: number;
  years: number;
  begin: boolean;
}
export interface LoanState {
  sum: number;
  percent: number;
  rate: number;
  years: number;
}

export const savingsEnd = (s: SavingState): number => {
  const rows = savingsLedger(s.rate, s.percent, s.years, s.begin);
  return rows[rows.length - 1]!.end;
};

export function savingMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: SavingState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Berechne das Kapital mit der Summe einer geometrischen Folge. Zinsen ohne Steuern und Gebühren.', 'Compute the capital with the sum of a geometric sequence. Interest without taxes and fees.') };
  const end = savingsEnd(s);
  const paid = s.rate * s.years;
  const interest = cent(end - paid);
  if (s.percent === 0) return { tone: 'info', text: v.say(`Ohne Zinsen wächst das Geld arithmetisch: ${s.years} · ${euro(v, s.rate)} = ${euro(v, paid)}.`, `Without interest the money grows arithmetically: ${s.years} · ${euro(v, s.rate)} = ${euro(v, paid)}.`) };
  return { tone: 'ok', text: v.say(`Eingezahlt ${euro(v, paid)}, dazu ${euro(v, interest)} Zinsen. Jede Rate wird mit q = 1 + p/100 unterschiedlich lange verzinst.`, `Paid in ${euro(v, paid)}, plus ${euro(v, interest)} interest. Each instalment earns interest with q = 1 + p/100 for a different time.`) };
}

export function savingResult(v: Pick<View, 'say' | 'fmt'>, s: SavingState): string {
  const f = savingsFormula(s.rate, s.percent, s.years, s.begin);
  return v.say(`Kontostand nach ${s.years} Jahren: ${euro(v, savingsEnd(s))} (Formel ohne Zwischenrunden: ${euro(v, cent(f))})`, `balance after ${s.years} years: ${euro(v, savingsEnd(s))} (formula without intermediate rounding: ${euro(v, cent(f))})`);
}

function moneyTable(v: View, r: Rect, rows: readonly YearRow[], head: readonly string[], take: number): void {
  const list = rows.slice(Math.max(0, rows.length - take));
  drawTable(v, r, {
    head,
    rows: list.map((x) => [String(x.year), v.fmt.fixed(x.start, 2), v.fmt.fixed(x.interest, 2), v.fmt.fixed(x.pay, 2), v.fmt.fixed(x.end, 2)]),
    widths: [0.55, 1.25, 1, 1, 1.25],
    active: list.length - 1,
    size: v.compact ? 12 : 12.5,
  });
}

/** Zeitstrahl der Einzahlungen: zeigt nur Gegebenes, nie das Ergebnis. */
function timeline(v: View, r: Rect, s: SavingState): void {
  const g = v.g;
  panel(v, r, 0.04);
  text(v, v.say('Wann wird eingezahlt?', 'When is money paid in?'), r.x + 12, r.y + 22, { size: 13, weight: 700 });
  const x0 = r.x + 24;
  const x1 = r.x + r.w - 24;
  const y = r.y + r.h * 0.66;
  const px = (t: number): number => x0 + (t / s.years) * (x1 - x0);
  const color = v.th.series[0]!;
  const top = y - Math.min(90, r.h * 0.34);
  const every = Math.max(1, Math.ceil(s.years / (v.compact ? 6 : 12)));
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
  for (let t = 0; t <= s.years; t++) {
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(px(t), y - 4);
    g.lineTo(px(t), y + 4);
    g.stroke();
    if (t % every === 0 || t === s.years) {
      const crowded = t !== s.years && s.years - t < every * 0.7;
      if (!crowded) text(v, String(t), px(t), y + 20, { size: 12, align: 'center', color: v.th.muted });
    }
    if (s.begin ? t === s.years : t === 0) continue;
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(px(t), top);
    g.lineTo(px(t), y - 14);
    g.stroke();
    g.beginPath();
    g.moveTo(px(t), y - 6);
    g.lineTo(px(t) - 4, y - 15);
    g.lineTo(px(t) + 4, y - 15);
    g.closePath();
    g.fill();
  }
  g.restore();
  text(v, v.say(`jeder Pfeil: ${euro(v, s.rate)}`, `each arrow: ${euro(v, s.rate)}`), r.x + r.w / 2, top - 8, { size: 12.5, align: 'center' });
  text(v, v.say('Zeit in Jahren', 'time in years'), x1, y + 38, { size: 12, align: 'right', color: v.th.muted });
}

export function drawSaving(v: View, r: Rect, s: SavingState): void {
  titleRow(v, v.say('Sparplan', 'Savings plan'), r.w, `${v.fmt.num(s.percent, 1)} % · ${s.years} ${v.say('Jahre', 'years')}`);
  const bottom = footer(v, r, savingMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['sparschwein', 'muenzglas']);
  const rows = savingsLedger(s.rate, s.percent, s.years, s.begin);
  const take = v.compact ? 3 : 4;
  const [upper, table] = stack(main, tableHeight(take), 0.3);
  const q = v.fmt.num(1 + s.percent / 100, 3);
  const when = s.begin ? v.say('Rate am Jahresanfang', 'instalment at the start of the year') : v.say('Rate am Jahresende', 'instalment at the end of the year');
  const lines = v.veiled
    ? [v.say(`Rate ${euro(v, s.rate)} je Jahr · ${when}`, `${euro(v, s.rate)} per year · ${when}`)]
    : [s.percent === 0 ? '$K_n = R·n$' : s.begin ? `$K_n = R·q·\\f{q^n − 1}{q − 1}$,  q = ${q}` : `$K_n = R·\\f{q^n − 1}{q − 1}$,  q = ${q}`, `R = ${euro(v, s.rate)} · ${when}`];
  const fh = formulaHeight(v, main.w, lines, 14);
  formulaBox(v, main.x, upper.y, main.w, lines, 14);
  if (v.veiled) {
    const free = { x: main.x, y: upper.y + fh + 6, w: main.w, h: main.h - fh - 6 };
    const th = Math.round(free.h * 0.62);
    timeline(v, { ...free, h: th }, s);
    veilCard(v, { ...free, y: free.y + th + 8, h: free.h - th - 8 });
    return;
  }
  const ly = upper.y + fh + 6;
  const c1 = v.th.series[0]!;
  const c3 = v.th.series[2]!;
  const lh = legend(v, main.x, ly, main.w, [
    { label: v.say('eingezahlt', 'paid in'), color: c1 },
    { label: v.say('Zinsen', 'interest'), color: c3 },
  ]);
  const end = rows[rows.length - 1]!.end;
  const top = Math.max(end, 1) * 1.08;
  const paid = rows.map((x) => x.year * s.rate);
  drawChart(v, { x: main.x, y: ly + lh, w: main.w, h: upper.y + upper.h - ly - lh }, {
    x: [0, s.years + 1],
    y: [0, top],
    xLabel: v.say('Jahr', 'year'),
    yLabel: '€',
    xTicks: ticks(0, s.years, false, v.compact ? 5 : 8).map((t) => ({ x: t, label: String(t) })),
    bars: rows.flatMap((x, i) => [
      { x0: x.year - 0.38, x1: x.year + 0.38, y: x.end, color: c3, alpha: 0.75 },
      { x0: x.year - 0.38, x1: x.year + 0.38, y: paid[i]!, color: c1, alpha: 0.95 },
    ]),
    series: [],
  });
  moneyTable(v, table, rows, [v.say('Jahr', 'year'), v.say('vorher €', 'before €'), v.say('Zinsen €', 'interest €'), v.say('Rate €', 'instalm. €'), v.say('danach €', 'after €')], take);
}

export function loanMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: LoanState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Stelle die rekursive Vorschrift auf: neue Restschuld = alte Restschuld · q − Rate.', 'Set up the recursion: new debt = old debt · q − instalment.') };
  const years = loanYears(s.sum, s.percent, s.rate);
  const first = cent((s.sum * s.percent) / 100);
  if (years === null) return { tone: 'no', text: v.say(`Die Rate deckt nicht einmal die Zinsen (${euro(v, first)} im ersten Jahr): Die Schuld wird nie kleiner.`, `The instalment does not even cover the interest (${euro(v, first)} in the first year): the debt never shrinks.`) };
  return { tone: 'ok', text: v.say(`Nach ${years} Jahren ist der Kredit bezahlt. Am Anfang geht viel für Zinsen drauf, später immer weniger.`, `The loan is repaid after ${years} years. At first much goes into interest, later less and less.`) };
}

export function loanResult(v: Pick<View, 'say' | 'fmt'>, s: LoanState): string {
  const rows = loanLedger(s.sum, s.percent, s.rate, s.years);
  const debt = rows.length ? rows[rows.length - 1]!.end : s.sum;
  return v.say(`Restschuld nach ${s.years} Jahren: ${euro(v, debt)}`, `debt after ${s.years} years: ${euro(v, debt)}`);
}

export function drawLoan(v: View, r: Rect, s: LoanState): void {
  titleRow(v, v.say('Kredit', 'Loan'), r.w, `${euro(v, s.sum)} · ${v.fmt.num(s.percent, 1)} %`);
  const bottom = footer(v, r, loanMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['haus', 'fahrrad']);
  const rows = loanLedger(s.sum, s.percent, s.rate, s.years);
  const take = v.compact ? 3 : 4;
  const [upper, table] = stack(main, tableHeight(take), 0.3);
  const q = v.fmt.num(1 + s.percent / 100, 3);
  const lines = [`$R_n = R_{n−1}·q − A$,  q = ${q}`, v.say(`A = ${euro(v, s.rate)} Rate je Jahr`, `A = ${euro(v, s.rate)} instalment per year`)];
  const fh = formulaHeight(v, main.w, lines, 14);
  formulaBox(v, main.x, upper.y, main.w, lines, 14);
  if (v.veiled) {
    veilCard(v, { x: main.x, y: upper.y + fh + 6, w: main.w, h: main.h - fh - 6 });
    return;
  }
  const ly = upper.y + fh + 6;
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const lh = legend(v, main.x, ly, main.w, [
    { label: v.say('Restschuld am Jahresende', 'debt at the end of the year'), color: c1 },
    { label: v.say('Kreditsumme', 'loan amount'), color: c2, dash: true },
  ]);
  const top = Math.max(s.sum, ...rows.map((x) => x.end)) * 1.08;
  const n = Math.max(rows.length, 1);
  drawChart(v, { x: main.x, y: ly + lh, w: main.w, h: upper.y + upper.h - ly - lh }, {
    x: [-0.6, n + 0.6],
    y: [0, Math.max(top, niceStep(top))],
    xLabel: v.say('Jahr', 'year'),
    yLabel: '€',
    xTicks: ticks(0, n, false, v.compact ? 5 : 8).map((t) => ({ x: t, label: String(t) })),
    bars: [{ x0: -0.38, x1: 0.38, y: s.sum, color: c1 }, ...rows.map((x) => ({ x0: x.year - 0.38, x1: x.year + 0.38, y: x.end, color: c1 }))],
    hlines: [{ y: s.sum, color: c2 }],
    series: [],
  });
  moneyTable(v, table, rows, [v.say('Jahr', 'year'), v.say('Schuld €', 'debt €'), v.say('Zinsen €', 'interest €'), v.say('Rate €', 'instalm. €'), v.say('Rest €', 'left €')], take);
}

/** Restschuld nach der Formel, auf Cent gerundet (für Tests und Ergebniszeile). */
export const loanFormulaCent = (s: LoanState): number => cent(loanFormula(s.sum, s.percent, s.rate, s.years));
