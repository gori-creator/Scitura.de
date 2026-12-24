/**
 * Aufgaben der Ansicht „Üben“: 12 Arten in zwei Niveaus. Aufgabennummer und
 * Art hängen fest zusammen (Nr. 1 → Art 1, Nr. 13 wieder Art 1 mit anderen
 * Zahlen). Jede Lösung wird aus denselben Werten berechnet, die in der Aufgabe
 * stehen.
 */
import { seededRandom } from '../../../sim-core';
import { atLeast, expCdf, expQuantile, geoCdf, geoMinTrials, geoPmf, hyperPmf, poissonPmf } from './model';
import { pl } from './common';
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export type Level = 'basic' | 'adv';
export type SketchKind = 'timeline' | 'urn' | 'trials' | 'curve' | 'axis' | 'tree';
export type Verdict = 'ok' | 'no' | 'invalid';

export interface Task {
  /** Art 0 … 11 */
  type: number;
  level: Level;
  question: Txt;
  /** Zahlenfeld: Sollwert in der angezeigten Einheit, erlaubte Abweichung */
  answer: number;
  tolerance: number;
  /** Einheit hinter dem Eingabefeld */
  unit: Txt;
  /** Antippbare Antworten (dann ist `answer` die Nummer ab 1) */
  options?: Txt[];
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  sketch: SketchKind;
}

export const MAX_TASK = 999;
export const TASK_TYPES = 12;
/** Arten im Grundniveau (die übrigen sind erhöht). */
export const BASIC_TYPES: readonly number[] = [0, 1, 2, 3, 4, 5];

const T = (de: string, en: string): Txt => ({ de, en });

export const num = (x: number, d: number, lang: 'de' | 'en'): string => {
  let s = x.toFixed(d);
  if (d > 0) s = s.replace(/\.?0+$/, '');
  if (lang === 'de') s = s.replace('.', ',');
  return s.replace('-', '−');
};
const both = (x: number, d: number): [string, string] => [num(x, d, 'de'), num(x, d, 'en')];
/** Prozent mit einer Nachkommastelle. */
const pct = (p: number): [string, string] => [`${num(100 * p, 1, 'de')} %`, `${num(100 * p, 1, 'en')} %`];

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
const int = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));

const percentAnswer = (p: number) => ({ answer: Math.round(1000 * p) / 10, tolerance: 0.11, unit: T('%', '%') });

/** Antworten mischen; die richtige steht danach an Stelle `answer` (ab 1). */
function choiceAnswer(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { options: all, answer: all.indexOf(right) + 1, tolerance: 0, unit: T('', '') };
}

/* ---------------- Sachzusammenhänge ---------------- */

interface Stream {
  place: Txt;
  what: Txt;
  one: Txt;
  per: Txt;
  tiles: [ImageKey, ImageKey];
}
const STREAMS: readonly Stream[] = [
  { place: T('Bei einer Hotline', 'At a helpline'), what: T('Anrufe', 'calls'), one: T('Anruf', 'call'), per: T('pro Minute', 'per minute'), tiles: ['headset', 'handy'] },
  { place: T('An einer Messstelle', 'At a measuring point'), what: T('Autos', 'cars'), one: T('Auto', 'car'), per: T('pro Minute', 'per minute'), tiles: ['autoOben', 'ampel'] },
  { place: T('In einem Manuskript', 'In a manuscript'), what: T('Tippfehler', 'typos'), one: T('Tippfehler', 'typo'), per: T('pro Seite', 'per page'), tiles: ['buch', 'lupe'] },
  { place: T('Bei einem schwachen Präparat', 'For a weak source'), what: T('Zerfälle', 'decays'), one: T('Zerfall', 'decay'), per: T('pro Sekunde', 'per second'), tiles: ['zaehlrohr', 'zaehlgeraet'] },
  { place: T('In einer Bäckerei', 'In a bakery'), what: T('Rosinen', 'raisins'), one: T('Rosine', 'raisin'), per: T('pro Stück Kuchen', 'per slice of cake'), tiles: ['rosinenkuchen', 'brot'] },
];

