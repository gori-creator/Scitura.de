/**
 * Ansicht „Kalkwasser“: Gas durch Kalkwasser leiten (Pusten mit dem
 * Strohhalm, Pumpen mit der Luftpumpe) oder Kalkwasser im Standzylinder
 * schütteln. Die Trübung wächst mit der Menge Kohlenstoffdioxid.
 * Teilchenbild: Kohlenstoffdioxid bildet mit dem gelösten Kalk Körnchen.
 */
import { type Rect } from '../../../sim-core';
import { cap, card, cardTitle, clipTo, label, loc, statusLine, T, timer, zoomCircle, type View } from './common';
import { bubbles, drawGasTiles, drawPump, drawStraw, gasJar, limeColor, limeTube } from './devices';
import { co2Absorbed, ease, GAS, GASES, gasPassed, LIME_END, LIME_T, LIME_WORDS, limeAt, limeLevel, limeMethod, SHAKE_T, timeToCloudy, type GasId, type LimeLevel } from './model';
import { drawLimeParticles } from './particles';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface LimeState {
  gas: GasId;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  particles: boolean;
  simple: boolean;
  warn: boolean;
}

export function limeDone(gas: GasId, t: number): boolean {
  return t >= LIME_END[limeMethod(gas)] - 1e-6;
}

export function limeOptions(v: View): GuessOption[] {
  return [
    { id: 'ja', text: T(v, 'wird milchig-trüb', 'turns milky'), swatch: limeColor(v, 1) },
    { id: 'nein', text: T(v, 'bleibt klar', 'stays clear'), swatch: limeColor(v, 0) },
  ];
}

/** Wörter für die Aktion je Methode */
export function limeVerb(v: View, gas: GasId): string {
  const m = limeMethod(gas);
  return m === 'atem' ? T(v, 'Pusten', 'Blow') : m === 'pumpe' ? T(v, 'Pumpen', 'Pump') : T(v, 'Schütteln', 'Shake');
}

export function limeExplain(v: View, gas: GasId, t: number, simple: boolean): string {
  const m = limeMethod(gas);
  const lvl = limeLevel(limeAt(gas, t, !simple));
  const parts: string[] = [];
  const nf = (x: number, d = 1) => v.fmt.num(x, x >= 10 ? 0 : d);
  if (lvl > 0) parts.push(T(v, 'Kohlenstoffdioxid bildet mit dem gelösten Kalk winzige Kalk-Körnchen. Sie machen das Wasser milchig. So weist man Kohlenstoffdioxid nach.', 'Carbon dioxide forms tiny grains of chalk with the dissolved lime. They make the water milky. This is the test for carbon dioxide.'));
  else parts.push(T(v, 'Das Kalkwasser bleibt klar: Es kam (fast) kein Kohlenstoffdioxid hinein.', 'The limewater stays clear: (almost) no carbon dioxide got in.'));
  if (gas === 'luft') {
    const tc = timeToCloudy('luft');
    parts.push(
      lvl === 0
        ? T(v, `Zimmerluft enthält aber auch Kohlenstoffdioxid, nur sehr wenig (0,04 %). Pumpe länger: Nach etwa ${nf(tc ?? 0, 0)} s wird es leicht trüb.`, `But room air contains carbon dioxide too, only very little (0.04%). Pump longer: after about ${nf(tc ?? 0, 0)} s it turns slightly cloudy.`)
        : T(v, 'Auch Zimmerluft enthält Kohlenstoffdioxid, nur sehr wenig (0,04 %). Deshalb braucht es viel Luft, bis man etwas sieht.', 'Room air contains carbon dioxide too, only very little (0.04%). That is why it takes a lot of air before you see anything.'),
    );
  }
  if (gas === 'ausatem') parts.push(T(v, 'Ausatemluft enthält etwa 100-mal so viel Kohlenstoffdioxid wie Zimmerluft (etwa 4 %). Schon ein kurzes Pusten reicht.', 'Exhaled air contains about 100 times as much carbon dioxide as room air (about 4%). A short blow is enough.'));
  if (gas === 'sauerstoff' || gas === 'stickstoff') parts.push(T(v, `${cap(loc(v, GAS[gas].name))} trübt Kalkwasser nicht.`, `${cap(loc(v, GAS[gas].name))} does not make limewater cloudy.`));
  if (gas === 'kerzenluft') parts.push(T(v, 'Beim Brennen der Kerze ist Kohlenstoffdioxid entstanden.', 'Carbon dioxide formed while the candle was burning.'));
  if (!simple && m === 'atem' && co2Absorbed(gas, t) > 50) parts.push(T(v, 'Bei sehr viel Kohlenstoffdioxid lösen sich die Körnchen wieder: Das Wasser wird wieder klar.', 'With a lot of carbon dioxide the grains dissolve again: the water turns clear again.'));
  if (!simple) {
    parts.push(T(v, `Durchgeleitet: ${nf(gasPassed(gas, t), 2)} L Gas mit ${v.fmt.num(GAS[gas].mix.co2, GAS[gas].mix.co2 < 1 ? 2 : 1)} % Kohlenstoffdioxid; gelöst: ${nf(co2Absorbed(gas, t))} mL.`, `Passed through: ${nf(gasPassed(gas, t), 2)} L of gas with ${v.fmt.num(GAS[gas].mix.co2, GAS[gas].mix.co2 < 1 ? 2 : 1)}% carbon dioxide; dissolved: ${nf(co2Absorbed(gas, t))} mL.`));
    parts.push(T(v, 'Wortgleichung: Kalkwasser + Kohlenstoffdioxid → Kalk + Wasser.', 'Word equation: limewater + carbon dioxide → chalk + water.'));
  }
  return parts.join(' ');
}

