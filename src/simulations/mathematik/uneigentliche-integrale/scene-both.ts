/**
 * Ansicht „Beide Seiten offen“: ∫ von −a bis b, getrennt in linke und rechte
 * Hälfte. Der Vergleich b = a gegen b = 2a zeigt, warum man beide Grenzen
 * unabhängig voneinander schicken muss.
 */
import type { Rect } from '../../../sim-core';
import { areas, column, footer, legend, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart, sample } from './chart';
import { BOTH, bothLeft, bothLimit, bothRight, doubledLimit, roundedSum, type BothId } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface BothState {
  id: BothId;
  a: number;
  b: number;
}

export const BOTH_NAMES: Record<BothId, string> = { lor: '1/(1 + x²)', betrag: 'exp(−|x|)', glocke: 'x · exp(−x²)', linear: 'x', bruch: 'x/(1 + x²)' };
export const BOTH_MATH: Record<BothId, string> = { lor: '\\f{1}{1 + x^2}', betrag: 'e^{−|x|}', glocke: 'x·e^{−x^2}', linear: 'x', bruch: '\\f{x}{1 + x^2}' };
const HALF_PI = '$\\f{π}{2}$';
const LIMITS: Record<BothId, [string, string]> = { lor: [HALF_PI, HALF_PI], betrag: ['1', '1'], glocke: ['−0,5', '0,5'], linear: ['−∞', '∞'], bruch: ['−∞', '∞'] };
const sym = (v: Pick<View, 'lang'>, s: string) => (v.lang === 'en' ? s.replace(',', '.') : s);

export function bothMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: BothState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Untersuche linke und rechte Hälfte einzeln. Erst wenn beide einen Grenzwert haben, existiert das Integral.', 'Examine the left and right half separately. Only if both have a limit does the integral exist.') };
  const lim = bothLimit(s.id);
  if (lim !== null) {
    const t = s.id === 'lor' ? 'π' : v.fmt.num(lim, 4);
    return { tone: 'ok', text: v.say(`Beide Hälften konvergieren einzeln: $\\i{−∞}{∞} f(x) \\t{d}x$ = ${t}.`, `Both halves converge separately: $\\i{−∞}{∞} f(x) \\t{d}x$ = ${t}.`) };
  }
  if (s.id === 'linear') return { tone: 'no', text: v.say('Bei b = a kommt 0 heraus, bei b = 2a dagegen immer mehr. $\\i{−∞}{∞} x \\t{d}x$ existiert nicht.', 'For b = a the result is 0, for b = 2a it keeps growing. $\\i{−∞}{∞} x \\t{d}x$ does not exist.') };
  return { tone: 'no', text: v.say('Bei b = a kommt 0 heraus, bei b = 2a nähert es sich ln 2 ≈ 0,6931. Es gibt keinen eindeutigen Wert: Das Integral existiert nicht.', 'For b = a the result is 0, for b = 2a it approaches ln 2 ≈ 0.6931. There is no unique value: the integral does not exist.') };
}

export function bothResult(v: Pick<View, 'fmt' | 'say'>, s: BothState): string {
  const h = roundedSum(bothLeft(s.id, s.a), bothRight(s.id, s.b), 4);
  const lim = bothLimit(s.id);
  return v.say(`links ${v.fmt.num(h.left, 4)} + rechts ${v.fmt.num(h.right, 4)} = ${v.fmt.num(h.sum, 4)}; ganze Achse ${lim === null ? 'existiert nicht' : `= ${v.fmt.num(lim, 4)}`}`, `left ${v.fmt.num(h.left, 4)} + right ${v.fmt.num(h.right, 4)} = ${v.fmt.num(h.sum, 4)}; whole axis ${lim === null ? 'does not exist' : `= ${v.fmt.num(lim, 4)}`}`);
}