/* ---------------- die zwölf Arten ---------------- */

type Builder = (r: Rnd) => Omit<Task, 'type' | 'level'>;

const poissonPoint: Builder = (r) => {
  const s = pick(r, STREAMS);
  const lam = pick(r, [1.5, 2, 2.5, 3, 4]);
  const k = int(r, 0, 4);
  const p = poissonPmf(lam, k);
  const [l1, l2] = both(lam, 1);
  const [a, b] = pct(p);
  return {
    question: T(
      `${s.place.de} gibt es im Mittel ${l1} ${s.what.de} ${s.per.de}, unabhängig voneinander und mit gleichbleibender Rate. Wie groß ist die Wahrscheinlichkeit für genau ${k} ${pl(k, s.one.de, s.what.de)} ${s.per.de}? Angabe in Prozent.`,
      `${s.place.en} there are on average ${l2} ${s.what.en} ${s.per.en}, independent of each other and at a constant rate. What is the probability of exactly ${k} ${pl(k, s.one.en, s.what.en)} ${s.per.en}? Give it in percent.`,
    ),
    ...percentAnswer(p),
    solution: T(
      `Poisson mit λ = ${l1}: P(X = ${k}) = λ^{${k}} / ${k}! · e^{−${l1}} ≈ ${a}.`,
      `Poisson with λ = ${l2}: P(X = ${k}) = λ^{${k}} / ${k}! · e^{−${l2}} ≈ ${b}.`,
    ),
    tiles: s.tiles,
    sketch: 'timeline',
  };
};

const hyperPoint: Builder = (r) => {
  const N = pick(r, [20, 30, 40, 50]);
  const M = int(r, 3, 8);
  const n = int(r, 4, 6);
  const k = int(r, 0, 2);
  const p = hyperPmf(N, M, n, k);
  const [a, b] = pct(p);
  return {
    question: T(
      `In einer Kiste liegen ${N} Bauteile, davon sind ${M} fehlerhaft. ${n} Bauteile werden ohne Zurücklegen geprüft. Wie groß ist die Wahrscheinlichkeit, dass genau ${k} davon fehlerhaft ${pl(k, 'ist', 'sind')}? Angabe in Prozent.`,
      `A box holds ${N} components, ${M} of them faulty. ${n} components are tested without replacement. What is the probability that exactly ${k} of them ${pl(k, 'is', 'are')} faulty? Give it in percent.`,
    ),
    ...percentAnswer(p),
    solution: T(
      `Hypergeometrisch: P(X = ${k}) = (${M} über ${k}) · (${N - M} über ${n - k}) / (${N} über ${n}) ≈ ${a}.`,
      `Hypergeometric: P(X = ${k}) = C(${M}, ${k}) · C(${N - M}, ${n - k}) / C(${N}, ${n}) ≈ ${b}.`,
    ),
    tiles: ['holzkiste', 'messschieber'],
    sketch: 'urn',
  };
};

const GEO: readonly { p: number; de: string; en: string; pde: string; pen: string; tiles: [ImageKey, ImageKey] }[] = [
  { p: 1 / 6, de: 'Beim Würfeln zählt nur die Sechs als Treffer', en: 'When rolling a die, only a six counts as a hit', pde: '1/6', pen: '1/6', tiles: ['wuerfel', 'sanduhr'] },
  { p: 0.5, de: 'Beim Münzwurf zählt „Kopf“ als Treffer', en: 'When tossing a coin, “heads” counts as a hit', pde: '1/2', pen: '1/2', tiles: ['muenze', 'handzaehler'] },
  { p: 0.25, de: 'Bei einer Frage mit vier Antworten wird geraten (Treffer: richtig geraten)', en: 'A question with four options is guessed (hit: guessed right)', pde: '0,25', pen: '0.25', tiles: ['briefumschlag', 'lupe'] },
  { p: 0.2, de: 'Ein Saatkorn keimt mit der Wahrscheinlichkeit 0,2; gesät wird nacheinander, bis eines keimt', en: 'A seed germinates with probability 0.2; seeds are sown one after another until one sprouts', pde: '0,2', pen: '0.2', tiles: ['keimschale', 'leinsamen'] },
  { p: 0.1, de: 'Ein Anruf erreicht das Amt mit der Wahrscheinlichkeit 0,1; es wird immer wieder neu gewählt', en: 'A call gets through with probability 0.1; it is dialled again and again', pde: '0,1', pen: '0.1', tiles: ['handy', 'stoppuhr'] },
];

