/** „Bereich“: Wahrscheinlichkeit mehrerer Fächer und σ-Umgebungen. */
import { withAlpha, type Rect } from '../../../sim-core';
import type { Card, Row } from './cards';
import { holdFormulas as keep } from './notation';
import { binomialMean, binomialPmf, binomialSd, rangeBins, rangeProbability, type RangeType } from './model';
import { box, label, percent, pill, woodBoard, type View } from './ui';

export interface RangeState {
  n: number;
  p: number;
  type: RangeType;
  a: number;
  b: number;
  veiled: boolean;
}

/** „P(2 ≤ X ≤ 5)“ bzw. „P(X ≤ 3)“. */
export function eventText(s: Pick<RangeState, 'type' | 'n' | 'p' | 'a' | 'b'>): string {
  const [lo, hi] = rangeBins(s.type, s.n, s.p, s.a, s.b);
  if (s.type === 'le') return `P(X ≤ ${hi})`;
  if (s.type === 'ge') return `P(X ≥ ${lo})`;
  if (lo > hi) return 'P(∅)';
  return lo === hi ? `P(X = ${lo})` : `P(${lo} ≤ X ≤ ${hi})`;
}

export function drawRange(v: View, r: Rect, s: RangeState): void {
  if (r.w < 80 || r.h < 100) return;
  const g = v.g;
  const th = v.th;
  woodBoard(v, r);
  const { n, p } = s;
  const [lo, hi] = rangeBins(s.type, n, p, s.a, s.b);
  const head = 58;
  const foot = 46;
  const area = { x: r.x + 10, y: r.y + head, w: r.w - 20, h: r.h - head - foot };
  const dx = area.w / (n + 1);
  const base = area.y + area.h;
  const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, k, p));
  const max = Math.max(...pmf);
  const tall = Math.max(1, area.h - 22);
  const mu = binomialMean(n, p);
  const sigma = binomialSd(n, p);
  const X = (k: number) => area.x + (k + 0.5) * dx;
  const blue = th.series[0]!;
  const sigmaMode = s.type === 's1' || s.type === 's2';
  if (sigmaMode) {
    // Die Umgebung μ ± m·σ liegt als Band hinter den Säulen
    const m = s.type === 's1' ? 1 : 2;
    const x0 = Math.max(area.x, X(mu - m * sigma));
    const x1 = Math.min(area.x + area.w, X(mu + m * sigma));
    box(v, { x: x0, y: area.y, w: x1 - x0, h: area.h }, 4, withAlpha(th.series[2]!, 0.28), th.series[2]!, 1.5);
  }
  for (let k = 0; k <= n; k++) {
    const on = k >= lo && k <= hi;
    const h = (pmf[k]! / max) * tall;
    const w = dx * 0.74;
    const bar = { x: X(k) - w / 2, y: base - Math.max(1.5, h), w, h: Math.max(1.5, h) };
    const grad = g.createLinearGradient(bar.x, 0, bar.x + bar.w, 0);
    const color = on ? blue : th.dark ? '#77808c' : '#8d8578';
    grad.addColorStop(0, withAlpha(color, on ? 1 : 0.55));
    grad.addColorStop(0.35, withAlpha(color, on ? 0.82 : 0.4));
    grad.addColorStop(1, withAlpha(color, on ? 1 : 0.55));
    g.fillStyle = grad;
    g.fillRect(bar.x, bar.y, bar.w, bar.h);
    if (dx >= 36 && !s.veiled) pill(v, pmf[k]! < 0.0005 ? `<${v.fmt.num(0.1, 1)}` : v.fmt.num(pmf[k]! * 100, 1), X(k), bar.y - 11, dx, { size: 11.5, weight: on ? 800 : 500 });
    v.hit(`bar:${k}`, { x: area.x + k * dx, y: area.y, w: dx, h: area.h + 24 }, v.say(`Fach ${k}`, `bin ${k}`));
  }
  g.strokeStyle = th.dark ? 'rgba(220,200,170,0.6)' : 'rgba(70,45,20,0.75)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(area.x, base + 1);
  g.lineTo(area.x + area.w, base + 1);
  g.stroke();
  const every = dx >= 19 ? 1 : 2;
  for (let k = 0; k <= n; k++) {
    if (k % every) continue;
    const on = k >= lo && k <= hi;
    pill(v, String(k), X(k), base + 13, dx * every + 4, { size: Math.min(13, Math.max(9.5, dx * 0.5)), ...(on ? { fill: blue } : {}) });
  }
  // Erwartungswert als Dreieck unter der Achse
  const mx = X(mu);
  g.fillStyle = th.series[1]!;
  g.beginPath();
  g.moveTo(mx, base + 24);
  g.lineTo(mx - 6, base + 33);
  g.lineTo(mx + 6, base + 33);
  g.closePath();
  g.fill();
  pill(v, `μ = ${v.fmt.num(mu, 2)}`, Math.max(r.x + 46, Math.min(r.x + r.w - 46, mx)), base + 40, 90, { size: 11 });
  const sum = s.veiled ? '= ?' : percent(v.fmt, rangeProbability(n, p, lo, hi));
  pill(v, `${eventText(s)} ${sum}`, r.x + r.w / 2, r.y + 22, r.w - 16, { size: 19, weight: 800 });
  pill(v, sigmaMode ? `μ ${s.type === 's1' ? '± σ' : '± 2σ'}:  ${v.fmt.num(mu - (s.type === 's1' ? 1 : 2) * sigma, 2)} … ${v.fmt.num(mu + (s.type === 's1' ? 1 : 2) * sigma, 2)}` : `B(${n}; ${v.fmt.num(p, 2)}) · ${v.say('Höhen in Prozent', 'heights in percent')}`, r.x + r.w / 2, r.y + 45, r.w - 16, { size: 12, weight: 600 });
}

