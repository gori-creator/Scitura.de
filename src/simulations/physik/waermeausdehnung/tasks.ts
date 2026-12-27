/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { joinThousands } from '../../../sim-core';
import { airDensity, ALPHA, GAMMA_LIQ, gasVolume, ICE_EXPANSION, lengthChange, overflow, T0, type SolidId } from './physics';
import type { ImageKey } from './tiles';

export type Loc = { de: string; en: string };
export type TaskKind = 'dL' | 'len' | 'L0' | 'particle' | 'gap' | 'hole' | 'gas' | 'anomaly' | 'overflow' | 'bimetal' | 'balloon' | 'ice';

/** Reihenfolge, in der die Arten mit der Aufgabennummer wechseln. */
export const KINDS: readonly TaskKind[] = ['dL', 'len', 'L0', 'particle', 'gap', 'hole', 'gas', 'anomaly', 'overflow', 'bimetal', 'balloon', 'ice'];
export const MAX_TASK = 999;

export const LEVELS: Record<TaskKind, 'basic' | 'advanced'> = {
  dL: 'basic',
  len: 'basic',
  particle: 'basic',
  hole: 'basic',
  anomaly: 'basic',
  bimetal: 'basic',
  L0: 'advanced',
  gap: 'advanced',
  gas: 'advanced',
  overflow: 'advanced',
  balloon: 'advanced',
  ice: 'advanced',
};

/** Angaben für die Skizze; enthält nie die gesuchte Größe und nie die Veränderung. */
export type Sketch =
  | { type: 'rod'; material: Loc; length: string; dT: string }
  | { type: 'rods'; a: string; b: string }
  | { type: 'particles' }
  | { type: 'plate' }
  | { type: 'lake' }
  | { type: 'strip'; top: Loc; bottom: Loc; action: Loc }
  | { type: 'joint'; length: string; temp: string }
  | { type: 'cylinder'; volume: string; temp: string }
  | { type: 'flask'; volume: string; dT: string }
  | { type: 'balloon'; inside: string; outside: string }
  | { type: 'ice'; volume: string };

export interface ExpansionTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** bei Auswahlaufgaben die Nummer ab 1, sonst die gesuchte Zahl */
  answer: number;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  choices: Loc[] | null;
  unit: string;
  solution: Loc;
  /** Passende Fotos, die die Lösung nicht verraten. */
  photos: ImageKey[];
  sketch: Sketch;
}

type Body = Omit<ExpansionTask, 'kind' | 'level'>;
type Rand = () => number;

function rng(seed: number): Rand {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;
const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
const de = (x: number, d = 2) => round(x, d).toString().replace('.', ',').replace('-', '−');
const en = (x: number, d = 2) => round(x, d).toString().replace('-', '−');
/** Geschütztes Leerzeichen zwischen Zahl und Einheit. */
const NB = '\u00a0';
const t = (d: string, e: string): Loc => ({ de: d, en: e });
/** Zweisprachiger Text aus einer Funktion; `n` formatiert in der jeweiligen Sprache. */
const both = (f: (lang: 'de' | 'en', n: (x: number, d?: number) => string) => string): Loc => ({ de: f('de', de), en: f('en', en) });

export const NAMES: Record<SolidId, Loc> = {
  aluminium: t('Aluminium', 'aluminium'),
  copper: t('Kupfer', 'copper'),
  steel: t('Stahl', 'steel'),
  concrete: t('Beton', 'concrete'),
  glass: t('Glas', 'glass'),
  invar: t('Invar', 'Invar'),
};

const alphaText = (m: SolidId, n: (x: number, d?: number) => string): string => `${n(ALPHA[m] * 1e6, 1)} · 10⁻⁶${NB}1/K`;

function num(text: Loc, answer: number, unit: string, solution: Loc, photos: ImageKey[], sketch: Sketch, tol = 0.02): Body {
  return { text, answer, tol, choices: null, unit, solution, photos, sketch };
}

function choice(q: Loc, right: Loc, wrong: Loc[], why: Loc, photos: ImageKey[], sketch: Sketch, r: Rand): Body {
  const choices = [right, ...wrong];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [choices[i], choices[j]] = [choices[j]!, choices[i]!];
  }
  return { text: q, answer: choices.indexOf(right) + 1, tol: 0, choices, unit: '', solution: why, photos, sketch };
}

/* ---------------- Grundniveau ---------------- */

