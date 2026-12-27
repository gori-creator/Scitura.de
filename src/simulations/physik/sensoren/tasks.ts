/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { divider, GAUGE_K, parallel, upperFromOutput } from './model';
import type { Symbol } from './circuit';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;
/** Schallgeschwindigkeit, mit der die Aufgaben rechnen (etwa 20 °C). */
export const TASK_SOUND = 343;

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface TaskPhoto {
  key: ImageKey;
  caption: Txt;
}

export type Sketch = 'chain' | 'sensor' | 'symbols' | 'divider' | 'loaded' | 'echo' | 'threshold' | 'gauge' | 'calib' | 'display';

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
  /** Reihenfolge der Schaltzeichen A bis D (nur bei der Zeichenaufgabe). */
  symbols?: Symbol[];
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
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
  photos: TaskPhoto[];
  sketch: Sketch;
}

function conceptBody(list: readonly Concept[], rand: Rand, round: number): Body {
  const c = list[round % list.length]!;
  const options = shuffle([c.right, ...c.wrong], rand);
  return { question: c.q, options, answer: options.indexOf(c.right), solution: c.why, photos: c.photos, sketch: c.sketch };
}

/* ---------------- Grundniveau ---------------- */

const CHAIN: Concept[] = [
  {
    q: txt('Eine Straßenlaterne geht bei Dunkelheit von selbst an. Welches Teil ist der Sensor?', 'A street lamp switches itself on in the dark. Which part is the sensor?'),
    right: txt('das lichtempfindliche Bauteil', 'the light-sensitive component'),
    wrong: [txt('die Lampe', 'the lamp'), txt('der Mast', 'the pole'), txt('die Stromleitung', 'the power cable')],
    why: txt('Der Sensor wandelt die Helligkeit in ein elektrisches Signal um. Die Lampe ist die Ausgabe (der Aktor).', 'The sensor converts brightness into an electrical signal. The lamp is the output (the actuator).'),
    photos: [photo('laterne', 'Straßenlaterne', 'street lamp'), photo('haengelampe', 'Lampe', 'lamp'), photo('sonne', 'Sonne', 'Sun')],
    sketch: 'chain',
  },
  {
    q: txt('Was macht ein Sensor in einer Messkette?', 'What does a sensor do in a measuring chain?'),
    right: txt('Er wandelt eine physikalische Größe in ein Signal um.', 'It converts a physical quantity into a signal.'),
    wrong: [txt('Er entscheidet selbst, ob die Heizung angeht.', 'It decides itself whether the heating switches on.'), txt('Er erzeugt die Wärme im Zimmer.', 'It produces the heat in the room.'), txt('Er speichert alle Messwerte für immer.', 'It stores all readings forever.')],
    why: txt('Entschieden wird in der Auswertung, geschaltet im Ausgang. Der Sensor liefert nur das Signal.', 'The decision is made in the processing, the switching in the output. The sensor only delivers the signal.'),
    photos: [photo('thermostat', 'Thermostat', 'thermostat'), photo('heizung', 'Heizung', 'heating'), photo('thermometer', 'Thermometer', 'thermometer')],
    sketch: 'chain',
  },
  {
    q: txt('Welches der genannten Teile ist kein Sensor, sondern ein Aktor (Ausgabe)?', 'Which of these parts is not a sensor but an actuator (output)?'),
    right: txt('der Motor des Lüfters', 'the fan motor'),
    wrong: [txt('der Heißleiter', 'the thermistor'), txt('der Fotowiderstand', 'the photoresistor'), txt('der Reedkontakt', 'the reed switch')],
    why: txt('Ein Aktor wandelt ein elektrisches Signal in eine Wirkung um, hier in eine Drehung.', 'An actuator turns an electrical signal into an effect, here into rotation.'),
    photos: [photo('motor', 'Motor', 'motor'), photo('klingel', 'Klingel', 'bell'), photo('heizluefter', 'Heizlüfter', 'fan heater')],
    sketch: 'chain',
  },
];