const geoPoint: Builder = (r) => {
  const g = pick(r, GEO);
  const k = int(r, 2, 5);
  const p = geoPmf(g.p, k);
  const [a, b] = pct(p);
  return {
    question: T(
      `${g.de} (p = ${g.pde}, Versuche unabhängig). Wie groß ist die Wahrscheinlichkeit, dass der erste Treffer genau im ${k}. Versuch kommt? Angabe in Prozent.`,
      `${g.en} (p = ${g.pen}, trials independent). What is the probability that the first hit comes exactly on trial ${k}? Give it in percent.`,
    ),
    ...percentAnswer(p),
    solution: T(
      `Erst ${k - 1}-mal kein Treffer, dann ein Treffer: (1 − p)^{${k - 1}} · p ≈ ${a}.`,
      `First ${k - 1} misses, then a hit: (1 − p)^{${k - 1}} · p ≈ ${b}.`,
    ),
    tiles: g.tiles,
    sketch: 'trials',
  };
};

const expCdfTask: Builder = (r) => {
  const c = pick(r, [
    { de: 'Bei einer Hotline', en: 'At a helpline', whatDe: 'Anrufe', whatEn: 'calls', unit: 'min', tiles: ['headset', 'wanduhr'] as [ImageKey, ImageKey] },
    { de: 'Bei einem Präparat', en: 'For a source', whatDe: 'Zerfälle', whatEn: 'decays', unit: 's', tiles: ['zaehlrohr', 'stoppuhr'] as [ImageKey, ImageKey] },
    { de: 'Am Bahnsteig', en: 'On the platform', whatDe: 'Züge (zufällig, ohne Fahrplan)', whatEn: 'trains (random, no timetable)', unit: 'min', tiles: ['bahnsteig', 'wanduhr'] as [ImageKey, ImageKey] },
  ]);
  const mean = pick(r, [2, 4, 5, 10]);
  const t = pick(r, [1, 2, 3, 5, 8]);
  const p = expCdf(1 / mean, t);
  const [a, b] = pct(p);
  return {
    question: T(
      `${c.de} vergehen zwischen zwei Ereignissen (${c.whatDe}) im Mittel ${mean} ${c.unit}; die Wartezeit ist exponentialverteilt. Wie groß ist die Wahrscheinlichkeit, höchstens ${t} ${c.unit} zu warten? Angabe in Prozent.`,
      `${c.en} there are on average ${mean} ${c.unit} between two events (${c.whatEn}); the waiting time is exponentially distributed. What is the probability of waiting at most ${t} ${c.unit}? Give it in percent.`,
    ),
    ...percentAnswer(p),
    solution: T(
      `Rate λ = 1/${mean} je ${c.unit}: P(T ≤ ${t}) = 1 − e^{−${t}/${mean}} ≈ ${a}.`,
      `Rate λ = 1/${mean} per ${c.unit}: P(T ≤ ${t}) = 1 − e^{−${t}/${mean}} ≈ ${b}.`,
    ),
    tiles: c.tiles,
    sketch: 'curve',
  };
};

export const DIST_NAMES: readonly Txt[] = [T('Binomialverteilung', 'Binomial distribution'), T('Poisson-Verteilung', 'Poisson distribution'), T('Hypergeometrische Verteilung', 'Hypergeometric distribution'), T('Geometrische Verteilung', 'Geometric distribution'), T('Exponentialverteilung', 'Exponential distribution')];

