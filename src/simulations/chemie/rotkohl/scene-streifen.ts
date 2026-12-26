/**
 * Ansicht „Teststreifen“: denselben Stoff mit Rotkohlsaft und mit einem
 * Teststreifen prüfen, auch nach dem Verdünnen (1 : 10, 1 : 100). Vertieft
 * steht die Zahl am Streifen. Botschaft: Verdünnen macht eine saure Lösung
 * nicht neutral.
 */
import { type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { bench, card, cardTitle, label, loc, plate, statusLine, T, timer, type View } from './common';
import { cabbageColor, drawColorScale, drawGlass, drawSampleTiles, drawStrip, drawTube, kindColor, kindWord, stripColor, testColor, waterColor } from './devices';
import { cabbageHue, dilutedPH, DILUTION_NAME, ease, HUE_NAME, kindOf, RUN_T, SAMPLE, SAMPLES, stripHue, stripNumber, type Dilution, type SampleId } from './model';
import { kindOptions } from './scene-pruefen';
import { drawSide, testLayout } from './scene-side';

export interface StripState {
  id: SampleId;
  dil: Dilution;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const stripDone = (t: number): boolean => t >= RUN_T - 1e-9;

export function stripHead(v: View, id: SampleId, dil: Dilution): string {
  const k = kindWord(v, kindOf(dilutedPH(id, dil)));
  const name = loc(v, SAMPLE[id].name);
  if (dil === 0) return T(v, `${name}: ${k}`, `${name}: ${k}`);
  const orig = kindOf(SAMPLE[id].pH);
  const still = orig !== 'neutral';
  return still ? T(v, `${loc(v, DILUTION_NAME[dil])}: immer noch ${k}`, `${loc(v, DILUTION_NAME[dil])}: still ${k}`) : T(v, `${loc(v, DILUTION_NAME[dil])}: ${k}`, `${loc(v, DILUTION_NAME[dil])}: ${k}`);
}

export function stripExplain(v: View, id: SampleId, dil: Dilution, simple: boolean): string {
  const pH0 = SAMPLE[id].pH;
  const pH = dilutedPH(id, dil);
  const cab = loc(v, HUE_NAME[cabbageHue(pH)]);
  const str = loc(v, HUE_NAME[stripHue(pH)]);
  const k = kindOf(pH);
  let t = T(
    v,
    `Rotkohlsaft wird ${cab}, der Teststreifen ${str}. Beide Anzeiger sagen dasselbe: ${kindWord(v, k)}. Sie haben nur verschiedene Farben – man muss immer mit der passenden Farbskala vergleichen.`,
    `Red cabbage juice turns ${cab}, the test strip ${str}. Both indicators say the same: ${kindWord(v, k)}. They just have different colours – always compare with the matching colour scale.`,
  );
  if (dil > 0 && k !== 'neutral') {
    t += T(
      v,
      ' Beim Verdünnen ändert sich die Farbe nur wenig. Eine saure Lösung bleibt sauer, eine alkalische bleibt alkalisch – nur schwächer. Neutral wird sie auch mit viel Wasser nicht.',
      ' On dilution the colour changes only a little. An acidic solution stays acidic, an alkaline one stays alkaline – just weaker. Even with a lot of water it does not become neutral.',
    );
  } else if (dil > 0) t += T(v, ' Eine neutrale Lösung bleibt mit Wasser neutral.', ' A neutral solution stays neutral with water.');
  if (!simple) {
    t +=
      dil > 0
        ? T(v, ` Zahl auf dem Streifen: vorher ${stripNumber(pH0)}, jetzt ${stripNumber(pH)}.`, ` Number on the strip: before ${stripNumber(pH0)}, now ${stripNumber(pH)}.`)
        : T(v, ` Zahl auf dem Streifen: ${stripNumber(pH)}. Unter 7 sauer, über 7 alkalisch.`, ` Number on the strip: ${stripNumber(pH)}. Below 7 acidic, above 7 alkaline.`);
  }
  return t;
}

export function drawStripView(v: View, r: Rect, s: StripState): void {
  const lay = testLayout(r, 1, true);
  drawSampleTiles(v, lay.tiles, SAMPLES, s.id, { rows: lay.narrow ? 2 : 1 });
  drawStripCard(v, lay.exp, s);
  const pH = dilutedPH(s.id, s.dil);
  const what = s.dil === 0 ? loc(v, SAMPLE[s.id].name) : `${loc(v, SAMPLE[s.id].name)}, ${loc(v, DILUTION_NAME[s.dil])}`;
  drawSide(v, lay.side, {
    accent: v.th.series[0]!,
    question: T(v, `${what}: sauer, neutral oder alkalisch?`, `${what}: acidic, neutral or alkaline?`),
    options: kindOptions(v),
    guess: s.guess,
    ask: s.ask,
    done: stripDone(s.t),
    started: s.running || s.t > 0,
    hintIdle: T(v, 'Dann „Prüfen“: Rotkohlsaft und Teststreifen zeigen das Ergebnis.', 'Then “Test”: red cabbage juice and a test strip show the result.'),
    hintRun: T(v, 'Vergleiche beide Farben.', 'Compare both colours.'),
    warn: s.warn,
    result: { swatch: stripColor(v, pH), head: stripHead(v, s.id, s.dil), right: kindOf(pH), text: stripExplain(v, s.id, s.dil, s.simple) },
  });
}

function drawStripCard(v: View, r: Rect, s: StripState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const sm = SAMPLE[s.id];
  const title = s.dil === 0 ? loc(v, sm.name) : `${loc(v, sm.name)} · ${loc(v, DILUTION_NAME[s.dil])}`;
  const y0 = cardTitle(v, r, title, accent, loc(v, sm.short));
  const done = stripDone(s.t);
  const started = s.running || s.t > 0;
  const p = ease(s.t / RUN_T);
  const pH = dilutedPH(s.id, s.dil);
  const st = done ? T(v, `Ergebnis: ${kindWord(v, kindOf(pH))}`, `Result: ${kindWord(v, kindOf(pH))}`) : started ? T(v, 'Streifen eintauchen, Saft zutropfen …', 'Dipping the strip, adding juice …') : T(v, 'Links mit Rotkohlsaft, rechts mit Teststreifen.', 'Left with red cabbage juice, right with a test strip.');
  const stLines = statusLine(v, r, st, undefined, false);
  const scaleH = r.h > 300 ? (s.simple ? 46 : 60) : 0;
  const bottom = r.y + r.h - 22 - stLines * 17 - scaleH * 2 - 4;
  const sc: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 8) };
  const base = sc.y + sc.h - 28;
  // Teststreifen ragt vor dem Eintauchen 0,3 · tubeH über das Glas; er soll unter der Überschrift bleiben
  const tubeH = Math.min(sc.h * 0.72, 150, (sc.h - 34) / 1.3);
  bench(v, { x: r.x + 8, y: y0 + 2, w: r.w - 16, h: sc.y + sc.h - 2 - y0 }, base + 8);
  // Wasser zum Verdünnen
  const water = waterColor(v);
  if (s.dil > 0) {
    const gh = Math.min(tubeH * 0.7, 90);
    drawGlass(v, sc.x + sc.w * 0.12, base, gh, water, 0.55);
    plate(v, T(v, 'Wasser', 'Water'), sc.x + sc.w * 0.12, base + 18, { size: 12, color: v.th.muted });
    plate(v, s.dil === 1 ? '1 : 10' : '1 : 100', sc.x + sc.w * 0.12, base - gh - 10, { size: 13, weight: 700 });
  }
  // Reagenzglas mit Rotkohlsaft
  const tx = sc.x + sc.w * 0.42;
  const strength = started ? (done ? 1 : p) : 0;
  const own = sm.tint === 'colorless' ? water : mixColor(testColor(v, s.id, pH, 0), water, s.dil * 0.4);
  drawTube(v, tx, base, tubeH, strength > 0 ? mixColor(own, cabbageColor(v, pH), strength) : own, { level: 0.5, cloudy: sm.cloudy && s.dil === 0 });
  plate(v, T(v, 'Rotkohlsaft', 'Red cabbage'), tx, base + 18, { size: 12 });
  // Teststreifen: vor dem Start oben, dann ins Glas daneben getaucht
  const sx = sc.x + sc.w * 0.74;
  drawTube(v, sx, base, tubeH, own, { level: 0.5, cloudy: sm.cloudy && s.dil === 0 });
  const stripH = tubeH * 0.85;
  const down = started ? (done ? 1 : Math.min(1, p * 2)) : 0;
  const top = base - tubeH - stripH * 0.35 + down * stripH * 0.3;
  drawStrip(v, sx, top, stripH, done || (started && p > 0.5) ? pH : null, done && !s.simple);
  plate(v, T(v, 'Teststreifen', 'Test strip'), sx, base + 18, { size: 12 });
  if (started && r.w >= 360) timer(v, r.x + 34, y0 + 26, 16, Math.min(1, s.t / RUN_T), '');
  if (scaleH) {
    const sy = r.y + r.h - 22 - stLines * 17 - scaleH * 2;
    label(v, T(v, 'Rotkohlsaft', 'Red cabbage juice'), r.x + 18, sy + 2, { size: 11, color: v.th.muted });
    drawColorScale(v, { x: r.x + 18, y: sy + 8, w: r.w - 36, h: scaleH - 12 }, { pH: done ? pH : null, numbers: false, compact: true, words: false });
    label(v, T(v, 'Teststreifen', 'Test strip'), r.x + 18, sy + scaleH + 4, { size: 11, color: v.th.muted });
    drawColorScale(v, { x: r.x + 18, y: sy + scaleH + 10, w: r.w - 36, h: scaleH - 12 }, { pH: done ? pH : null, numbers: !s.simple, kind: 'strip', compact: true });
  }
  statusLine(v, r, st, done ? kindColor(v, kindOf(pH)) : v.th.muted);
}