const BEHAVIOUR: Concept[] = [
  {
    q: txt('Ein Heißleiter (NTC) wird wärmer. Was passiert mit seinem Widerstand?', 'A thermistor (NTC) gets warmer. What happens to its resistance?'),
    right: txt('Er sinkt.', 'It falls.'),
    wrong: [txt('Er steigt.', 'It rises.'), txt('Er bleibt gleich.', 'It stays the same.'), txt('Er wird sofort null.', 'It immediately becomes zero.')],
    why: txt('Im Halbleiter werden bei Wärme mehr Ladungsträger beweglich, der Widerstand sinkt.', 'In the semiconductor, warmth frees more charge carriers, so the resistance falls.'),
    photos: [photo('ntc', 'Heißleiter', 'thermistor'), photo('wasserkocher', 'Wasserkocher', 'kettle'), photo('fieber', 'Fieberthermometer', 'fever thermometer')],
    sketch: 'sensor',
  },
  {
    q: txt('Du deckst einen Fotowiderstand mit der Hand ab. Was passiert mit seinem Widerstand?', 'You cover a photoresistor with your hand. What happens to its resistance?'),
    right: txt('Er steigt deutlich.', 'It rises strongly.'),
    wrong: [txt('Er sinkt deutlich.', 'It falls strongly.'), txt('Er bleibt gleich.', 'It stays the same.'), txt('Er wechselt nur sein Vorzeichen.', 'It only changes its sign.')],
    why: txt('Licht macht im Halbleiter Ladungsträger beweglich. Ohne Licht sind es weniger, der Widerstand steigt.', 'Light frees charge carriers in the semiconductor. Without light there are fewer and the resistance rises.'),
    photos: [photo('ldr', 'Fotowiderstand', 'photoresistor'), photo('gartenleuchte', 'Gartenleuchte', 'garden light'), photo('mond', 'Mond', 'Moon')],
    sketch: 'sensor',
  },
  {
    q: txt('Ein Platinfühler PT100 wird von 0 °C auf 100 °C erwärmt. Was passiert mit seinem Widerstand?', 'A platinum probe PT100 is heated from 0 °C to 100 °C. What happens to its resistance?'),
    right: txt('Er steigt fast gleichmäßig.', 'It rises almost uniformly.'),
    wrong: [txt('Er fällt stark und gekrümmt.', 'It falls strongly in a curve.'), txt('Er bleibt bei 100 Ω.', 'It stays at 100 Ω.'), txt('Er springt bei 50 °C auf den doppelten Wert.', 'It jumps to twice the value at 50 °C.')],
    why: txt('Bei Metallen steigt der Widerstand mit der Temperatur. PT100: 100 Ω bei 0 °C, rund 138,5 Ω bei 100 °C.', 'In metals resistance rises with temperature. PT100: 100 Ω at 0 °C, about 138.5 Ω at 100 °C.'),
    photos: [photo('pt100', 'Platinfühler', 'platinum probe'), photo('buegeleisen', 'Bügeleisen', 'iron'), photo('heizplatte', 'Heizplatte', 'hot plate')],
    sketch: 'sensor',
  },
];

const SYMBOL_NAMES: Record<'fest' | 'ntc' | 'ptc' | 'ldr', Txt> = {
  ntc: txt('einen Heißleiter (NTC)', 'a thermistor (NTC)'),
  ptc: txt('einen Kaltleiter (PTC)', 'a PTC thermistor'),
  ldr: txt('einen Fotowiderstand (LDR)', 'a photoresistor (LDR)'),
  fest: txt('einen Festwiderstand', 'a fixed resistor'),
};
const SYMBOL_WHY: Record<'fest' | 'ntc' | 'ptc' | 'ldr', Txt> = {
  ntc: txt('Heißleiter: Rechteck mit Schrägstrich, ϑ und zwei Pfeilen in entgegengesetzte Richtungen.', 'Thermistor: rectangle with a slanted line, ϑ and two arrows in opposite directions.'),
  ptc: txt('Kaltleiter: wie beim Heißleiter, aber beide Pfeile zeigen in dieselbe Richtung.', 'PTC: like the thermistor, but both arrows point the same way.'),
  ldr: txt('Fotowiderstand: Rechteck mit zwei Pfeilen, die von außen darauf zeigen (einfallendes Licht).', 'Photoresistor: rectangle with two arrows pointing at it from outside (incoming light).'),
  fest: txt('Festwiderstand: nur ein Rechteck.', 'Fixed resistor: just a rectangle.'),
};

