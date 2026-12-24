/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { U_BYPASS } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface TaskPhoto {
  key: ImageKey;
  caption: Txt;
}

export type Sketch = 'iu' | 'energy' | 'series' | 'parallel' | 'light' | 'plug' | 'area' | 'angle' | 'resistor' | 'shade' | 'house';

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  unit?: string;
  solution: Txt;
  photos: TaskPhoto[];
  /** Skizze ohne Lösungswerte. */
  sketch: Sketch;
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
/** Feste Nachkommastellen (Nullen bleiben stehen). */
const fx = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits, fixed: true });
const nf = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits });
const photo = (key: ImageKey, de: string, en: string): TaskPhoto => ({ key, caption: txt(de, en) });
export const round2 = (x: number): number => Math.round((x + Number.EPSILON) * 100) / 100;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

interface Concept {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt, Txt];
  why: Txt;
}

function conceptBody(list: readonly Concept[], rand: Rand, round: number, photos: TaskPhoto[], sketch: Sketch): Body {
  const c = list[round % list.length]!;
  const options = shuffle([c.right, ...c.wrong], rand);
  return { question: c.q, options, answer: options.indexOf(c.right), solution: c.why, photos, sketch };
}

/* ---------------- Grundniveau ---------------- */

function powerTask(rand: Rand, round: number): Body {
  // Spannung und Stromstärke passen jeweils zu einem Modultyp.
  const [U, base] = pick([[3.4, 0.75], [3.6, 0.6], [17.5, 4], [30, 8], [34, 9], [36, 11]] as const, rand);
  const I = round2(base - (round % 2) * 0.1);
  const P = U * I;
  return {
    question: both((l) =>
      l === 'de'
        ? `Am Modul misst man im Betrieb U = ${fx(U, 1, l)} V und I = ${fx(I, 2, l)} A. Welche Leistung gibt es ab (in W)?`
        : `During operation a module shows U = ${fx(U, 1, l)} V and I = ${fx(I, 2, l)} A. What power does it deliver (in W)?`,
    ),
    answer: round2(P),
    unit: 'W',
    solution: both((l) => `P = U · I = ${fx(U, 1, l)} V · ${fx(I, 2, l)} A ${l === 'de' ? '≈' : '≈'} ${fx(P, 2, l)} W.`),
    photos: [photo('schulmodul', 'Modul mit Leitungen', 'module with leads'), photo('netzgeraet', 'Laborgerät', 'lab instrument'), photo('schieber', 'Last', 'load')],
    sketch: 'iu',
  };
}

