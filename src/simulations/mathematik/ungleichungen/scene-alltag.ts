/**
 * Ansicht „Alltag“: zwei Geraden zur Situation, Foto, Rechnung und die sinnvolle
 * Lösungsmenge (nur ganze Zahlen, nicht negativ) auf einem eigenen Zahlenstrahl.
 */
import { withAlpha, type Plot, type Rect } from '../../../sim-core';
import { cardRows, clamp, dot, endDot, fit, numberLine, ray, sym, term, type View } from './common';
import { holds, scenarioAnswer, SCENARIOS, solve, type Scenario, type ScenarioId } from './model';
import { fillTiles, type ImageKey } from './tiles';

export const SC_KEY: Record<ScenarioId, 'mh' | 'mf' | 'ws' | 'km' | 'kb' | 'gm' | 'kk'> = {
  handy: 'mh',
  fitness: 'mf',
  sparen: 'ws',
  taxi: 'km',
  aufzug: 'kb',
  groesse: 'gm',
  kino: 'kk',
};

export const SC_PHOTOS: Record<ScenarioId, ImageKey[]> = {
  handy: ['handy'],
  fitness: ['turnschuh', 'hantel'],
  sparen: ['fahrrad', 'sparschwein'],
  taxi: ['taxi'],
  aufzug: ['aufzug', 'kiste'],
  groesse: ['messlatte'],
  kino: ['kinokarten', 'muenzen'],
};

/** y-Bereich: Körpergrößen beginnen nicht bei 0. */
export const scY = (s: Scenario): [number, number] => {
  const values = [s.b, s.a * s.xMax + s.b, s.d, s.c * s.xMax + s.d];
  return [s.id === 'groesse' ? 120 : 0, Math.max(...values) * (s.id === 'groesse' ? 1.02 : 1.12)];
};

export function money(v: View, s: Scenario, value: number): string {
  if (s.yLabel.de !== '€') return `${v.fmt.num(value, 0)} ${s.yLabel.de}`;
  const t = v.fmt.fixed(value, 2);
  return v.lang === 'de' ? `${t} €` : `€${t}`;
}

/** Die Antwort in Worten, z. B. „ab 112 Minuten“. */
export function answerText(v: View, s: Scenario): string {
  const ans = scenarioAnswer(s);
  return v.tr(ans.side === 'min' ? 'aMin' : 'aMax', { v: s.integer ? String(ans.best) : `≈ ${v.fmt.num(ans.best, 2)}`, u: s.xLabel[v.lang] });
}

export function alltagLayout(W: number, H: number): { plot: Rect; line: Rect; card: Rect; photo: Rect } {
  if (W < 560) {
    const ph = Math.round(H * 0.38);
    const line = { x: 0, y: ph, w: W, h: Math.round(H * 0.13) };
    const card = { x: 8, y: line.y + line.h, w: W - 16, h: Math.round(H * 0.29) };
    const y = card.y + card.h + 8;
    return { plot: { x: 0, y: 0, w: W, h: ph }, line, card, photo: { x: 8, y, w: W - 16, h: H - y - 8 } };
  }
  const lineH = Math.round(Math.max(84, H * 0.15));
  const left = Math.round(W * 0.62);
  const photoH = Math.round((H - lineH) * 0.36);
  return {
    plot: { x: 0, y: 0, w: left, h: H - lineH },
    photo: { x: left + 8, y: 8, w: W - left - 16, h: photoH },
    card: { x: left + 8, y: photoH + 16, w: W - left - 16, h: H - lineH - photoH - 20 },
    line: { x: 0, y: H - lineH, w: W, h: lineH },
  };
}