function symbolTask(rand: Rand, round: number): Body {
  const kinds = ['ntc', 'ptc', 'ldr', 'fest'] as const;
  const target = kinds[round % 4]!;
  const order = shuffle(kinds, rand);
  return {
    question: both((l) => (l === 'de' ? `Welches Schaltzeichen (A bis D) zeigt ${SYMBOL_NAMES[target].de}?` : `Which circuit symbol (A to D) shows ${SYMBOL_NAMES[target].en}?`)),
    options: ['A', 'B', 'C', 'D'].map((x) => txt(x, x)),
    answer: order.indexOf(target),
    solution: both((l) => `${'ABCD'[order.indexOf(target)]}: ${SYMBOL_WHY[target][l]}`),
    photos: [photo('steckbrett', 'Schaltung bauen', 'building a circuit'), photo('messgeraet', 'Messgerät', 'meter'), photo('lineal', 'sauber zeichnen', 'draw neatly')],
    sketch: 'symbols',
    symbols: order,
  };
}

function sumTask(rand: Rand): Body {
  const U = pick([3.3, 5, 9] as const, rand);
  const u1 = round2(U * (0.2 + rand() * 0.6));
  const u2 = round2(U - u1);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Spannungsteiler aus zwei Widerständen liegt an U = ${nf(U, 1, l)} V. Am oberen Widerstand misst man U₁ = ${fx(u1, 2, l)} V. Welche Spannung U₂ liegt am unteren (in V)?`
        : `A voltage divider of two resistors is connected to U = ${nf(U, 1, l)} V. You measure U₁ = ${fx(u1, 2, l)} V across the upper one. What is U₂ across the lower one (in V)?`,
    ),
    answer: u2,
    unit: 'V',
    solution: both((l) =>
      l === 'de'
        ? `In der Reihenschaltung addieren sich die Teilspannungen: U₂ = U − U₁ = ${nf(U, 1, l)} V − ${fx(u1, 2, l)} V = ${fx(u2, 2, l)} V.`
        : `In a series circuit the partial voltages add up: U₂ = U − U₁ = ${nf(U, 1, l)} V − ${fx(u1, 2, l)} V = ${fx(u2, 2, l)} V.`,
    ),
    photos: [photo('widerstand', 'Widerstand', 'resistor'), photo('steckbrett', 'Steckbrett', 'breadboard'), photo('messgeraet', 'Messgerät', 'meter')],
    sketch: 'divider',
  };
}

function echoTask(rand: Rand, round: number): Body {
  const ms = round2(2 + Math.floor(rand() * 40) * 0.4 + (round % 2) * 0.2);
  const d = round2((TASK_SOUND * (ms / 1000)) / 2);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Ultraschallsensor misst zwischen Aussenden und Echo t = ${fx(ms, 2, l)} ms. Rechne mit ${TASK_SOUND} m/s. Wie weit ist das Hindernis entfernt (in m)?`
        : `An ultrasonic sensor measures t = ${fx(ms, 2, l)} ms between pulse and echo. Use ${TASK_SOUND} m/s. How far away is the obstacle (in m)?`,
    ),
    answer: d,
    unit: 'm',
    solution: both((l) =>
      l === 'de'
        ? `Der Schall läuft hin und zurück, also d = c·t/2 = ${TASK_SOUND} m/s · ${fx(ms / 1000, 5, l)} s / 2 ≈ ${fx(d, 2, l)} m.`
        : `The sound travels there and back, so d = c·t/2 = ${TASK_SOUND} m/s · ${fx(ms / 1000, 5, l)} s / 2 ≈ ${fx(d, 2, l)} m.`,
    ),
    photos: [photo('ultraschall', 'Ultraschallmodul', 'ultrasonic module'), photo('parksensor', 'Parksensoren', 'parking sensors'), photo('fledermaus', 'Fledermaus', 'bat')],
    sketch: 'echo',
  };
}

