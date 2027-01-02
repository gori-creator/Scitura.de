/**
 * Übungsaufgaben „Fotosynthese: Licht, CO₂ und Temperatur“: sechs Arten je Niveau,
 * zusammen zwölf. Zahlen und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { seededRandom } from '../../../sim-core';
import { FACTORS, gross, limiting, net, respiration, type Conditions, type Factor, type LeafId } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'abstand' | 'netto' | 'bremse' | 'blatt' | 'aussage' | 'rate' | 'komp' | 'atmung' | 'deutung' | 'formel' | 'haus' | 'bilanz';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['abstand', 'netto', 'bremse', 'aussage', 'blatt', 'rate'],
  erhoeht: ['komp', 'atmung', 'deutung', 'formel', 'haus', 'bilanz'],
};

export type TaskFigure =
  | { type: 'haus' }
  | { type: 'komp'; pMax: number; resp: number }
  | { type: 'blaetter' };

export interface PhotoTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  figure?: TaskFigure;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
type Rand = () => number;
const pick = <T>(r: Rand, a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length]!;

function mix<T>(r: Rand, items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 1): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

/** Kompensationspunkt der Aufgabenkurve P_max · (1 − e^(−0,05 · I / P_max)) − Atmung */
export const compOf = (pMax: number, resp: number): number => (-pMax / 0.05) * Math.log(1 - resp / pMax);

const RIGHT: readonly Loc[] = [
  L('Pflanzen atmen Tag und Nacht.', 'Plants respire day and night.'),
  L('Am Lichtkompensationspunkt sind Fotosynthese und Zellatmung gleich stark.', 'At the light compensation point photosynthesis and respiration are equally strong.'),
  L('Bei schwachem Licht hilft zusätzliches CO₂ kaum.', 'In weak light additional CO₂ hardly helps.'),
  L('Bei sehr starkem Licht steigt die Fotosynthese kaum noch.', 'In very strong light photosynthesis hardly increases any further.'),
  L('Der Kohlenstoff im Traubenzucker stammt aus dem CO₂ der Luft.', 'The carbon in glucose comes from the CO₂ in the air.'),
  L('Bei großer Hitze sinkt die Fotosynthese.', 'In great heat photosynthesis drops.'),
];
const WRONG: readonly Loc[] = [
  L('Pflanzen atmen nur nachts.', 'Plants respire only at night.'),
  L('Mehr Licht macht die Fotosynthese immer weiter schneller.', 'More light always makes photosynthesis faster and faster.'),
  L('Am Lichtkompensationspunkt gibt es keine Fotosynthese.', 'At the light compensation point there is no photosynthesis.'),
  L('Eine Pflanze baut ihre Trockenmasse vor allem aus Erde auf.', 'A plant builds most of its dry mass from soil.'),
  L('Je heißer es ist, desto mehr Traubenzucker entsteht.', 'The hotter it is, the more glucose is made.'),
  L('Bei Licht steht die Zellatmung still.', 'In light, respiration stops.'),
  L('Zusätzliches CO₂ hilft immer gleich viel.', 'Additional CO₂ always helps equally.'),
];

