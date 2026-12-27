/**
 * Übung: zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer
 * reproduzierbar erzeugt. Die Reihenfolge wechselt zwischen Grundniveau
 * (zuordnen, Begriffe, einfaches Rechnen) und erhöhtem Niveau.
 */
import { joinThousands } from '../../../sim-core';
import {
  BODY_AREA,
  COLLECTOR_AREA,
  conductionPower,
  cooling,
  energyKWh,
  heatLoss,
  netRadiation,
  R_SE,
  R_SI,
  SKIN_T,
  uValue,
  WINDOWS,
} from './model';
import type { SketchId } from './sketches';
import type { ImageKey } from './tiles';

export type Loc = { de: string; en: string };
export type TaskKind = 'which' | 'cond' | 'which2' | 'uwert' | 'loss' | 'rad4' | 'kwh' | 'cool' | 'window' | 'solar' | 'feel' | 'body';

/** Reihenfolge der Aufgabenarten: abwechselnd Grundniveau und erhöhtes Niveau. */
export const KINDS: readonly TaskKind[] = ['which', 'cond', 'which2', 'uwert', 'loss', 'rad4', 'kwh', 'cool', 'window', 'solar', 'feel', 'body'];

export interface HeatTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** Zahl in `unit` bzw. Nummer der richtigen Antwort (ab 1). */
  answer: number;
  unit: string;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  solution: Loc;
  /** Antworten zum Antippen; `null` bei Rechenaufgaben. */
  choices: Loc[] | null;
  /** Skizze zur Aufgabe (verrät die Lösung nicht) mit den Zahlen der Aufgabe. */
  sketch: SketchId;
  values: number[];
  photos: ImageKey[];
}