const POINT_CONCEPTS: Concept[] = [
  {
    q: txt('Bei welcher Belastung gibt eine Solarzelle keine Leistung ab?', 'At which load does a solar cell deliver no power?'),
    right: txt('bei Kurzschluss und bei Leerlauf', 'at short circuit and at open circuit'),
    wrong: [txt('nur bei Kurzschluss, beim Leerlauf ist sie am größten', 'only at short circuit; at open circuit it is largest'), txt('nur bei Leerlauf, beim Kurzschluss ist sie am größten', 'only at open circuit; at short circuit it is largest'), txt('nie, solange Licht darauf fällt', 'never, as long as light falls on it')],
    why: txt('P = U · I: Beim Kurzschluss ist U = 0, beim Leerlauf ist I = 0.', 'P = U · I: at short circuit U = 0, at open circuit I = 0.'),
  },
  {
    q: txt('Die Zelle bekommt doppelt so viel Licht. Was passiert etwa?', 'The cell receives twice as much light. What happens, roughly?'),
    right: txt('Der Kurzschlussstrom verdoppelt sich, die Leerlaufspannung steigt nur wenig.', 'The short-circuit current doubles, the open-circuit voltage rises only a little.'),
    wrong: [txt('Die Leerlaufspannung verdoppelt sich, der Strom steigt nur wenig.', 'The open-circuit voltage doubles, the current rises only a little.'), txt('Spannung und Strom verdoppeln sich beide.', 'Both voltage and current double.'), txt('Nichts ändert sich, nur die Fläche zählt.', 'Nothing changes; only the area counts.')],
    why: txt('Doppelt so viele Photonen erzeugen doppelt so viele Ladungsträger (Strom). Die Spannung wächst nur mit dem Logarithmus des Lichts.', 'Twice as many photons create twice as many carriers (current). The voltage grows only with the logarithm of the light.'),
  },
  {
    q: txt('Ein Solarmodul heizt sich in der Sonne von 25 °C auf 60 °C auf. Was ist richtig?', 'A solar module heats up from 25 °C to 60 °C in the sun. What is right?'),
    right: txt('Die Spannung sinkt, die größte Leistung wird kleiner.', 'The voltage drops and the maximum power gets smaller.'),
    wrong: [txt('Wärme erhöht die Leistung, weil die Elektronen beweglicher werden.', 'Heat raises the power because electrons move more easily.'), txt('Die Spannung steigt stark, der Strom fällt.', 'The voltage rises strongly, the current falls.'), txt('Die Temperatur ist ohne Einfluss.', 'Temperature has no influence.')],
    why: txt('Die Leerlaufspannung sinkt um etwa 2 mV je Kelvin und Zelle, der Strom ändert sich kaum.', 'The open-circuit voltage falls by about 2 mV per kelvin and cell; the current hardly changes.'),
  },
];
const pointTask = (rand: Rand, round: number): Body => conceptBody(POINT_CONCEPTS, rand, round, [photo('zelle', 'Solarzelle', 'solar cell'), photo('sonne', 'Licht', 'light'), photo('thermometer', 'Temperatur', 'temperature')], 'iu');

function energyTask(rand: Rand, round: number): Body {
  const kind = round % 2;
  const P = kind === 0 ? pick([300, 400, 450, 600, 800] as const, rand) : pick([2, 3, 4, 5] as const, rand);
  const t = pick([2, 3, 4, 5, 6] as const, rand);
  const E = (P * t) / (kind === 0 ? 1000 : 1);
  const unit = kind === 0 ? 'kWh' : 'Wh';
  return {
    question: both((l) =>
      kind === 0
        ? l === 'de'
          ? `Eine Anlage liefert über ${t} Stunden gleichmäßig ${P} W. Wie viel Energie ist das in kWh?`
          : `A system delivers a steady ${P} W for ${t} hours. How much energy is that in kWh?`
        : l === 'de'
          ? `Ein kleines Modul liefert über ${t} Stunden gleichmäßig ${P} W. Wie viel Energie ist das in Wh?`
          : `A small module delivers a steady ${P} W for ${t} hours. How much energy is that in Wh?`,
    ),
    answer: round2(E),
    unit,
    solution: both((l) =>
      kind === 0
        ? `E = P · t = ${P} W · ${t} h = ${nf(P * t, 0, l)} Wh = ${nf(E, 2, l)} kWh.`
        : `E = P · t = ${P} W · ${t} h = ${nf(E, 2, l)} Wh.`,
    ),
    photos: [photo('balkon', 'Balkonkraftwerk', 'balcony system'), photo('zaehler', 'Stromzähler', 'electricity meter'), photo('powerbank', 'Solar-Powerbank', 'solar power bank')],
    sketch: 'energy',
  };
}

