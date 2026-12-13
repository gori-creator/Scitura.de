/**
 * Ansicht „Glimmspan“: Standzylinder mit einem Gas, ein glimmender Holzspan
 * wird hineingehalten. Ergebnis: flammt auf, glimmt weiter, glimmt schwächer
 * und erlischt bald, erlischt. Teilchenbild: 30 Teilchen aus dem Zylinder.
 */
import { type Rect } from '../../../sim-core';
import { cap, card, cardTitle, clipTo, label, loc, statusLine, T, timer, zoomCircle, type View } from './common';
import { drawGasTiles, drawSplint, gasJar } from './devices';
import { ease, GAS, GASES, glow, particleCounts, PART_NAME, PARTS, SPLINT_T, SPLINT_WORDS, splint, type GasId, type SplintResult } from './model';
import { drawParticleGrid, partColor } from './particles';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface SplintState {
  gas: GasId;
  /** Zeit seit dem Hineinhalten (s) */
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  particles: boolean;
  simple: boolean;
  warn: boolean;
}

/** Zeit, nach der der Span im Zylinder ist */
const IN_T = 1.2;

export function splintDone(t: number): boolean {
  return t >= SPLINT_T - 1e-6;
}

/** Welche Vermutung passt zum Ergebnis? (schwächer glimmen zählt als „glimmt“) */
export function splintGuess(r: SplintResult): 'auf' | 'glimmt' | 'aus' {
  return r === 'schwach' ? 'glimmt' : r;
}

export function splintOptions(v: View): GuessOption[] {
  return [
    { id: 'auf', text: T(v, 'Span flammt hell auf', 'splint bursts into flame') },
    { id: 'glimmt', text: T(v, 'Span glimmt weiter', 'splint keeps glowing') },
    { id: 'aus', text: T(v, 'Span erlischt', 'splint goes out') },
  ];
}

/** Erklärung zum Ergebnis */
export function splintExplain(v: View, gas: GasId, simple: boolean): string {
  const mix = GAS[gas].mix;
  const res = splint(mix.o2);
  const nf = (x: number) => v.fmt.num(x, x % 1 && x < 30 ? 1 : 0);
  const parts: string[] = [];
  if (res === 'auf') parts.push(T(v, 'Im Zylinder ist reiner Sauerstoff. Die Glut bekommt viel mehr Sauerstoff als in Luft und entzündet sich wieder. So weist man Sauerstoff nach.', 'The jar holds pure oxygen. The glow gets much more oxygen than in air and catches fire again. This is the test for oxygen.'));
  else if (res === 'glimmt') parts.push(T(v, 'In Luft ist nur etwa ein Fünftel Sauerstoff. Das reicht, damit der Span weiterglimmt, aber nicht zum Aufflammen.', 'Air holds only about one fifth oxygen. That is enough for the splint to keep glowing, but not to burst into flame.'));
  else if (res === 'schwach') parts.push(T(v, `Hier ist weniger Sauerstoff als in Luft (etwa ${nf(Math.round(mix.o2))} %). Die Glut wird schwächer und geht bald aus. Es ist aber noch viel Sauerstoff da.`, `There is less oxygen than in air here (about ${nf(Math.round(mix.o2))}%). The glow gets weaker and soon goes out. But a lot of oxygen is still there.`));
  else parts.push(T(v, 'Ohne Sauerstoff kann die Glut nicht weiterbrennen und erlischt.', 'Without oxygen the glow cannot keep burning and goes out.'));
  if (gas === 'stickstoff') parts.push(T(v, 'Stickstoff löscht genauso wie Kohlenstoffdioxid. Ein erlöschender Span zeigt nur: kein Sauerstoff. Welches Gas es ist, zeigt erst Kalkwasser.', 'Nitrogen puts it out just like carbon dioxide. A splint going out only shows: no oxygen. Which gas it is, only limewater shows.'));
  if (gas === 'co2') parts.push(T(v, 'Kohlenstoffdioxid erstickt die Glut. Kalkwasser zeigt, dass es Kohlenstoffdioxid ist.', 'Carbon dioxide smothers the glow. Limewater shows that it is carbon dioxide.'));
  if (gas === 'ausatem') parts.push(T(v, 'Der Körper behält beim Atmen nur einen Teil des Sauerstoffs.', 'When breathing, the body keeps only part of the oxygen.'));
  if (gas === 'kerzenluft') parts.push(T(v, 'Die Kerze ist bei etwa 16 % Sauerstoff ausgegangen, nicht bei 0 %.', 'The candle went out at about 16% oxygen, not at 0%.'));
  if (!simple) parts.push(T(v, `Im Modell: aufflammen ab 40 %, weiterglimmen ab 18 %, erlöschen unter 15 % Sauerstoff. Hier: ${nf(mix.o2)} %.`, `In the model: bursts into flame from 40%, keeps glowing from 18%, goes out below 15% oxygen. Here: ${nf(mix.o2)}%.`));
  return parts.join(' ');
}