function dLTask(r: Rand): Body {
  const m = pick(['aluminium', 'copper', 'steel'] as SolidId[], r);
  const L = pick([1, 2, 5, 10, 20], r);
  const dT = pick([20, 30, 40, 50, 80], r);
  const d = lengthChange(ALPHA[m], L, dT) * 1000;
  return num(
    both((l, n) =>
      l === 'de'
        ? `Ein ${n(L)}${NB}m langer Stab aus ${NAMES[m].de} (α${NB}=${NB}${alphaText(m, n)}) wird um ${n(dT)}${NB}K erwärmt. Um wie viele Millimeter wird er länger?`
        : `A ${n(L)}${NB}m rod of ${NAMES[m].en} (α${NB}=${NB}${alphaText(m, n)}) is heated by ${n(dT)}${NB}K. By how many millimetres does it get longer?`,
    ),
    d,
    'mm',
    both((l, n) => `ΔL = α · L₀ · ΔT = ${alphaText(m, n)} · ${n(L)}${NB}m · ${n(dT)}${NB}K ≈ ${n(d / 1000, 5)}${NB}m = ${n(d, 2)}${NB}mm`),
    ['rods', 'pipe'],
    { type: 'rod', material: NAMES[m], length: `${L}${NB}m`, dT: `ΔT = ${dT}${NB}K` },
  );
}

function lenTask(r: Rand): Body {
  const m = pick(['aluminium', 'copper', 'steel'] as SolidId[], r);
  const factor = pick([2, 3], r);
  const word = factor === 2 ? t('doppelt', 'twice') : t('dreimal', 'three times');
  const L = pick([1, 2, 4], r);
  return choice(
    both((l, n) =>
      l === 'de'
        ? `Zwei Stäbe aus ${NAMES[m].de} sind ${n(L)}${NB}m und ${n(factor * L)}${NB}m lang. Beide werden um gleich viele Kelvin erwärmt. Was stimmt?`
        : `Two ${NAMES[m].en} rods are ${n(L)}${NB}m and ${n(factor * L)}${NB}m long. Both are heated by the same number of kelvin. What is true?`,
    ),
    t(`Der lange Stab verlängert sich ${word.de} so stark wie der kurze.`, `The long rod grows ${word.en} as much as the short one.`),
    [
      t('Beide verlängern sich gleich stark, weil sie aus demselben Stoff sind.', 'Both grow by the same amount because they are the same material.'),
      t('Der kurze Stab verlängert sich stärker, weil er schneller warm wird.', 'The short rod grows more because it heats up faster.'),
      t('Der lange Stab verlängert sich weniger, weil sich die Wärme verteilt.', 'The long rod grows less because the heat spreads out.'),
    ],
    t(
      'ΔL = α · L₀ · ΔT: Die Verlängerung wächst wie die Ausgangslänge. Jeder Meter des Stabs wird um gleich viel länger, und der lange Stab hat mehr Meter.',
      'ΔL = α · L₀ · ΔT: the increase grows with the original length. Every metre of the rod grows by the same amount, and the long rod has more metres.',
    ),
    ['rods', 'loop'],
    { type: 'rods', a: `${L}${NB}m`, b: `${factor * L}${NB}m` },
    r,
  );
}

function particleTask(r: Rand): Body {
  if (r() < 0.5) {
    return choice(
      t('Ein Metallklotz wird erwärmt und dehnt sich aus. Was passiert mit seinen Teilchen?', 'A metal block is heated and expands. What happens to its particles?'),
      t('Sie schwingen heftiger und haben im Mittel größere Abstände.', 'They vibrate more strongly and are on average further apart.'),
      [
        t('Die Teilchen selbst werden größer.', 'The particles themselves get bigger.'),
        t('Es entstehen neue Teilchen.', 'New particles are created.'),
        t('Die Teilchen verschmelzen zu größeren Klumpen.', 'The particles merge into bigger lumps.'),
      ],
      t(
        'Die Teilchen bleiben gleich groß und gleich viele. Sie bewegen sich heftiger, dadurch wird der mittlere Abstand etwas größer.',
        'The particles keep their size and number. They move more vigorously, so the average distance becomes slightly larger.',
      ),
      ['rods'],
      { type: 'particles' },
      r,
    );
  }
  return choice(
    t('Ein Metallklotz wird erwärmt. Was zeigt danach eine sehr genaue Waage (ohne Luftauftrieb gerechnet)?', 'A metal block is heated. What does a very precise balance show afterwards (ignoring the buoyancy of air)?'),
    t('Die Masse bleibt gleich.', 'The mass stays the same.'),
    [
      t('Die Masse wird größer, weil der Klotz größer ist.', 'The mass gets bigger because the block is bigger.'),
      t('Die Masse wird größer, weil Wärme dazukommt, und zwar deutlich messbar.', 'The mass gets clearly and measurably bigger because heat is added.'),
      t('Die Masse wird kleiner, weil der Stoff dünner wird.', 'The mass gets smaller because the material gets thinner.'),
    ],
    t(
      'Es kommen keine Teilchen dazu und keine gehen verloren. Nur das Volumen wächst, also sinkt die Dichte.',
      'No particles are added or lost. Only the volume grows, so the density falls.',
    ),
    ['scale', 'cube'],
    { type: 'particles' },
    r,
  );
}