const WHICH: readonly { d: number; q: Txt; why: Txt; tiles: [ImageKey, ImageKey] }[] = [
  { d: 0, q: T('Eine Münze wird 20-mal geworfen; gezählt wird, wie oft „Kopf“ erscheint.', 'A coin is tossed 20 times; we count how often “heads” appears.'), why: T('Feste Zahl n = 20 unabhängiger Versuche mit gleichem p.', 'A fixed number n = 20 of independent trials with the same p.'), tiles: ['muenze', 'handzaehler'] },
  { d: 1, q: T('In einem Callcenter wird gezählt, wie viele Anrufe in einer Minute eingehen.', 'A call centre counts how many calls arrive in one minute.'), why: T('Ereignisse in einem Zeitraum, keine feste Zahl von Versuchen.', 'Events in a period of time, no fixed number of trials.'), tiles: ['headset', 'wanduhr'] },
  { d: 2, q: T('Aus 32 Karten werden 5 gezogen, ohne zurückzulegen; gezählt werden die Asse.', 'Five cards are drawn from 32 without replacement; we count the aces.'), why: T('Ziehen ohne Zurücklegen aus einer kleinen Menge.', 'Drawing without replacement from a small set.'), tiles: ['karten', 'holzkiste'] },
  { d: 3, q: T('Es wird gewürfelt, bis die erste Sechs erscheint; gezählt wird die Nummer des Wurfs.', 'A die is rolled until the first six; we count the number of the roll.'), why: T('Warten auf den ersten Treffer in einer Folge gleicher Versuche.', 'Waiting for the first hit in a sequence of identical trials.'), tiles: ['wuerfel', 'sanduhr'] },
  { d: 4, q: T('Gemessen wird die Zeit bis zum nächsten Zerfall eines Präparats mit konstanter Rate.', 'We measure the time until the next decay of a source with constant rate.'), why: T('Stetige Wartezeit bis zum nächsten Ereignis eines Poisson-Stroms.', 'A continuous waiting time until the next event of a Poisson stream.'), tiles: ['zaehlrohr', 'stoppuhr'] },
  { d: 1, q: T('Auf einer Backform wird gezählt, wie viele Rosinen in einem Stück stecken.', 'On a baking tin we count how many raisins are in one slice.'), why: T('Zufällig verteilte Punkte in einer Fläche.', 'Randomly scattered points in an area.'), tiles: ['rosinenkuchen', 'brot'] },
  { d: 2, q: T('Von 100 Flaschen sind 6 falsch gefüllt; 10 werden ohne Zurücklegen geprüft.', 'Six of 100 bottles are filled wrongly; 10 are checked without replacement.'), why: T('Stichprobe ohne Zurücklegen: die Anteile ändern sich bei jedem Zug.', 'Sampling without replacement: the proportions change with every draw.'), tiles: ['abfuellanlage', 'messschieber'] },
  { d: 4, q: T('Gemessen wird, wie lange eine elektronische Schaltung ohne Alterung bis zum ersten Ausfall läuft (konstante Ausfallrate).', 'We measure how long an electronic circuit without ageing runs until its first failure (constant failure rate).'), why: T('Stetige Lebensdauer mit konstanter Ausfallrate.', 'A continuous lifetime with constant failure rate.'), tiles: ['chip', 'festplatte'] },
];

const whichTask: Builder = (r) => {
  const w = pick(r, WHICH);
  const others = [0, 1, 2, 3, 4].filter((i) => i !== w.d);
  while (others.length > 3) others.splice(Math.floor(r() * others.length), 1);
  return {
    question: T(`Welche Verteilung passt? ${w.q.de}`, `Which distribution fits? ${w.q.en}`),
    ...choiceAnswer(r, DIST_NAMES[w.d]!, others.map((i) => DIST_NAMES[i]!)),
    solution: T(`${DIST_NAMES[w.d]!.de}: ${w.why.de}`, `${DIST_NAMES[w.d]!.en}: ${w.why.en}`),
    tiles: w.tiles,
    sketch: 'tree',
  };
};

