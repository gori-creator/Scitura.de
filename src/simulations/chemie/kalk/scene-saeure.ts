/**
 * Ansicht „Carbonat und Säure“: Probe (Marmor, Eierschale, Natron, Soda,
 * Sand, Kochsalz) mit Salzsäure oder Essig versetzen oder erhitzen. Das Gas
 * wird durch ein gebogenes Rohr in Kalkwasser geleitet: Bläschen und
 * Trübung zeigen Carbonat bzw. Hydrogencarbonat. Vertieft mit Gasvolumen,
 * Säuremenge und Formelgleichung.
 */
import { drawLabStand, type Rect } from '../../../sim-core';
import { drawGasBurner, drawTubeRack, drawTestTube, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, paragraph, T, type View } from './common';
import { bar, drawBench, drawBottle, drawBubbles, drawFlameIcon, drawLimeTube, drawPowder, drawShell, plate, drawStone, drawTiles, limeWaterColor, safetyNote, safetyNoteH, sandColor, stoneColor, waterColor, whiteColor } from './devices';
import {
  ACID_MAX,
  ACID_PORTION,
  acidNeeded,
  co2Max,
  fizzEquation,
  fizzRight,
  fizzState,
  gasMl,
  HEAT_STEPS,
  KIND_NAME,
  reacts,
  receiverTurbid,
  SAMPLE,
  SAMPLE_G,
  SAMPLES,
  TREAT,
  TREATS,
  type FizzGuess,
  type FizzState,
  type SampleId,
  type TreatId,
} from './model';
import { drawSide, testLayout, type SideSpec } from './scene-side';