function holeTask(r: Rand): Body {
  const cool = r() < 0.4;
  const q = cool
    ? t('Eine Metallplatte mit einem runden Loch wird gleichmäßig abgekühlt. Was passiert mit dem Loch?', 'A metal plate with a round hole is cooled evenly. What happens to the hole?')
    : t('Eine Metallplatte mit einem runden Loch wird gleichmäßig erwärmt. Was passiert mit dem Loch?', 'A metal plate with a round hole is heated evenly. What happens to the hole?');
  const bigger = t('Es wird größer.', 'It gets bigger.');
  const smaller = t('Es wird kleiner.', 'It gets smaller.');
  const same = t('Es bleibt gleich groß.', 'It stays the same size.');
  return choice(
    q,
    cool ? smaller : bigger,
    [cool ? bigger : smaller, same],
    cool
      ? t('Alle Längen im Körper schrumpfen im gleichen Verhältnis, auch der Umfang des Lochs.', 'All lengths in the body shrink in the same proportion, including the rim of the hole.')
      : t(
          'Alle Längen wachsen im gleichen Verhältnis, auch der Umfang des Lochs. Das Loch dehnt sich so aus, als wäre es mit demselben Stoff gefüllt.',
          'All lengths grow in the same proportion, including the rim of the hole. The hole expands as if it were filled with the same material.',
        ),
    ['jar', 'ballRing'],
    { type: 'plate' },
    r,
  );
}

function anomalyTask(r: Rand): Body {
  const v = Math.floor(r() * 3);
  if (v === 0)
    return choice(
      t('Bei welcher Temperatur hat Wasser die größte Dichte?', 'At what temperature does water have its greatest density?'),
      t(`etwa 4${NB}°C`, `about 4${NB}°C`),
      [t(`0${NB}°C`, `0${NB}°C`), t(`20${NB}°C`, `20${NB}°C`), t(`100${NB}°C`, `100${NB}°C`)],
      t(`Bei etwa 4${NB}°C (genauer 3,98${NB}°C). Darunter wird das Wasser wieder etwas leichter.`, `At about 4${NB}°C (more precisely 3.98${NB}°C). Below that water becomes slightly lighter again.`),
      ['winter', 'fish'],
      { type: 'lake' },
      r,
    );
  if (v === 1)
    return choice(
      t('Ein tiefer See ist im Winter von Eis bedeckt. Welche Temperatur hat das Wasser ganz unten am Grund typischerweise?', 'A deep lake is covered with ice in winter. What temperature does the water at the very bottom typically have?'),
      t(`etwa 4${NB}°C`, `about 4${NB}°C`),
      [t(`0${NB}°C, weil dort das kälteste Wasser liegt`, `0${NB}°C because the coldest water lies there`), t(`unter 0${NB}°C`, `below 0${NB}°C`), t(`etwa 10${NB}°C`, `about 10${NB}°C`)],
      t(`Das dichteste Wasser (4${NB}°C) sinkt nach unten. Kälteres Wasser ist leichter und bleibt oben, dort bildet sich das Eis.`, `The densest water (4${NB}°C) sinks to the bottom. Colder water is lighter and stays on top, where the ice forms.`),
      ['winter', 'fish'],
      { type: 'lake' },
      r,
    );
  return choice(
    t(`Wasser von 4${NB}°C wird auf 0${NB}°C abgekühlt, ohne zu gefrieren. Was passiert mit seinem Volumen?`, `Water at 4${NB}°C is cooled to 0${NB}°C without freezing. What happens to its volume?`),
    t('Es wird etwas größer.', 'It gets slightly bigger.'),
    [t('Es wird etwas kleiner.', 'It gets slightly smaller.'), t('Es bleibt gleich.', 'It stays the same.')],
    t('Unterhalb von 4 °C dehnt sich Wasser beim Abkühlen aus: die Anomalie des Wassers.', 'Below 4 °C water expands when cooled: the anomaly of water.'),
    ['winter', 'cube'],
    { type: 'lake' },
    r,
  );
}