export function rangeCards(v: View, s: RangeState, wide: boolean): Card[] {
  const th = v.th;
  const { n, p } = s;
  const [lo, hi] = rangeBins(s.type, n, p, s.a, s.b);
  const prob = rangeProbability(n, p, lo, hi);
  const terms: number[] = [];
  for (let k = lo; k <= hi; k++) terms.push(k);
  const short = terms.length > 6 ? [...terms.slice(0, 3), -1, ...terms.slice(-2)] : terms;
  const sum = short.map((k) => (k < 0 ? '…' : `P(${k})`)).join(' + ');
  const nums = short.map((k) => (k < 0 ? '…' : v.fmt.num(binomialPmf(n, k, p) * 100, 1))).join(' + ');
  const rows: Row[] = [{ text: keep(`${eventText(s)} ${s.veiled ? '= ?' : percent(v.fmt, prob)}`), big: true }];
  if (!s.veiled && terms.length) {
    if (wide) rows.push({ text: `= ${sum}`, muted: true });
    rows.push({ text: `${v.say('in %', 'in %')}: ${nums}`, muted: true });
  }
  const other: Row[] = [];
  if (!s.veiled && s.type === 'ge' && lo > 0) other.push({ text: keep(`1 − P(X ≤ ${lo - 1}) ${percent(v.fmt, prob)}`), bold: true });
  if (!s.veiled && s.type === 'le' && hi < n) other.push({ text: keep(`1 − P(X ≥ ${hi + 1}) ${percent(v.fmt, prob)}`), bold: true });
  if (s.type === 's1' || s.type === 's2') {
    const rule = s.type === 's1' ? 68.3 : 95.4;
    other.push({ text: keep(v.say(`Faustregel: ≈ ${v.fmt.num(rule, 1)} %`, `Rule of thumb: ≈ ${v.fmt.num(rule, 1)} %`)), bold: true });
    other.push({ text: keep(v.say(`hier genau: ${s.veiled ? '?' : percent(v.fmt, prob).replace(/^= /, '')}`, `here exactly: ${s.veiled ? '?' : percent(v.fmt, prob).replace(/^= /, '')}`)), bold: true, color: th.series[0]! });
    other.push({
      text: binomialSd(n, p) > 3 ? v.say('σ > 3: Die Faustregel passt gut.', 'σ > 3: the rule fits well.') : v.say(`σ ≈ ${v.fmt.num(binomialSd(n, p), 2)} ist klein: Es zählen nur ganze Fächer, deshalb weicht der Wert ab.`, `σ ≈ ${v.fmt.num(binomialSd(n, p), 2)} is small: only whole bins count, so the value differs.`),
      muted: true,
    });
  }
  const title = v.say('Summe über die Fächer', 'Sum over the bins');
  if (!wide) return [{ title, color: th.series[0]!, rows: [...rows, ...other] }];
  const list: Card[] = [{ title, color: th.series[0]!, rows }];
  if (other.length) list.push({ title: s.type === 's1' || s.type === 's2' ? v.say('σ-Umgebung', 'σ-interval') : v.say('Über das Gegenereignis', 'Using the complement'), color: th.series[2]!, rows: other });
  list.push({ title: v.say('Antippen', 'Tap'), color: th.series[4]!, rows: [{ text: v.say('Tippe auf eine Säule, um die Grenze zu setzen. „Abspielen“ lässt die Grenze wandern.', 'Tap a column to set the limit. “Play” moves the limit.'), muted: true }], optional: true });
  return list;
}