export function drawBoth(v: View, r: Rect, s: BothState): void {
  const d = BOTH[s.id];
  titleRow(v, `$f(x) = ${BOTH_MATH[s.id]}$`, r.w, '$\\i{−a}{b} f(x) \\t{d}x$');
  const bottom = footer(v, r, bothMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, d.limitLeft === null ? ['wippe', 'waage'] : s.id === 'glocke' || s.id === 'lor' ? ['glocke', 'waage'] : ['waage', 'wippe']);

  const c1 = v.th.series[0]!;
  const c2 = v.th.series[4]!;
  const W = Math.min(12, Math.max(4, s.a, s.b));
  const yTop = s.id === 'linear' ? W : s.id === 'glocke' ? 0.6 : s.id === 'bruch' ? 0.65 : 1.15;
  const yLow = d.odd ? -yTop : 0;
  const graphH = Math.round(main.h * (v.compact ? 0.47 : s.id === 'lor' ? 0.42 : 0.48));
  const keys: Key[] = [
    { label: v.say(`linke Hälfte, a = ${v.fmt.num(s.a, 1)}`, `left half, a = ${v.fmt.num(s.a, 1)}`), color: c1, dot: true },
    { label: v.say(`rechte Hälfte, b = ${v.fmt.num(s.b, 1)}`, `right half, b = ${v.fmt.num(s.b, 1)}`), color: c2, dot: true },
  ];
  if (s.a > W || s.b > W) keys.push({ label: v.say('läuft weiter', 'continues'), color: v.th.muted, dash: true });
  const lh = legend(v, main.x, main.y, main.w, keys);
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: graphH - lh }, {
    x: [-W, W],
    y: [yLow, yTop],
    xLabel: 'x',
    yLabel: 'y',
    fills: [
      { pts: sample(d.f, -Math.min(s.a, W), 0, 200), color: c1, alpha: 0.35 },
      { pts: sample(d.f, 0, Math.min(s.b, W), 200), color: c2, alpha: 0.35 },
    ],
    series: [{ pts: sample(d.f, -W, W, 320), color: v.th.text, width: 2 }],
    vlines: [
      ...(s.a <= W ? [{ x: -s.a, color: c1 }] : []),
      ...(s.b <= W ? [{ x: s.b, color: c2 }] : []),
    ],
  });

  const restY = main.y + graphH + 10;
  const restH = main.h - graphH - 10;
  if (v.veiled) return veilCard(v, { x: main.x, y: restY, w: main.w, h: restH });
  const h = roundedSum(bothLeft(s.id, s.a), bothRight(s.id, s.b), 4);
  const lim = bothLimit(s.id);
  const [ll, rl] = LIMITS[s.id];
  const jetzt = column(v, [h.left, h.right, h.sum]);
  const now: string[][] = [
    [v.say('links: −a … 0', 'left: −a … 0'), jetzt[0]!, sym(v, ll)],
    [v.say('rechts: 0 … b', 'right: 0 … b'), jetzt[1]!, sym(v, rl)],
    [v.say('Summe', 'sum'), jetzt[2]!, lim === null ? v.say('keine', 'none') : s.id === 'lor' ? 'π' : v.fmt.num(lim, 4)],
  ];
  const t1 = tableHeight(3, s.id === 'lor' ? 2 : 0);
  drawTable(v, { x: main.x, y: restY, w: main.w, h: t1 }, { head: [v.say('Teil', 'part'), v.say('jetzt', 'now'), v.say('a, b → ∞', 'a, b → ∞')], rows: now, widths: [1.3, 1, 1] });

  const list = [1, 10, 100, 1000];
  const dl = doubledLimit(s.id);
  const equal = column(v, [...list.map((a) => roundedSum(bothLeft(s.id, a), bothRight(s.id, a), 4).sum), d.odd ? 0 : s.id === 'lor' ? 'π' : lim!]);
  const double = column(v, [...list.map((a) => roundedSum(bothLeft(s.id, a), bothRight(s.id, 2 * a), 4).sum), dl === null ? '∞' : s.id === 'lor' ? 'π' : s.id === 'bruch' ? 'ln 2' : dl]);
  const rows: string[][] = [...list.map((a) => v.fmt.num(a, 0)), 'a → ∞'].map((name, i) => [name, equal[i]!, double[i]!]);
  const y2 = restY + t1 + 10;
  if (restH - t1 - 10 > 50) drawTable(v, { x: main.x, y: y2, w: main.w, h: restH - t1 - 10 }, { head: ['a', v.say('Summe für b = a', 'sum for b = a'), v.say('Summe für b = 2a', 'sum for b = 2a')], rows, widths: [1, 1.3, 1.3] });
}