function bimetalTask(r: Rand): Body {
  const pairs: [SolidId, SolidId][] = [
    ['aluminium', 'steel'],
    ['steel', 'aluminium'],
    ['copper', 'invar'],
    ['invar', 'copper'],
    ['steel', 'invar'],
  ];
  const [top, bottom] = pick(pairs, r);
  const heat = r() < 0.6;
  const up = t('Das freie Ende biegt sich nach oben.', 'The free end bends upwards.');
  const down = t('Das freie Ende biegt sich nach unten.', 'The free end bends downwards.');
  // Die längere Schicht liegt außen; wird oben länger, biegt sich das freie Ende nach unten.
  const topLonger = (ALPHA[top] - ALPHA[bottom]) * (heat ? 1 : -1) > 0;
  return choice(
    both((l, n) =>
      l === 'de'
        ? `Ein Bimetallstreifen ist links eingespannt: oben ${NAMES[top].de} (α${NB}=${NB}${alphaText(top, n)}), unten ${NAMES[bottom].de} (α${NB}=${NB}${alphaText(bottom, n)}). Er wird ${heat ? 'erwärmt' : 'abgekühlt'}. Was passiert?`
        : `A bimetal strip is clamped on the left: ${NAMES[top].en} on top (α${NB}=${NB}${alphaText(top, n)}), ${NAMES[bottom].en} underneath (α${NB}=${NB}${alphaText(bottom, n)}). It is ${heat ? 'heated' : 'cooled'}. What happens?`,
    ),
    topLonger ? down : up,
    [topLonger ? up : down, t('Er bleibt gerade und wird nur länger.', 'It stays straight and only gets longer.')],
    heat
      ? t(
          'Beim Erwärmen wird die Schicht mit dem größeren α länger. Sie liegt außen am Bogen, der Streifen biegt sich zur anderen Seite.',
          'When heated, the layer with the larger α gets longer. It is on the outside of the curve, so the strip bends towards the other side.',
        )
      : t(
          'Beim Abkühlen schrumpft die Schicht mit dem größeren α stärker. Sie liegt innen am Bogen, der Streifen biegt sich zu ihr hin.',
          'When cooled, the layer with the larger α shrinks more. It is on the inside of the curve, so the strip bends towards it.',
        ),
    ['dial', 'kettle'],
    { type: 'strip', top: NAMES[top], bottom: NAMES[bottom], action: heat ? t('wird erwärmt', 'is heated') : t('wird abgekühlt', 'is cooled') },
    r,
  );
}

/* ---------------- Erhöhtes Niveau ---------------- */

function l0Task(r: Rand): Body {
  const m = pick(['steel', 'copper', 'aluminium'] as SolidId[], r);
  const d = pick([6, 12, 24], r);
  const dT = pick([20, 40, 50], r);
  const L = d / 1000 / (ALPHA[m] * dT);
  return num(
    both((l, n) =>
      l === 'de'
        ? `Ein Träger aus ${NAMES[m].de} (α${NB}=${NB}${alphaText(m, n)}) wird bei ${n(dT)}${NB}K Erwärmung um ${n(d)}${NB}mm länger. Wie lang (in m) war er vorher?`
        : `A ${NAMES[m].en} girder (α${NB}=${NB}${alphaText(m, n)}) gets ${n(d)}${NB}mm longer when heated by ${n(dT)}${NB}K. How long (in m) was it before?`,
    ),
    L,
    'm',
    both((l, n) =>
      l === 'de'
        ? `L₀ = ΔL : (α · ΔT) = ${n(d / 1000, 3)}${NB}m : (${alphaText(m, n)} · ${n(dT)}${NB}K) ≈ ${n(L, 1)}${NB}m`
        : `L₀ = ΔL / (α · ΔT) = ${n(d / 1000, 3)}${NB}m / (${alphaText(m, n)} · ${n(dT)}${NB}K) ≈ ${n(L, 1)}${NB}m`,
    ),
    ['pipe', 'bridge'],
    { type: 'rod', material: NAMES[m], length: 'L₀ = ?', dT: `ΔT = ${dT}${NB}K` },
  );
}