const poissonMore: Builder = (r) => {
  const s = pick(r, STREAMS);
  const lam = pick(r, [0.5, 1.2, 1.5, 2, 3]);
  const k = int(r, 1, 3);
  const p = atLeast((i) => poissonPmf(lam, i), k);
  const [l1, l2] = both(lam, 1);
  const [a, b] = pct(p);
  return {
    question: T(
      `${s.place.de} gibt es im Mittel ${l1} ${s.what.de} ${s.per.de} (Poisson-Verteilung). Wie wahrscheinlich ${pl(k, 'ist', 'sind')} mindestens ${k}? Angabe in Prozent.`,
      `${s.place.en} there are on average ${l2} ${s.what.en} ${s.per.en} (Poisson distribution). What is the probability of at least ${k}? Give it in percent.`,
    ),
    ...percentAnswer(p),
    solution: T(
      `Gegenereignis: P(X ≥ ${k}) = 1 − P(X ≤ ${k - 1}) ≈ ${a}.`,
      `Complement: P(X ≥ ${k}) = 1 − P(X ≤ ${k - 1}) ≈ ${b}.`,
    ),
    tiles: s.tiles,
    sketch: 'timeline',
  };
};

const poissonScaled: Builder = (r) => {
  const rate = pick(r, [2, 3, 4, 6]);
  const sec = pick(r, [20, 30, 90, 120]);
  const lam = (rate * sec) / 60;
  const k = int(r, 0, 3);
  const p = poissonPmf(lam, k);
  const [l1, l2] = both(lam, 2);
  const [a, b] = pct(p);
  return {
    question: T(
      `Eine Ampelkreuzung passieren im Mittel ${rate} Fahrräder pro Minute, unabhängig voneinander. Wie groß ist die Wahrscheinlichkeit für genau ${k} ${pl(k, 'Fahrrad', 'Fahrräder')} in ${sec} Sekunden? Angabe in Prozent.`,
      `On average ${rate} bicycles per minute pass a crossing, independently of each other. What is the probability of exactly ${k} ${pl(k, 'bicycle', 'bicycles')} within ${sec} seconds? Give it in percent.`,
    ),
    ...percentAnswer(p),
    solution: T(
      `λ gehört zum Zeitraum: λ = ${rate} · ${sec}/60 = ${l1}. Dann P(X = ${k}) = λ^{${k}} / ${k}! · e^{−λ} ≈ ${a}.`,
      `λ belongs to the time window: λ = ${rate} · ${sec}/60 = ${l2}. Then P(X = ${k}) = λ^{${k}} / ${k}! · e^{−λ} ≈ ${b}.`,
    ),
    tiles: ['ampel', 'stoppuhr'],
    sketch: 'timeline',
  };
};

const approxTask: Builder = (r) => {
  const n = pick(r, [200, 400, 500, 1000]);
  const lam = pick(r, [1, 2, 3, 4]);
  const k = int(r, 0, 3);
  const prob = lam / n;
  const p = poissonPmf(lam, k);
  const [p1, p2] = both(prob, 4);
  const [a, b] = pct(p);
  return {
    question: T(
      `Eine Maschine stellt ${n} Glühlampen her; jede ist unabhängig mit der Wahrscheinlichkeit ${p1} defekt. Berechne mit der Poisson-Näherung die Wahrscheinlichkeit für genau ${k} ${pl(k, 'defekte Lampe', 'defekte Lampen')}. Angabe in Prozent.`,
      `A machine produces ${n} light bulbs; each is faulty with probability ${p2}, independently. Use the Poisson approximation to find the probability of exactly ${k} faulty ${pl(k, 'bulb', 'bulbs')}. Give it in percent.`,
    ),
    ...percentAnswer(p),
    solution: T(
      `λ = n · p = ${lam}. Näherung: P(X = ${k}) ≈ λ^{${k}} / ${k}! · e^{−${lam}} ≈ ${a}.`,
      `λ = n · p = ${lam}. Approximation: P(X = ${k}) ≈ λ^{${k}} / ${k}! · e^{−${lam}} ≈ ${b}.`,
    ),
    tiles: ['gluehlampe', 'abfuellanlage'],
    sketch: 'timeline',
  };
};

