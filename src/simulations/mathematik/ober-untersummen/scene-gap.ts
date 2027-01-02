/** „Differenz stapeln“ und „Grenzwert ausrechnen“. */
import { withAlpha } from '../../../sim-core';
import { num } from '../../../sim-core/math';
import { cards, dot, head, line, paper, split, tag, type Row, type View } from '../../../sim-core/math-view';
import { GAPS, gapOf, neededN, PROOF_STEPS, proofSteps, type GapId } from './views';

const sub = (n: number) => [...String(n)].map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');

/** Gefülltes Rechteck in Weltkoordinaten. */
function bar(v: View, p: ReturnType<typeof paper>, x0: number, x1: number, y0: number, y1: number, color: string, fill: number, width = 1.2): void {
  const { g } = v;
  const [a, b] = [p.X(x0), p.Y(Math.max(y0, y1))];
  const [w, h] = [p.X(x1) - a, p.Y(Math.min(y0, y1)) - b];
  g.fillStyle = withAlpha(color, fill);
  g.fillRect(a, b, w, h);
  g.strokeStyle = color;
  g.lineWidth = w < 5 ? 0.6 : width;
  g.strokeRect(a, b, w, h);
}

/** `k`: 0 = am Graphen, 1 = gestapelt. */
export function drawGap(v: View, W: number, H: number, s: { id: GapId; n: number; k: number; secret: boolean }): void {
  const { th, say, lang, fmt } = v;
  const { scene, side } = split(W, H, 0.64, 0.56);
  const q = GAPS[s.id];
  const dx = q.b / s.n;
  const room = q.b * 0.78;
  const box = { x: 10, y: 10, w: scene.w - 20, h: scene.h - 18 };
  const p = paper(v, box, [-q.b * 0.14, q.b + room], [-q.top * 0.13, q.top * 1.12], { tick: q.b / 4 });
  const low = th.series[0]!;
  const diff = th.series[1]!;
  const gold = th.series[3]!;
  const at = q.b * 1.16;
  p.clip(() => {
    for (let i = 0; i < s.n; i++) {
      const [x0, x1] = [i * dx, (i + 1) * dx];
      const [f0, f1] = [q.f(x0), q.f(x1)];
      const [lo, hi] = [Math.min(f0, f1), Math.max(f0, f1)];
      if (lo > 0) bar(v, p, x0, x1, 0, lo, low, 0.22);
      // Platz des Differenzstücks bleibt als Umriss sichtbar
      if (s.k > 0) bar(v, p, x0, x1, lo, hi, withAlpha(diff, 0.35), 0);
      const x = x0 + (at - x0) * s.k;
      bar(v, p, x, x + dx, lo, hi, diff, 0.42);
    }
  });
  p.curve(q.f, th.text, 3, 0, q.b);
  line(v, p.X(q.b), p.Y(0), p.X(q.b), p.Y(q.f(q.b)), withAlpha(th.text, 0.5), 1.4, [4, 4]);
  tag(v, `f(x) = ${q.term}`, s.id === 'fall' ? p.X(q.b * 0.62) : p.X(q.b * 0.14), p.Y(q.top * 1.04), p.r, { align: 'left', size: 14 });
  if (s.k > 0.98) {
    const X = p.X(at + dx) + 12;
    line(v, X, p.Y(0), X, p.Y(q.top), gold, 2);
    head(v, X, p.Y(0), Math.PI / 2, gold, 8);
    head(v, X, p.Y(q.top), -Math.PI / 2, gold, 8);
    tag(v, s.secret ? '?' : num(q.top, lang), X + 8, p.Y(q.top / 2), p.r, { align: 'left', size: 15, color: gold });
    tag(v, 'Δx', p.X(at + dx / 2), p.Y(q.top) - 13, p.r, { size: 13, color: gold });
  }
  const gap = gapOf(s.id, s.n);
  const val = s.secret ? '= ?' : `${fmt.rel(gap, 3)} ${num(gap, lang, 3)}`;
  const dxs = `${fmt.rel(dx, 3)} ${num(dx, lang, 3)}`;
  cards(v, side, [
    { title: say(`Was fehlt noch bei n = ${s.n}?`, `What is still missing at n = ${s.n}?`), accent: diff, rows: [{ text: say('Jedes rosa Stück ist das, was Ober- und Untersumme in einem Streifen trennt.', 'Each pink piece is what separates upper and lower sum in one strip.') }] },
    {
      title: say('Alle Stücke in einen Stapel', 'All pieces in one stack'),
      accent: gold,
      rows: [
        { text: say(`Breite: Δx ${dxs}`, `Width: Δx ${dxs}`) },
        { text: say(`Höhe: |f(${num(q.b, lang)}) − f(0)| = ${s.secret ? '?' : num(q.top, lang)}`, `Height: |f(${num(q.b, lang)}) − f(0)| = ${s.secret ? '?' : num(q.top, lang)}`) },
        { text: `O${sub(s.n)} − U${sub(s.n)} ${val}`, bold: true, color: diff },
      ],
    },
    { title: say('Beliebig klein', 'As small as you like'), accent: th.series[2]!, rows: [{ text: s.secret ? say('Ab welchem n ist der Abstand kleiner als 0,01?', 'From which n is the gap smaller than 0.01?') : say(`Unter 0,01 ab n = ${neededN(s.id, 0.01)}. Der Stapel bleibt gleich hoch, wird aber immer schmaler.`, `Below 0.01 from n = ${neededN(s.id, 0.01)}. The stack keeps its height but gets narrower and narrower.`) }] },
  ]);
}