function gapTask(r: Rand): Body {
  const L = pick([50, 80, 100, 200], r);
  const tc = pick([40, 45, 50], r);
  const need = lengthChange(ALPHA.steel, L, tc - T0) * 1000;
  return num(
    both((l, n) =>
      l === 'de'
        ? `Eine Stahlbrücke ist bei 20${NB}°C ${n(L)}${NB}m lang (α${NB}=${NB}${alphaText('steel', n)}). Wie breit (in mm) muss die Dehnungsfuge bei 20${NB}°C mindestens sein, damit sie sich bei ${n(tc)}${NB}°C gerade noch nicht schließt?`
        : `A steel bridge is ${n(L)}${NB}m long at 20${NB}°C (α${NB}=${NB}${alphaText('steel', n)}). How wide (in mm) must the expansion joint be at 20${NB}°C at least so that it does not quite close at ${n(tc)}${NB}°C?`,
    ),
    need,
    'mm',
    both((l, n) => `ΔL = ${alphaText('steel', n)} · ${n(L)}${NB}m · ${n(tc - T0)}${NB}K ≈ ${n(need, 1)}${NB}mm`),
    ['bridge', 'loop'],
    { type: 'joint', length: `${L}${NB}m`, temp: `20${NB}°C → ${tc}${NB}°C` },
  );
}

function gasTask(r: Rand): Body {
  const V0 = pick([1, 2, 5], r);
  const tc = pick([50, 80, 100, -20], r);
  const V = gasVolume(V0, T0, tc);
  return num(
    both((l, n) =>
      l === 'de'
        ? `${n(V0)}${NB}L Luft von 20${NB}°C werden bei gleichem Druck auf ${n(tc)}${NB}°C gebracht. Wie groß ist das Volumen danach in L?`
        : `${n(V0)}${NB}L of air at 20${NB}°C are brought to ${n(tc)}${NB}°C at constant pressure. What is the volume afterwards in L?`,
    ),
    V,
    'L',
    both((l, n) =>
      l === 'de'
        ? `V = V₀ · T : T₀ mit T in Kelvin = ${n(V0)}${NB}L · ${n(tc + 273.15)}${NB}K : 293,15${NB}K ≈ ${n(V, 2)}${NB}L`
        : `V = V₀ · T / T₀ with T in kelvin = ${n(V0)}${NB}L · ${n(tc + 273.15)}${NB}K / 293.15${NB}K ≈ ${n(V, 2)}${NB}L`,
    ),
    ['rubber', 'balloon'],
    { type: 'cylinder', volume: `V₀ = ${V0}${NB}L`, temp: `20${NB}°C → ${de(tc)}${NB}°C` },
    0.01,
  );
}

function overflowTask(r: Rand): Body {
  const V = pick([1, 2, 5, 10], r);
  const dT = pick([20, 30, 40], r);
  const x = overflow(GAMMA_LIQ.ethanol, ALPHA.glass, V, dT);
  return num(
    both((l, n) =>
      l === 'de'
        ? `Ein Glasgefäß ist randvoll mit ${n(V)}${NB}L Ethanol. Beides wird um ${n(dT)}${NB}K erwärmt. Wie viele Milliliter laufen über? (Ethanol: γ = 1,1 · 10⁻³${NB}1/K; Glas: α${NB}=${NB}${alphaText('glass', n)})`
        : `A glass vessel is filled to the brim with ${n(V)}${NB}L of ethanol. Both are heated by ${n(dT)}${NB}K. How many millilitres overflow? (ethanol: γ = 1.1 · 10⁻³${NB}1/K; glass: α${NB}=${NB}${alphaText('glass', n)})`,
    ),
    x,
    'mL',
    both((l, n) =>
      l === 'de'
        ? `Auch das Gefäß wird größer (γ_Glas ≈ 3α ≈ 0,026 · 10⁻³${NB}1/K). ΔV = (1,1 − 0,026) · 10⁻³${NB}1/K · ${n(V)}${NB}L · ${n(dT)}${NB}K ≈ ${n(x, 1)}${NB}mL`
        : `The vessel grows too (γ_glass ≈ 3α ≈ 0.026 · 10⁻³${NB}1/K). ΔV = (1.1 − 0.026) · 10⁻³${NB}1/K · ${n(V)}${NB}L · ${n(dT)}${NB}K ≈ ${n(x, 1)}${NB}mL`,
    ),
    ['tank', 'heating'],
    { type: 'flask', volume: `${V}${NB}L`, dT: `ΔT = ${dT}${NB}K` },
    0.03,
  );
}

