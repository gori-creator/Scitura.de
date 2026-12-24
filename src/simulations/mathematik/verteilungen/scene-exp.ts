/**
 * Ansicht „Wartezeit“ (exponential): Fläche unter der Dichte, Wahrscheinlichkeit
 * eines Zeitpunkts, Gedächtnislosigkeit und Halbwertszeit.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, panel, pl, pc, table, text, titleRow, veilCard, wrap, fitSize, type Base, type Message, type View } from './common';
import { curveChart, legend } from './chart';
import { expCdf, expDensity, expInterval, expMedian, expMemory, expMoments, expTail, lifetimes, survivors } from './model';
import { drawTiles, type ImageKey } from './tiles';

export const EXP_VIEWS = ['flaeche', 'punkt', 'alter', 'halb'] as const;
export type ExpView = (typeof EXP_VIEWS)[number];

export interface ExpState {
  view: ExpView;
  /** Rate λ je Stunde */
  rate: number;
  /** Zeit t in Stunden */
  t: number;
  /** schon gewartete Zeit */
  s: number;
  /** Intervallbreite */
  d: number;
  seed: number;
}

export const DEVICES = 100;

export function expData(s: ExpState) {
  const xMax = Math.max(4 / s.rate, s.t * 1.15, s.view === 'alter' ? (s.s + s.t) * 1.1 : 0, 1);
  const times = lifetimes(s.rate, DEVICES, s.seed);
  return { xMax, times, alive: survivors(times, s.t), expected: DEVICES * expTail(s.rate, s.t) };
}

/** P(t ≤ T ≤ t + d) für d = 1; 0,1; 0,01; 0,001 (in Prozent). */
export function pointRows(s: ExpState) {
  return [1, 0.1, 0.01, 0.001].map((d) => ({ d, p: 100 * expInterval(s.rate, s.t, s.t + d), perHour: expInterval(s.rate, s.t, s.t + d) / d }));
}

const tail2 = (s: ExpState) => Math.round(10000 * (1 - expCdf(s.rate, s.t))) / 100;

export function expMessage(b: Base, s: ExpState): Message {
  if (b.veiled) return { tone: 'info', text: b.say(`Rate λ = ${b.fmt.num(s.rate, 2)} je Stunde, t = ${b.fmt.num(s.t, 1)} h. Rechne selbst.`, `Rate λ = ${b.fmt.num(s.rate, 2)} per hour, t = ${b.fmt.num(s.t, 1)} h. Work it out yourself.`) };
  switch (s.view) {
    case 'flaeche':
      return { tone: 'info', text: b.say(`Die gefärbte Fläche ist P(T ≤ t). Die Dichte selbst ist keine Wahrscheinlichkeit${s.rate > 1 ? ' – sie liegt hier sogar über 1' : ''}.`, `The shaded area is P(T ≤ t). The density itself is not a probability${s.rate > 1 ? ' – here it even exceeds 1' : ''}.`) };
    case 'punkt':
      return { tone: 'ok', text: b.say('P(T = t) = 0. Nur ein Intervall hat Wahrscheinlichkeit; geteilt durch die Breite nähert sie sich der Dichte f(t).', 'P(T = t) = 0. Only an interval has a probability; divided by the width it approaches the density f(t).') };
    case 'alter':
      return { tone: 'ok', text: b.say(`Nach ${b.fmt.num(s.s, 1)} h Warten ist die Restwartezeit genauso verteilt wie zu Beginn: kein „jetzt muss es bald kommen“.`, `After waiting ${b.fmt.num(s.s, 1)} h the remaining time is distributed just as at the start: no “it is due now”.`) };
    default: {
      const d = expData(s);
      return { tone: 'info', text: b.say(`Noch ${d.alive} von ${DEVICES} Geräten ${pl(d.alive, 'läuft', 'laufen')} (Modell: ${b.fmt.num(d.expected, 1)}). Ein einzelnes Gerät ist nicht vorhersagbar.`, `${d.alive} of ${DEVICES} devices still ${pl(d.alive, 'runs', 'run')} (model: ${b.fmt.num(d.expected, 1)}). A single device cannot be predicted.`) };
    }
  }
}