function circuitTask(rand: Rand, round: number): Body {
  const series = round % 2 === 0;
  const n = pick([2, 3, 4, 5] as const, rand);
  const [U, I] = pick([[4, 0.8], [18, 5], [37, 11], [41, 12]] as const, rand);
  const answer = series ? n * U : n * I;
  return {
    question: both((l) =>
      l === 'de'
        ? `${n} gleiche Module mit U_L = ${U} V und I_K = ${nf(I, 1, l)} A werden ${series ? 'in Reihe' : 'parallel'} geschaltet. Wie groß ist ${series ? 'die Leerlaufspannung' : 'der Kurzschlussstrom'} der Anordnung (in ${series ? 'V' : 'A'})?`
        : `${n} identical modules with U_oc = ${U} V and I_sc = ${nf(I, 1, l)} A are connected ${series ? 'in series' : 'in parallel'}. What is the ${series ? 'open-circuit voltage' : 'short-circuit current'} of the arrangement (in ${series ? 'V' : 'A'})?`,
    ),
    answer: round2(answer),
    unit: series ? 'V' : 'A',
    solution: both((l) =>
      l === 'de'
        ? `${series ? 'In Reihe addieren sich die Spannungen' : 'Parallel addieren sich die Ströme'}: ${n} · ${series ? `${U} V` : `${nf(I, 1, l)} A`} = ${nf(answer, 1, l)} ${series ? 'V' : 'A'}.`
        : `${series ? 'In series the voltages add' : 'In parallel the currents add'}: ${n} · ${series ? `${U} V` : `${nf(I, 1, l)} A`} = ${nf(answer, 1, l)} ${series ? 'V' : 'A'}.`,
    ),
    photos: [photo('panel', 'Module', 'modules'), photo('batterie', 'wie Batterien', 'like batteries'), photo('dose', 'Anschlussdose', 'junction box')],
    sketch: series ? 'series' : 'parallel',
  };
}