function historyTask(rand: Rand, round: number): Body {
  const low = round2(1.8 + Math.floor(rand() * 6) * 0.1);
  const high = round2(low + 0.4 + Math.floor(rand() * 3) * 0.1);
  const mid = round2(low + (high - low) / 2);
  const mode = round % 4;
  const from = mode === 1 ? round2(low - 0.5) : round2(high + 0.5);
  const now = mode === 2 ? round2(low - 0.2) : mode === 3 ? round2(high + 0.2) : mid;
  const start = mode === 2 ? round2(high + 0.5) : mode === 3 ? round2(low - 0.5) : from;
  const on = mode === 1 || mode === 2;
  const options = [txt('Die Lampe ist an.', 'The lamp is on.'), txt('Die Lampe ist aus.', 'The lamp is off.'), txt('Die Lampe geht ständig an und aus.', 'The lamp keeps switching on and off.'), txt('Sie leuchtet mit halber Helligkeit.', 'It shines at half brightness.')];
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Dämmerungsschalter schaltet die Lampe ein, wenn U unter ${fx(low, 2, l)} V fällt, und aus, wenn U über ${fx(high, 2, l)} V steigt. Erst war U = ${fx(start, 2, l)} V, jetzt sind es ${fx(now, 2, l)} V. Wie steht die Lampe?`
        : `A dusk switch turns the lamp on when U falls below ${fx(low, 2, l)} V and off when U rises above ${fx(high, 2, l)} V. First U was ${fx(start, 2, l)} V, now it is ${fx(now, 2, l)} V. What is the lamp doing?`,
    ),
    options,
    answer: on ? 0 : 1,
    solution: both((l) =>
      l === 'de'
        ? mode < 2
          ? `${fx(now, 2, l)} V liegt zwischen den Schwellen. Dann bleibt der alte Zustand erhalten: ${on ? 'an' : 'aus'}. Die Lampe flattert dort nicht.`
          : `${fx(now, 2, l)} V liegt ${on ? 'unter der unteren' : 'über der oberen'} Schwelle, die Lampe ist ${on ? 'an' : 'aus'}.`
        : mode < 2
          ? `${fx(now, 2, l)} V lies between the thresholds, so the old state stays: ${on ? 'on' : 'off'}. The lamp does not chatter there.`
          : `${fx(now, 2, l)} V is ${on ? 'below the lower' : 'above the upper'} threshold, so the lamp is ${on ? 'on' : 'off'}.`,
    ),
    photos: [photo('laterne', 'Straßenlaterne', 'street lamp'), photo('haengelampe', 'Lampe', 'lamp'), photo('gartenleuchte', 'Gartenleuchte', 'garden light')],
    sketch: 'threshold',
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */

const R_VALUES = [1, 2.2, 3.3, 4.7, 6.8, 10, 15, 22, 33, 47] as const;

function dividerTask(rand: Rand, round: number): Body {
  const U = pick([5, 9] as const, rand);
  const r1 = pick(R_VALUES, rand);
  let r2 = pick(R_VALUES, rand);
  if (r2 === r1) r2 = R_VALUES[(R_VALUES.indexOf(r1 as 10) + 1 + (round % 3)) % R_VALUES.length]!;
  const u2 = round2(divider(U, r1, r2).u2);
  return {
    question: both((l) =>
      l === 'de'
        ? `Oben R₁ = ${nf(r1, 1, l)} kΩ, unten R₂ = ${nf(r2, 1, l)} kΩ, Quelle U = ${U} V, unbelastet. Wie groß ist die Spannung an R₂ (in V)?`
        : `Top R₁ = ${nf(r1, 1, l)} kΩ, bottom R₂ = ${nf(r2, 1, l)} kΩ, source U = ${U} V, no load. What is the voltage across R₂ (in V)?`,
    ),
    answer: u2,
    unit: 'V',
    solution: both((l) =>
      l === 'de'
        ? `U₂ = U · R₂/(R₁ + R₂) = ${U} V · ${nf(r2, 1, l)}/(${nf(r1, 1, l)} + ${nf(r2, 1, l)}) ≈ ${fx(u2, 2, l)} V.`
        : `U₂ = U · R₂/(R₁ + R₂) = ${U} V · ${nf(r2, 1, l)}/(${nf(r1, 1, l)} + ${nf(r2, 1, l)}) ≈ ${fx(u2, 2, l)} V.`,
    ),
    photos: [photo('widerstand', 'Widerstand', 'resistor'), photo('steckbrett', 'Steckbrett', 'breadboard'), photo('messgeraet', 'Messgerät', 'meter')],
    sketch: 'divider',
  };
}

function unknownTask(rand: Rand, round: number): Body {
  const U = 5;
  const r2 = pick([1, 2.2, 4.7, 10, 22] as const, rand);
  const u2 = round2(0.5 + Math.floor(rand() * 40) * 0.1 + (round % 2) * 0.05);
  const r1 = round2(upperFromOutput(U, u2, r2));
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Heißleiter liegt oben im Spannungsteiler an ${U} V, unten liegt ein Widerstand mit ${nf(r2, 1, l)} kΩ. An diesem misst man ${fx(u2, 2, l)} V. Wie groß ist der Widerstand des Heißleiters (in kΩ)?`
        : `A thermistor is the upper part of a voltage divider on ${U} V, the lower part is a ${nf(r2, 1, l)} kΩ resistor. You measure ${fx(u2, 2, l)} V across it. What is the resistance of the thermistor (in kΩ)?`,
    ),
    answer: r1,
    unit: 'kΩ',
    solution: both((l) =>
      l === 'de'
        ? `R₁ = R₂ · (U − U₂)/U₂ = ${nf(r2, 1, l)} kΩ · (5 − ${fx(u2, 2, l)})/${fx(u2, 2, l)} ≈ ${fx(r1, 2, l)} kΩ.`
        : `R₁ = R₂ · (U − U₂)/U₂ = ${nf(r2, 1, l)} kΩ · (5 − ${fx(u2, 2, l)})/${fx(u2, 2, l)} ≈ ${fx(r1, 2, l)} kΩ.`,
    ),
    photos: [photo('ntc', 'Heißleiter', 'thermistor'), photo('messgeraet', 'Messgerät', 'meter'), photo('thermometer', 'Thermometer', 'thermometer')],
    sketch: 'divider',
  };
}

