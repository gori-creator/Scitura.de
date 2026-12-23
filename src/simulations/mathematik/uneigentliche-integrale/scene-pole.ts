/**
 * Ansicht „Polstelle“: unbeschränkter Integrand. Am Rand (x^(−p) auf (0; 1])
 * wandert ε gegen 0. Im Inneren (Pol bei x = 0 im Intervall [−1; 1]) werden
 * beide Stücke getrennt untersucht und mit der falschen Rechnung verglichen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, legend, nf, paragraph, panel, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart, sampleLog } from './chart';
import { EPS_LIST, INNER, innerLimit, poleLimit, poleValue, round, roundedSum, type InnerId } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface PoleState {
  inside: boolean;
  p: number;
  f: InnerId;
  /** Index von ε in EPS_LIST */
  k: number;
}

export const INNER_NAMES: Record<InnerId, string> = { quad: '1/x²', inv: '1/x', wurzel: '1/√|x|' };
export const epsOf = (s: PoleState): number => EPS_LIST[Math.max(0, Math.min(EPS_LIST.length - 1, s.k))]!;
export const epsText = (v: Pick<View, 'fmt'>, e: number): string => (e < 0.0005 ? (e < 2e-6 ? '10⁻⁶' : '10⁻⁴') : v.fmt.num(e, 3));

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Sehr große Werte als Zehnerpotenz, damit die Spalte schmal bleibt. */
export function big(v: View, x: number, d: number): string {
  if (x < 1e6) return nf(v, x, d);
  let e = Math.floor(Math.log10(x));
  let m = Math.round((x / 10 ** e) * 10) / 10;
  if (m >= 10) (m = 1), (e += 1);
  const pow = `10${String(e).replace(/\d/g, (c) => SUP[Number(c)]!)}`;
  return m === 1 ? pow : `${v.fmt.num(m, 1)}·${pow}`;
}

export function poleMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: PoleState): Message {
  if (v.veiled)
    return {
      tone: 'info',
      text: s.inside
        ? v.say('Der Pol liegt im Inneren. Teile das Integral dort und untersuche jedes Stück für sich.', 'The pole lies inside. Split the integral there and examine each part on its own.')
        : v.say('Ersetze die kritische Grenze 0 durch ε und entscheide, was für ε → 0 passiert.', 'Replace the critical limit 0 by ε and decide what happens for ε → 0.'),
    };
  if (s.inside) {
    if (s.f === 'quad') return { tone: 'no', text: v.say('Stammfunktion einsetzen ergäbe −2, obwohl 1/x² überall positiv ist. Am Pol divergiert jedes Stück: Das Integral existiert nicht.', 'Inserting the antiderivative would give −2 although 1/x² is positive everywhere. Each part diverges at the pole: the integral does not exist.') };
    if (s.f === 'inv') return { tone: 'no', text: v.say('Links und rechts heben sich für gleiches ε auf. Trotzdem divergiert jede Seite für sich: Das Integral existiert nicht.', 'For equal ε the left and right parts cancel. Still each side diverges on its own: the integral does not exist.') };
    return { tone: 'ok', text: v.say('Beide Stücke konvergieren, also existiert das Integral: 2 + 2 = 4. Der Pol allein macht es nicht unendlich.', 'Both parts converge, so the integral exists: 2 + 2 = 4. A pole alone does not make it infinite.') };
  }
  const lim = poleLimit(s.p);
  if (lim === null) return { tone: 'no', text: v.say('p ≥ 1: Die Fläche wird für ε → 0 beliebig groß. Das Integral divergiert.', 'p ≥ 1: the area becomes arbitrarily large for ε → 0. The integral diverges.') };
  return { tone: 'ok', text: v.say(`Die Fläche reicht unendlich hoch, ihr Inhalt ist trotzdem endlich: 1/(1 − p) = ${v.fmt.num(lim, 4)}.`, `The area reaches infinitely high, yet its size is finite: 1/(1 − p) = ${v.fmt.num(lim, 4)}.`) };
}

export function poleResult(v: Pick<View, 'fmt' | 'say'>, s: PoleState): string {
  const e = epsOf(s);
  if (s.inside) {
    const lim = innerLimit(s.f);
    const d = INNER[s.f];
    const sum = roundedSum(d.left(e), d.right(e), 4);
    return v.say(`links ${v.fmt.num(sum.left, 4)}, rechts ${v.fmt.num(sum.right, 4)}; Integral ${lim === null ? 'existiert nicht' : `= ${v.fmt.num(lim, 4)}`}`, `left ${v.fmt.num(sum.left, 4)}, right ${v.fmt.num(sum.right, 4)}; integral ${lim === null ? 'does not exist' : `= ${v.fmt.num(lim, 4)}`}`);
  }
  const lim = poleLimit(s.p);
  return `∫ ${epsText(v, e)} … 1 ≈ ${v.fmt.num(poleValue(s.p, e), 4)}; ∫ 0 … 1 ${lim === null ? v.say('divergiert', 'diverges') : `= ${v.fmt.num(lim, 4)}`}`;
}

