/**
 * Ansicht „Teilsummen“: der Gauß-Trick als zwei Treppen, ungerade Zahlen als
 * Quadrat und der Abziehtrick der geometrischen Summe.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, formulaBox, formulaHeight, legend, panel, stack, text, titleRow, veilCard, type Message, type View } from './common';
import { arithSum, arithTerm, geomSum, geomTerm, oddSum, qRatio, round, value, type QId } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles, type ImageKey } from './tiles';
import { qMath, par } from './scene-compare';

export type SumKind = 'arith' | 'ungerade' | 'geom';
export interface SumState {
  kind: SumKind;
  n: number;
  a: number;
  d: number;
  q: QId;
}

const TILES: Record<SumKind, [ImageKey, ImageKey]> = {
  arith: ['treppe', 'bausteine'],
  ungerade: ['fliesen', 'kegel'],
  geom: ['reisbrett', 'sparschwein'],
};

export const NAMES: Record<SumKind, [string, string]> = {
  arith: ['Gauß-Trick', 'Gauss’s trick'],
  ungerade: ['Ungerade Zahlen', 'Odd numbers'],
  geom: ['Abziehtrick', 'The subtraction trick'],
};

export const sumOf = (s: SumState): number =>
  s.kind === 'arith' ? arithSum(s.a, s.d, s.n) : s.kind === 'ungerade' ? oddSum(s.n) : geomSum(s.a, value(qRatio(s.q)), s.n);

export function sumsMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: SumState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Nutze das Bild, um eine Formel für die Summe zu finden. Rechne dann selbst.', 'Use the picture to find a formula for the sum. Then calculate yourself.') };
  if (s.kind === 'arith') {
    const first = v.fmt.num(s.a, 2);
    const last = v.fmt.num(arithTerm(s.a, s.d, s.n), 2);
    return { tone: 'ok', text: v.say(`Zwei Treppen ergeben ein Rechteck aus ${s.n} Spalten der Höhe ${first} + ${last}. Die Summe ist die Hälfte davon.`, `Two staircases make a rectangle of ${s.n} columns with height ${first} + ${last}. The sum is half of it.`) };
  }
  if (s.kind === 'ungerade') return { tone: 'ok', text: v.say(`Jede ungerade Zahl legt einen Winkel an das Quadrat an: Die ersten ${s.n} ergeben ${s.n}².`, `Each odd number adds an L-shaped layer to the square: the first ${s.n} give ${s.n}².`) };
  if (value(qRatio(s.q)) === 1) return { tone: 'no', text: v.say('Bei q = 1 ist jedes Glied gleich a, und die Summe ist n · a. Der Bruch mit 1 − q ginge durch 0 – er gilt hier nicht.', 'For q = 1 every term equals a and the sum is n · a. The fraction with 1 − q would divide by 0 – it does not apply here.') };
  return { tone: 'ok', text: v.say('Zieht man q · sₙ von sₙ ab, heben sich fast alle Glieder auf. Übrig bleiben nur das erste und eines ganz am Ende.', 'Subtracting q · sₙ from sₙ cancels almost all terms. Only the first and one at the very end remain.') };
}

export function sumsResult(v: Pick<View, 'fmt'>, s: SumState): string {
  return `s${[...String(s.n)].map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join('')} = ${v.fmt.num(round(sumOf(s), 4), 4)}`;
}

/** Die Rechnung zur Summe als Formelzeilen. */
export function sumFormulas(v: Pick<View, 'fmt' | 'say'>, s: SumState): string[] {
  if (s.kind === 'ungerade') return [`$1 + 3 + 5 + … + (2n − 1) = n^2$`, `$n = ${s.n}$:  ${v.fmt.num(oddSum(s.n), 0)}`];
  if (s.kind === 'arith') {
    const an = arithTerm(s.a, s.d, s.n);
    return [`$s_n = \\f{n·(a_1 + a_n)}{2}$`, `$s_{${s.n}} = \\f{${s.n}·(${v.fmt.num(s.a, 2)} + ${v.fmt.num(an, 2)})}{2}$ = ${v.fmt.num(arithSum(s.a, s.d, s.n), 4)}`];
  }
  const q = value(qRatio(s.q));
  if (q === 1) return [`$s_n = n·a$`, `$s_{${s.n}}$ = ${s.n}·${v.fmt.num(s.a, 2)} = ${v.fmt.num(s.n * s.a, 4)}`];
  return [`$s_n = a·\\f{1 − q^n}{1 − q}$`, `$s_{${s.n}} = ${par(v, s.a)}·\\f{1 − ${qMath(v, s.q)}^{${s.n}}}{1 − ${qMath(v, s.q)}}$ ${Math.abs(geomSum(s.a, q, s.n) - Math.round(geomSum(s.a, q, s.n))) < 1e-6 ? '=' : '≈'} ${v.fmt.num(round(geomSum(s.a, q, s.n), 4), 4)}`];
}