const hyperAtLeast: Builder = (r) => {
  const c = pick(r, [
    { N: 32, M: 4, n: 5, de: (n: number) => `Aus einem Skatspiel mit 32 Karten, davon 4 Asse, werden ${n} Karten gezogen`, en: (n: number) => `${n} cards are drawn from a 32-card deck with 4 aces`, xDe: 'mindestens ein Ass', xEn: 'at least one ace', tiles: ['karten', 'lupe'] as [ImageKey, ImageKey] },
    { N: 25, M: 3, n: 4, de: (n: number) => `In einer Klasse mit 25 Personen haben 3 keinen Ausweis dabei; ${n} werden zufällig ausgewählt`, en: (n: number) => `In a class of 25 people, 3 have no ID card; ${n} are picked at random`, xDe: 'mindestens eine Person ohne Ausweis', xEn: 'at least one person without an ID card', tiles: ['ausweiskarte', 'holzkiste'] as [ImageKey, ImageKey] },
    { N: 12, M: 2, n: 3, de: (n: number) => `In einem Eierkarton mit 12 Eiern sind 2 angeknackst; ${n} werden herausgenommen`, en: (n: number) => `A carton of 12 eggs contains 2 cracked ones; ${n} are taken out`, xDe: 'mindestens ein angeknackstes Ei', xEn: 'at least one cracked egg', tiles: ['eierkarton', 'lupe'] as [ImageKey, ImageKey] },
  ]);
  const n = c.n + int(r, -1, 2);
  const p = 1 - hyperPmf(c.N, c.M, n, 0);
  const [a, b] = pct(p);
  return {
    question: T(`${c.de(n)}, ohne zurückzulegen. Wie wahrscheinlich ist ${c.xDe}? Angabe in Prozent.`, `${c.en(n)}, without replacement. What is the probability of ${c.xEn}? Give it in percent.`),
    ...percentAnswer(p),
    solution: T(
      `Gegenereignis „keiner“: 1 − (${c.M} über 0) · (${c.N - c.M} über ${n}) / (${c.N} über ${n}) ≈ ${a}.`,
      `Complement “none”: 1 − C(${c.M}, 0) · C(${c.N - c.M}, ${n}) / C(${c.N}, ${n}) ≈ ${b}.`,
    ),
    tiles: c.tiles,
    sketch: 'urn',
  };
};

const geoMin: Builder = (r) => {
  const g = pick(r, GEO);
  const q = pick(r, [0.5, 0.9, 0.95, 0.99]);
  const n = geoMinTrials(g.p, q);
  return {
    question: T(
      `${g.de} (p = ${g.pde}). Wie viele Versuche braucht man mindestens, damit mit mindestens ${Math.round(q * 100)} % wenigstens ein Treffer dabei ist?`,
      `${g.en} (p = ${g.pen}). At least how many trials are needed so that there is at least one hit with a probability of at least ${Math.round(q * 100)} %?`,
    ),
    answer: n,
    tolerance: 0,
    unit: T('Versuche', 'trials'),
    solution: T(
      `1 − (1 − p)^{n} ≥ ${num(q, 2, 'de')} ⇒ n ≥ ln ${num(1 - q, 2, 'de')} / ln(1 − p). Also n = ${n}; dann ist P = ${pct(geoCdf(g.p, n))[0]}.`,
      `1 − (1 − p)^{n} ≥ ${num(q, 2, 'en')} ⇒ n ≥ ln ${num(1 - q, 2, 'en')} / ln(1 − p). So n = ${n}; then P = ${pct(geoCdf(g.p, n))[1]}.`,
    ),
    tiles: g.tiles,
    sketch: 'trials',
  };
};