export function drawLimeView(v: View, r: Rect, s: LimeState): void {
  const lay = testLayout(r, 1);
  drawGasTiles(v, lay.tiles, GASES, [s.gas], { rows: lay.narrow ? 2 : 1 });
  clipTo(v, lay.exp, () => drawExp(v, lay.exp, s));
  const m = limeAt(s.gas, s.t, !s.simple);
  const lvl = limeLevel(m);
  const done = limeDone(s.gas, s.t);
  clipTo(v, lay.side, () =>
    drawSide(v, lay.side, {
      accent: v.th.series[0]!,
      question: T(v, `Was passiert mit dem Kalkwasser bei ${loc(v, GAS[s.gas].name)}?`, `What happens to the limewater with ${loc(v, GAS[s.gas].name)}?`),
      options: limeOptions(v),
      guess: s.guess,
      ask: s.ask,
      done,
      started: s.running || s.t > 0,
      hintIdle: T(v, `Dann „${limeVerb(v, s.gas)}“.`, `Then “${limeVerb(v, s.gas)}”.`),
      hintRun: T(v, 'Beobachte das Kalkwasser …', 'Watch the limewater …'),
      warn: s.warn,
      result: { swatch: limeColor(v, m), head: cap(loc(v, LIME_WORDS[lvl])), right: lvl > 0 ? 'ja' : 'nein', text: limeExplain(v, s.gas, s.t, s.simple) },
      scale: { colors: [0, 0.3, 0.6, 1].map((x) => limeColor(v, x)), words: ([0, 1, 2, 3] as LimeLevel[]).map((k) => loc(v, LIME_WORDS[k])), hit: lvl },
    }),
  );
}

