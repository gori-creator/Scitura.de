/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { celsius, emissionOf, equilibriumTemperature, forcing, layerBudget, absorbedFlux, meanIrradiance, warming, wienPeak } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export type Txt = { de: string; en: string };
export type Verdict = 'ok' | 'wrong' | 'invalid';

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  /** Zulässige Abweichung bei Zahlen. */
  tolerance: number;
  unit?: string;
  solution: Txt;
  photo: ImageKey;
  more: ImageKey[];
}

type Body = Omit<Task, 'n' | 'kind' | 'level' | 'photo' | 'more' | 'tolerance'> & { tolerance?: number };
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, l: 'de' | 'en', digits = 0): string => formatNumber(x, l, { decimals: digits });
const txt = (de: string, en: string): Txt => ({ de, en });
const round = (x: number, digits: number): number => Number(x.toFixed(digits));

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

interface Question {
  q: Txt;
  right: Txt;
  wrong: readonly Txt[];
  why: Txt;
}

function choose(list: readonly Question[], round_: number, rand: Rand): Body {
  const c = list[(round_ + Math.floor(rand() * list.length)) % list.length]!;
  const options = shuffle([c.right, ...c.wrong.slice(0, 3)], rand);
  return { question: c.q, options, answer: options.indexOf(c.right), solution: c.why };
}

/* ---------------- Grundniveau ---------------- */

function quarterTask(rand: Rand, r: number): Body {
  const s = pick([1361, 2600, 590, 50, 1000, 1400, 800, 2000], rand) + (r % 5) * 4;
  const value = meanIrradiance(s);
  return {
    question: both((l) =>
      l === 'de'
        ? `Bei einem Planeten kommen ${nf(s, l)} W/m² Sonnenstrahlung senkrecht an. Wie groß ist der Mittelwert über die ganze Planetenoberfläche (in W/m²)?`
        : `A planet receives ${nf(s, l)} W/m² of sunlight at right angles. What is the average over its whole surface (in W/m²)?`,
    ),
    answer: round(value, 2),
    tolerance: 0.6,
    unit: 'W/m²',
    solution: both((l) => (l === 'de' ? `Die Kreisfläche πR² fängt auf, die Kugelfläche 4πR² verteilt: ${nf(s, l)} W/m² : 4 = ${nf(value, l, 2)} W/m².` : `The disc πR² collects, the sphere 4πR² shares: ${nf(s, l)} W/m² / 4 = ${nf(value, l, 2)} W/m².`)),
  };
}

function absorbedTask(rand: Rand, r: number): Body {
  const a = pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75], rand);
  const i = pick([240, 320, 340, 360, 400], rand) + (r % 3) * 10;
  const value = i * (1 - a);
  return {
    question: both((l) =>
      l === 'de'
        ? `Im Mittel treffen ${nf(i, l)} W/m² Sonnenlicht ein, die Albedo ist ${nf(a, l, 2)}. Wie viel W/m² werden aufgenommen?`
        : `On average ${nf(i, l)} W/m² of sunlight arrive and the albedo is ${nf(a, l, 2)}. How many W/m² are absorbed?`,
    ),
    answer: round(value, 2),
    tolerance: 0.6,
    unit: 'W/m²',
    solution: both((l) => (l === 'de' ? `Aufgenommen wird der Anteil 1 − a: (1 − ${nf(a, l, 2)}) · ${nf(i, l)} W/m² = ${nf(value, l, 1)} W/m².` : `The share 1 − a is absorbed: (1 − ${nf(a, l, 2)}) · ${nf(i, l)} W/m² = ${nf(value, l, 1)} W/m².`)),
  };
}