function lightTask(rand: Rand, round: number): Body {
  const I0 = pick([0.8, 2, 4, 8, 12] as const, rand);
  const G = pick([200, 300, 400, 500, 600, 700, 800] as const, rand) + (round % 2) * 50;
  const I = (I0 * G) / 1000;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Modul hat bei 1000 W/m² den Kurzschlussstrom I_K = ${nf(I0, 1, l)} A. Wie groß ist er bei ${G} W/m² (in A, gleiche Temperatur)?`
        : `A module has the short-circuit current I_sc = ${nf(I0, 1, l)} A at 1000 W/m². How large is it at ${G} W/m² (in A, same temperature)?`,
    ),
    answer: round2(I),
    unit: 'A',
    solution: both((l) => (l === 'de' ? `Der Kurzschlussstrom ist proportional zur Bestrahlungsstärke: ${nf(I0, 1, l)} A · ${G}/1000 = ${nf(I, 2, l)} A.` : `The short-circuit current is proportional to the irradiance: ${nf(I0, 1, l)} A · ${G}/1000 = ${nf(I, 2, l)} A.`)),
    photos: [photo('sonne', 'Licht der Sonne', 'sunlight'), photo('wolken', 'Wolken', 'clouds'), photo('halogen', 'Lampe im Versuch', 'lamp in the lab')],
    sketch: 'light',
  };
}

const TERM_CONCEPTS: Concept[] = [
  {
    q: txt('Was bedeutet die Angabe „5 kWp“ auf dem Angebot einer Anlage?', 'What does “5 kWp” mean for a solar system?'),
    right: txt('die Leistung bei Normbedingungen (1000 W/m², 25 °C)', 'the power under standard conditions (1000 W/m², 25 °C)'),
    wrong: [txt('die Energie, die sie im Jahr erzeugt', 'the energy it produces in a year'), txt('die Leistung, die sie auch nachts liefert', 'the power it delivers even at night'), txt('die Energie, die in einen Speicher passt', 'the energy that fits into a battery')],
    why: txt('kWp ist eine Leistung. Energie misst man in kWh.', 'kWp is a power. Energy is measured in kWh.'),
  },
  {
    q: txt('Welcher Versuch mit Solarzellen ist sicher?', 'Which experiment with solar cells is safe?'),
    right: txt('ein kleines Schulmodul mit Kleinspannung auf dem Tisch ausmessen', 'measuring a small school module with extra-low voltage on the bench'),
    wrong: [txt('auf das Dach steigen und an einer Anlage messen', 'climbing onto the roof to measure a system'), txt('zehn Dachmodule selbst in Reihe stecken und messen', 'plugging ten roof modules in series and measuring'), txt('zum Prüfen lange in die Sonne sehen', 'looking into the sun for a long time to check')],
    why: txt('Kleinspannung ist ungefährlich. Viele Module in Reihe ergeben gefährliche Gleichspannung, Dächer nur mit Fachkraft, nie in die Sonne schauen.', 'Extra-low voltage is harmless. Many modules in series give dangerous DC, roofs only with professionals, never look into the sun.'),
  },
  {
    q: txt('Was unterscheidet Leistung von Energie?', 'What distinguishes power from energy?'),
    right: txt('Leistung ist Energie je Zeit; Energie = Leistung · Zeit.', 'Power is energy per time; energy = power · time.'),
    wrong: [txt('Beide sind dasselbe, nur mit anderer Einheit.', 'Both are the same with a different unit.'), txt('Energie ist Leistung je Zeit.', 'Energy is power per time.'), txt('Leistung wird in kWh gemessen.', 'Power is measured in kWh.')],
    why: txt('Ein Watt ist ein Joule je Sekunde. Eine Kilowattstunde ist eine Energie.', 'One watt is one joule per second. A kilowatt-hour is an energy.'),
  },
];
const termTask = (rand: Rand, round: number): Body => conceptBody(TERM_CONCEPTS, rand, round, [photo('dach', 'Dachanlage', 'roof system'), photo('speicher', 'Speicher', 'battery storage'), photo('mast', 'Netz', 'grid')], 'plug');

/* ---------------- Erhöhtes Niveau ---------------- */

function fillTask(rand: Rand, round: number): Body {
  if (round % 2 === 1) {
    const P = pick([300, 350, 400, 420] as const, rand);
    const a = pick([0.3, 0.35, 0.4] as const, rand);
    const T = pick([45, 50, 55, 60, 65] as const, rand);
    const r = P * (1 - (a * (T - 25)) / 100);
    return {
      question: both((l) =>
        l === 'de'
          ? `Ein Modul leistet bei 25 °C ${P} W. Seine Leistung sinkt je Kelvin um ${fx(a, 2, l)} %. Wie groß ist sie bei ${T} °C (in W, gleiches Licht)?`
          : `A module delivers ${P} W at 25 °C. Its power falls by ${fx(a, 2, l)} % per kelvin. How large is it at ${T} °C (in W, same light)?`,
      ),
      answer: round2(r),
      unit: 'W',
      solution: both((l) => `ΔT = ${T - 25} K, ${l === 'de' ? 'Verlust' : 'loss'} ${T - 25} · ${fx(a, 2, l)} % = ${fx(a * (T - 25), 2, l)} %. P = ${P} W · (1 − ${nf((a * (T - 25)) / 100, 4, l)}) ≈ ${fx(r, 2, l)} W.`),
      photos: [photo('thermometer', 'Temperatur', 'temperature'), photo('dach', 'warmes Dach', 'warm roof'), photo('sonne', 'Sonne', 'sun')],
      sketch: 'iu',
    };
  }
  const [Uoc, Isc] = pick([[4.0, 0.8], [4.1, 0.8], [40, 10], [41, 12]] as const, rand);
  const Um = round2(Uoc * pick([0.82, 0.85, 0.88] as const, rand));
  const Im = round2(Isc * pick([0.9, 0.93, 0.95] as const, rand));
  const ff = (Um * Im) / (Uoc * Isc);
  return {
    question: both((l) =>
      l === 'de'
        ? `U_L = ${fx(Uoc, 1, l)} V, I_K = ${fx(Isc, 1, l)} A, im Punkt größter Leistung U = ${fx(Um, 2, l)} V und I = ${fx(Im, 2, l)} A. Berechne den Füllfaktor (als Dezimalzahl).`
        : `U_oc = ${fx(Uoc, 1, l)} V, I_sc = ${fx(Isc, 1, l)} A, at the maximum power point U = ${fx(Um, 2, l)} V and I = ${fx(Im, 2, l)} A. Calculate the fill factor (as a decimal).`,
    ),
    answer: round2(ff),
    solution: both((l) => `FF = (U · I) / (${l === 'de' ? 'U_L · I_K' : 'U_oc · I_sc'}) = (${fx(Um, 2, l)} V · ${fx(Im, 2, l)} A) / (${fx(Uoc, 1, l)} V · ${fx(Isc, 1, l)} A) ≈ ${fx(ff, 2, l)}.`),
    photos: [photo('zelle', 'Zelle', 'cell'), photo('wafer', 'Siliciumscheibe', 'silicon wafer'), photo('netzgeraet', 'Laborgerät', 'lab instrument')],
    sketch: 'iu',
  };
}

function efficiencyTask(rand: Rand, round: number): Body {
  const A = pick([0.5, 1.6, 1.8, 2.0] as const, rand);
  const G = pick([600, 800, 1000] as const, rand);
  const eta = pick([0.17, 0.19, 0.2, 0.21, 0.22] as const, rand) + (round % 2) * 0.005;
  const P = Math.round(eta * G * A);
  const got = (P / (G * A)) * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Modul mit A = ${fx(A, 1, l)} m² liefert bei ${G} W/m² die Leistung ${P} W. Wie groß ist sein Wirkungsgrad (in %)?`
        : `A module of area A = ${fx(A, 1, l)} m² delivers ${P} W at ${G} W/m². What is its efficiency (in %)?`,
    ),
    answer: round2(got),
    unit: '%',
    solution: both((l) => `η = P / (E · A) = ${P} W / (${G} W/m² · ${fx(A, 1, l)} m²) ≈ ${fx(got, 2, l)} %.`),
    photos: [photo('panel', 'Modulfeld', 'module field'), photo('wafer', 'Silicium', 'silicon'), photo('sonne', 'Sonne', 'sun')],
    sketch: 'area',
  };
}