function loadTask(rand: Rand): Body {
  const U = pick([5, 9] as const, rand);
  const r = pick([10, 22, 47] as const, rand);
  const rl = pick([10, 22, 47, 100] as const, rand);
  const rp = parallel(r, rl);
  const u2 = round2((U * rp) / (r + rp));
  return {
    question: both((l) =>
      l === 'de'
        ? `R₁ = R₂ = ${r} kΩ an U = ${U} V. Parallel zu R₂ hängt eine Last von ${rl} kΩ. Wie groß ist die Spannung an R₂ jetzt (in V)?`
        : `R₁ = R₂ = ${r} kΩ on U = ${U} V. A load of ${rl} kΩ is connected in parallel with R₂. What is the voltage across R₂ now (in V)?`,
    ),
    answer: u2,
    unit: 'V',
    solution: both((l) =>
      l === 'de'
        ? `Ersatzwiderstand unten: R₂ parallel R_L = ${r}·${rl}/(${r} + ${rl}) ≈ ${fx(rp, 2, l)} kΩ. Dann U₂ = ${U} V · ${fx(rp, 2, l)}/(${r} + ${fx(rp, 2, l)}) ≈ ${fx(u2, 2, l)} V, weniger als die Hälfte.`
        : `Lower equivalent: R₂ parallel R_L = ${r}·${rl}/(${r} + ${rl}) ≈ ${fx(rp, 2, l)} kΩ. Then U₂ = ${U} V · ${fx(rp, 2, l)}/(${r} + ${fx(rp, 2, l)}) ≈ ${fx(u2, 2, l)} V, less than half.`,
    ),
    photos: [photo('widerstand', 'Widerstand', 'resistor'), photo('messgeraet', 'Messgerät', 'meter'), photo('motor', 'Motor als Last', 'motor as load')],
    sketch: 'loaded',
  };
}