const expTime: Builder = (r) => {
  const half = pick(r, [4, 6, 8, 12]);
  const q = pick(r, [0.5, 0.75, 0.9]);
  const mean = half;
  const t = expQuantile(1 / mean, q);
  const [a, b] = both(t, 1);
  return {
    question: T(
      `Die Lebensdauer eines Bauteils ist exponentialverteilt mit dem Mittelwert ${mean} Jahre. Nach welcher Zeit sind im Mittel ${Math.round(q * 100)} % der Bauteile ausgefallen? Angabe in Jahren.`,
      `The lifetime of a component is exponentially distributed with mean ${mean} years. After what time have ${Math.round(q * 100)} % of components failed on average? Give it in years.`,
    ),
    answer: Math.round(t * 10) / 10,
    tolerance: 0.11,
    unit: T('Jahre', 'years'),
    solution: T(
      `1 − e^{−t/${mean}} = ${num(q, 2, 'de')} ⇒ t = −${mean} · ln(${num(1 - q, 2, 'de')}) ≈ ${a} Jahre.`,
      `1 − e^{−t/${mean}} = ${num(q, 2, 'en')} ⇒ t = −${mean} · ln(${num(1 - q, 2, 'en')}) ≈ ${b} years.`,
    ),
    tiles: ['festplatte', 'rauchmelder'],
    sketch: 'curve',
  };
};

const MYTHS: readonly { q: Txt; right: Txt; wrong: [Txt, Txt]; why: Txt; tiles: [ImageKey, ImageKey] }[] = [
  {
    q: T('Zehnmal hintereinander keine Sechs. Wie groß ist die Wahrscheinlichkeit für eine Sechs beim nächsten Wurf eines fairen Würfels?', 'No six ten times in a row. What is the probability of a six on the next roll of a fair die?'),
    right: T('Weiterhin 1/6', 'Still 1/6'),
    wrong: [T('Deutlich größer als 1/6', 'Much larger than 1/6'), T('Kleiner als 1/6', 'Smaller than 1/6')],
    why: T('Der Würfel hat kein Gedächtnis: Die Versuche sind unabhängig.', 'The die has no memory: the trials are independent.'),
    tiles: ['wuerfel', 'sanduhr'],
  },
  {
    q: T('Eine Dichte f(0) = 2 pro Stunde (Exponentialverteilung mit λ = 2/h). Was stimmt?', 'A density f(0) = 2 per hour (exponential with λ = 2/h). What is true?'),
    right: T('Die Dichte ist keine Wahrscheinlichkeit und darf über 1 liegen', 'The density is not a probability and may exceed 1'),
    wrong: [T('Das kann nicht sein, Wahrscheinlichkeiten sind höchstens 1', 'This is impossible, probabilities are at most 1'), T('P(T = 0) ist 200 %', 'P(T = 0) is 200 %')],
    why: T('Wahrscheinlichkeit ist die Fläche unter der Dichte; die ist insgesamt 1.', 'Probability is the area under the density; the total area is 1.'),
    tiles: ['wanduhr', 'lupe'],
  },
  {
    q: T('Wie groß ist bei einer stetigen Wartezeit T die Wahrscheinlichkeit, genau t = 3 min zu warten?', 'For a continuous waiting time T, what is the probability of waiting exactly t = 3 min?'),
    right: T('0', '0'),
    wrong: [T('Gleich dem Wert der Dichte f(3)', 'The value of the density f(3)'), T('1 − e^{−3λ}', '1 − e^{−3λ}')],
    why: T('Ein einzelner Punkt hat keine Fläche; nur Intervalle haben eine Wahrscheinlichkeit größer 0.', 'A single point has no area; only intervals have a probability above 0.'),
    tiles: ['stoppuhr', 'wanduhr'],
  },
  {
    q: T('Wann darf man eine Zählung mit der Poisson-Verteilung beschreiben?', 'When may a count be described by the Poisson distribution?'),
    right: T('Ereignisse unabhängig, mit konstanter Rate und nie zwei gleichzeitig', 'Events independent, at a constant rate and never two at once'),
    wrong: [T('Immer, wenn man etwas zählt', 'Whenever something is counted'), T('Nur wenn höchstens 10 Ereignisse vorkommen', 'Only if at most 10 events occur')],
    why: T('Zum Beispiel stimmt die konstante Rate bei Anrufen zur Mittagszeit und nachts nicht.', 'For example, calls at noon and at night do not have a constant rate.'),
    tiles: ['headset', 'handy'],
  },
  {
    q: T('Eine Kontrolle zieht 5 von 20 Teilen ohne Zurücklegen. Warum ist die Binomialverteilung nur eine Näherung?', 'A check draws 5 of 20 parts without replacement. Why is the binomial distribution only an approximation?'),
    right: T('Der Anteil der fehlerhaften Teile ändert sich nach jedem Zug', 'The proportion of faulty parts changes after every draw'),
    wrong: [T('Weil 5 eine ungerade Zahl ist', 'Because 5 is an odd number'), T('Weil fehlerhafte Teile schwerer sind', 'Because faulty parts are heavier')],
    why: T('Die Züge sind abhängig; dafür ist die hypergeometrische Verteilung da.', 'The draws are dependent; that is what the hypergeometric distribution is for.'),
    tiles: ['holzkiste', 'messschieber'],
  },
  {
    q: T('Ein Bauteil (Exponentialverteilung) hat 3 Jahre überlebt. Wie ist die Wahrscheinlichkeit, noch 2 Jahre zu halten, im Vergleich zu einem neuen Teil?', 'A component (exponential lifetime) has survived 3 years. How likely is it to last 2 more years compared with a new one?'),
    right: T('Gleich groß', 'The same'),
    wrong: [T('Kleiner, weil es älter ist', 'Smaller, because it is older'), T('Größer, weil es sich bewährt hat', 'Larger, because it has proved itself')],
    why: T('Die Exponentialverteilung ist gedächtnislos; sie passt deshalb nicht zu Teilen, die altern.', 'The exponential distribution is memoryless, so it does not fit parts that age.'),
    tiles: ['festplatte', 'chip'],
  },
  {
    q: T('Im Mittel 2 Ereignisse pro Minute. Was stimmt?', 'On average 2 events per minute. What is true?'),
    right: T('In einer Minute können auch 0 oder 5 Ereignisse vorkommen', 'One minute may also contain 0 or 5 events'),
    wrong: [T('In jeder Minute kommen genau 2', 'Exactly 2 occur in every minute'), T('Nach genau 30 Sekunden kommt das nächste', 'The next one comes after exactly 30 seconds')],
    why: T('λ ist ein Mittelwert über viele Minuten, keine Vorschrift.', 'λ is an average over many minutes, not a rule.'),
    tiles: ['handzaehler', 'briefkasten'],
  },
];