function cosineTask(rand: Rand, round: number): Body {
  const E = pick([700, 800, 850, 900, 950] as const, rand);
  const th = pick([25, 30, 40, 45, 50, 60, 70] as const, rand) + (round % 2) * 3;
  const r = E * Math.cos((th * Math.PI) / 180);
  return {
    question: both((l) =>
      l === 'de'
        ? `Direktes Sonnenlicht hat senkrecht zu den Strahlen ${E} W/m². Der Einfallswinkel gegen die Modulsenkrechte ist ${th}°. Wie viel direktes Licht trifft das Modul (in W/m²)?`
        : `Direct sunlight has ${E} W/m² perpendicular to the rays. The angle of incidence to the module normal is ${th}°. How much direct light hits the module (in W/m²)?`,
    ),
    answer: round2(r),
    unit: 'W/m²',
    solution: both((l) => (l === 'de' ? `E = ${E} W/m² · cos ${th}° ≈ ${fx(r, 1, l)} W/m². Das gilt nur für direktes Licht; diffuses Licht kommt dazu.` : `E = ${E} W/m² · cos ${th}° ≈ ${fx(r, 1, l)} W/m². This holds only for direct light; diffuse light adds to it.`)),
    photos: [photo('neigung', 'Neigungsmesser', 'inclinometer'), photo('dach', 'schräges Dach', 'sloping roof'), photo('satellit', 'Solarflügel', 'solar wings')],
    sketch: 'angle',
  };
}