interface Meaning {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
const MEANING: readonly Meaning[] = [
  {
    q: L('Was gilt genau am Lichtkompensationspunkt?', 'What is true exactly at the light compensation point?'),
    right: L('Das Blatt nimmt so viel CO₂ auf, wie es abgibt.', 'The leaf takes up as much CO₂ as it releases.'),
    wrong: [L('Das Blatt macht keine Fotosynthese.', 'The leaf does no photosynthesis.'), L('Das Blatt atmet nicht.', 'The leaf does not respire.'), L('Die Fotosynthese ist gesättigt.', 'Photosynthesis is saturated.')],
    why: L('Brutto-Fotosynthese und Zellatmung sind gleich groß, also ist die Netto-Fotosynthese null. Beide Vorgänge laufen.', 'Gross photosynthesis and respiration are equal, so net photosynthesis is zero. Both processes are running.'),
  },
  {
    q: L('Die Lichtkurve verläuft bei starkem Licht flach. Was hebt das Plateau an?', 'The light curve is flat in strong light. What raises the plateau?'),
    right: L('mehr CO₂', 'more CO₂'),
    wrong: [L('noch mehr Licht', 'even more light'), L('weniger CO₂', 'less CO₂'), L('Kälte', 'cold')],
    why: L('Auf dem Plateau begrenzt nicht mehr das Licht. Mehr CO₂ (oder eine günstigere Temperatur) hebt den Höchstwert.', 'On the plateau light is no longer limiting. More CO₂ (or a more suitable temperature) raises the maximum.'),
  },
  {
    q: L('Warum liegt der Kompensationspunkt eines Schattenblatts bei weniger Licht?', 'Why is the compensation point of a shade leaf at less light?'),
    right: L('Es atmet weniger.', 'It respires less.'),
    wrong: [L('Es atmet mehr.', 'It respires more.'), L('Es braucht kein CO₂.', 'It needs no CO₂.'), L('Es ist dicker als ein Sonnenblatt.', 'It is thicker than a sun leaf.')],
    why: L('Das dünne Schattenblatt hat eine geringe Zellatmung. Schon wenig Licht gleicht sie aus.', 'The thin shade leaf has a low rate of respiration. Even a little light makes up for it.'),
  },
  {
    q: L('Warum sinkt die Netto-Fotosynthese bei 38 °C, obwohl genug Licht und CO₂ da sind?', 'Why does net photosynthesis drop at 38 °C although there is enough light and CO₂?'),
    right: L('Enzyme arbeiten schlechter, und die Zellatmung steigt.', 'Enzymes work less well, and respiration rises.'),
    wrong: [L('Das Licht wird bei Hitze schwächer.', 'Light gets weaker in the heat.'), L('Die Zellatmung hört auf.', 'Respiration stops.'), L('Die Luft enthält kein CO₂ mehr.', 'The air no longer contains any CO₂.')],
    why: L('Die Fotosynthese hat ein Temperaturoptimum, die Atmung nimmt in diesem Bereich weiter zu. Der Abstand der beiden Kurven wird kleiner.', 'Photosynthesis has a temperature optimum, while respiration keeps rising in this range. The gap between the two curves shrinks.'),
  },
  {
    q: L('Ein Blatt steht lange im Dunkeln. Was misst man?', 'A leaf is kept in the dark for a long time. What do you measure?'),
    right: L('Das Blatt gibt CO₂ ab.', 'The leaf releases CO₂.'),
    wrong: [L('Das Blatt nimmt CO₂ auf.', 'The leaf takes up CO₂.'), L('Es gibt keinen Gasaustausch.', 'There is no gas exchange.'), L('Das Blatt gibt Sauerstoff ab.', 'The leaf releases oxygen.')],
    why: L('Ohne Licht gibt es keine Fotosynthese. Die Zellatmung läuft weiter und setzt CO₂ frei.', 'Without light there is no photosynthesis. Respiration continues and releases CO₂.'),
  },
];

const NAME: Record<Factor, Loc> = { I: L('das Licht', 'light'), C: L('das CO₂', 'CO₂'), T: L('die Temperatur', 'temperature') };
/** eindeutige Lagen für „Was begrenzt?“ */
const CASES: readonly Conditions[] = [
  { I: 40, C: 420, T: 24 },
  { I: 60, C: 1000, T: 22 },
  { I: 100, C: 800, T: 24 },
  { I: 1800, C: 200, T: 25 },
  { I: 2000, C: 300, T: 24 },
  { I: 1600, C: 150, T: 26 },
  { I: 1500, C: 420, T: 6 },
  { I: 1800, C: 800, T: 8 },
  { I: 1200, C: 600, T: 4 },
];

const WHY: Record<Factor, Loc> = {
  I: L('Es ist fast dunkel, CO₂ und Temperatur sind günstig. Erst mehr Licht bringt deutlich mehr.', 'It is almost dark, while CO₂ and temperature are suitable. Only more light makes a clear difference.'),
  C: L('Licht und Temperatur sind günstig, aber die Luft enthält sehr wenig CO₂ (normal sind etwa 420 ppm).', 'Light and temperature are suitable, but the air contains very little CO₂ (normal is about 420 ppm).'),
  T: L('Licht und CO₂ sind reichlich da, aber es ist zu kalt: Die Enzyme arbeiten langsam.', 'There is plenty of light and CO₂, but it is too cold: the enzymes work slowly.'),
};

export function makeTask(n: number, level: Level): PhotoTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 23 : 5003));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: PhotoTask['data'] = {}, figure?: TaskFigure): PhotoTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: PhotoTask['data'], figure?: TaskFigure): PhotoTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  switch (kind) {
    case 'abstand': {
      const d = pick(r, [10, 15, 20, 25] as const);
      const k = pick(r, [2, 2, 3, 4] as const);
      const start = pick(r, [360, 720, 1440] as const);
      const a = start / (k * k);
      return numeric(
        L(`Eine Lampe steht ${d} cm vor der Wasserpest. Dort kommen ${start} Lichteinheiten an. Wie viele sind es bei ${d * k} cm? Das Licht sinkt mit dem Quadrat des Abstands.`, `A lamp stands ${d} cm from the waterweed, where ${start} units of light arrive. How many arrive at ${d * k} cm? Light falls with the square of the distance.`),
        a,
        0.51,
        '',
        L(`${k}-facher Abstand heißt ${k} · ${k} = ${k * k}-mal weniger Licht: ${start} : ${k * k} = ${num(a, 'de')}.`, `${k} times the distance means ${k} · ${k} = ${k * k} times less light: ${start} ÷ ${k * k} = ${num(a, 'en')}.`),
        { d, k, start },
      );
    }
    case 'netto': {
      const g = pick(r, [6, 8, 10, 12, 15, 18, 20, 22] as const);
      const a = pick(r, [1, 1.5, 2, 2.5, 3] as const);
      const back = r() < 0.4;
      return back
        ? numeric(
            L(`Ein Blatt nimmt im Licht netto ${num(g - a, 'de')} µmol CO₂ je m² und Sekunde auf. Im Dunkeln gibt es ${num(a, 'de')} ab. Wie groß ist die Brutto-Fotosynthese?`, `In light a leaf takes up a net ${num(g - a, 'en')} µmol of CO₂ per m² and second. In the dark it releases ${num(a, 'en')}. How large is gross photosynthesis?`),
            g,
            0.01,
            'µmol/(m²·s)',
            L(`Brutto = Netto + Zellatmung = ${num(g - a, 'de')} + ${num(a, 'de')} = ${num(g, 'de')}.`, `Gross = net + respiration = ${num(g - a, 'en')} + ${num(a, 'en')} = ${num(g, 'en')}.`),
            { g, a, back: 1 },
          )
        : numeric(
            L(`Ein Blatt bindet durch Fotosynthese ${num(g, 'de')} µmol CO₂ je m² und Sekunde. Durch Zellatmung gibt es ${num(a, 'de')} ab. Wie viel nimmt es netto auf?`, `By photosynthesis a leaf fixes ${num(g, 'en')} µmol of CO₂ per m² and second. By respiration it releases ${num(a, 'en')}. How much does it take up net?`),
            g - a,
            0.01,
            'µmol/(m²·s)',
            L(`Netto = Brutto − Zellatmung = ${num(g, 'de')} − ${num(a, 'de')} = ${num(g - a, 'de')}.`, `Net = gross − respiration = ${num(g, 'en')} − ${num(a, 'en')} = ${num(g - a, 'en')}.`),
            { g, a, back: 0 },
          );
    }
    case 'bremse': {
      const c = CASES[(round * 4 + (nn % 5)) % CASES.length]!;
      const f = limiting(c)!;
      return choice(
        L(`Ein Blatt bekommt ${c.I} µmol/(m²·s) Licht, ${c.C} ppm CO₂ und hat ${c.T} °C. Volle Mittagssonne sind etwa 2000. Was bremst die Fotosynthese am stärksten?`, `A leaf gets ${c.I} µmol/(m²·s) of light, ${c.C} ppm of CO₂ and is at ${c.T} °C. Full midday sun is about 2000. What limits photosynthesis most?`),
        NAME[f],
        FACTORS.filter((x) => x !== f).map((x) => NAME[x]),
        WHY[f],
        { I: c.I, C: c.C, T: c.T, f },
      );
    }
    case 'blatt': {
      const weak = r() < 0.5;
      const I = weak ? pick(r, [15, 20, 25, 30, 40] as const) : pick(r, [400, 600, 800, 1000, 1500] as const);
      const sun = L('das Sonnenblatt', 'the sun leaf');
      const shade = L('das Schattenblatt', 'the shade leaf');
      return choice(
        L(`Welches Blatt nimmt bei ${I} µmol/(m²·s) Licht netto mehr CO₂ auf?`, `Which leaf takes up more CO₂ net at ${I} µmol/(m²·s) of light?`),
        weak ? shade : sun,
        [weak ? sun : shade, L('beide gleich viel', 'both the same')],
        weak
          ? L('Das Schattenblatt atmet viel weniger. Bei schwachem Licht liegt es deshalb vorn.', 'The shade leaf respires much less. That is why it is ahead in weak light.')
          : L('Das Sonnenblatt ist dicker und hat mehr Chloroplasten. Bei starkem Licht bindet es viel mehr CO₂.', 'The sun leaf is thicker and has more chloroplasts. In strong light it fixes much more CO₂.'),
        { I, leaf: (weak ? 'schatten' : 'sonne') satisfies LeafId },
        { type: 'blaetter' },
      );
    }
    case 'aussage': {
      const right = RIGHT[(round * 5 + nn) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'rate': {
      const min = pick(r, [2, 3, 4, 5] as const);
      const rate = pick(r, [6, 8, 12, 15, 18, 24, 30] as const);
      return numeric(
        L(`Eine Wasserpest gibt in ${min} Minuten ${min * rate} Gasbläschen ab. Wie viele sind das pro Minute?`, `A waterweed gives off ${min * rate} gas bubbles in ${min} minutes. How many is that per minute?`),
        rate,
        0.01,
        '',
        L(`${min * rate} : ${min} = ${rate} Bläschen pro Minute. Die Zahl ist nur ein grobes Maß, denn die Bläschen sind verschieden groß.`, `${min * rate} ÷ ${min} = ${rate} bubbles per minute. The number is only a rough measure, because the bubbles differ in size.`),
        { min, rate },
      );
    }
    case 'komp': {
      const [pMax, resp] = pick(r, [[20, 1], [20, 2], [25, 1.5], [15, 1], [15, 2], [10, 0.5], [10, 1], [12, 3]] as const);
      const c = compOf(pMax, resp);
      return numeric(
        L('Lies den Lichtkompensationspunkt ab (in µmol/(m²·s)).', 'Read off the light compensation point (in µmol/(m²·s)).'),
        c,
        5,
        'µmol/(m²·s)',
        L(`Die Kurve schneidet die Nulllinie bei etwa ${num(c, 'de', 0)} µmol/(m²·s). Dort gleicht die Fotosynthese die Zellatmung gerade aus.`, `The curve crosses the zero line at about ${num(c, 'en', 0)} µmol/(m²·s). There photosynthesis just makes up for respiration.`),
        { pMax, resp },
        { type: 'komp', pMax, resp },
      );
    }
    case 'atmung': {
      const T0 = pick(r, [5, 10, 15] as const);
      const k = pick(r, [1, 2] as const);
      const a0 = pick(r, [0.4, 0.5, 0.6, 0.8, 1.2] as const);
      const f = 2 ** k;
      return numeric(
        L(`Bei ${T0} °C gibt ein Blatt durch Zellatmung ${num(a0, 'de')} µmol CO₂ je m² und Sekunde ab. Wie viel ist es bei ${T0 + 10 * k} °C, wenn sich die Atmung je 10 °C verdoppelt?`, `At ${T0} °C a leaf releases ${num(a0, 'en')} µmol of CO₂ per m² and second by respiration. How much is it at ${T0 + 10 * k} °C if respiration doubles per 10 °C?`),
        a0 * f,
        0.01,
        'µmol/(m²·s)',
        L(`${10 * k} °C mehr: mal ${f}. ${num(a0, 'de')} · ${f} = ${num(a0 * f, 'de')}.`, `${10 * k} °C more: times ${f}. ${num(a0, 'en')} · ${f} = ${num(a0 * f, 'en')}.`),
        { T0, k, a0 },
      );
    }
    case 'deutung': {
      const m = MEANING[round % MEANING.length]!;
      return choice(m.q, m.right, m.wrong, m.why, { item: round % MEANING.length });
    }
    case 'formel': {
      const I = pick(r, [100, 200, 300, 400, 500, 600, 800] as const);
      const leaf = pick(r, ['sonne', 'schatten'] as const);
      const p = leaf === 'sonne' ? 25 : 8;
      const a = gross({ I, C: 420, T: 25 }, leaf);
      const e = (0.05 * I) / p;
      return numeric(
        L(`Berechne die Brutto-Fotosynthese P = P_max · (1 − e^(−0,05 · I / P_max)) für P_max = ${p} µmol/(m²·s) und I = ${I} µmol/(m²·s).`, `Calculate gross photosynthesis P = P_max · (1 − e^(−0.05 · I / P_max)) for P_max = ${p} µmol/(m²·s) and I = ${I} µmol/(m²·s).`),
        a,
        0.11,
        'µmol/(m²·s)',
        L(`0,05 · ${I} : ${p} = ${num(e, 'de', 3)}. ${p} · (1 − e^(−${num(e, 'de', 3)})) ≈ ${num(a, 'de')} µmol/(m²·s).`, `0.05 · ${I} ÷ ${p} = ${num(e, 'en', 3)}. ${p} · (1 − e^(−${num(e, 'en', 3)})) ≈ ${num(a, 'en')} µmol/(m²·s).`),
        { I, leaf },
      );
    }
    case 'haus': {
      const c = CASES[(round * 2 + (nn % 7)) % CASES.length]!;
      const f = limiting(c)!;
      const act: Record<Factor, Loc> = { I: L('Lampen einschalten', 'switch on lamps'), C: L('CO₂ zuführen', 'add CO₂'), T: L('heizen', 'heat') };
      return choice(
        L(`Im Gewächshaus sind es ${c.I} µmol/(m²·s) Licht, ${c.C} ppm CO₂ und ${c.T} °C. Welche einzelne Maßnahme bringt am meisten?`, `In a greenhouse there are ${c.I} µmol/(m²·s) of light, ${c.C} ppm of CO₂ and ${c.T} °C. Which single measure brings the most?`),
        act[f],
        [...FACTORS.filter((x) => x !== f).map((x) => act[x]), L('stärker schattieren', 'provide more shade')],
        WHY[f],
        { I: c.I, C: c.C, T: c.T, f },
        { type: 'haus' },
      );
    }
    case 'bilanz': {
      const day = pick(r, [8, 10, 12, 14] as const);
      const nt = pick(r, [6, 8, 10, 12] as const);
      const re = pick(r, [0.5, 1, 1.5] as const);
      const a = day * nt - (24 - day) * re;
      return numeric(
        L(`Ein Blatt nimmt ${day} Stunden lang netto ${nt} mmol CO₂ je m² und Stunde auf. In den übrigen Stunden ist es dunkel, und es gibt ${num(re, 'de')} mmol je m² und Stunde ab. Wie viel nimmt es in 24 Stunden insgesamt auf?`, `For ${day} hours a leaf takes up a net ${nt} mmol of CO₂ per m² and hour. For the rest of the day it is dark and the leaf releases ${num(re, 'en')} mmol per m² and hour. How much does it take up in 24 hours in total?`),
        a,
        0.05,
        'mmol/m²',
        L(`Hell: ${day} · ${nt} = ${day * nt}. Dunkel: ${24 - day} · ${num(re, 'de')} = ${num((24 - day) * re, 'de')}. Zusammen ${day * nt} − ${num((24 - day) * re, 'de')} = ${num(a, 'de')} mmol/m².`, `Light: ${day} · ${nt} = ${day * nt}. Dark: ${24 - day} · ${num(re, 'en')} = ${num((24 - day) * re, 'en')}. In total ${day * nt} − ${num((24 - day) * re, 'en')} = ${num(a, 'en')} mmol/m².`),
        { day, nt, re },
      );
    }
  }
}

/** für Tests: Nettowerte beider Blätter */
export const bothNet = (I: number): { sonne: number; schatten: number } => ({ sonne: net({ I, C: 420, T: 25 }, 'sonne'), schatten: gross({ I, C: 420, T: 25 }, 'schatten') - respiration(25, 'schatten') });

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(t: PhotoTask, raw: string): boolean | null {
  const s = raw.trim().replace(/−/g, '-').replace(',', '.').replace(/\s*(%|µmol.*|mmol.*)$/i, '');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