export function drawSums(v: View, r: Rect, s: SumState): void {
  titleRow(v, v.say(...NAMES[s.kind]), r.w, `n = ${s.n}`);
  const bottom = footer(v, r, sumsMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.kind]);
  const forms = v.veiled ? [v.say('Formel: finde sie selbst', 'Formula: find it yourself')] : sumFormulas(v, s);
  const fh = formulaHeight(v, main.w, forms, 15);
  const rows = s.kind === 'geom' ? 0 : Math.min(s.n, v.compact ? 3 : 4) + 1;
  const tableH = rows ? tableHeight(rows - 1) : 0;
  const [upper, table] = stack(main, tableH, 0.3, rows ? 8 : 0);
  const fig: Rect = { x: upper.x, y: upper.y, w: upper.w, h: upper.h - fh - 6 };
  panel(v, fig, 0.025);
  const inner: Rect = { x: fig.x + 8, y: fig.y + 8, w: fig.w - 16, h: fig.h - 16 };
  if (s.kind === 'arith') stairs(v, inner, s);
  else if (s.kind === 'ungerade') squareLayers(v, inner, s);
  else subtraction(v, inner, s);
  formulaBox(v, upper.x, fig.y + fig.h + 6, upper.w, forms, 15);
  if (!rows) return;
  if (v.veiled) return veilCard(v, table);
  const count = rows - 1;
  const ks = Array.from({ length: count }, (_, i) => s.n - count + 1 + i);
  drawTable(v, table, {
    head: ['n', v.say('Glied aₙ', 'term aₙ'), v.say('Teilsumme sₙ', 'partial sum sₙ')],
    rows: ks.map((k) => [
      String(k),
      v.fmt.num(s.kind === 'arith' ? arithTerm(s.a, s.d, k) : 2 * k - 1, 2),
      v.fmt.num(s.kind === 'arith' ? arithSum(s.a, s.d, k) : oddSum(k), 2),
    ]),
    widths: [0.6, 1.2, 1.6],
    active: count - 1,
  });
}

/** Treppe aus Säulen aₖ; darauf kopfstehend dieselbe Treppe – zusammen ein Rechteck. */
function stairs(v: View, r: Rect, s: SumState): void {
  const g = v.g;
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const lh = legend(v, r.x, r.y, r.w, [
    { label: v.say('Glieder a₁ … aₙ', 'terms a₁ … aₙ'), color: c1, dot: true },
    { label: v.say('dieselben, umgedreht', 'the same, turned over'), color: c2, dot: true },
  ]);
  const an = arithTerm(s.a, s.d, s.n);
  const total = s.a + an;
  const box: Rect = { x: r.x + 4, y: r.y + lh + 4, w: r.w - 8, h: r.h - lh - 26 };
  const w = Math.min(box.w / s.n, 74);
  const x0 = box.x + (box.w - w * s.n) / 2;
  const k = box.h / total;
  for (let i = 1; i <= s.n; i++) {
    const h1 = arithTerm(s.a, s.d, i) * k;
    const x = x0 + (i - 1) * w;
    g.save();
    g.fillStyle = withAlpha(c1, 0.55);
    g.fillRect(x + 1, box.y + box.h - h1, w - 2, h1);
    g.fillStyle = withAlpha(c2, 0.35);
    g.fillRect(x + 1, box.y, w - 2, box.h - h1);
    g.restore();
    if (!v.veiled && w >= 24 && h1 >= 17) text(v, v.fmt.num(arithTerm(s.a, s.d, i), 2), x + w / 2, box.y + box.h - h1 / 2, { size: 12, align: 'center', base: 'middle', weight: 700 });
    if (!v.veiled && w >= 24 && box.h - h1 >= 17) text(v, v.fmt.num(arithTerm(s.a, s.d, s.n + 1 - i), 2), x + w / 2, box.y + (box.h - h1) / 2, { size: 12, align: 'center', base: 'middle' });
    if (w >= 18 || i % 2 === 1) text(v, String(i), x + w / 2, box.y + box.h + 13, { size: 11.5, align: 'center', color: v.th.muted });
  }
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.4;
  g.strokeRect(x0, box.y, w * s.n, box.h);
  g.restore();
}

