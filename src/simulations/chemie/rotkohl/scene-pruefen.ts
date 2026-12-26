/**
 * Ansicht „Prüfen“: Haushaltsstoff wählen, vermuten (sauer / neutral /
 * alkalisch), dann Rotkohlsaft zutropfen. Links Flasche, Reagenzglas und
 * Pipette, unten die Farbskala; rechts Vermutung und Ergebnis.
 */
import { type Rect } from '../../../sim-core';
import { bench, card, cardTitle, loc, statusLine, T, timer, type View } from './common';
import { cabbageColor, drawBottle, drawColorScale, drawDropper, drawSampleTiles, drawTube, kindColor, kindWord, testColor } from './devices';
import { cabbageHue, dropsAt, dropStrength, DROPS_FULL, HUE_NAME, RUN_T, SAMPLE, SAMPLES, sampleKind, stripNumber, type Kind, type SampleId } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface PruefState {
  id: SampleId;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const pruefDone = (t: number): boolean => t >= RUN_T - 1e-9;

export function kindOptions(v: View): GuessOption[] {
  return (['sauer', 'neutral', 'alkalisch'] as Kind[]).map((k) => ({ id: k, text: kindWord(v, k) }));
}

/** Überschrift des Ergebnisses: „Rotkohlsaft wird rot: sauer“ */
export function resultHead(v: View, id: SampleId): string {
  const s = SAMPLE[id];
  const hue = loc(v, HUE_NAME[cabbageHue(s.pH)]);
  const k = kindWord(v, sampleKind(id));
  return T(v, `Rotkohlsaft wird ${hue}: ${k}`, `Red cabbage juice turns ${hue}: ${k}`);
}

export function resultText(v: View, id: SampleId, simple: boolean): string {
  const s = SAMPLE[id];
  let t = loc(v, s.explain);
  if (!simple) t += T(v, ` Ein Teststreifen zeigt etwa die Zahl ${stripNumber(s.pH)}.`, ` A test strip shows about the number ${stripNumber(s.pH)}.`);
  if (s.hazard) t += ` ${loc(v, s.hazard)}`;
  return t;
}

export function drawPruefView(v: View, r: Rect, s: PruefState): void {
  const lay = testLayout(r, 1, true);
  const rows = lay.narrow ? 2 : 1;
  drawSampleTiles(v, lay.tiles, SAMPLES, s.id, { rows });
  drawTestCard(v, lay.exp, s);
  const done = pruefDone(s.t);
  drawSide(v, lay.side, {
    accent: v.th.series[4]!,
    question: T(v, `${loc(v, SAMPLE[s.id].name)}: sauer, neutral oder alkalisch?`, `${loc(v, SAMPLE[s.id].name)}: acidic, neutral or alkaline?`),
    options: kindOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.running || s.t > 0,
    hintIdle: T(v, 'Dann „Tropfen dazu“: Rotkohlsaft tropft in das Glas.', 'Then “Add drops”: red cabbage juice drips into the tube.'),
    hintRun: T(v, 'Beobachte die Farbe im Glas.', 'Watch the colour in the tube.'),
    warn: s.warn,
    result: { swatch: cabbageColor(v, SAMPLE[s.id].pH), head: resultHead(v, s.id), right: sampleKind(s.id), text: resultText(v, s.id, s.simple) },
  });
}

function drawTestCard(v: View, r: Rect, s: PruefState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const sm = SAMPLE[s.id];
  const y0 = cardTitle(v, r, loc(v, sm.name), accent);
  const done = pruefDone(s.t);
  const started = s.running || s.t > 0;
  const drops = done ? DROPS_FULL : dropsAt(s.t);
  const st = done
    ? T(v, `Ergebnis: ${kindWord(v, sampleKind(s.id))}`, `Result: ${kindWord(v, sampleKind(s.id))}`)
    : started
      ? T(v, `${drops} Tropfen Rotkohlsaft`, `${drops} drops of red cabbage juice`)
      : T(v, `Vorher: ${loc(v, sm.where)}`, `Before: ${loc(v, sm.where)}`);
  const stLines = statusLine(v, r, st, undefined, false);
  const scaleH = r.h > 300 ? (s.simple ? 46 : 60) : 0;
  const bottom = r.y + r.h - 22 - stLines * 17 - scaleH;
  const scene: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 8) };
  // Flasche links, Reagenzglas Mitte, Pipette darüber
  const tubeH = Math.min(scene.h * 0.62, 170);
  const tubeX = scene.x + scene.w * 0.58;
  const base = scene.y + scene.h - 18;
  bench(v, { x: r.x + 8, y: y0 + 2, w: r.w - 16, h: scene.y + scene.h + 2 - y0 - 2 }, base + 8);
  const bw = Math.min(scene.w * 0.26, tubeH * 0.62);
  drawBottle(v, s.id, { x: scene.x + scene.w * 0.2 - bw / 2, y: base - tubeH * 0.95, w: bw, h: tubeH * 0.95 });
  const col = testColor(v, s.id, sm.pH, dropStrength(drops));
  drawTube(v, tubeX, base, tubeH, col, { level: 0.42 + drops * 0.025, cloudy: sm.cloudy });
  // Pipette mit Rotkohlsaft
  if (!done) {
    const frac = s.running ? ((s.t / RUN_T) * (DROPS_FULL + 0.999)) % 1 : null;
    const len = Math.min(70, tubeH * 0.5);
    drawDropper(v, tubeX, base - tubeH - 8, len, cabbageColor(v, 7), frac);
  }
  if (started && r.w >= 360) timer(v, r.x + 34, y0 + 26, 16, Math.min(1, s.t / RUN_T), `${drops}/${DROPS_FULL}`);
  if (scaleH) drawColorScale(v, { x: r.x + 18, y: bottom + 4, w: r.w - 36, h: scaleH - 8 }, { pH: done ? sm.pH : null, numbers: !s.simple });
  statusLine(v, r, st, done ? kindColor(v, sampleKind(s.id)) : v.th.muted);
}