export function drawPole(v: View, r: Rect, s: PoleState): void {
  const name = s.inside ? `f(x) = ${INNER_NAMES[s.f]}` : `f(x) = x^(−p), p = ${v.fmt.num(s.p, 2)}`;
  titleRow(v, name, r.w, s.inside ? v.say('Pol bei x = 0 im Inneren von [−1; 1]', 'pole at x = 0 inside [−1; 1]') : '∫ 0 … 1 f(x) dx');
  const bottom = footer(v, r, poleMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, s.inside ? (s.f === 'wurzel' ? ['lupe', 'sandkorn'] : ['stecknadel', 'sendemast']) : ['stecknadel', 'lupe']);
  if (s.inside) drawInside(v, main, s);
  else drawEdge(v, main, s);
}

function drawEdge(v: View, main: Rect, s: PoleState): void {
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const c3 = v.th.series[2]!;
  const e = epsOf(s);
  const f = (x: number) => Math.pow(x, -s.p);
  const graphH = Math.round(main.h * (v.compact ? 0.35 : 0.48));
  const yTop = 6;
  const keys: Key[] = [
    { label: 'f(x)', color: c1 },
    { label: v.say(`Fläche von ε = ${epsText(v, e)} bis 1`, `area from ε = ${epsText(v, e)} to 1`), color: c1, dot: true },
  ];
  if (f(e) > yTop) keys.push({ label: v.say('läuft oben weiter', 'continues upwards'), color: v.th.muted, dash: true });
  const lh = legend(v, main.x, main.y, main.w, keys);
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: graphH - lh }, {
    x: [0, 1.2],
    y: [0, yTop],
    xLabel: 'x',
    yLabel: 'y',
    fills: [{ pts: sampleLog(f, e, 1, 240), color: c1 }],
    series: [{ pts: sampleLog(f, Math.min(e, 0.004), 1.2, 240), color: c1, width: 2.6 }],
    vlines: [{ x: e, color: c2 }],
  });

  const restY = main.y + graphH + 8;
  const restH = main.h - graphH - 8;
  if (v.veiled) return veilCard(v, { x: main.x, y: restY, w: main.w, h: restH });
  const side = v.compact ? main.w : Math.min(230, main.w * 0.44);
  const list = [0.1, 0.01, 0.001, 0.0001, 0.000001];
  const lim = poleLimit(s.p);
  const rows: string[][] = list.map((x) => [epsText(v, x), big(v, f(x), 1), big(v, poleValue(s.p, x), 4)]);
  rows.push(['ε → 0', '∞', lim === null ? '∞' : v.fmt.num(lim, 4)]);
  const tableH = tableHeight(rows.length);
  const chartBox: Rect = v.compact ? { x: main.x, y: restY, w: main.w, h: restH - tableH - 8 } : { x: main.x, y: restY, w: main.w - side - 10, h: restH };
  const tableBox: Rect = v.compact ? { x: main.x, y: restY + restH - tableH, w: main.w, h: tableH } : { x: main.x + main.w - side, y: restY, w: side, h: restH };
  // Stark divergente Kurven laufen oben aus dem Bild, der gewählte Punkt bleibt sichtbar
  const top = lim !== null ? lim * 1.25 : Math.min(poleValue(s.p, 0.000001) * 1.1, Math.max(15, poleValue(s.p, e) * 1.3));
  const lk: Key[] = [{ label: 'I(ε)', color: c2 }];
  if (lim !== null) lk.push({ label: v.say(`Grenzwert ${v.fmt.num(lim, 4)}`, `limit ${v.fmt.num(lim, 4)}`), color: c3, dash: true });
  const lh2 = legend(v, chartBox.x, chartBox.y, chartBox.w, lk);
  drawChart(v, { x: chartBox.x, y: chartBox.y + lh2, w: chartBox.w, h: chartBox.h - lh2 }, {
    x: [0.000001, 1],
    y: [0, top],
    logX: true,
    xLabel: v.say('ε (logarithmisch, links näher am Pol)', 'ε (logarithmic, left is closer to the pole)'),
    yLabel: 'I(ε)',
    series: [
      { pts: sampleLog((x) => poleValue(s.p, x), 0.000001, 1), color: c2, width: 2.6 },
      { pts: [[e, poleValue(s.p, e)]], color: c2, dots: 5, noLine: true },
    ],
    hlines: lim !== null ? [{ y: lim, color: c3 }] : [],
  });
  drawTable(v, { x: tableBox.x, y: tableBox.y, w: tableBox.w, h: tableBox.h }, { head: ['ε', 'f(ε)', 'I(ε)'], rows, widths: [1, 1, 1], active: list.indexOf(e) });
}