type Body = Omit<HeatTask, 'kind' | 'level'>;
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
const txt = (de: string, en: string): Loc => ({ de, en });
const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
const de = (x: number, d = 2) => round(x, d).toString().replace('.', ',').replace('-', '−');
const en = (x: number, d = 2) => round(x, d).toString().replace('-', '−');
/** Feste Nachkommastellen (für Widerstände, damit Summen lesbar sind). */
const fx = (x: number, lang: 'de' | 'en', d: number) => (lang === 'de' ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
/** Geschütztes Leerzeichen zwischen Zahl und Einheit. */
const U = '\u00a0';

function shuffle<T>(list: readonly T[], r: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const number = (answer: number, unit: string, tol: number, text: Loc, solution: Loc, sketch: SketchId, values: number[], photos: ImageKey[]): Body => ({
  answer,
  unit,
  tol,
  text,
  solution,
  sketch,
  values,
  photos,
  choices: null,
});

/* ---------------- Situationen zuordnen ---------------- */

/** Situationen zum Zuordnen: 1 = Leitung, 2 = Strömung, 3 = Strahlung. */
export const SITUATIONS: readonly { q: Loc; kind: 1 | 2 | 3; photos: ImageKey[] }[] = [
  { q: txt('Ein Metalllöffel im heißen Tee wird auch am Griff warm.', 'A metal spoon in hot tea gets warm at the handle too.'), kind: 1, photos: ['spoon', 'cup'] },
  { q: txt('Die Pfanne auf der Herdplatte wird bis in den Rand heiß.', 'The pan on the hotplate gets hot right up to the rim.'), kind: 1, photos: ['pan'] },
  { q: txt('Barfuß fühlt sich ein Fliesenboden kälter an als ein Teppich.', 'Barefoot, a tiled floor feels colder than a carpet.'), kind: 1, photos: ['room'] },
  { q: txt('Die Sohle eines Bügeleisens macht den Stoff darunter heiß.', 'The soleplate of an iron makes the fabric under it hot.'), kind: 1, photos: ['iron'] },
  { q: txt('Ein Heizkörper erwärmt nach und nach das ganze Zimmer.', 'A radiator gradually warms the whole room.'), kind: 2, photos: ['radiator', 'room'] },
  { q: txt('Ein Heißluftballon steigt, weil er mit warmer Luft gefüllt wird.', 'A hot-air balloon is filled with warm air and rises.'), kind: 2, photos: ['balloon'] },
  { q: txt('Ein Heizlüfter bläst warme Luft durch das Bad.', 'A fan heater blows warm air through the bathroom.'), kind: 2, photos: ['fanheater'] },
  { q: txt('Am Nachmittag weht an der Küste kühler Wind vom Meer aufs Land.', 'In the afternoon a cool wind blows from the sea onto the land at the coast.'), kind: 2, photos: ['coast'] },
  { q: txt('Die Sonne wärmt die Erde durch den leeren Weltraum.', 'The Sun warms the Earth through empty space.'), kind: 3, photos: ['sun'] },
  { q: txt('Am Lagerfeuer wird das Gesicht warm, obwohl der Wind kalte Luft heranträgt.', 'By a campfire your face gets warm although the wind brings cold air.'), kind: 3, photos: ['campfire'] },
  { q: txt('Mit einer Wärmebildkamera sieht man, wo ein Haus Wärme abgibt, ohne es zu berühren.', 'A thermal camera shows where a house gives off heat without touching it.'), kind: 3, photos: ['thermohouse', 'house'] },
  { q: txt('Eine Kerzenflamme wärmt die Hand, die man seitlich daneben hält.', 'A candle flame warms a hand held to the side of it.'), kind: 3, photos: ['candle'] },
];

const KINDS_3: Loc[] = [txt('Wärmeleitung', 'conduction'), txt('Wärmeströmung', 'convection'), txt('Wärmestrahlung', 'radiation')];
const KIND_WHY: Record<1 | 2 | 3, Loc> = {
  1: txt('Wärmeleitung: Die Energie wandert durch den ruhenden Stoff, von Teilchen zu Teilchen.', 'Conduction: energy passes through the material at rest, from particle to particle.'),
  2: txt('Wärmeströmung: Warme Luft oder warmes Wasser bewegt sich und nimmt die Wärme mit.', 'Convection: warm air or water moves and carries the heat with it.'),
  3: txt('Wärmestrahlung: Die Energie kommt als Strahlung an, auch ohne Stoff dazwischen.', 'Radiation: the energy arrives as radiation, even with no material in between.'),
};

/* ---------------- Begriffsfragen mit Fehlvorstellungen ---------------- */

export interface Concept {
  q: Loc;
  right: Loc;
  wrong: Loc[];
  why: Loc;
  photos: ImageKey[];
}

export const CONCEPTS: readonly Concept[] = [
  {
    q: txt('Ein Thermometer liegt eine Stunde lang in einem Pullover auf dem Tisch. Was zeigt es im Vergleich zum Zimmer?', 'A thermometer lies wrapped in a sweater on the table for an hour. What does it show compared with the room?'),
    right: txt('dieselbe Temperatur', 'the same temperature'),
    wrong: [txt('eine höhere, der Pullover wärmt', 'a higher one, the sweater warms'), txt('eine tiefere, der Pullover kühlt', 'a lower one, the sweater cools')],
    why: txt('Ein Pullover erzeugt keine Wärme. Er bremst nur den Wärmestrom. Ohne Wärmequelle gleicht sich die Temperatur an.', 'A sweater makes no heat. It only slows the heat flow. Without a heat source the temperature evens out.'),
    photos: ['sweater', 'cap'],
  },
  {
    q: txt('Zwei gleiche Eiswürfel: einer offen, einer in ein trockenes Wolltuch gewickelt, beide im Zimmer. Welcher hält länger?', 'Two identical ice cubes: one bare, one wrapped in a dry woollen cloth, both in the room. Which lasts longer?'),
    right: txt('der eingewickelte', 'the wrapped one'),
    wrong: [txt('der offene', 'the bare one'), txt('beide gleich lang', 'both the same')],
    why: txt('Die Wolle hält Luft fest und bremst den Wärmestrom aus dem Zimmer in das Eis. Sie dämmt in beide Richtungen.', 'The wool traps air and slows the heat flow from the room into the ice. It insulates in both directions.'),
    photos: ['ice', 'blanket'],
  },
  {
    q: txt('An einem Wintertag steht das Fenster offen und das Zimmer kühlt ab. Was strömt?', 'On a winter day the window is open and the room cools down. What flows?'),
    right: txt('Wärme geht vom Zimmer nach draußen', 'heat passes from the room to the outside'),
    wrong: [txt('Kälte strömt in das Zimmer', 'cold flows into the room'), txt('nichts, nur das Thermometer fällt', 'nothing, only the thermometer drops')],
    why: txt('Kälte ist kein Stoff und keine Energie. Wärme fließt von selbst vom Warmen zum Kalten; kalte Luft, die hereinströmt, wird dabei erwärmt.', 'Cold is neither a substance nor energy. Heat flows by itself from hot to cold; cold air coming in gets warmed.'),
    photos: ['window', 'winter'],
  },
  {
    q: txt('Zwei gleich große, gleich heiße Flächen: eine matt schwarz, eine blank poliert. Welche strahlt mehr Wärme ab?', 'Two surfaces of the same size and temperature: one matt black, one polished. Which radiates more heat?'),
    right: txt('die matt schwarze', 'the matt black one'),
    wrong: [txt('die blank polierte', 'the polished one'), txt('keine, dunkle Flächen nehmen nur auf', 'neither, dark surfaces only absorb')],
    why: txt('Eine Fläche, die gut aufnimmt, strahlt auch gut ab. Deshalb ist das Kühlblech in der Elektronik oft schwarz.', 'A surface that absorbs well also emits well. That is why heat sinks in electronics are often black.'),
    photos: ['heatsink', 'rescue'],
  },
  {
    q: txt('Ein Topf wird nur von oben geheizt. Wie warm wird das Wasser am Boden nach kurzer Zeit?', 'A pot is heated from the top only. How warm is the water at the bottom after a short time?'),
    right: txt('fast noch kalt', 'still almost cold'),
    wrong: [txt('genauso warm wie oben', 'as warm as at the top'), txt('wärmer als oben', 'warmer than at the top')],
    why: txt('Warmes Wasser hat eine kleinere Dichte und bleibt oben. Es entsteht keine Strömung; nach unten geht die Wärme nur langsam durch Leitung.', 'Warm water has a lower density and stays on top. No convection arises; downwards the heat only passes slowly by conduction.'),
    photos: ['pot', 'kettle'],
  },
  {
    q: txt('Stimmt der Satz „Wärme steigt immer nach oben“?', 'Is the sentence "heat always rises" correct?'),
    right: txt('nein, nur warme Luft oder warmes Wasser steigt', 'no, only warm air or warm water rises'),
    wrong: [txt('ja, Wärme ist leichter als Kälte', 'yes, heat is lighter than cold'), txt('ja, auch in einem Metallstab', 'yes, even in a metal rod')],
    why: txt('Warme Luft ist weniger dicht und wird nach oben gedrückt. Leitung und Strahlung gehen in jede Richtung, auch nach unten.', 'Warm air is less dense and is pushed upwards. Conduction and radiation go in every direction, including down.'),
    photos: ['balloon', 'candle'],
  },
  {
    q: txt('In der Thermoskanne ist zwischen zwei Wänden ein Vakuum. Was verhindert es nicht?', 'A vacuum flask has a vacuum between two walls. Which transfer does it not stop?'),
    right: txt('die Wärmestrahlung', 'radiation'),
    wrong: [txt('die Wärmeleitung', 'conduction'), txt('die Wärmeströmung', 'convection')],
    why: txt('Strahlung braucht keinen Stoff. Dagegen hilft die Verspiegelung der Wände.', 'Radiation needs no material. The silvering of the walls is there against it.'),
    photos: ['flask', 'rescue'],
  },
  {
    q: txt('Eine Kerze brennt in einer Raumstation ohne spürbare Schwerkraft. Was fällt aus?', 'A candle burns on a space station with no noticeable gravity. Which transfer drops out?'),
    right: txt('die Strömung durch aufsteigende warme Luft', 'convection by rising warm air'),
    wrong: [txt('die Wärmestrahlung', 'radiation'), txt('die Wärmeleitung', 'conduction')],
    why: txt('Ohne Schwerkraft gibt es keinen Auftrieb: Die warme Luft steigt nicht auf. Nur Lüfter können sie bewegen.', 'Without gravity there is no buoyancy: warm air does not rise. Only fans can move it.'),
    photos: ['candle', 'sun'],
  },
];

function concept(c: Concept, r: Rand, sketch: SketchId): Body {
  const options = shuffle([c.right, ...c.wrong], r);
  return { text: c.q, choices: options, answer: options.indexOf(c.right) + 1, tol: 0, unit: '', solution: c.why, sketch, values: [], photos: c.photos };
}

/* ---------------- Rechnen und Anfassen ---------------- */

const GENERATORS: Record<TaskKind, (r: Rand, n: number) => Body> = {
  which: (r, n) => {
    // Jede Runde nimmt die nächste Situation (Schrittweite 5 ist teilerfremd zu zwölf)
    const it = SITUATIONS[(Math.floor((n - 1) / KINDS.length) * 5 + 1) % SITUATIONS.length]!;
    return {
      text: txt(`Welche Art des Wärmetransports ist vor allem am Werk? „${it.q.de}“`, `Which kind of heat transfer is mainly at work? “${it.q.en}”`),
      choices: KINDS_3,
      answer: it.kind,
      tol: 0,
      unit: '',
      solution: KIND_WHY[it.kind],
      sketch: 'arten',
      values: [],
      photos: it.photos,
    };
  },

  cond: (r) => {
    const lam = pick([0.8, 1, 0.13, 0.035], r);
    const A = pick([1, 2, 5, 10], r);
    const d = pick([0.1, 0.2, 0.25], r);
    const dT = pick([10, 20, 25], r);
    const P = conductionPower(lam, A, dT, d);
    return number(
      P,
      'W',
      0.02,
      txt(
        `Durch eine ${de(d * 100, 0)}${U}cm dicke Schicht (λ${U}=${U}${de(lam, 3)}${U}W/(m·K), Fläche ${de(A)}${U}m²) fließt Wärme bei ${de(dT)}${U}K Temperaturunterschied. Wie groß ist der Wärmestrom?`,
        `Heat flows through a layer ${en(d * 100, 0)}${U}cm thick (λ${U}=${U}${en(lam, 3)}${U}W/(m·K), area ${en(A)}${U}m²) with a temperature difference of ${en(dT)}${U}K. What is the heat flow?`,
      ),
      txt(`P = λ · A · ΔT : d = ${de(lam, 3)} · ${de(A)} · ${de(dT)} : ${de(d)}${U}W ≈ ${de(P, 1)}${U}W`, `P = λ · A · ΔT / d = ${en(lam, 3)} · ${en(A)} · ${en(dT)} / ${en(d)}${U}W ≈ ${en(P, 1)}${U}W`),
      'schicht',
      [d * 100, lam, A, dT],
      ['brickwall', 'insulation'],
    );
  },

  which2: (r, n) => concept(CONCEPTS[Math.floor((n - 1) / KINDS.length) % CONCEPTS.length]!, r, 'frage'),

  uwert: (r) => {
    const dw = pick([17.5, 24, 36.5], r);
    const di = pick([6, 10, 14, 20], r);
    const layers = [
      { lambda: 0.8, d: dw / 100 },
      { lambda: 0.035, d: di / 100 },
    ];
    const u = uValue(layers);
    const R1 = dw / 100 / 0.8;
    const R2 = di / 100 / 0.035;
    const sum = R_SI + R1 + R2 + R_SE;
    return number(
      u,
      'W/(m²·K)',
      0.03,
      txt(
        `Eine Wand besteht aus ${de(dw)}${U}cm Ziegel (λ${U}=${U}0,8${U}W/(m·K)) und ${de(di)}${U}cm Styropor (λ${U}=${U}0,035${U}W/(m·K)). Innen gilt R${U}=${U}0,13, außen R${U}=${U}0,04${U}m²·K/W. Wie groß ist der U-Wert?`,
        `A wall consists of ${en(dw)}${U}cm brick (λ${U}=${U}0.8${U}W/(m·K)) and ${en(di)}${U}cm polystyrene (λ${U}=${U}0.035${U}W/(m·K)). Inside R${U}=${U}0.13, outside R${U}=${U}0.04${U}m²·K/W. What is the U-value?`,
      ),
      txt(
        `R = 0,13 + d/λ (Ziegel) + d/λ (Styropor) + 0,04 ≈ 0,13 + ${fx(R1, 'de', 2)} + ${fx(R2, 'de', 2)} + 0,04 ≈ ${fx(sum, 'de', 2)}${U}m²·K/W; U = 1 : R ≈ ${fx(u, 'de', 2)}${U}W/(m²·K)`,
        `R = 0.13 + d/λ (brick) + d/λ (polystyrene) + 0.04 ≈ 0.13 + ${fx(R1, 'en', 2)} + ${fx(R2, 'en', 2)} + 0.04 ≈ ${fx(sum, 'en', 2)}${U}m²·K/W; U = 1 / R ≈ ${fx(u, 'en', 2)}${U}W/(m²·K)`,
      ),
      'wand',
      [dw, di],
      ['brickwall', 'insulation'],
    );
  },

  loss: (r) => {
    const u = pick([0.2, 0.25, 1.4, 1.5], r);
    const A = pick([10, 20, 50], r);
    const dT = pick([20, 25, 30], r);
    const P = heatLoss(u, A, dT);
    return number(
      P,
      'W',
      0.02,
      txt(
        `Eine Wand (${de(A)}${U}m², U${U}=${U}${de(u)}${U}W/(m²·K)) trennt 20${U}°C innen von ${de(20 - dT)}${U}°C außen. Wie groß ist der Wärmestrom durch die Wand?`,
        `A wall (${en(A)}${U}m², U${U}=${U}${en(u)}${U}W/(m²·K)) separates 20${U}°C inside from ${en(20 - dT)}${U}°C outside. What is the heat flow through the wall?`,
      ),
      txt(`P = U · A · ΔT = ${de(u)} · ${de(A)} · ${de(dT)}${U}W = ${de(P, 1)}${U}W`, `P = U · A · ΔT = ${en(u)} · ${en(A)} · ${en(dT)}${U}W = ${en(P, 1)}${U}W`),
      'haus',
      [A, u, 20 - dT],
      ['house', 'thermohouse'],
    );
  },

  rad4: (r, n) => {
    if (Math.floor((n - 1) / KINDS.length) % 2 === 1) {
      const eps = pick([0.95, 0.5, 0.05], r);
      const tk = pick([100, 200, 300], r);
      const P = netRadiation(eps, 1, tk + 273.15, 293.15);
      return number(
        P,
        'W',
        0.03,
        txt(
          `1${U}m² Blech (ε${U}=${U}${de(eps)}) ist ${tk}${U}°C heiß, die Umgebung 20${U}°C. Welche Leistung gibt es netto durch Strahlung ab? (σ${U}=${U}5,67·10⁻⁸${U}W/(m²·K⁴))`,
          `1${U}m² of metal sheet (ε${U}=${U}${en(eps)}) is at ${tk}${U}°C, the surroundings at 20${U}°C. What net power does it give off by radiation? (σ${U}=${U}5.67·10⁻⁸${U}W/(m²·K⁴))`,
        ),
        txt(
          `In Kelvin: T = ${de(tk + 273.15, 0)}${U}K, T_U ≈ 293${U}K. P = ε · σ · A · (T⁴ − T_U⁴) ≈ ${de(P, 0)}${U}W`,
          `In kelvin: T = ${en(tk + 273.15, 0)}${U}K, T_s ≈ 293${U}K. P = ε · σ · A · (T⁴ − T_s⁴) ≈ ${en(P, 0)}${U}W`,
        ),
        'strahler',
        [tk, eps],
        ['pan', 'campfire'],
      );
    }
    const f = pick([2, 3], r);
    return number(
      f ** 4,
      '',
      0.001,
      txt(
        `Ein Körper wird von 300${U}K auf ${300 * f}${U}K erhitzt. Um welchen Faktor steigt die Leistung, die er abstrahlt?`,
        `A body is heated from 300${U}K to ${300 * f}${U}K. By what factor does the power it radiates increase?`,
      ),
      txt(`Die Strahlungsleistung wächst mit T⁴: ${f}⁴ = ${f ** 4}.`, `The radiated power grows with T⁴: ${f}⁴ = ${f ** 4}.`),
      'strahler',
      [300 * f, 0],
      ['sun', 'candle'],
    );
  },

  kwh: (r) => {
    const P = pick([500, 800, 1200, 1500], r);
    const h = pick([10, 24], r);
    const E = energyKWh(P, h);
    return number(
      E,
      'kWh',
      0.01,
      txt(`Durch eine Hauswand geht ständig ein Wärmestrom von ${P}${U}W verloren. Wie viel Energie ist das in ${h} Stunden?`, `A house wall keeps losing a heat flow of ${P}${U}W. How much energy is that in ${h} hours?`),
      txt(`E = P · t = ${P}${U}W · ${h}${U}h = ${P * h}${U}Wh = ${de(E, 2)}${U}kWh`, `E = P · t = ${P}${U}W · ${h}${U}h = ${P * h}${U}Wh = ${en(E, 2)}${U}kWh`),
      'haus',
      [P, h],
      ['house', 'radiator'],
    );
  },

  cool: (r) => {
    const T0 = pick([80, 90], r);
    const k = pick([0.02, 0.025], r);
    const t = pick([10, 20, 30], r);
    const T = cooling(T0, 20, k, t);
    return number(
      T,
      '°C',
      0.01,
      txt(
        `Tee mit ${T0}${U}°C kühlt in einem 20${U}°C warmen Raum nach dem Newtonschen Abkühlungsgesetz ab (Abkühlkonstante k${U}=${U}${de(k, 3)} je Minute). Wie warm ist er nach ${t} Minuten?`,
        `Tea at ${T0}${U}°C cools in a room at 20${U}°C following Newton’s law of cooling (constant k${U}=${U}${en(k, 3)} per minute). How warm is it after ${t} minutes?`,
      ),
      txt(
        `T = 20${U}°C + ${T0 - 20}${U}K · exp(−${de(k * t, 2)}) ≈ ${de(T, 1)}${U}°C (der Unterschied zur Umgebung sinkt mit dem Faktor exp(−k·t))`,
        `T = 20${U}°C + ${T0 - 20}${U}K · exp(−${en(k * t, 2)}) ≈ ${en(T, 1)}${U}°C (the difference to the surroundings shrinks by exp(−k·t))`,
      ),
      'kurve',
      [T0, t],
      ['cup', 'flask'],
    );
  },

  window: (r) => {
    const A = pick([2, 3, 4], r);
    const dT = pick([20, 25, 30], r);
    const saved = heatLoss(WINDOWS.einfach - WINDOWS.dreifach, A, dT);
    return number(
      saved,
      'W',
      0.02,
      txt(
        `Ein Fenster mit ${A}${U}m² Einfachglas (U${U}=${U}5,8${U}W/(m²·K)) wird durch Dreifachglas (U${U}=${U}0,7${U}W/(m²·K)) ersetzt. Um wie viel sinkt der Wärmestrom bei ${dT}${U}K Temperaturunterschied?`,
        `A window of ${A}${U}m² single glazing (U${U}=${U}5.8${U}W/(m²·K)) is replaced by triple glazing (U${U}=${U}0.7${U}W/(m²·K)). By how much does the heat flow drop at a temperature difference of ${dT}${U}K?`,
      ),
      txt(`ΔP = (5,8 − 0,7) · ${A} · ${dT}${U}W = ${de(saved, 0)}${U}W`, `ΔP = (5.8 − 0.7) · ${A} · ${dT}${U}W = ${en(saved, 0)}${U}W`),
      'fenster',
      [A, dT],
      ['window', 'winter'],
    );
  },

  solar: (r) => {
    const G = pick([600, 800, 1000], r);
    const dT = pick([20, 30, 40, 50], r);
    const eta = 0.85 - (4 * dT) / G;
    const P = eta * G * COLLECTOR_AREA;
    return number(
      P,
      'W',
      0.02,
      txt(
        `Ein Sonnenkollektor (${COLLECTOR_AREA}${U}m²) hat den Wirkungsgrad η = 0,85 − 4 · ΔT : G (ΔT in K, G in W/m²). G${U}=${U}${G}${U}W/m², das Wasser ist ${dT}${U}K wärmer als die Luft. Welche Leistung nimmt das Wasser auf?`,
        `A solar collector (${COLLECTOR_AREA}${U}m²) has the efficiency η = 0.85 − 4 · ΔT / G (ΔT in K, G in W/m²). G${U}=${U}${G}${U}W/m², the water is ${dT}${U}K warmer than the air. What power does the water take up?`,
      ),
      txt(`η = 0,85 − 4 · ${dT} : ${G} ≈ ${de(eta, 3)}; P = η · G · A ≈ ${de(P, 0)}${U}W`, `η = 0.85 − 4 · ${dT} / ${G} ≈ ${en(eta, 3)}; P = η · G · A ≈ ${en(P, 0)}${U}W`),
      'kollektor',
      [G, dT],
      ['roof'],
    );
  },

  feel: (r) => {
    const room = pick([10, 20, 60], r);
    const hot = room > 33;
    const options = shuffle([txt('das Metallstück', 'the metal piece'), txt('das Holzstück', 'the wooden piece'), txt('beide gleich', 'both the same')], r);
    const right = options.findIndex((o) => o.de === 'das Metallstück');
    return {
      text: hot
        ? txt(
            `Ein Metallstück und ein Holzstück liegen lange in einer ${room}${U}°C heißen Kammer. Welches fühlt sich beim Anfassen heißer an?`,
            `A piece of metal and a piece of wood have been lying in a ${room}${U}°C chamber for a long time. Which feels hotter to the touch?`,
          )
        : txt(
            `Ein Metallstück und ein Holzstück liegen lange in einem ${room}${U}°C warmen Raum. Welches fühlt sich beim Anfassen kälter an?`,
            `A piece of metal and a piece of wood have been lying in a room at ${room}${U}°C for a long time. Which feels colder to the touch?`,
          ),
      choices: options,
      answer: right + 1,
      tol: 0,
      unit: '',
      solution: hot
        ? txt('Beide sind gleich warm. Das Metall leitet die Wärme schnell in die Haut nach und fühlt sich deshalb heißer an.', 'Both are equally warm. Metal quickly supplies heat to the skin and therefore feels hotter.')
        : txt('Beide haben dieselbe Temperatur. Das Metall entzieht der warmen Haut die Wärme schnell und fühlt sich deshalb kälter an.', 'Both have the same temperature. Metal quickly takes heat away from the warm skin and therefore feels colder.'),
      sketch: 'anfassen',
      values: [room],
      photos: ['spoon', 'woodspoon'],
    };
  },

  body: (r) => {
    const Ta = pick([0, 5, 10, 15], r);
    const R = pick([0.2, 0.25, 0.3, 0.4], r);
    const P = (BODY_AREA * (SKIN_T - Ta)) / R;
    return number(
      P,
      'W',
      0.02,
      txt(
        `Die Haut (1,8${U}m², 33${U}°C) ist mit Kleidung und Luftschicht zusammen mit R${U}=${U}${de(R)}${U}m²·K/W gedämmt. Draußen sind es ${Ta}${U}°C. Wie groß ist der Wärmestrom vom Körper nach außen?`,
        `The skin (1.8${U}m², 33${U}°C) is insulated by clothing and air layer with R${U}=${U}${en(R)}${U}m²·K/W in total. Outside it is ${Ta}${U}°C. What heat flows from the body to the outside?`,
      ),
      txt(`P = A · ΔT : R = 1,8 · ${SKIN_T - Ta} : ${de(R)}${U}W ≈ ${de(P, 0)}${U}W`, `P = A · ΔT / R = 1.8 · ${SKIN_T - Ta} / ${en(R)}${U}W ≈ ${en(P, 0)}${U}W`),
      'kleidung',
      [Ta],
      ['cap', 'winter'],
    );
  },
};

/** Übungsaufgabe Nummer n; die Arten wechseln reihum, Zahlen zufällig, aber fest je Nummer. */
export function makeTask(n: number): HeatTask {
  const i = (((Math.round(n) - 1) % KINDS.length) + KINDS.length) % KINDS.length;
  const kind = KINDS[i]!;
  const r = rng(n * 173 + 11);
  return { kind, level: i % 2 === 0 ? 'basic' : 'advanced', ...GENERATORS[kind](r, Math.max(1, Math.round(n))) };
}

export function parseAnswer(input: string): number | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace('−', '-')
    .replace(',', '.')
    .replace(/[a-zA-Z/²°·()]+$/, '');
  if (!s || !/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return null;
  return Number(s);
}

export function checkTask(task: HeatTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