const mythTask: Builder = (r) => {
  const m = pick(r, MYTHS);
  return {
    question: m.q,
    ...choiceAnswer(r, m.right, m.wrong),
    solution: T(`${m.right.de}. ${m.why.de}`, `${m.right.en}. ${m.why.en}`),
    tiles: m.tiles,
    sketch: 'tree',
  };
};

const BUILDERS: readonly Builder[] = [poissonPoint, hyperPoint, geoPoint, expCdfTask, whichTask, poissonMore, poissonScaled, approxTask, hyperAtLeast, geoMin, expTime, mythTask];

export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const type = (nr - 1) % TASK_TYPES;
  const r = seededRandom(nr * 104729 + 31);
  r();
  return { type, level: BASIC_TYPES.includes(type) ? 'basic' : 'adv', ...BUILDERS[type]!(r) };
}

/** Eingabe mit Komma oder Punkt, auch mit „%“ und Minuszeichen. */
export function parseAnswer(s: string): number | null {
  const t = s.replace(/%/g, '').replace(/−/g, '-').replace(',', '.').trim();
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseAnswer(input);
  if (x === null) return 'invalid';
  if (task.options) return x === task.answer ? 'ok' : 'no';
  return Math.abs(x - task.answer) <= task.tolerance + 1e-9 ? 'ok' : 'no';
}