function drawExp(v: View, r: Rect, s: LimeState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const method = limeMethod(s.gas);
  const titleDe = method === 'atem' ? 'Ausatemluft durch Kalkwasser pusten' : method === 'pumpe' ? 'Zimmerluft durch Kalkwasser pumpen' : `Kalkwasser im Zylinder mit ${loc(v, GAS[s.gas].name)}`;
  const titleEn = method === 'atem' ? 'Blowing exhaled air through limewater' : method === 'pumpe' ? 'Pumping room air through limewater' : `Limewater in the jar with ${loc(v, GAS[s.gas].name)}`;
  const y0 = cardTitle(v, r, T(v, titleDe, titleEn), accent, T(v, 'Kalkwasser', 'Limewater'));
  const bottom = r.y + r.h - 56;
  const m = limeAt(s.gas, s.t, !s.simple);
  const flowing = s.running && method !== 'zylinder' && s.t < LIME_T;
  const showZoom = s.particles && r.w >= 300;
  const mainX = r.x + (showZoom ? r.w * 0.3 : r.w * 0.45);
  const avail = bottom - y0 - 10;
  if (method === 'zylinder') {
    const jarH = Math.max(60, Math.min(avail - 10, r.h * 0.6));
    const shake = s.running && s.t < SHAKE_T && !v.still ? Math.sin(v.time * 18) * 4 : 0;
    const g = v.g;
    g.save();
    g.translate(mainX, bottom);
    g.rotate(shake * 0.012);
    g.translate(-mainX, -bottom);
    const jar = gasJar(v, s.gas, mainX + shake, bottom, jarH, true);
    // Kalkwasser am Boden des Zylinders
    const lh = jarH * 0.16;
    g.fillStyle = limeColor(v, m);
    g.globalAlpha = 0.85;
    g.fillRect(jar.left + 1, jar.bottom - lh, jar.right - jar.left - 2, lh - 1);
    g.globalAlpha = 1;
    g.restore();
    label(v, T(v, 'Kalkwasser', 'limewater'), mainX, bottom + 14, { size: 12, align: 'center', weight: 600 });
  } else {
    const tubeH = Math.max(70, Math.min(avail * 0.75, 190));
    const tube = limeTube(v, mainX, bottom, tubeH, m);
    if (method === 'atem') {
      const top = Math.max(y0 + 4, bottom - tubeH - avail * 0.25);
      drawStraw(v, mainX, top, bottom - tube.halfWidth * 1.6);
      label(v, T(v, 'pusten', 'blow'), mainX + 14, top + 10, { size: 12.5, weight: 600, color: v.th.muted });
    } else {
      // Glasrohr vom Schlauch in das Kalkwasser
      const g = v.g;
      g.save();
      g.strokeStyle = v.th.dark ? 'rgba(190,215,240,0.6)' : 'rgba(80,110,140,0.6)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(mainX, bottom - tubeH - 14);
      g.lineTo(mainX, bottom - tube.halfWidth * 1.6);
      g.stroke();
      g.restore();
      const pumpH = Math.min(avail * 0.6, 120);
      const px = Math.max(r.x + 30, mainX - (showZoom ? r.w * 0.2 : r.w * 0.3));
      const stroke = flowing && !v.still ? 0.5 + 0.5 * Math.sin(v.time * 6) : 1;
      drawPump(v, px, bottom, pumpH, mainX, bottom - tubeH - 14, stroke);
    }
    if (flowing || (s.t > 0 && s.t < 0.5)) bubbles(v, mainX, bottom - tube.halfWidth * 1.5, tube.surface + 3, tube.halfWidth, 7, method === 'pumpe' ? 1.6 : 1.1);
    label(v, T(v, 'Kalkwasser', 'limewater'), mainX, bottom + 14, { size: 12, align: 'center', weight: 600 });
  }
  if (s.t > 0) {
    const end = LIME_END[method];
    timer(v, r.x + 34, y0 + 26, 16, Math.min(1, s.t / (s.t > end ? LIME_T : end)), `${v.fmt.num(s.t, s.t < 10 && s.t % 1 ? 1 : 0)} s`);
  }
  if (showZoom) {
    const zr = Math.max(40, Math.min(84, r.w * 0.17, (bottom - y0) * 0.38));
    const zx = r.x + r.w - zr - 18;
    const zy = y0 + zr + 10;
    const co2Shown = s.gas === 'luft' ? (s.t > 20 ? 1 : 0) : GAS[s.gas].mix.co2 > 1 && (flowing || s.t > 0) ? 3 : 0;
    zoomCircle(v, zx, zy, zr, (box) => drawLimeParticles(v, box, m, co2Shown, v.still, v.time), { x: mainX, y: bottom - 20 }, m > 0.15 ? T(v, 'Kalk-Körnchen', 'grains of chalk') : T(v, 'gelöster Kalk', 'dissolved lime'));
    if (!s.simple && zy + zr + 34 < bottom) {
      label(v, T(v, `Gas: ${v.fmt.num(gasPassed(s.gas, s.t), 2)} L`, `gas: ${v.fmt.num(gasPassed(s.gas, s.t), 2)} L`), zx, zy + zr + 32, { size: 12, align: 'center', color: v.th.muted });
    }
  }
  const lvl = limeLevel(m);
  const done = limeDone(s.gas, s.t);
  const p = ease(Math.min(1, s.t / LIME_END[method]));
  const st = done ? cap(loc(v, LIME_WORDS[lvl])) : s.t > 0 || s.running ? (p < 1 ? T(v, 'Gas strömt hinein …', 'Gas flows in …') : '') : T(v, 'Kalkwasser ist klar.', 'The limewater is clear.');
  if (st) statusLine(v, r, st, done ? (lvl > 0 ? v.th.series[2] : undefined) : v.th.muted);
}