function resistanceTask(rand: Rand, round: number): Body {
  const [U, base] = pick([[3.4, 0.75], [3.6, 0.72], [17, 4.5], [34, 9.6], [36, 11.5]] as const, rand);
  const I = round2(base - (round % 2) * 0.1);
  const R = U / I;
  return {
    question: both((l) =>
      l === 'de'
        ? `Der Punkt größter Leistung liegt bei U = ${fx(U, 1, l)} V und I = ${fx(I, 2, l)} A. Welcher Lastwiderstand stellt diesen Punkt ein (in Ω)?`
        : `The maximum power point is at U = ${fx(U, 1, l)} V and I = ${fx(I, 2, l)} A. Which load resistance sets this point (in Ω)?`,
    ),
    answer: round2(R),
    unit: 'Ω',
    solution: both((l) => `R = U / I = ${fx(U, 1, l)} V / ${fx(I, 2, l)} A ≈ ${fx(R, 2, l)} Ω.`),
    photos: [photo('schieber', 'Schiebewiderstand', 'rheostat'), photo('widerstand', 'Widerstand', 'resistor'), photo('motor', 'Verbraucher', 'consumer')],
    sketch: 'resistor',
  };
}

function shadeTask(rand: Rand, round: number): Body {
  if (round % 2 === 1) return conceptBody(SHADE_CONCEPTS, rand, (round - 1) / 2, [photo('laub', 'Blatt auf dem Modul', 'leaf on module'), photo('schornstein', 'Schornstein', 'chimney'), photo('dose', 'Anschlussdose', 'junction box')], 'shade');
  const n = pick([6, 9, 12] as const, rand);
  const k = pick([1, 2, 3] as const, rand);
  const Ug = pick([10, 11, 12] as const, rand);
  const U = (n - k) * Ug - k * U_BYPASS;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Strang hat ${n} Zellgruppen zu je ${Ug} V. ${k === 1 ? '1 Gruppe ist' : `${k} Gruppen sind`} verschattet und wird von ihrer Bypassdiode überbrückt (Spannungsabfall je ${fx(U_BYPASS, 1, l)} V). Welche Spannung bleibt am Strang (in V)?`
        : `A string has ${n} cell groups of ${Ug} V each. ${k === 1 ? '1 group is' : `${k} groups are`} shaded and bypassed by their diode (voltage drop ${fx(U_BYPASS, 1, l)} V each). What voltage remains across the string (in V)?`,
    ),
    answer: round2(U),
    unit: 'V',
    solution: both((l) => `U = (${n} − ${k}) · ${Ug} V − ${k} · ${fx(U_BYPASS, 1, l)} V = ${fx(U, 1, l)} V.`),
    photos: [photo('laub', 'Blatt auf dem Modul', 'leaf on module'), photo('schornstein', 'Schornstein', 'chimney'), photo('dose', 'Anschlussdose', 'junction box')],
    sketch: 'shade',
  };
}

const SHADE_CONCEPTS: Concept[] = [
  {
    q: txt('Ein Modul in einem Strang aus Reihenschaltung wird stark verschattet, Bypassdioden gibt es nicht. Was ist richtig?', 'One module in a series string is heavily shaded and there are no bypass diodes. What is right?'),
    right: txt('Es begrenzt den Strom des ganzen Strangs.', 'It limits the current of the whole string.'),
    wrong: [txt('Nur dieses Modul liefert weniger, die anderen sind nicht betroffen.', 'Only that module delivers less; the others are unaffected.'), txt('Die anderen gleichen den fehlenden Strom aus.', 'The others make up for the missing current.'), txt('Die Spannung wird dabei zum Stromausgleich unendlich groß.', 'The voltage becomes infinite to balance the current.')],
    why: txt('In Reihe fließt überall derselbe Strom. Die schwächste Stelle bestimmt ihn.', 'In series the same current flows everywhere. The weakest part sets it.'),
  },
  {
    q: txt('Wozu dient eine Bypassdiode?', 'What is a bypass diode for?'),
    right: txt('Sie überbrückt eine verschattete Zellgruppe, sodass der Strom vorbeifließen kann.', 'It bypasses a shaded cell group so the current can flow past it.'),
    wrong: [txt('Sie erhöht die Spannung der verschatteten Gruppe.', 'It raises the voltage of the shaded group.'), txt('Sie speichert Energie für die Nacht.', 'It stores energy for the night.'), txt('Sie macht aus Gleichstrom Wechselstrom.', 'It turns DC into AC.')],
    why: txt('Die Diode leitet, wenn die Gruppe den Strom nicht liefern kann; sie kostet dabei etwa 0,5 V.', 'The diode conducts when the group cannot deliver the current, at the cost of about 0.5 V.'),
  },
  {
    q: txt('Warum hat die Leistungskurve bei Teilschatten mit Bypassdioden oft zwei Maxima?', 'Why does the power curve often have two maxima under partial shade with bypass diodes?'),
    right: txt('Mit kleinem Strom arbeiten alle Gruppen, mit großem Strom sind die verschatteten überbrückt.', 'At small current all groups work; at large current the shaded ones are bypassed.'),
    wrong: [txt('Weil die Sonne zweimal scheint.', 'Because the sun shines twice.'), txt('Weil die Diode den Strom umkehrt.', 'Because the diode reverses the current.'), txt('Weil der Wirkungsgrad negativ wird.', 'Because the efficiency becomes negative.')],
    why: txt('Beide Betriebsarten haben ihren eigenen besten Punkt. Ein guter Regler sucht den höheren.', 'Both regimes have their own best point. A good controller looks for the higher one.'),
  },
];

function balanceTask(rand: Rand, round: number): Body {
  const P = pick([600, 700, 800] as const, rand) + (round % 3) * 50;
  const F = pick([120, 160, 200, 240] as const, rand);
  const C = pick([2500, 3000, 3500, 4000] as const, rand);
  const used = P - F;
  const autark = round % 2 === 1;
  const value = (used / (autark ? C : P)) * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Anlage ohne Speicher erzeugt ${P} kWh im Jahr, davon werden ${F} kWh eingespeist. Der Haushalt braucht ${nf(C, 0, l)} kWh. Wie groß ist ${autark ? 'der Autarkiegrad' : 'die Eigenverbrauchsquote'} (in %)?`
        : `A system without battery produces ${P} kWh a year, of which ${F} kWh are fed into the grid. The household needs ${nf(C, 0, l)} kWh. What is the ${autark ? 'self-sufficiency' : 'self-consumption share'} (in %)?`,
    ),
    answer: round2(value),
    unit: '%',
    solution: both((l) =>
      l === 'de'
        ? `Selbst genutzt: ${P} − ${F} = ${used} kWh. ${autark ? `Autarkiegrad = ${used} / ${nf(C, 0, l)}` : `Eigenverbrauchsquote = ${used} / ${P}`} ≈ ${fx(value, 1, l)} %.`
        : `Used in the house: ${P} − ${F} = ${used} kWh. ${autark ? `Self-sufficiency = ${used} / ${nf(C, 0, l)}` : `Self-consumption share = ${used} / ${P}`} ≈ ${fx(value, 1, l)} %.`,
    ),
    photos: [photo('zaehler', 'Stromzähler', 'electricity meter'), photo('haus', 'Haushalt', 'household'), photo('balkon', 'Balkonkraftwerk', 'balcony system')],
    sketch: 'house',
  };
}

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [powerTask, pointTask, energyTask, circuitTask, lightTask, termTask, fillTask, efficiencyTask, cosineTask, resistanceTask, shadeTask, balanceTask];
export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 101);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s
    .replace(/\s/g, '')
    .replace(/(W\/m²|kWh|Wh|W|V|A|Ω|%)$/, '')
    .replace(',', '.')
    .replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const tolerance = Math.max(0.005, Math.abs(task.answer) * 0.005);
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}