export function drawSplintView(v: View, r: Rect, s: SplintState): void {
  const lay = testLayout(r, 1);
  drawGasTiles(v, lay.tiles, GASES, [s.gas], { rows: lay.narrow ? 2 : 1 });
  clipTo(v, lay.exp, () => drawExp(v, lay.exp, s));
  const res = splint(GAS[s.gas].mix.o2);
  const done = splintDone(s.t);
  clipTo(v, lay.side, () =>
    drawSide(v, lay.side, {
      accent: v.th.series[4]!,
      question: T(v, `Was macht der glimmende Span in ${loc(v, GAS[s.gas].name)}?`, `What does the glowing splint do in ${loc(v, GAS[s.gas].name)}?`),
      options: splintOptions(v),
      guess: s.guess,
      ask: s.ask,
      done,
      started: s.running || s.t > 0,
      hintIdle: T(v, 'Dann „Span hineinhalten“.', 'Then “Insert the splint”.'),
      hintRun: T(v, 'Beobachte die Glut …', 'Watch the glow …'),
      warn: s.warn,
      result: { head: cap(loc(v, SPLINT_WORDS[res])), right: splintGuess(res), text: splintExplain(v, s.gas, s.simple) },
      scale: {
        colors: ['#ff8a1f', '#ffb347', '#d58b5a', v.th.dark ? '#5d6673' : '#9aa3ad'],
        words: [T(v, 'Flamme', 'flame'), T(v, 'glimmt', 'glows'), T(v, 'schwach', 'weak'), T(v, 'aus', 'out')],
        hit: ['auf', 'glimmt', 'schwach', 'aus'].indexOf(res),
      },
    }),
  );
}

/** Glut und Flamme zur Zeit t */
export function splintLook(res: SplintResult, o2: number, t: number): { glow: number; flame: number; out: boolean } {
  const inside = Math.max(0, Math.min(1, (t - IN_T) / (SPLINT_T - IN_T)));
  const g0 = 0.55;
  if (t < IN_T) return { glow: g0, flame: 0, out: false };
  if (res === 'auf') return { glow: 1, flame: ease(inside * 1.6), out: false };
  if (res === 'glimmt') return { glow: g0 + (glow(o2) - g0) * ease(inside), flame: 0, out: false };
  if (res === 'schwach') return { glow: Math.max(0, g0 * (1 - inside * 1.1)), flame: 0, out: inside > 0.9 };
  return { glow: Math.max(0, g0 * (1 - inside * 2.2)), flame: 0, out: inside > 0.45 };
}