function gaugeTask(rand: Rand, round: number): Body {
  const eps = (1 + Math.floor(rand() * 18)) * 100 + (round % 2) * 50;
  const R = pick([120, 350] as const, rand);
  const dR = round2(GAUGE_K * eps * 1e-6 * R * 1000);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Dehnungsmessstreifen mit R = ${R} Ω und k = ${GAUGE_K} wird um ε = ${eps} µm/m gedehnt. Um wie viel Milliohm ändert sich sein Widerstand?`
        : `A strain gauge with R = ${R} Ω and k = ${GAUGE_K} is stretched by ε = ${eps} µm/m. By how many milliohms does its resistance change?`,
    ),
    answer: dR,
    unit: 'mΩ',
    solution: both((l) =>
      l === 'de'
        ? `ΔR = k · ε · R = ${GAUGE_K} · ${eps}·10⁻⁶ · ${R} Ω ≈ ${nf(dR, 2, l)} mΩ. Das ist winzig, deshalb braucht man Brücke und Verstärker.`
        : `ΔR = k · ε · R = ${GAUGE_K} · ${eps}·10⁻⁶ · ${R} Ω ≈ ${nf(dR, 2, l)} mΩ. It is tiny, so a bridge and amplifier are needed.`,
    ),
    photos: [photo('dms', 'Messstreifen', 'strain gauge'), photo('kuechenwaage', 'Küchenwaage', 'kitchen scale'), photo('bruecke', 'Brücke', 'bridge')],
    sketch: 'gauge',
  };
}

function calibTask(rand: Rand, round: number): Body {
  const u1 = round2(1.2 + Math.floor(rand() * 8) * 0.1);
  const u2 = round2(u1 + 1 + Math.floor(rand() * 6) * 0.1);
  const u = round2(u1 + (u2 - u1) * (0.2 + (round % 5) * 0.15));
  const T = round2(10 + ((u - u1) * 20) / (u2 - u1));
  return {
    question: both((l) =>
      l === 'de'
        ? `Kalibriert wurde bei 10 °C (U = ${fx(u1, 2, l)} V) und bei 30 °C (U = ${fx(u2, 2, l)} V). Nimm dazwischen eine Gerade an. Welche Temperatur gehört zu U = ${fx(u, 2, l)} V (in °C)?`
        : `The sensor was calibrated at 10 °C (U = ${fx(u1, 2, l)} V) and at 30 °C (U = ${fx(u2, 2, l)} V). Assume a straight line in between. Which temperature belongs to U = ${fx(u, 2, l)} V (in °C)?`,
    ),
    answer: T,
    unit: '°C',
    solution: both((l) =>
      l === 'de'
        ? `ϑ = 10 °C + (${fx(u, 2, l)} − ${fx(u1, 2, l)})/(${fx(u2, 2, l)} − ${fx(u1, 2, l)}) · 20 K ≈ ${fx(T, 2, l)} °C.`
        : `ϑ = 10 °C + (${fx(u, 2, l)} − ${fx(u1, 2, l)})/(${fx(u2, 2, l)} − ${fx(u1, 2, l)}) · 20 K ≈ ${fx(T, 2, l)} °C.`,
    ),
    photos: [photo('thermometer', 'Referenz', 'reference'), photo('becherglas', 'Wasserbad', 'water bath'), photo('heizplatte', 'Heizplatte', 'hot plate')],
    sketch: 'calib',
  };
}

const TERMS: Concept[] = [
  {
    q: txt('Ein Thermometer zeigt drei Nachkommastellen an, liegt aber immer etwa 2 K zu hoch. Wie ist es zu beschreiben?', 'A thermometer shows three decimals but is always about 2 K too high. How would you describe it?'),
    right: txt('feine Auflösung, aber schlechte Genauigkeit', 'fine resolution but poor accuracy'),
    wrong: [txt('grobe Auflösung, aber gute Genauigkeit', 'coarse resolution but good accuracy'), txt('genau, weil es viele Stellen zeigt', 'accurate because it shows many digits'), txt('unempfindlich, weil es zu hoch anzeigt', 'insensitive because it reads too high')],
    why: txt('Auflösung ist die kleinste Stufe der Anzeige, Genauigkeit die Nähe zum wahren Wert.', 'Resolution is the smallest step of the display, accuracy the closeness to the true value.'),
    photos: [photo('thermometer', 'Thermometer', 'thermometer'), photo('fieber', 'Fieberthermometer', 'fever thermometer'), photo('lineal', 'Lineal', 'ruler')],
    sketch: 'display',
  },
  {
    q: txt('Was bedeutet: Ein Temperatursensor hat eine große Empfindlichkeit?', 'What does it mean that a temperature sensor has a high sensitivity?'),
    right: txt('Sein Signal ändert sich stark je Grad.', 'Its signal changes a lot per degree.'),
    wrong: [txt('Er geht schnell kaputt.', 'It breaks easily.'), txt('Er zeigt immer den wahren Wert.', 'It always shows the true value.'), txt('Er hat viele Nachkommastellen.', 'It has many decimals.')],
    why: txt('Die Empfindlichkeit ist die Signaländerung je Änderung der Messgröße, zum Beispiel in mV/K.', 'Sensitivity is the change of signal per change of the measured quantity, for example in mV/K.'),
    photos: [photo('ntc', 'Heißleiter', 'thermistor'), photo('pt100', 'Platinfühler', 'platinum probe'), photo('thermometer', 'Thermometer', 'thermometer')],
    sketch: 'calib',
  },
  {
    q: txt('Wozu dienen zwei verschiedene Schaltschwellen (Hysterese)?', 'What are two different switching thresholds (hysteresis) for?'),
    right: txt('Damit der Schalter bei kleinen Schwankungen nicht flattert.', 'So that the switch does not chatter with small fluctuations.'),
    wrong: [txt('Damit der Sensor genauer misst.', 'So that the sensor measures more accurately.'), txt('Damit weniger Spannung anliegt.', 'So that less voltage is applied.'), txt('Damit die Lampe heller wird.', 'So that the lamp gets brighter.')],
    why: txt('Zwischen den Schwellen bleibt der alte Zustand, eine kleine Störung schaltet nicht um.', 'Between the thresholds the old state is kept, so a small disturbance does not switch.'),
    photos: [photo('thermostat', 'Thermostat', 'thermostat'), photo('heizung', 'Heizung', 'heating'), photo('klingel', 'Klingel', 'bell')],
    sketch: 'threshold',
  },
];

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [
  (rand, round) => conceptBody(CHAIN, rand, round),
  (rand, round) => conceptBody(BEHAVIOUR, rand, round),
  symbolTask,
  sumTask,
  echoTask,
  historyTask,
  dividerTask,
  unknownTask,
  loadTask,
  gaugeTask,
  calibTask,
  (rand, round) => conceptBody(TERMS, rand, round),
];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 154);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const s = String(answer).trim();
  if (task.options) {
    const letter = 'ABCD'.indexOf(s.toUpperCase());
    const i = /^\d$/.test(s) ? Number(s) - 1 : s.length === 1 && task.symbols ? letter : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s
    .replace(/\s/g, '')
    .replace(/(mΩ|kΩ|°C|V|m)$/, '')
    .replace(',', '.')
    .replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const tolerance = Math.max(0.005, Math.abs(task.answer) * 0.005);
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}
