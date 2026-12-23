/** Ansicht „Verzögerte Wahl“: Strahlteiler drin oder draußen, Zeitpunkt der Entscheidung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawApparatus, type Photon } from './apparatus';
import { chips, d1Color, dot, frame, line, measure, mainColor, paragraph, percent, segment, table, text, type Message, type Tv, type View } from './common';
import { choiceRun, choiceTally, outputs, percentParts, rad } from './model';
import { photos } from './tiles';

export type Choice = 'in' | 'out' | 'random';
export type When = 'early' | 'flight' | 'late';
export const choiceOf = (v: unknown): Choice => (v === 'out' || v === 'random' ? v : 'in');
export const whenOf = (v: unknown): When => (v === 'early' || v === 'flight' ? v : 'late');
/** Ort des Photons (0 … 1) zum Zeitpunkt der Entscheidung. */
export const WHEN_AT: Record<When, number> = { early: 0.05, flight: 0.45, late: 0.74 };

export interface WahlState {
  choice: Choice;
  when: When;
  phase: number;
  count: number;
  seed: number;
  shown: number;
  hidden: boolean;
}

export function wahlData(s: WahlState) {
  const run = choiceRun(rad(s.phase), s.count, s.seed, s.choice);
  const n = Math.min(s.count, s.shown);
  return { run, n, counts: choiceTally(run, n) };
}

export function wahlMessage(t: Tv, s: WahlState): Message {
  if (s.hidden) return { tone: 'info', text: t.tr('cHidden') };
  const head = t.tr(`cWhen_${s.when}`);
  return { tone: 'info', text: `${head} ${t.tr(`cChoice_${s.choice}`)}` };
}

export function drawWahl(v: View, r: Rect, s: WahlState): void {
  const a = frame(v, r, v.tr('tWahl'), wahlMessage(v, s));
  const d = wahlData(s);
  const choices = (['in', 'out', 'random'] as const).map((c) => ({ id: `wm-${c}`, label: v.tr(`ch_${c}`), active: s.choice === c }));
  const whens = (['early', 'flight', 'late'] as const).map((c) => ({ id: `tz-${c}`, label: v.tr(`wh_${c}`), active: s.when === c }));
  let y = a.y + chips(v, a.x, a.y, a.w, choices, 3, 27) + 4;
  y += chips(v, a.x, y, a.w, whens, 3, 27) + 4;
  const h = a.bottom - y;
  const wide = !v.compact;
  const appW = wide ? a.w * 0.56 : a.w;
  const appH = wide ? h - 34 : Math.max(158, Math.min(214, h - 140));
  let photon: Photon | null = null;
  let inPlace = s.choice !== 'out';
  if (v.time > 0 && s.count && !s.hidden) {
    const cycle = 2.4;
    const k = Math.floor(v.time / cycle) % s.count;
    const t = (v.time % cycle) / cycle;
    photon = { t, end: d.run.det[k] ? 1 : 0 };
    // Vor der Entscheidung steht der Strahlteiler noch wie beim vorigen Photon
    const now = t >= WHEN_AT[s.when] ? k : Math.max(0, k - 1);
    inPlace = d.run.inPlace[now] === 1;
  }
  const c = d.counts;
  drawApparatus(v, { x: a.x, y, w: appW, h: appH }, {
    bs2: inPlace,
    shares: null,
    d1Text: s.hidden ? '?' : v.fmt.num(c[0] + c[2], 0),
    d2Text: s.hidden ? '?' : v.fmt.num(c[1] + c[3], 0),
    phaseText: `Δφ = ${v.fmt.num(s.phase, 0)}°`,
    photon,
  });
  timeline(v, { x: a.x, y: y + appH + 2, w: appW, h: 30 }, s, photon?.t ?? null);
  const x = wide ? a.x + appW + 10 : a.x;
  const w = wide ? a.w - appW - 10 : a.w;
  let ty = wide ? y : y + appH + 36;
  const rows: string[][] = [];
  for (const [on, i] of [[true, 0], [false, 2]] as const) {
    if ((s.choice === 'in' && !on) || (s.choice === 'out' && on)) continue;
    const n = c[i]! + c[i + 1]!;
    const out = outputs(rad(s.phase), on);
    const meas = n ? percentParts([c[i]! / n, c[i + 1]! / n]) : null;
    const pred = percentParts([out.d1, out.d2]);
    const q = (value: string) => (s.hidden ? '?' : value);
    rows.push([v.tr(on ? 'rowIn' : 'rowOut'), q(v.fmt.num(n, 0)), q(meas ? `${percent(v, meas[0]!)}` : '–'), q(percent(v, pred[0]!))]);
  }
  ty += table(v, x, ty, w, [v.tr('cSetup'), v.tr('cCount'), v.tr('cD1meas'), v.tr('cD1pred')], rows, { widths: [1.3, 0.8, 1, 1], rowH: 20 }) + 6;
  const bottom = wide ? y + h : a.bottom;
  if (bottom - ty > 30) paragraph(v, v.tr('cNote'), x, ty, w, { size: 12, color: v.th.muted });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['uhr', 'muenze', 'labyrinth', 'aufbau', 'teiler']);
}

/** Zeitleiste: Start, Entscheidung, Messung; der Punkt ist das Photon. */
function timeline(v: View, r: Rect, s: WahlState, t: number | null): void {
  const x0 = r.x + 8;
  const x1 = r.x + r.w - 8;
  const y = r.y + 7;
  segment(v, x0, y, x1, y, withAlpha(v.th.text, 0.4), 2);
  const at = x0 + (x1 - x0) * WHEN_AT[s.when];
  segment(v, at, y - 6, at, y + 6, mainColor(v), 3);
  if (t !== null) dot(v, x0 + (x1 - x0) * t, y, 4.5, d1Color(v));
  text(v, v.tr('tlStart'), x0, y + 19, { size: 12, color: v.th.muted });
  text(v, v.tr('tlEnd'), x1, y + 19, { size: 12, color: v.th.muted, align: 'right' });
  // Die Wahl-Beschriftung weicht Start und Messung aus
  const half = measure(v, v.tr('tlChoose'), 12, 700) / 2 + 8;
  const lo = x0 + measure(v, v.tr('tlStart'), 12) + half;
  const hi = x1 - measure(v, v.tr('tlEnd'), 12) - half;
  text(v, v.tr('tlChoose'), Math.max(lo, Math.min(hi, at)), y + 19, { size: 12, color: mainColor(v), align: 'center', weight: 700 });
}