export function expResult(b: Base, s: ExpState): string {
  const f = 100 * expCdf(s.rate, s.t);
  const m = expMoments(s.rate);
  switch (s.view) {
    case 'alter':
      return b.say(`P(T > t) ≈ ${pc(b, 100 * expTail(s.rate, s.t))} und P(T > s + t | T > s) ≈ ${pc(b, 100 * expMemory(s.rate, s.s, s.t))}`, `P(T > t) ≈ ${pc(b, 100 * expTail(s.rate, s.t))} and P(T > s + t | T > s) ≈ ${pc(b, 100 * expMemory(s.rate, s.s, s.t))}`);
    case 'halb':
      return b.say(`Halbwertszeit ln 2/λ ≈ ${b.fmt.num(expMedian(s.rate), 3)} h; mittlere Lebensdauer 1/λ ≈ ${b.fmt.num(m.mean, 3)} h`, `Half-life ln 2/λ ≈ ${b.fmt.num(expMedian(s.rate), 3)} h; mean lifetime 1/λ ≈ ${b.fmt.num(m.mean, 3)} h`);
    default:
      return b.say(`P(T ≤ t) ≈ ${pc(b, f)}, P(T > t) ≈ ${pc(b, tail2(s))}; E(T) = 1/λ ≈ ${b.fmt.num(m.mean, 3)} h, Median ≈ ${b.fmt.num(expMedian(s.rate), 3)} h`, `P(T ≤ t) ≈ ${pc(b, f)}, P(T > t) ≈ ${pc(b, tail2(s))}; E(T) = 1/λ ≈ ${b.fmt.num(m.mean, 3)} h, median ≈ ${b.fmt.num(expMedian(s.rate), 3)} h`);
  }
}

const TILES: Record<ExpView, [ImageKey, ImageKey]> = {
  flaeche: ['bushaltestelle', 'wartezimmer'],
  punkt: ['stoppuhr', 'wanduhr'],
  alter: ['rauchmelder', 'festplatte'],
  halb: ['zaehlrohr', 'chip'],
};
const TITLES: Record<ExpView, [string, string]> = {
  flaeche: ['Wartezeit: Fläche unter der Dichte', 'Waiting time: area under the density'],
  punkt: ['Ein Zeitpunkt hat Wahrscheinlichkeit 0', 'A single instant has probability 0'],
  alter: ['Gedächtnislos: schon gewartet hilft nicht', 'Memoryless: having waited does not help'],
  halb: ['100 Geräte: Ausfälle und Halbwertszeit', '100 devices: failures and half-life'],
};

/** Zeilen mit fettem Wert; bricht um und gibt die Höhe zurück. */
function factBox(v: View, r: Rect, lines: readonly string[]): number {
  const wrapped = lines.flatMap((l) => wrap(v, l, r.w - 18, 13));
  const h = wrapped.length * 18 + 10;
  panel(v, { x: r.x, y: r.y, w: r.w, h }, 0.045);
  wrapped.forEach((l, i) => text(v, l, r.x + 9, r.y + 18 + i * 18, { size: fitSize(v, l, r.w - 18, 13), weight: i === 0 ? 700 : 400 }));
  return h;
}