function balloonTask(r: Rand): Body {
  const tin = pick([80, 100, 120], r);
  const tout = pick([0, 10, 20], r);
  const V = pick([1, 2, 5], r);
  const rin = round(airDensity(tin), 3);
  const rout = round(airDensity(tout), 3);
  const grams = round((rout - rin) * V * 1000, 0);
  // Dichten immer mit drei Nachkommastellen (1,000 statt 1)
  const f3 = (x: number, lang: 'de' | 'en') => (lang === 'de' ? x.toFixed(3).replace('.', ',') : x.toFixed(3));
  return num(
    both((l, n) =>
      l === 'de'
        ? `Wie viel Gramm kann die Auftriebskraft von ${n(V)}${NB}m³ Luft mit ${n(tin)}${NB}°C in ${n(tout)}${NB}°C kalter Umgebung tragen (Hülle nicht mitgerechnet)? Luftdichte außen ${f3(rout, l)}${NB}kg/m³, innen ${f3(rin, l)}${NB}kg/m³.`
        : `How many grams can the lift of ${n(V)}${NB}m³ of air at ${n(tin)}${NB}°C carry in surroundings at ${n(tout)}${NB}°C (envelope not counted)? Air density outside ${f3(rout, l)}${NB}kg/m³, inside ${f3(rin, l)}${NB}kg/m³.`,
    ),
    grams,
    'g',
    both((l, n) => `m = (${f3(rout, l)} − ${f3(rin, l)})${NB}kg/m³ · ${n(V)}${NB}m³ = ${n(grams, 0)}${NB}g`),
    ['balloon', 'rubber'],
    { type: 'balloon', inside: `${tin}${NB}°C`, outside: `${tout}${NB}°C` },
    0.03,
  );
}

function iceTask(r: Rand): Body {
  const L = pick([0.5, 1, 1.5, 2, 3], r);
  const V = L * ICE_EXPANSION;
  return num(
    both((l, n) =>
      l === 'de'
        ? `${n(L)}${NB}L Wasser gefrieren. Wie viele Liter Eis entstehen? (Wasser 1000${NB}kg/m³, Eis 916,7${NB}kg/m³)`
        : `${n(L)}${NB}L of water freeze. How many litres of ice are formed? (water 1000${NB}kg/m³, ice 916.7${NB}kg/m³)`,
    ),
    V,
    'L',
    both((l, n) =>
      l === 'de'
        ? `Die Masse bleibt gleich: V = ${n(L)}${NB}L · 1000 : 916,7 ≈ ${n(V, 2)}${NB}L, also rund 9${NB}% mehr.`
        : `The mass stays the same: V = ${n(L)}${NB}L · 1000 / 916.7 ≈ ${n(V, 2)}${NB}L, about 9${NB}% more.`,
    ),
    ['cube', 'burstPipe'],
    { type: 'ice', volume: `${de(L, 1)}${NB}L` },
    0.01,
  );
}

const BUILD: Record<TaskKind, (r: Rand) => Body> = {
  dL: dLTask,
  len: lenTask,
  L0: l0Task,
  particle: particleTask,
  gap: gapTask,
  hole: holeTask,
  gas: gasTask,
  anomaly: anomalyTask,
  overflow: overflowTask,
  bimetal: bimetalTask,
  balloon: balloonTask,
  ice: iceTask,
};

/** Übungsaufgabe Nummer n; die Arten wechseln reihum, Zahlen zufällig, aber fest je Nummer. */
export function makeTask(n: number): ExpansionTask {
  const m = Math.min(MAX_TASK, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = KINDS[(m - 1) % KINDS.length]!;
  return { kind, level: LEVELS[kind], ...BUILD[kind](rng(m * 211 + 5)) };
}

/** Liest eine Zahl mit Komma oder Punkt, eine nachgestellte Einheit wird ignoriert. */
export function parseAnswer(input: string): number | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace('−', '-')
    .replace(',', '.')
    .replace(/[a-zA-Z/²³°]+$/, '');
  if (!s || !/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return null;
  return Number(s);
}

export function checkTask(task: ExpansionTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