function drawInside(v: View, main: Rect, s: PoleState): void {
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[4]!;
  const d = INNER[s.f];
  const e = epsOf(s);
  const graphH = Math.round(main.h * (v.compact ? 0.56 : 0.55));
  const yTop = s.f === 'wurzel' ? 6 : 8;
  const yLow = s.f === 'inv' ? -8 : 0;
  const keys: Key[] = [
    { label: v.say(`linkes Stück bis −ε`, `left part up to −ε`), color: c1, dot: true },
    { label: v.say(`rechtes Stück ab ε = ${epsText(v, e)}`, `right part from ε = ${epsText(v, e)}`), color: c2, dot: true },
  ];
  const lh = legend(v, main.x, main.y, main.w, keys);
  const left = sampleLog((x) => x, e, 1, 200).map(([t]) => [-t, d.f(-t)] as const).reverse();
  const right = sampleLog(d.f, e, 1, 200);
  const curveLeft = sampleLog((x) => x, 0.004, 1, 200).map(([t]) => [-t, d.f(-t)] as const).reverse();
  const curveRight = sampleLog(d.f, 0.004, 1, 200);
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: graphH - lh }, {
    x: [-1, 1],
    y: [yLow, yTop],
    xLabel: 'x',
    yLabel: 'y',
    fills: [
      { pts: left, color: c1, alpha: 0.35 },
      { pts: right, color: c2, alpha: 0.35 },
    ],
    series: [
      { pts: curveLeft, color: c1, width: 2.6 },
      { pts: curveRight, color: c2, width: 2.6 },
    ],
    vlines: [
      { x: -e, color: v.th.muted },
      { x: e, color: v.th.muted },
    ],
  });

  const sum = roundedSum(d.left(e), d.right(e), 4);
  const lim = innerLimit(s.f);
  const restY = main.y + graphH + 10;
  const restH = main.h - graphH - 10;
  if (v.veiled) {
    veilCard(v, { x: main.x, y: restY, w: main.w, h: restH });
    return;
  }
  const rows: string[][] = [
    [v.say('links: −1 … −ε', 'left: −1 … −ε'), v.fmt.num(sum.left, 4), d.limitLeft === null ? v.say('keiner', 'none') : v.fmt.num(d.limitLeft, 4)],
    [v.say('rechts: ε … 1', 'right: ε … 1'), v.fmt.num(sum.right, 4), d.limitRight === null ? v.say('keiner', 'none') : v.fmt.num(d.limitRight, 4)],
    [v.say('beide zusammen', 'both together'), v.fmt.num(sum.sum, 4), lim === null ? (v.compact ? v.say('keiner', 'none') : v.say('existiert nicht', 'does not exist')) : v.fmt.num(lim, 4)],
  ];
  const h = drawTable(v, { x: main.x, y: restY, w: main.w, h: tableHeight(3) }, { head: v.compact ? [v.say('Stück', 'part'), v.say('jetzt', 'now'), 'ε → 0'] : [v.say('Stück', 'part'), v.say('Wert für dieses ε', 'value for this ε'), v.say('für ε → 0', 'for ε → 0')], rows, widths: [1.3, 1, 1] });
  const boxY = restY + h + 10;
  const boxH = Math.max(40, Math.min(restH - h - 10, v.compact ? 110 : 90));
  const box: Rect = { x: main.x, y: boxY, w: main.w, h: boxH };
  panel(v, box, 0.04);
  const col = s.f === 'wurzel' ? v.th.series[2]! : v.th.series[1]!;
  v.g.save();
  v.g.fillStyle = withAlpha(col, 0.9);
  v.g.fillRect(box.x, box.y + 8, 3, box.h - 16);
  v.g.restore();
  const naive = v.fmt.num(round(d.naive, 4), 4);
  const why =
    s.f === 'wurzel'
      ? v.say('Stimmt hier, weil die Stammfunktion 2·sgn(x)·√|x| bei 0 stetig ist. Verlassen darf man sich darauf nicht.', 'Correct here, because the antiderivative 2·sgn(x)·√|x| is continuous at 0. You must not rely on it.')
      : v.say('Falsch: Die Stammfunktion ist bei 0 nicht definiert, der Hauptsatz gilt dort nicht.', 'Wrong: the antiderivative is not defined at 0, so the fundamental theorem does not apply.');
  const text0 = v.say(`Einfach einsetzen: F(1) − F(−1) = ${naive}. ${why}`, `Simply inserting: F(1) − F(−1) = ${naive}. ${why}`);
  paragraph(v, text0, box.x + 12, box.y + 8, box.w - 20, { size: 13, maxLines: Math.max(2, Math.floor((box.h - 12) / 18)) });
}