const GAS_QUESTIONS: Question[] = [
  {
    q: txt('Welches Gas der Luft nimmt praktisch keine Wärmestrahlung der Erde auf?', 'Which gas in the air absorbs practically none of the Earth’s thermal radiation?'),
    right: txt('Stickstoff N₂', 'Nitrogen N₂'),
    wrong: [txt('Kohlenstoffdioxid CO₂', 'Carbon dioxide CO₂'), txt('Methan CH₄', 'Methane CH₄'), txt('Wasserdampf H₂O', 'Water vapour H₂O')],
    why: txt('N₂ und O₂ bestehen aus zwei gleichen Atomen. Ihre Schwingung ändert die Ladungsverteilung nicht, darum nehmen sie Infrarot kaum auf.', 'N₂ and O₂ consist of two equal atoms. Their vibration does not change the charge distribution, so they hardly absorb infrared.'),
  },
  {
    q: txt('Welches Gas trägt am meisten zum natürlichen Treibhauseffekt bei?', 'Which gas contributes most to the natural greenhouse effect?'),
    right: txt('Wasserdampf', 'Water vapour'),
    wrong: [txt('Sauerstoff', 'Oxygen'), txt('Stickstoff', 'Nitrogen'), txt('Argon', 'Argon')],
    why: txt('Wasserdampf nimmt in breiten Bereichen auf und ist viel häufiger als CO₂. Danach folgt CO₂.', 'Water vapour absorbs over broad ranges and is far more common than CO₂. CO₂ comes next.'),
  },
  {
    q: txt('Bei welcher Wellenlänge liegt die bekannteste Absorption von CO₂ für die Wärmestrahlung der Erde?', 'At which wavelength is the best known absorption of CO₂ for the Earth’s thermal radiation?'),
    right: txt('bei etwa 15 µm', 'at about 15 µm'),
    wrong: [txt('bei etwa 0,5 µm', 'at about 0.5 µm'), txt('bei etwa 1 mm', 'at about 1 mm'), txt('bei etwa 0,1 µm', 'at about 0.1 µm')],
    why: txt('Die Biegeschwingung des CO₂-Moleküls passt zu rund 15 µm, mitten in der Erdstrahlung (Maximum bei 10 µm).', 'The bending vibration of the CO₂ molecule matches about 15 µm, in the middle of the Earth’s radiation (peak at 10 µm).'),
  },
  {
    q: txt('Welche Strahlung der Erde geht zum großen Teil direkt ins Weltall (atmosphärisches Fenster)?', 'Which of the Earth’s radiation escapes largely straight to space (atmospheric window)?'),
    right: txt('um 8 bis 13 µm', 'around 8 to 13 µm'),
    wrong: [txt('um 15 µm', 'around 15 µm'), txt('um 6 µm', 'around 6 µm'), txt('über 25 µm', 'above 25 µm')],
    why: txt('Zwischen etwa 8 und 13 µm nehmen die Gase wenig auf (außer Ozon bei 9,6 µm).', 'Between about 8 and 13 µm the gases absorb little (except ozone at 9.6 µm).'),
  },
];

const ABSORB_QUESTIONS: Question[] = [
  {
    q: txt('Was passiert, wenn ein CO₂-Molekül Wärmestrahlung des Bodens aufnimmt?', 'What happens when a CO₂ molecule absorbs thermal radiation from the ground?'),
    right: txt('Die Luft wird erwärmt und strahlt selbst in alle Richtungen, nach oben und unten', 'The air is warmed and itself radiates in all directions, up and down'),
    wrong: [txt('Die Strahlung wird wie an einem Spiegel nach unten zurückgeworfen', 'The radiation is thrown back down as by a mirror'), txt('Die Strahlung wird für immer gespeichert', 'The radiation is stored for ever'), txt('Das Molekül wird zu Sauerstoff', 'The molecule turns into oxygen')],
    why: txt('Aufnehmen und selbst abstrahlen ist etwas anderes als spiegeln: Die Schicht hat eine Temperatur und strahlt in beide Richtungen.', 'Absorbing and emitting is different from mirroring: the layer has a temperature and radiates in both directions.'),
  },
  {
    q: txt('Warum ist der Boden im Schichtmodell wärmer als ohne Atmosphäre?', 'Why is the ground warmer in the layer model than without atmosphere?'),
    right: txt('Er bekommt zusätzlich zur Sonne die Gegenstrahlung der Schicht', 'Besides sunlight it receives the back radiation of the layer'),
    wrong: [txt('Die Schicht erzeugt neue Energie', 'The layer creates new energy'), txt('Die Sonne scheint stärker', 'The Sun shines more strongly'), txt('Die Schicht lässt keine Wärme hinaus', 'The layer lets no heat out')],
    why: txt('Oben geht weiter so viel hinaus, wie hereinkommt. Die Energie pendelt aber zwischen Boden und Schicht, darum ist der Boden wärmer.', 'At the top as much still leaves as enters. The energy goes back and forth between ground and layer, so the ground is warmer.'),
  },
  {
    q: txt('Ohne Treibhauseffekt wäre die mittlere Temperatur im Modell etwa …', 'Without the greenhouse effect the mean temperature in the model would be about …'),
    right: txt('−19 °C', '−19 °C'),
    wrong: [txt('+15 °C', '+15 °C'), txt('−100 °C', '−100 °C'), txt('0 °C', '0 °C')],
    why: txt('Der natürliche Treibhauseffekt macht die Erde rund 33 K wärmer. Er ist also nicht nur schlecht.', 'The natural greenhouse effect makes the Earth about 33 K warmer. So it is not only bad.'),
  },
];