function drawExp(v: View, r: Rect, s: SplintState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, `Glimmspanprobe: ${loc(v, GAS[s.gas].name)}`, `Glowing-splint test: ${loc(v, GAS[s.gas].name)}`), accent, T(v, 'Glimmspanprobe', 'Splint test'));
  const mix = GAS[s.gas].mix;
  const res = splint(mix.o2);
  const started = s.running || s.t > 0;
  const done = splintDone(s.t);
  const st = done ? cap(loc(v, SPLINT_WORDS[res])) : started ? T(v, 'Span im Zylinder …', 'Splint in the jar …') : T(v, 'Der Span glimmt. Gleich geht es in den Zylinder.', 'The splint is glowing. Next it goes into the jar.');
  const stLines = statusLine(v, r, st, undefined, false);
  const bottom = r.y + r.h - (s.simple ? 50 : 62) - (stLines - 1) * 17;
  const showZoom = s.particles && r.w >= 300;
  const jarH = Math.max(60, Math.min(bottom - y0 - 36, r.h * 0.62));
  const jarX = r.x + (showZoom ? r.w * 0.32 : r.w * 0.45);
  const jarY = bottom;
  const look0 = splintLook(res, mix.o2, s.t);
  const look = { ...look0, flame: look0.flame * jarH * 0.3 };
  const jar = gasJar(v, s.gas, jarX, jarY, jarH, !started);
  // Span: von rechts oben in den Zylinder
  const p = ease(Math.min(1, s.t / IN_T));
  const tipOut = { x: jarX + jarH * 0.55, y: jar.top - jarH * 0.18 };
  const tipIn = { x: jarX, y: jar.top + jarH * 0.42 };
  const tipX = tipOut.x + (tipIn.x - tipOut.x) * p;
  const tipY = tipOut.y + (tipIn.y - tipOut.y) * p;
  const ang = started ? -Math.PI / 2 + 0.25 * (1 - p) : -0.6;
  // Span bleibt unter der Überschrift
  const len = Math.max(20, Math.min(jarH * 0.95, r.w * 0.45, (tipY - y0 - 2) / Math.max(0.3, Math.abs(Math.sin(ang)))));
  const baseX = tipX + Math.cos(ang) * len;
  const baseY = tipY + Math.sin(ang) * len;
  drawSplint(v, baseX, baseY, tipX, tipY, look);
  label(v, loc(v, GAS[s.gas].short), jarX, jarY + 14, { size: 12.5, align: 'center', weight: 600 });
  if (!s.simple) label(v, T(v, `${v.fmt.num(mix.o2, mix.o2 % 1 ? 1 : 0)} % Sauerstoff`, `${v.fmt.num(mix.o2, mix.o2 % 1 ? 1 : 0)}% oxygen`), jarX, jarY + 28, { size: 11.5, align: 'center', color: v.th.muted });
  if (started && !splintDone(s.t)) timer(v, r.x + 34, y0 + 26, 16, s.t / SPLINT_T, `${v.fmt.num(Math.min(SPLINT_T, s.t), 1)} s`);
  if (showZoom) {
    const zr = Math.max(40, Math.min(84, r.w * 0.17, (bottom - y0) * 0.36));
    const zx = r.x + r.w - zr - 18;
    const zy = y0 + zr + 8;
    zoomCircle(
      v,
      zx,
      zy,
      zr,
      (box) => {
        const inner = { x: box.x + box.w * 0.18, y: box.y + box.h * 0.18, w: box.w * 0.64, h: box.h * 0.64 };
        drawParticleGrid(v, inner, { counts: particleCounts(20, mix), time: v.time, still: v.still, frame: false, seed: GASES.indexOf(s.gas) + 3 });
      },
      { x: jarX + jarH * 0.1, y: jar.top + jarH * 0.3 },
      r.w >= 450 ? T(v, '20 Teilchen aus dem Zylinder', '20 particles from the jar') : T(v, '20 Teilchen', '20 particles'),
    );
    // Legende unter dem Zoom
    let ly = zy + zr + 30;
    for (const part of PARTS) {
      if (mix[part] < 0.5 || ly > bottom - 4) continue;
      v.g.save();
      v.g.fillStyle = partColor(v, part);
      v.g.beginPath();
      v.g.arc(zx - zr + 6, ly, 5, 0, Math.PI * 2);
      v.g.fill();
      v.g.restore();
      label(v, cap(loc(v, PART_NAME[part])), zx - zr + 16, ly, { size: 12, color: v.th.muted });
      ly += 17;
    }
  }
  statusLine(v, r, st, done ? (res === 'auf' ? v.th.series[2] : res === 'aus' ? v.th.series[1] : undefined) : v.th.muted);
}