export function drawExpScene(v: View, r: Rect, s: ExpState): void {
  titleRow(v, v.say(...TITLES[s.view]), r.w);
  const bottom = footer(v, r, expMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.view]);
  const m = a.main;
  const d = expData(s);
  const f = (x: number) => expDensity(s.rate, x);
  const c0 = v.th.series[0]!;
  const c1 = v.th.series[1]!;
  const tn = v.fmt.num(s.t, 2);
  const yLabel = v.say('Dichte f(t) in 1/h', 'density f(t) in 1/h');
  const xLabel = v.say('t in Stunden', 't in hours');
  const yMax = s.rate * 1.08;

  if (s.view === 'flaeche') {
    const facts = v.veiled
      ? [v.say(`f(t) = λ · e^{−λt}, λ = ${v.fmt.num(s.rate, 2)}/h`, `f(t) = λ · e^{−λt}, λ = ${v.fmt.num(s.rate, 2)}/h`)]
      : [
          v.say(`P(T ≤ ${tn} h) = 1 − e^{−λt} ≈ ${pc(v, 100 * expCdf(s.rate, s.t))}`, `P(T ≤ ${tn} h) = 1 − e^{−λt} ≈ ${pc(v, 100 * expCdf(s.rate, s.t))}`),
          v.say(`P(T > ${tn} h) ≈ ${pc(v, tail2(s))}; Dichte f(t) ≈ ${v.fmt.num(f(s.t), 4)}/h`, `P(T > ${tn} h) ≈ ${pc(v, tail2(s))}; density f(t) ≈ ${v.fmt.num(f(s.t), 4)}/h`),
          v.say(`λ = ${v.fmt.num(s.rate, 2)}/h: E(T) = ${v.fmt.num(1 / s.rate, 2)} h, Median = ${v.fmt.num(expMedian(s.rate), 2)} h`, `λ = ${v.fmt.num(s.rate, 2)}/h: E(T) = ${v.fmt.num(1 / s.rate, 2)} h, median = ${v.fmt.num(expMedian(s.rate), 2)} h`),
        ];
    const fh = factBox(v, { x: m.x, y: m.y, w: m.w, h: 80 }, facts);
    let y = m.y + fh + 6;
    y += legend(v, m.x, y, m.w, [
      { label: v.say('Dichte', 'density'), color: c0, style: 'line' },
      { label: v.say('Fläche bis t', 'area up to t'), color: c1, style: 'bar' },
      { label: v.say('Mittelwert', 'mean'), color: v.th.muted, style: 'dash' },
    ]);
    curveChart(v, { x: m.x, y, w: m.w, h: m.y + m.h - y }, {
      x: [0, d.xMax],
      yMax,
      xLabel,
      yLabel,
      curves: [{ f, color: c0 }],
      areas: [{ f, from: 0, to: s.t, color: c1 }],
      marks: v.veiled ? [] : [{ x: 1 / s.rate, color: v.th.muted, dash: true }],
      dots: [{ x: s.t, y: f(s.t), color: c1 }],
    });
    return;
  }

  if (s.view === 'punkt') {
    const y0 = m.y;
    const chartH = m.h * 0.56;
    const lh = legend(v, m.x, y0, m.w, [
      { label: v.say('Dichte', 'density'), color: c0, style: 'line' },
      { label: v.say(`Streifen [t; t + ${v.fmt.num(s.d, 2)} h]`, `strip [t; t + ${v.fmt.num(s.d, 2)} h]`), color: c1, style: 'bar' },
    ]);
    curveChart(v, { x: m.x, y: y0 + lh, w: m.w, h: chartH - lh }, {
      x: [0, Math.max(d.xMax, s.t + s.d)],
      yMax,
      xLabel,
      yLabel,
      curves: [{ f, color: c0 }],
      areas: [{ f, from: s.t, to: s.t + s.d, color: c1 }],
    });
    const rest: Rect = { x: m.x, y: y0 + chartH + 8, w: m.w, h: m.h - chartH - 8 };
    if (v.veiled) return veilCard(v, rest);
    const fh = factBox(v, rest, [
      v.say(`Breite ${v.fmt.num(s.d, 2)} h: P ≈ ${pc(v, 100 * expInterval(s.rate, s.t, s.t + s.d))}; P(T = ${tn} h) = 0`, `Width ${v.fmt.num(s.d, 2)} h: P ≈ ${pc(v, 100 * expInterval(s.rate, s.t, s.t + s.d))}; P(T = ${tn} h) = 0`),
      v.say(`Dichte f(t) ≈ ${v.fmt.num(f(s.t), 4)}/h`, `density f(t) ≈ ${v.fmt.num(f(s.t), 4)}/h`),
    ]);
    const rows = pointRows(s);
    table(v, { x: rest.x, y: rest.y + fh + 6, w: rest.w, h: rest.h - fh - 6 }, [
      { head: v.say('Breite in h', 'width in h'), cells: rows.map((x) => v.fmt.num(x.d, 3)) },
      { head: 'P', cells: rows.map((x) => pc(v, x.p, 4)) },
      { head: v.say('P/Breite in 1/h', 'P/width in 1/h'), cells: rows.map((x) => v.fmt.fixed(x.perHour, 4)) },
    ]);
    return;
  }

  if (s.view === 'alter') {
    const facts = v.veiled
      ? [v.say(`λ = ${v.fmt.num(s.rate, 2)}/h, schon gewartet s = ${v.fmt.num(s.s, 1)} h`, `λ = ${v.fmt.num(s.rate, 2)}/h, already waited s = ${v.fmt.num(s.s, 1)} h`)]
      : [
          v.say(`Zu Beginn: P(T > ${tn} h) ≈ ${pc(v, 100 * expTail(s.rate, s.t))}`, `At the start: P(T > ${tn} h) ≈ ${pc(v, 100 * expTail(s.rate, s.t))}`),
          v.say(`Nach ${v.fmt.num(s.s, 1)} h: P(T > ${v.fmt.num(s.s, 1)} + ${tn} h | T > ${v.fmt.num(s.s, 1)} h) ≈ ${pc(v, 100 * expMemory(s.rate, s.s, s.t))}`, `After ${v.fmt.num(s.s, 1)} h: P(T > ${v.fmt.num(s.s, 1)} + ${tn} h | T > ${v.fmt.num(s.s, 1)} h) ≈ ${pc(v, 100 * expMemory(s.rate, s.s, s.t))}`),
        ];
    const fh = factBox(v, { x: m.x, y: m.y, w: m.w, h: 60 }, facts);
    const h = (m.h - fh - 16) / 2;
    const y1 = m.y + fh + 8;
    const lh = legend(v, m.x, y1, m.w, [
      { label: v.say('von Anfang an', 'from the start'), color: c0, style: 'line' },
      { label: v.say(`schon s gewartet`, 'already waited s'), color: v.th.muted, style: 'dash' },
    ]);
    curveChart(v, { x: m.x, y: y1 + lh, w: m.w, h: h - lh }, {
      x: [0, d.xMax],
      yMax,
      xLabel,
      yLabel,
      curves: [{ f, color: c0 }],
      areas: [{ f, from: s.s + s.t, to: d.xMax, color: c1 }],
      marks: [{ x: s.s, color: v.th.muted, dash: true }],
    });
    const y2 = y1 + h + 8;
    text(v, v.say('Restwartezeit nach s: dieselbe Kurve', 'Remaining time after s: the same curve'), m.x + 2, y2 + 9, { size: 12, weight: 700 });
    curveChart(v, { x: m.x, y: y2 + 14, w: m.w, h: m.y + m.h - y2 - 14 }, {
      x: [0, d.xMax],
      yMax,
      xLabel: v.say('weitere Stunden', 'further hours'),
      yLabel,
      curves: [{ f, color: c0 }],
      areas: [{ f, from: s.t, to: d.xMax, color: c1 }],
    });
    return;
  }

  // halb: 100 Geräte
  const gridH = Math.min(m.h * 0.3, 130);
  panel(v, { x: m.x, y: m.y, w: m.w, h: gridH }, 0.035);
  text(v, v.say(`${DEVICES} Geräte: ● läuft, ○ ausgefallen`, `${DEVICES} devices: ● running, ○ failed`), m.x + 8, m.y + 15, { size: 12, color: v.th.muted });
  const cols = 25;
  const rows = DEVICES / cols;
  const cell = Math.min((m.w - 12) / cols, (gridH - 24) / rows);
  d.times.forEach((life, i) => {
    const x = m.x + (m.w - cell * cols) / 2 + (i % cols) * cell + cell / 2;
    const y = m.y + 22 + Math.floor(i / cols) * cell + cell / 2;
    const g = v.g;
    g.save();
    g.beginPath();
    g.arc(x, y, cell * 0.33, 0, Math.PI * 2);
    if (life > s.t) {
      g.fillStyle = c0;
      g.fill();
    } else {
      g.strokeStyle = withAlpha(v.th.text, 0.35);
      g.stroke();
    }
    g.restore();
  });
  const rest: Rect = { x: m.x, y: m.y + gridH + 8, w: m.w, h: m.h - gridH - 8 };
  if (v.veiled) return veilCard(v, rest);
  const tableH = 24 + 17 * 4 + 4;
  const lh = legend(v, rest.x, rest.y, rest.w, [
    { label: '100 · e^{−λt}', color: c0, style: 'line' },
    { label: v.say('simuliert bei t', 'simulated at t'), color: c1, style: 'dot' },
    { label: v.say('Halbwertszeit', 'half-life'), color: v.th.muted, style: 'dash' },
  ]);
  curveChart(v, { x: rest.x, y: rest.y + lh, w: rest.w, h: rest.h - lh - tableH - 6 }, {
    x: [0, d.xMax],
    yMax: DEVICES,
    xLabel,
    yLabel: v.say('noch laufend', 'still running'),
    curves: [{ f: (x) => DEVICES * expTail(s.rate, x), color: c0 }],
    marks: [{ x: expMedian(s.rate), color: v.th.muted, dash: true }],
    dots: [{ x: s.t, y: d.alive, color: c1 }],
  });
  const half = expMedian(s.rate);
  const points = [0, half, 2 * half, s.t];
  table(v, { x: rest.x, y: rest.y + rest.h - tableH, w: rest.w, h: tableH }, [
    { head: 't in h', cells: points.map((t) => v.fmt.num(t, 2)) },
    { head: v.say('Modell', 'model'), cells: points.map((t) => v.fmt.fixed(DEVICES * expTail(s.rate, t), 1)) },
    { head: v.say('simuliert', 'simulated'), cells: points.map((t) => String(survivors(d.times, t))) },
  ], 3);
}