const OZONE_QUESTIONS: Question[] = [
  {
    q: txt('Welche Aussage über das Ozonloch stimmt?', 'Which statement about the ozone hole is right?'),
    right: txt('Es lässt mehr UV-Strahlung durch; es ist nicht die Ursache des Treibhauseffekts', 'It lets more UV through; it is not the cause of the greenhouse effect'),
    wrong: [txt('Durch das Loch kommt die ganze Sonnenwärme herein und heizt die Erde auf', 'All the Sun’s heat comes in through the hole and heats the Earth'), txt('Durch das Loch entweicht die Wärme, darum wird es kälter', 'Heat escapes through the hole, so it gets colder'), txt('Ozonloch und Treibhauseffekt sind dasselbe', 'Ozone hole and greenhouse effect are the same')],
    why: txt('Ozon schützt vor UV. Die Erwärmung entsteht vor allem durch Gase, die Wärmestrahlung aufnehmen.', 'Ozone protects against UV. Warming arises mainly from gases that absorb thermal radiation.'),
  },
  {
    q: txt('Wo nimmt Ozon vor allem Strahlung auf?', 'Where does ozone mainly absorb radiation?'),
    right: txt('im UV (unter 0,3 µm) und in einem Band bei 9,6 µm', 'in the UV (below 0.3 µm) and in a band at 9.6 µm'),
    wrong: [txt('nur im sichtbaren Licht', 'only in visible light'), txt('nur bei Radiowellen', 'only at radio waves'), txt('gar nirgends', 'nowhere at all')],
    why: txt('Beide Bereiche gehören zu Ozon: UV von der Sonne und 9,6 µm von der Erde.', 'Both ranges belong to ozone: UV from the Sun and 9.6 µm from the Earth.'),
  },
  {
    q: txt('Warum erklärt das Ozonloch die Erwärmung nicht?', 'Why does the ozone hole not explain the warming?'),
    right: txt('UV trägt nur wenig zur gesamten Sonnenenergie bei', 'UV carries only a small part of the Sun’s energy'),
    wrong: [txt('UV ist gar keine Strahlung', 'UV is not radiation at all'), txt('Ozon gibt es nur am Boden', 'Ozone exists only at the ground'), txt('UV erreicht die Erde nie', 'UV never reaches the Earth')],
    why: txt('Der UV-Anteil des Sonnenlichts ist klein (unter 10 %). Der zusätzliche Treibhauseffekt kommt vor allem von CO₂, CH₄ und anderen Gasen.', 'The UV share of sunlight is small (below 10 %). The additional greenhouse effect comes mainly from CO₂, CH₄ and other gases.'),
  },
];