export interface AcidViewState {
  id: SampleId;
  treat: TreatId;
  presses: number;
  /** Bläschen nach der letzten Portion 0…1 oder null */
  bubble: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const FIZZ_NAME: Record<FizzGuess, { de: string; en: string }> = {
  ja: { de: 'es schäumt (Gas entsteht)', en: 'it fizzes (gas forms)' },
  nein: { de: 'nichts passiert', en: 'nothing happens' },
};

/** Symbol der Probe in einem Rechteck */
export function sampleIcon(v: View, id: SampleId, b: Rect): void {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const s = Math.min(b.w, b.h) * 0.36;
  if (id === 'marmor') drawStone(v, cx, cy, s, stoneColor(v), 2);
  else if (id === 'eierschale') drawShell(v, cx, cy, s);
  else drawPowder(v, cx, cy + s * 0.7, s * 2.6, s * 1.3, id === 'sand' ? sandColor(v) : whiteColor(v), id !== 'salz');
}

export function fizzHead(v: View, id: SampleId, t: TreatId, st: FizzState): string {
  if (!reacts(id, t)) {
    if (t === 'heat' && SAMPLE[id].kind === 'carbonat') return T(v, 'Beim Erhitzen passiert nichts Sichtbares.', 'Nothing visible happens on heating.');
    return T(v, 'Nichts passiert: keine Bläschen.', 'Nothing happens: no bubbles.');
  }
  if (st.used >= 0.999) return T(v, 'Es hat geschäumt, jetzt ist die Probe verbraucht.', 'It fizzed; now the sample is used up.');
  return T(v, 'Es schäumt: Ein Gas entsteht, das Kalkwasser wird trüb.', 'It fizzes: a gas forms and the limewater turns cloudy.');
}

export function fizzExplain(v: View, id: SampleId, t: TreatId, st: FizzState, simple: boolean): string {
  const name = loc(v, SAMPLE[id].name);
  const sub = loc(v, SAMPLE[id].substance);
  const f = v.fmt;
  let s: string;
  if (!reacts(id, t)) {
    if (SAMPLE[id].kind === 'keins')
      s = T(v, `${name} ist ${sub} – kein Carbonat. Deshalb entsteht mit Säure kein Kohlenstoffdioxid.`, `${name} is ${sub} – not a carbonate. So no carbon dioxide forms with acid.`);
    else
      s = T(
        v,
        `${name} (${sub}) zerfällt erst bei viel höherer Temperatur – Kalkstein braucht etwa 900 °C im Kalkofen, Soda zerfällt gar nicht. Mit Säure schäumt es dagegen sofort.`,
        `${name} (${sub}) only breaks down at much higher temperatures – limestone needs about 900 °C in a lime kiln, washing soda does not break down at all. With acid, however, it fizzes at once.`,
      );
    return s;
  }
  if (t === 'heat')
    s = T(
      v,
      'Natron gibt schon beim Erhitzen Kohlenstoffdioxid und Wasserdampf ab, es bleibt Soda zurück. So lockert Backpulver den Kuchenteig.',
      'Baking soda gives off carbon dioxide and steam on heating alone; washing soda is left. This is how baking powder raises cake dough.',
    );
  else
    s = T(
      v,
      `${name} enthält ${sub}, ein ${loc(v, KIND_NAME[SAMPLE[id].kind])}. Mit Säure entsteht Kohlenstoffdioxid – das Kalkwasser zeigt es an.`,
      `${name} contains ${sub}, a ${loc(v, KIND_NAME[SAMPLE[id].kind])}. With acid, carbon dioxide forms – the limewater shows it.`,
    );
  if (t === 'essig') s += T(v, ' Mit Essig geht es langsamer als mit Salzsäure.', ' With vinegar it is slower than with hydrochloric acid.');
  if (SAMPLE[id].lump && t !== 'heat') s += T(v, ' Ein Stück reagiert langsamer als Pulver.', ' A lump reacts more slowly than a powder.');
  if (!simple) {
    s += T(v, ` Aus ${f.num(SAMPLE_G, 0)} g entstehen höchstens ${f.num(gasMl(co2Max(id, t)), 0)} mL Kohlenstoffdioxid.`, ` At most ${f.num(gasMl(co2Max(id, t)), 0)} mL of carbon dioxide form from ${f.num(SAMPLE_G, 0)} g.`);
    if (t !== 'heat' && !st.excess && st.used < 0.999) s += T(v, ` Dafür braucht man ${f.num(acidNeeded(id, t), 1)} mL ${loc(v, TREAT[t].short)}.`, ` That needs ${f.num(acidNeeded(id, t), 1)} mL of ${loc(v, TREAT[t].short).toLowerCase()}.`);
  }
  return s;
}

/** Kachel „Erhitzen“: Brennerfoto mit kleiner Flamme, sonst die gezeichnete Flamme. */
function burnerIcon(v: View, b: Rect): void {
  const img = v.image('brenner');
  if (!img || img.width <= 0) return drawFlameIcon(v, b, v.time);
  const h = Math.min(b.h * 0.7, b.w * 1.3);
  drawGasBurner(v.g, { x: b.x + b.w / 2, y: b.y + b.h - 1, h, theme: v.th, air: 0.8, flame: b.h * 0.3, time: v.time, hose: 0, image: img });
}

export function drawAcidView(v: View, r: Rect, s: AcidViewState): void {
  const lay = testLayout(r, 2, true);
  const t = lay.tiles;
  const sampleItems = SAMPLES.map((id) => ({ id: `pr:${id}`, text: loc(v, SAMPLE[id].name), sel: id === s.id, image: SAMPLE[id].image, icon: (b: Rect) => sampleIcon(v, id, b) }));
  const treatItems = TREATS.map((id) => ({
    id: `sa:${id}`,
    text: loc(v, TREAT[id].short),
    sel: id === s.treat,
    image: id === 'essig' ? 'essig' : id === 'hcl' ? 'laborflasche' : undefined,
    icon: (b: Rect) => (id === 'heat' ? burnerIcon(v, b) : drawBottle(v, b, id === 'hcl' ? mixColor(v.th.series[1]!, v.th.bg, 0.55) : mixColor(v.th.series[3]!, v.th.bg, 0.5), id === 'hcl' ? 'HCl' : undefined)),
  }));
  if (lay.narrow) {
    const h1 = Math.round(t.h * 0.6);
    drawTiles(v, { x: t.x, y: t.y, w: t.w, h: h1 }, sampleItems, v.th.series[2]);
    drawTiles(v, { x: t.x, y: t.y + h1 + 6, w: t.w, h: t.h - h1 - 6 }, treatItems, v.th.series[1]);
  } else {
    const w1 = Math.round((t.w - 16) * 0.66);
    drawTiles(v, { x: t.x, y: t.y, w: w1, h: t.h }, sampleItems, v.th.series[2]);
    drawTiles(v, { x: t.x + w1 + 16, y: t.y, w: t.w - w1 - 16, h: t.h }, treatItems, v.th.series[1]);
  }
  const st = fizzState(s.id, s.treat, s.presses);
  drawExperiment(v, lay.exp, s, st);
  drawSide(v, lay.side, sideSpec(v, s, st));
}

function sideSpec(v: View, s: AcidViewState, st: FizzState): SideSpec {
  const accent = v.th.series[2]!;
  const yes = reacts(s.id, s.treat);
  const turb = receiverTurbid(st.ml);
  const what = s.treat === 'heat' ? T(v, 'wird erhitzt', 'is heated') : T(v, `bekommt ${loc(v, TREAT[s.treat].short)}`, `gets ${loc(v, TREAT[s.treat].short).toLowerCase()}`);
  return {
    accent,
    question: T(v, `${loc(v, SAMPLE[s.id].name)} ${what}. Was passiert?`, `${loc(v, SAMPLE[s.id].name)} ${what}. What happens?`),
    options: (['ja', 'nein'] as FizzGuess[]).map((id) => ({ id, text: loc(v, FIZZ_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done: s.presses > 0 && s.bubble === null,
    started: s.presses > 0 || s.bubble !== null,
    hintIdle: s.treat === 'heat' ? T(v, 'Jetzt „Erhitzen“ antippen.', 'Now tap “Heat”.') : T(v, 'Jetzt „Säure dazu“ antippen.', 'Now tap “Add acid”.'),
    hintRun: s.treat === 'heat' ? T(v, 'Die Probe wird erhitzt …', 'The sample is being heated …') : T(v, 'Säure tropft auf die Probe …', 'Acid drips onto the sample …'),
    warn: s.warn,
    result: { swatch: limeWaterColor(v, turb), head: fizzHead(v, s.id, s.treat, st), right: fizzRight(s.id, s.treat), text: fizzExplain(v, s.id, s.treat, st, s.simple) },
    table: {
      head: ['', T(v, 'beobachtet', 'observed'), T(v, 'bedeutet', 'means')],
      rows: [
        [T(v, 'Bläschen', 'Bubbles'), yes ? T(v, 'ja', 'yes') : T(v, 'nein', 'no'), yes ? T(v, 'ein Gas entsteht', 'a gas forms') : T(v, 'kein Gas', 'no gas'), yes],
        [T(v, 'Kalkwasser', 'Limewater'), turb > 0.25 ? T(v, 'trüb', 'cloudy') : T(v, 'klar', 'clear'), turb > 0.25 ? T(v, 'das Gas ist CO₂', 'the gas is CO₂') : '–', turb > 0.25],
        [T(v, 'Probe', 'Sample'), loc(v, SAMPLE[s.id].name), loc(v, KIND_NAME[yes || s.treat === 'heat' ? SAMPLE[s.id].kind : 'keins']), yes],
      ],
    },
  };
}

function drawExperiment(v: View, r: Rect, s: AcidViewState, st: FizzState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Gibt die Probe Kohlenstoffdioxid ab?', 'Does the sample give off carbon dioxide?'), accent, T(v, 'Probe und Kalkwasser', 'Sample and limewater'));
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const infoH = s.simple ? 0 : Math.min(76, area.h * 0.26);
    const heat = s.treat === 'heat';
    const noteText = heat ? T(v, 'Reagenzglas schräg halten, Öffnung von Personen weg.', 'Hold the test tube at an angle, opening away from people.') : s.treat === 'hcl' ? T(v, 'Salzsäure: Schutzbrille. Das Rohr nicht verstopfen.', 'Hydrochloric acid: goggles. Do not block the tube.') : T(v, 'Schutzbrille. Das Rohr nicht verstopfen.', 'Goggles. Do not block the tube.');
    const noteH = area.h > 300 ? safetyNoteH(v, area.w, noteText) + 6 : 0;
    const scene: Rect = { x: area.x, y: area.y, w: area.w, h: area.h - infoH - noteH - (noteH && !infoH ? 4 : 0) };
    const table = drawBench(v, scene);
    const room = table - scene.y;
    // Höhe des Ständerfotos samt überstehender Gläser: 545 je 640 Breite
    const rackW = Math.max(120, Math.min(scene.w * (heat ? 0.56 : 0.74), ((room - 36) * 640) / 545, heat ? 300 : 410));
    const rackX = scene.x + (heat ? scene.w * 0.33 : Math.min(18, scene.w * 0.03));
    const k = rackW / 640;
    const burnerH = heat ? Math.min(100, room * 0.34) : 0;
    const th1 = heat ? Math.max(60, Math.min(room - burnerH - 34, 210)) : 487 * k;
    const x1 = heat ? scene.x + Math.max(64, scene.w * 0.2) : rackX + 178 * k;
    const base1 = heat ? table - burnerH - 6 : table - 57.6 * k;
    const x2 = rackX + (heat ? 320.7 : 463.4) * k;
    const tube2H = 487 * k;
    const base2 = table - 57.6 * k;
    const tubeW = heat ? th1 * 0.16 : 75.5 * k;
    const rate = s.bubble !== null ? Math.sin(Math.PI * Math.min(1, s.bubble)) : 0;
    const fizz = st.fizz && rate > 0 ? rate * (s.treat === 'heat' ? 0.5 : TREAT[s.treat].speed) * (SAMPLE[s.id].lump ? 0.7 : 1) : 0;
    const g = v.g;
    const turb = receiverTurbid(st.ml);
    const topY = base1 - th1;
    // Reagenzglas 1 mit Probe und Säure, Stopfen
    const sampleTube = (): void => {
      const level = heat ? 0 : Math.min(0.75, 0.06 + (0.62 * s.presses) / ACID_MAX);
      const acidCol = s.treat === 'hcl' ? mixColor(waterColor(v), v.th.series[1]!, 0.08) : mixColor(waterColor(v), v.th.series[3]!, 0.18);
      const geo1 = drawTestTube(g, { x: x1, y: base1, h: th1, w: tubeW, theme: v.th, level, liquid: acidCol });
      // Probe am Boden (wird kleiner)
      const left = 1 - st.used;
      const sr = geo1.halfWidth * 0.8;
      if (left > 0.02) {
        if (SAMPLE[s.id].lump) {
          if (s.id === 'marmor') drawStone(v, x1, base1 - sr * 1.1, sr * (0.5 + 0.5 * left), stoneColor(v), 4);
          else drawShell(v, x1, base1 - sr * 1.1, sr * (0.5 + 0.5 * left));
        } else drawPowder(v, x1, base1 - 3, geo1.halfWidth * 1.7 * Math.sqrt(left), sr * 1.2 * Math.sqrt(left), s.id === 'sand' ? sandColor(v) : whiteColor(v), s.id !== 'salz');
      }
      if (fizz > 0) {
        const top = heat ? base1 - th1 * 0.5 : geo1.surface + 2;
        drawBubbles(v, { x: x1 - geo1.halfWidth + 2, y: top, w: geo1.halfWidth * 2 - 4, h: base1 - top - 4 }, fizz, v.time, 3, v.still);
      }
      g.save();
      g.fillStyle = mixColor(v.th.series[1]!, v.th.text, 0.35);
      g.fillRect(x1 - geo1.halfWidth - 1, geo1.top - 2, geo1.halfWidth * 2 + 2, 12);
      g.restore();
    };
    // Rohr und Reagenzglas 2 mit Kalkwasser
    const limeTube = (): void => {
      drawLimeTube(v, x2, base2, tube2H, turb, fizz > 0 ? Math.min(1, fizz * 1.5) : 0, v.time);
      g.save();
      g.strokeStyle = mixColor(v.th.text, v.th.bg, 0.4);
      g.lineWidth = 3;
      g.beginPath();
      const ty = Math.max(scene.y + 8, Math.min(topY, base2 - tube2H) - 20);
      g.moveTo(x1, topY + 4);
      g.lineTo(x1, ty);
      g.lineTo(x2 + tubeW * 0.18, ty);
      g.lineTo(x2 + tubeW * 0.18, base2 - tube2H + 4);
      g.stroke();
      g.restore();
    };
    if (heat) {
      const rodX = x1 - Math.max(28, th1 * 0.2);
      const stand = v.image('stativ');
      const armY = base1 - th1 * 0.72;
      const sc = Math.max(0.28, Math.min(0.55, (table - armY) / 420));
      if (!stand || !drawLabStand(g, stand, { rodX, armY, armTo: x1 - tubeW / 2, floorY: table, scale: sc, dpr: v.dpr, dark: v.th.dark })) {
        g.save();
        g.strokeStyle = v.th.muted;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(rodX, table);
        g.lineTo(rodX, armY);
        g.lineTo(x1, armY);
        g.stroke();
        g.restore();
      }
      sampleTube();
      // Klemme um das Glas
      g.save();
      g.fillStyle = mixColor(v.th.muted, v.th.text, 0.3);
      g.fillRect(x1 - tubeW / 2 - 3, armY - 4, tubeW + 6, 8);
      g.restore();
      drawGasBurner(g, { x: x1, y: table, h: burnerH, theme: v.th, air: 0.8, flame: s.bubble !== null || s.presses > 0 ? burnerH * 0.3 : 0, time: v.time, hose: -1, image: v.image('brenner') });
    }
    drawTubeRack(g, {
      x: rackX,
      bottom: table,
      w: rackW,
      theme: v.th,
      image: v.image('staender'),
      tube: (i) => {
        if (!heat && i === 0) sampleTube();
        if (i === (heat ? 1 : 2)) limeTube();
      },
    });
    // Beschriftungen als Schilder auf dem Sockel bzw. auf dem Tisch
    const tagY = table - Math.max(24, 46 * k);
    plate(v, loc(v, SAMPLE[s.id].name), x1, tagY, 130, { size: 12, weight: 650, align: 'center' });
    plate(v, T(v, 'Kalkwasser', 'limewater'), x2, tagY, 130, { size: 12, weight: 650, align: 'center' });
    // Zähler rechts
    const cx = Math.max(rackX + rackW + 4, x2 + tubeW / 2 + 10);
    const free = scene.x + scene.w - cx - 4;
    // schmal: nur die Zahl, sonst bricht der Stoffname mitten im Wort um („Salzsä-ure“)
    const short = free < 96;
    const cnt = heat
      ? short
        ? `${Math.min(s.presses, HEAT_STEPS)}/${HEAT_STEPS}\u00a0min`
        : T(v, `${Math.min(s.presses, HEAT_STEPS)} von ${HEAT_STEPS} Minuten erhitzt`, `heated ${Math.min(s.presses, HEAT_STEPS)} of ${HEAT_STEPS} minutes`)
      : short
        ? `${s.presses * ACID_PORTION} mL`
        : T(v, `${s.presses * ACID_PORTION} mL ${loc(v, TREAT[s.treat].short)}`, `${s.presses * ACID_PORTION} mL ${loc(v, TREAT[s.treat].short).toLowerCase()}`);
    if (free >= 84) plate(v, cnt, cx, scene.y + scene.h * 0.3, free, { weight: 650 });
    else plate(v, cnt, scene.x + scene.w - 6, scene.y + 6, 90, { weight: 650, align: 'right' });
    if (infoH) {
      const iy = scene.y + scene.h + 6;
      const max = gasMl(co2Max(s.id, s.treat));
      const eq = fizzEquation(s.id, s.treat);
      label(v, eq || T(v, 'keine Reaktion', 'no reaction'), area.x, iy + 9, { size: 13, weight: 600, color: v.th.series[4] });
      const bw = area.w;
      bar(v, { x: area.x, y: iy + 22, w: bw, h: 18 }, max > 0 ? st.ml / Math.max(max, 1) : 0, v.th.series[2]!, T(v, `Kohlenstoffdioxid: ${v.fmt.num(st.ml, 0)} mL von höchstens ${v.fmt.num(max, 0)} mL`, `carbon dioxide: ${v.fmt.num(st.ml, 0)} mL of at most ${v.fmt.num(max, 0)} mL`));
      if (!heat && reacts(s.id, s.treat) && infoH > 60) {
        const need = acidNeeded(s.id, s.treat);
        bar(v, { x: area.x, y: iy + 44, w: bw, h: 18 }, (s.presses * ACID_PORTION) / Math.max(need, s.presses * ACID_PORTION, 1), v.th.series[1]!, T(v, `Säure: ${v.fmt.num(s.presses * ACID_PORTION, 0)} mL, nötig ${v.fmt.num(need, 1)} mL`, `acid: ${v.fmt.num(s.presses * ACID_PORTION, 0)} mL, needed ${v.fmt.num(need, 1)} mL`));
      }
    }
    if (noteH) safetyNote(v, area.x, area.y + area.h - noteH + 4, area.w, noteText);
  });
}