/** n × n Punkte in Winkeln aus 1, 3, 5, … Punkten. */
function squareLayers(v: View, r: Rect, s: SumState): void {
  const g = v.g;
  const d = Math.min(r.w / s.n, (r.h - 22) / s.n, 48);
  const x0 = r.x + (r.w - d * s.n) / 2;
  const y0 = r.y + (r.h - 22 - d * s.n) / 2;
  for (let row = 0; row < s.n; row++)
    for (let col = 0; col < s.n; col++) {
      const layer = Math.max(row, col);
      g.save();
      g.beginPath();
      g.arc(x0 + (col + 0.5) * d, y0 + (row + 0.5) * d, Math.max(3, d * 0.34), 0, Math.PI * 2);
      g.fillStyle = layer % 2 ? v.th.series[1]! : v.th.series[0]!;
      g.fill();
      g.restore();
    }
  const sum = s.n <= 7 ? Array.from({ length: s.n }, (_, i) => 2 * i + 1).join(' + ') : `1 + 3 + 5 + … + ${2 * s.n - 1}`;
  text(v, sum, r.x + r.w / 2, r.y + r.h - 4, { size: fitSize(v, sum, r.w, 13, 700), weight: 700, align: 'center' });
}

/** sₙ und q·sₙ als zwei versetzte Zeilen von Kärtchen; gleiche stehen untereinander. */
function subtraction(v: View, r: Rect, s: SumState): void {
  const g = v.g;
  const q = value(qRatio(s.q));
  const shown = Math.min(s.n, v.compact ? 4 : 7);
  const skip = s.n > shown;
  // Spalten: Name, Glieder 0 … n (bei großem n mit „…“)
  const exps = skip ? [...Array.from({ length: shown - 2 }, (_, i) => i), -1, s.n - 1, s.n] : Array.from({ length: s.n + 1 }, (_, i) => i);
  const label = 54;
  const w = Math.min((r.w - label) / exps.length, 80);
  const h = Math.max(26, Math.min(44, (r.h - 56) / 4));
  const x0 = r.x + label + (r.w - label - w * exps.length) / 2;
  const y1 = r.y + Math.max(8, (r.h - 3 * h - 44) / 2);
  const y2 = y1 + h + 10;
  const card = (k: number, y: number, color: string, struck: boolean, i: number) => {
    const x = x0 + i * w;
    g.save();
    roundRect(g, x + 2, y, w - 4, h, 6);
    g.fillStyle = withAlpha(color, struck ? 0.08 : 0.32);
    g.fill();
    g.strokeStyle = withAlpha(color, struck ? 0.35 : 1);
    g.lineWidth = struck ? 1 : 2;
    g.stroke();
    if (struck) {
      g.beginPath();
      g.moveTo(x + 6, y + h - 5);
      g.lineTo(x + w - 6, y + 5);
      g.strokeStyle = v.th.muted;
      g.lineWidth = 1.2;
      g.stroke();
    }
    g.restore();
    const name = k === 0 ? '$a$' : k === 1 ? '$a q$' : `$a q^{${k}}$`;
    text(v, name, x + w / 2, y + h / 2, { size: 14, align: 'center', base: 'middle', weight: 700, color: struck ? v.th.muted : v.th.text });
  };
  text(v, '$s_n$', r.x + 6, y1 + h / 2, { size: 15, weight: 700, base: 'middle' });
  text(v, '$q·s_n$', r.x + 6, y2 + h / 2, { size: 15, weight: 700, base: 'middle' });
  exps.forEach((k, i) => {
    if (k === -1) {
      text(v, '…', x0 + (i + 0.5) * w, y1 + h / 2, { size: 16, align: 'center', base: 'middle' });
      text(v, '…', x0 + (i + 0.5) * w, y2 + h / 2, { size: 16, align: 'center', base: 'middle' });
      return;
    }
    if (k < s.n) card(k, y1, v.th.series[0]!, k > 0 && q !== 1, i);
    if (k > 0) card(k, y2, v.th.series[1]!, k < s.n && q !== 1, i);
  });
  const diff = q === 1 ? v.say('q = 1: alle Glieder sind gleich', 'q = 1: all terms are equal') : `$s_n − q·s_n = a − a q^{${s.n}}$`;
  const ly = y2 + h + 24;
  text(v, diff, r.x + r.w / 2, ly, { size: fitSize(v, diff, r.w, 16, 700), weight: 700, align: 'center' });
  if (!v.veiled && r.y + r.h - ly > 24) {
    const nums = Array.from({ length: Math.min(s.n, 5) }, (_, i) => v.fmt.num(round(geomTerm(s.a, q, i + 1), 3), 3)).join(';  ');
    const line = `a₁, a₂, …: ${nums}${s.n > 5 ? ' …' : ''}`;
    text(v, line, r.x + r.w / 2, ly + 22, { size: fitSize(v, line, r.w, 13), align: 'center', color: v.th.muted });
  }
}