export function drawProof(v: View, W: number, H: number, s: { b: number; n: number; step: number; secret: boolean }): void {
  const { th, say, lang } = v;
  const { scene, side } = split(W, H, 0.5, 0.42);
  const top = s.b * s.b;
  const p = paper(v, { x: 10, y: 10, w: scene.w - 20, h: scene.h - 18 }, [-s.b * 0.16, s.b * 1.2], [-top * 0.14, top * 1.14]);
  const c = th.series[0]!;
  const gold = th.series[3]!;
  const dx = s.b / s.n;
  const last = s.step >= PROOF_STEPS;
  p.clip(() => {
    for (let i = 1; i <= s.n; i++) {
      if (s.step === 1) line(v, p.X(i * dx), p.Y(0), p.X(i * dx), p.Y((i * dx) ** 2), c, 1.3, [4, 4]);
      else bar(v, p, (i - 1) * dx, i * dx, 0, (i * dx) ** 2, c, s.step >= 3 ? 0.3 : 0.1);
    }
  });
  if (last && !s.secret) {
    // Genaue Fläche unter dem Graphen
    p.clip(() => {
      v.g.beginPath();
      v.g.moveTo(p.X(0), p.Y(0));
      for (let i = 0; i <= 60; i++) v.g.lineTo(p.X((s.b * i) / 60), p.Y(((s.b * i) / 60) ** 2));
      v.g.lineTo(p.X(s.b), p.Y(0));
      v.g.closePath();
      v.g.fillStyle = withAlpha(th.series[2]!, 0.45);
      v.g.fill();
    });
    tag(v, `${num(s.b ** 3 / 3, lang, 3)}`, p.X(s.b * 0.72), p.Y(top * 0.18), p.r, { size: 17, color: th.series[2] });
  }
  p.curve((x) => x * x, th.text, 3, -s.b * 0.16, s.b * 1.1);
  tag(v, 'f(x) = x²', p.X(s.b * 0.13), p.Y(top * 1.06), p.r, { align: 'left', size: 14 });
  if (s.step === 1) tag(v, 'Δx', p.X(s.b - dx / 2), p.Y(0) + 13, { ...p.r, h: p.r.h + 8 }, { size: 14, color: gold });
  if (s.step === 2)
    for (let i = 1; i <= s.n; i++) {
      dot(v, p.X(i * dx), p.Y((i * dx) ** 2), 4.5, gold);
      if (s.n <= 6 || i === s.n) tag(v, `${i}² · Δx²`, p.X(i * dx) - 8, p.Y((i * dx) ** 2) - 11, p.r, { align: 'right', size: 12.5, color: gold });
    }
  const rows: Row[] = [];
  const steps = proofSteps(s.b, s.n, lang).slice(0, s.step);
  steps.forEach((t, k) => {
    const now = k === steps.length - 1;
    rows.push({ text: `${k + 1}. ${t.title[lang === 'de' ? 0 : 1]}`, muted: true, optional: !now });
    if (s.secret && t.spoil) rows.push({ text: say('Was bleibt übrig?', 'What is left?'), bold: true });
    else for (const x of t.lines) rows.push({ text: s.secret && k === 3 && x === t.lines.at(-1) ? x.replace(/[=≈].*$/, '= ?') : x, color: now ? c : undefined, bold: now });
  });
  cards(v, side, [
    { title: say(`Fläche unter x² von 0 bis ${num(s.b, lang)}: Schritt ${s.step} von ${PROOF_STEPS}`, `Area under x² from 0 to ${num(s.b, lang)}: step ${s.step} of ${PROOF_STEPS}`), accent: c, rows },
    ...(last && !s.secret ? [{ title: say('Und die Untersumme?', 'And the lower sum?'), accent: th.series[2]!, rows: [{ text: say('Sie ist um Δx · f(b) kleiner. Auch dieser Abstand geht gegen 0, der Grenzwert ist derselbe.', 'It is smaller by Δx · f(b). This gap also tends to 0, so the limit is the same.') }] }] : []),
  ]);
}