const HOUSE_QUESTIONS: Question[] = [
  {
    q: txt('Warum ist es im Gewächshaus vor allem warm?', 'Why is a glasshouse mainly warm?'),
    right: txt('Die erwärmte Luft kann nicht wegströmen', 'The warmed air cannot flow away'),
    wrong: [txt('Das Glas lässt kein Licht hinaus', 'The glass lets no light out'), txt('Im Glas entsteht Wärme', 'Heat is produced in the glass'), txt('Die Pflanzen heizen', 'The plants heat it')],
    why: txt('Das geschlossene Dach verhindert die Konvektion. Öffnet man ein Fenster, sinkt die Temperatur schnell.', 'The closed roof prevents convection. Open a window and the temperature falls quickly.'),
  },
  {
    q: txt('Was ist beim Treibhauseffekt anders als im Gewächshaus?', 'What is different in the greenhouse effect compared with a glasshouse?'),
    right: txt('Die Luft bleibt nach oben offen; Gase nehmen Wärmestrahlung auf und strahlen sie ab', 'The air stays open above; gases absorb thermal radiation and emit it'),
    wrong: [txt('Die Erde hat eine Glasdecke in großer Höhe', 'The Earth has a glass ceiling high up'), txt('Es gibt keine Sonne beteiligt', 'No sunlight is involved'), txt('Es gibt keinen Unterschied', 'There is no difference')],
    why: txt('Der Name ist historisch. In der Atmosphäre strömt warme Luft weiter auf; entscheidend ist die Strahlung.', 'The name is historical. In the atmosphere warm air still rises; radiation is what counts.'),
  },
  {
    q: txt('Was passiert im Gewächshaus, wenn man das Dachfenster öffnet?', 'What happens in a glasshouse when you open the roof window?'),
    right: txt('Warme Luft strömt hinaus, es wird kühler', 'Warm air flows out and it gets cooler'),
    wrong: [txt('Es wird noch wärmer', 'It gets even warmer'), txt('Nichts ändert sich', 'Nothing changes'), txt('Das Sonnenlicht kommt nicht mehr herein', 'Sunlight no longer gets in')],
    why: txt('Die Konvektion führt die Wärme ab. Daran erkennt man den Hauptmechanismus.', 'Convection carries the heat away. That reveals the main mechanism.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */

function equilibriumTask(rand: Rand, r: number): Body {
  const s = pick([1361, 2601, 586, 1361], rand);
  const a = pick([0.1, 0.25, 0.3, 0.4, 0.77], rand) + (r % 3) * 0.01;
  const t = equilibriumTemperature(s, a);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Planet ohne Treibhausgase hat S = ${nf(s, l)} W/m² und die Albedo ${nf(a, l, 2)}. Welche Gleichgewichtstemperatur stellt sich ein (in K)? σ = 5,67·10⁻⁸ W/(m²·K⁴)`
        : `A planet without greenhouse gases has S = ${nf(s, l)} W/m² and albedo ${nf(a, l, 2)}. What equilibrium temperature results (in K)? σ = 5.67·10⁻⁸ W/(m²·K⁴)`,
    ),
    answer: round(t, 2),
    tolerance: 1,
    unit: 'K',
    solution: both((l) =>
      l === 'de'
        ? `σT⁴ = (1 − a)·S/4 = ${nf(absorbedFlux(s, a), l, 1)} W/m², also T = ${nf(t, l, 1)} K (${nf(celsius(t), l, 1)} °C).`
        : `σT⁴ = (1 − a)·S/4 = ${nf(absorbedFlux(s, a), l, 1)} W/m², so T = ${nf(t, l, 1)} K (${nf(celsius(t), l, 1)} °C).`,
    ),
  };
}

function wienTask(rand: Rand, r: number): Body {
  const t = pick([255, 288, 300, 450, 600, 1000, 3000, 5772], rand) + (r % 4) * 3;
  const l0 = wienPeak(t);
  return {
    question: both((l) =>
      l === 'de'
        ? `Bei welcher Wellenlänge (in µm) liegt das Maximum der Strahlung eines Körpers mit ${nf(t, l)} K? b = 2898 µm·K`
        : `At which wavelength (in µm) does a body at ${nf(t, l)} K radiate most? b = 2898 µm·K`,
    ),
    answer: round(l0, 3),
    tolerance: Math.max(0.05, l0 * 0.006),
    unit: 'µm',
    solution: both((l) => (l === 'de' ? `Wien: λ = b : T = 2898 µm·K : ${nf(t, l)} K = ${nf(l0, l, 2)} µm.` : `Wien: λ = b / T = 2898 µm·K / ${nf(t, l)} K = ${nf(l0, l, 2)} µm.`)),
  };
}

function layerTask(rand: Rand, r: number): Body {
  const e = pick([0.2, 0.4, 0.5, 0.6, 0.78, 0.9, 1], rand);
  const a = r % 2 ? 0.3 : pick([0.25, 0.35], rand);
  const b = layerBudget(a, e);
  const bare = equilibriumTemperature(1361, a);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein-Schicht-Modell: ohne Atmosphäre wäre der Boden ${nf(bare, l, 1)} K warm. Die Schicht nimmt den Anteil ε = ${nf(e, l, 2)} auf. Welche Bodentemperatur (in K) folgt?`
        : `One-layer model: without atmosphere the ground would be at ${nf(bare, l, 1)} K. The layer absorbs the share ε = ${nf(e, l, 2)}. What ground temperature (in K) results?`,
    ),
    answer: round(b.surfaceK, 2),
    tolerance: 1,
    unit: 'K',
    solution: both((l) =>
      l === 'de'
        ? `T = T₀ · (2 : (2 − ε))^¼ = ${nf(bare, l, 1)} K · (2 : ${nf(2 - e, l, 2)})^¼ = ${nf(b.surfaceK, l, 1)} K.`
        : `T = T₀ · (2 / (2 − ε))^¼ = ${nf(bare, l, 1)} K · (2 / ${nf(2 - e, l, 2)})^¼ = ${nf(b.surfaceK, l, 1)} K.`,
    ),
  };
}

function backTask(rand: Rand, r: number): Body {
  const a = pick([0.2, 0.3, 0.4], rand);
  const absorbed = Math.round(absorbedFlux(1361, a));
  const up = Math.round(emissionOf(pick([270, 280, 285, 288, 290], rand) + (r % 3))); // Abstrahlung des Bodens
  const value = up - absorbed;
  return {
    question: both((l) =>
      l === 'de'
        ? `Im Gleichgewicht nimmt der Boden ${nf(absorbed, l)} W/m² Sonnenlicht auf und strahlt ${nf(up, l)} W/m² ab (nur Strahlung). Wie groß ist die Gegenstrahlung (in W/m²)?`
        : `In equilibrium the ground absorbs ${nf(absorbed, l)} W/m² of sunlight and emits ${nf(up, l)} W/m² (radiation only). How large is the back radiation (in W/m²)?`,
    ),
    answer: value,
    tolerance: 0.6,
    unit: 'W/m²',
    solution: both((l) => (l === 'de' ? `Bilanz am Boden: aufgenommen + Gegenstrahlung = Abstrahlung, also ${nf(up, l)} − ${nf(absorbed, l)} = ${nf(value, l)} W/m².` : `Budget at the ground: absorbed + back radiation = emission, so ${nf(up, l)} − ${nf(absorbed, l)} = ${nf(value, l)} W/m².`)),
  };
}

function warmingTask(rand: Rand, r: number): Body {
  const c = pick([350, 420, 490, 560, 700, 840, 1120], rand) + (r % 3) * 10;
  const s = pick([2.5, 3, 4], rand);
  const force = r % 2 === 0;
  if (force) {
    const f = forcing(c);
    return {
      question: both((l) =>
        l === 'de'
          ? `Der CO₂-Gehalt steigt von 280 auf ${nf(c, l)} ppm. Wie groß ist der Strahlungsantrieb ΔF = 5,35 · ln(c : 280) W/m²?`
          : `CO₂ rises from 280 to ${nf(c, l)} ppm. What is the radiative forcing ΔF = 5.35 · ln(c / 280) W/m²?`,
      ),
      answer: round(f, 3),
      tolerance: 0.05,
      unit: 'W/m²',
      solution: both((l) => (l === 'de' ? `ΔF = 5,35 · ln(${nf(c, l)} : 280) = 5,35 · ${nf(Math.log(c / 280), l, 3)} = ${nf(f, l, 2)} W/m².` : `ΔF = 5.35 · ln(${nf(c, l)} / 280) = 5.35 · ${nf(Math.log(c / 280), l, 3)} = ${nf(f, l, 2)} W/m².`)),
    };
  }
  const d = warming(c, s);
  return {
    question: both((l) =>
      l === 'de'
        ? `Angenommen, eine CO₂-Verdopplung erwärmt um ${nf(s, l, 1)} °C (Gleichgewicht). Um wie viel °C erwärmt der Anstieg von 280 auf ${nf(c, l)} ppm? ΔT = S · log₂(c : 280)`
        : `Suppose doubling CO₂ warms by ${nf(s, l, 1)} °C (equilibrium). By how many °C does the rise from 280 to ${nf(c, l)} ppm warm? ΔT = S · log₂(c / 280)`,
    ),
    answer: round(d, 3),
    tolerance: 0.1,
    unit: '°C',
    solution: both((l) => (l === 'de' ? `log₂(${nf(c, l)} : 280) = ${nf(Math.log2(c / 280), l, 3)} Verdopplungen; ΔT = ${nf(s, l, 1)} °C · ${nf(Math.log2(c / 280), l, 3)} = ${nf(d, l, 2)} °C.` : `log₂(${nf(c, l)} / 280) = ${nf(Math.log2(c / 280), l, 3)} doublings; ΔT = ${nf(s, l, 1)} °C · ${nf(Math.log2(c / 280), l, 3)} = ${nf(d, l, 2)} °C.`)),
  };
}

function feedbackTask(rand: Rand, r: number): Body {
  const t0 = pick([1, 1.2, 1.5, 2], rand);
  const f = pick([0.25, 0.4, 0.5, 0.6, 0.75], rand) + (r % 2) * 0.05;
  const value = t0 / (1 - f);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Anfangserwärmung von ${nf(t0, l, 1)} °C wird rückgekoppelt: Jede Runde bringt den Faktor f = ${nf(f, l, 2)} des vorigen Zuwachses dazu. Wie groß ist die gesamte Erwärmung (in °C) nach sehr vielen Runden?`
        : `An initial warming of ${nf(t0, l, 1)} °C feeds back: each round adds f = ${nf(f, l, 2)} times the previous increase. What is the total warming (in °C) after very many rounds?`,
    ),
    answer: round(value, 3),
    tolerance: 0.05,
    unit: '°C',
    solution: both((l) => (l === 'de' ? `Geometrische Reihe: ΔT = ΔT₀ : (1 − f) = ${nf(t0, l, 1)} : ${nf(1 - f, l, 2)} = ${nf(value, l, 2)} °C.` : `Geometric series: ΔT = ΔT₀ / (1 − f) = ${nf(t0, l, 1)} / ${nf(1 - f, l, 2)} = ${nf(value, l, 2)} °C.`)),
  };
}

/** Grundniveau an ungeraden Stellen 0, 2, 4 …; erhöhtes Niveau dazwischen. */
const KINDS: ((rand: Rand, round_: number) => Body)[] = [
  quarterTask,
  equilibriumTask,
  absorbedTask,
  wienTask,
  (rand, r) => choose(GAS_QUESTIONS, r, rand),
  layerTask,
  (rand, r) => choose(ABSORB_QUESTIONS, r, rand),
  backTask,
  (rand, r) => choose(OZONE_QUESTIONS, r, rand),
  warmingTask,
  (rand, r) => choose(HOUSE_QUESTIONS, r, rand),
  feedbackTask,
];

export const PHOTOS: ImageKey[] = ['sonne', 'erde', 'schneefeld', 'waermebild', 'sprudel', 'wolken', 'winter', 'thermometer', 'satellit', 'messstation', 'gewaechshaus', 'gletscher'];

export const MORE: ImageKey[][] = [
  ['mars', 'satellit', 'venus'],
  ['venus', 'mars', 'mond'],
  ['meer', 'wueste', 'eisberg'],
  ['sonne', 'topf', 'kraftwerk'],
  ['kuh', 'reisfeld', 'trockeneis'],
  ['erde', 'see', 'solarpanel'],
  ['raureif', 'see', 'wald'],
  ['winter', 'waermebild', 'thermoskanne'],
  ['solarpanel', 'wetterballon', 'erde'],
  ['fossil', 'kraftwerk', 'wald'],
  ['auto', 'fenster', 'topf'],
  ['polarmeer', 'eisberg', 'wetterballon'],
];

export function makeTask(n: number): Task {
  const num = Number.isFinite(n) ? Math.min(999, Math.max(1, Math.round(n))) : 1;
  const kind = (num - 1) % TASK_COUNT;
  const roundNo = Math.floor((num - 1) / TASK_COUNT);
  const rand = seededRandom(9173 + num * 137);
  rand();
  const body = KINDS[kind]!(rand, roundNo);
  return { tolerance: 0, ...body, n: num, kind, level: kind % 2 === 0 ? 'basic' : 'advanced', photo: PHOTOS[kind]!, more: MORE[kind]! };
}

/** Zahl aus der Eingabe: Komma oder Punkt, Minuszeichen, Einheit am Ende erlaubt. */
export function parseNumber(s: string): number | null {
  const m = /^\s*([+\-−]?\d+(?:[.,]\d+)?)\s*(?:W\/m²|W\/m2|W|K|°C|µm|um)?\s*$/i.exec(s);
  return m ? Number(m[1]!.replace('−', '-').replace(',', '.')) : null;
}

export function checkTask(task: Task, input: string): Verdict {
  const value = parseNumber(input);
  if (value === null) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(value) || value < 1 || value > task.options.length) return 'invalid';
    return value - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(value - task.answer) <= task.tolerance + 1e-9 ? 'ok' : 'wrong';
}

/** Eingabe, die sicher angenommen wird (für Tests und Beispiele). */
export const acceptedInput = (task: Task): string => (task.options ? String(task.answer + 1) : String(task.answer).replace('.', ','));