export function drawAlltag(v: View, plot: Plot, x: number, scanning: boolean): void {
  const { th, fs, p } = v;
  const s = SCENARIOS[p.sc as ScenarioId];
  const fa = (z: number) => s.a * z + s.b;
  const ga = (z: number) => s.c * z + s.d;
  const sol = solve(s.a, s.b, s.c, s.d, s.rel);
  const lay = alltagLayout(v.W, v.H);
  const ok = holds(fa(x), ga(x), s.rel);
  plot.begin();
  if (!v.veiled && sol.kind === 'bound') {
    const left = sol.rel === 'lt' || sol.rel === 'le';
    const from = left ? 0 : Math.max(0, sol.x);
    const to = left ? Math.min(s.xMax, sol.x) : s.xMax;
    if (to > from) plot.fillBetween(() => 1e6, () => 0, from, to, { fill: th.series[2]!, alpha: 0.12 });
  }
  plot.grid({ minor: false });
  plot.axes();
  if (!v.veiled) {
    plot.fn(ga, { color: th.series[1]!, width: 2.5, from: 0, to: s.xMax });
    plot.fn(fa, { color: th.series[0]!, width: 2.5, from: 0, to: s.xMax });
    if (sol.kind === 'bound') {
      plot.vline(sol.x, { color: th.series[2]!, width: 1.5, dash: [5, 4] });
      plot.point(sol.x, fa(sol.x), { color: th.series[2]!, radius: 5.5, hollow: !holds(fa(sol.x), ga(sol.x), s.rel) });
    }
    plot.segment([x, fa(x)], [x, ga(x)], { color: ok ? th.series[2]! : th.muted, width: 2, dash: [3, 3] });
    plot.point(x, ga(x), { color: th.series[1]!, radius: 4.5 });
    if (scanning) plot.point(x, fa(x), { color: th.series[0]!, radius: 6 });
  }
  plot.end();

  fillTiles(v, lay.photo, SC_PHOTOS[s.id]);
  const u = s.xLabel[v.lang];
  cardRows(
    v,
    lay.card,
    [
      { text: s.question[v.lang], weight: 800 },
      { text: `— ${s.left[v.lang]}`, color: th.series[0]! },
      { text: `— ${s.right[v.lang]}`, color: th.series[1]! },
      { text: v.veiled ? `x = ${u}` : `${term(v, s.a, s.b)} ${sym(s.rel)} ${term(v, s.c, s.d)}   (x = ${u})`, weight: 800 },
      ...(v.veiled
        ? [{ text: v.tr('veil'), color: th.muted }]
        : [
            { text: v.tr('aAt', { x: v.fmt.num(x, s.integer ? 0 : 1), u, l: money(v, s, fa(x)), r: money(v, s, ga(x)) }), weight: 500, color: th.muted },
            { text: v.tr(ok ? 'aYes' : 'aNo'), color: ok ? th.series[2]! : th.series[3]!, weight: 800 },
          ]),
    ],
    v.veiled ? th.series[0] : ok ? th.series[2] : th.series[3],
    1.1,
  );

  // sinnvolle Lösungsmenge
  const r = lay.line;
  const x0 = v.narrow ? 24 : 48;
  const x1 = v.W - x0;
  const y = r.y + Math.min(r.h - fs * 1.9, r.h * 0.62);
  const ans = scenarioAnswer(s);
  const col = th.series[2]!;
  const count = ans.side === 'max' ? ans.best + 1 : 0;
  const label = v.veiled
    ? v.tr('senseVeil')
    : s.integer
      ? ans.side === 'min'
        ? v.tr('senseMin', { a: ans.best, b: ans.best + 1, c: ans.best + 2, u })
        : v.tr(ans.best > 4 ? 'senseMaxLong' : 'senseMax', { list: Array.from({ length: ans.best + 1 }, (_, i) => i).join(v.lang === 'de' ? '; ' : ', '), a: ans.best, n: count, u })
      : v.tr('senseReal', { a: v.fmt.num(ans.best, 2), u });
  fit(v, label, v.W / 2, r.y + fs * 0.9, v.W - 20, 700, fs, th.text);
  const axis = numberLine(v, x0, x1, y, 0, s.xMax);
  if (!v.veiled) {
    const from = ans.side === 'min' ? ans.best : 0;
    const to = ans.side === 'min' ? s.xMax : ans.best;
    if (s.integer && (to - from) * ((x1 - x0) / s.xMax) >= 0 && (x1 - x0) / s.xMax >= 7) {
      for (let z = from; z <= to; z++) dot(v, axis.X(z), y, clamp((x1 - x0) / s.xMax / 3, 2.5, 5.5), col);
      if (ans.side === 'min') ray(v, axis, y, 1e6, 1e6 + 1, col);
    } else {
      ray(v, axis, y, from, ans.side === 'min' ? 1e6 : to, s.integer ? withAlpha(col, 0.85) : col);
      endDot(v, axis.X(from), y, true, col);
      if (ans.side === 'max') endDot(v, axis.X(to), y, true, col);
    }
    dot(v, axis.X(clamp(x, 0, s.xMax)), y - fs * 0.75, fs * 0.28, ok ? th.series[0]! : th.muted);
  }
}
