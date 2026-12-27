/**
 * „Üben“: Reihe „0“ (Anzahl und Schätzen, wie bisher) und 16 weitere Aufgabenarten
 * in zwei Niveaus. Jede Lösung wird aus denselben Werten berechnet, die in der
 * Aufgabe stehen; die Skizze zeigt genau diese Angaben, Gesuchtes als „?“.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { checkLaw, funnelHalfWidth, lawTask, probBetween, simulateRun, sumWays, type ExperimentId } from './model';

export interface Txt {
  de: string;
  en: string;
}

export type TaskType =
  | 'classic'
  | 'rel'
  | 'expect'
  | 'predict'
  | 'vary'
  | 'truefalse'
  | 'after'
  | 'read'
  | 'combine'
  | 'hospital'
  | 'gapabs'
  | 'loaded'
  | 'sum'
  | 'thumb'
  | 'error'
  | 'unequal'
  | 'need';

export const BASIC_TYPES: readonly TaskType[] = ['rel', 'expect', 'predict', 'vary', 'truefalse', 'after', 'read', 'combine'];
export const ADVANCED_TYPES: readonly TaskType[] = ['hospital', 'gapabs', 'loaded', 'sum', 'thumb', 'error', 'unequal', 'need'];

export interface Row {
  name: Txt;
  n: number;
  k: number | null;
}

export type Figure =
  | { kind: 'object'; exp: ExperimentId; face: number; n: number }
  /** Verlauf der relativen Häufigkeit; `mark` = gesuchte bzw. abzulesende Stelle */
  | { kind: 'curve'; history: number[]; mark: number; p: number | null }
  | { kind: 'rows'; rows: Row[]; what: Txt }
  /** Münzfolge (1 = Kopf), danach ein „?“ */
  | { kind: 'coins'; seq: number[] }
  | { kind: 'bars'; counts: number[]; expected: number }
  | { kind: 'grid'; s: number }
  | { kind: 'hospital'; small: number; large: number; limit: number }
  | { kind: 'funnel'; n: number; half: number; ask: 'half' | 'n' };

export interface Task {
  type: TaskType;
  level: 0 | 1 | 2;
  question: Txt;
  kind: 'prob' | 'num' | 'choice';
  /** Wert, Anteil 0–1 oder Nummer der richtigen Antwort ab 1 */
  answer: number;
  tolerance: number;
  unit: Txt;
  options?: Txt[];
  solution: Txt;
  figure: Figure;
  /** nur Reihe „0“: alte Prüfregel */
  classic?: ReturnType<typeof lawTask>;
}

const T = (de: string, en: string): Txt => ({ de, en });
const num2 = (x: number, d = 4): Txt => T(formatNumber(x, 'de', { decimals: d }), formatNumber(x, 'en', { decimals: d }));
const pct = (p: number, d = 1): Txt => T(`${num2(p * 100, d).de} %`, `${num2(p * 100, d).en} %`);
/** „= 0,4“ oder „≈ 0,333“ */
const eq = (x: number, d = 3): Txt => {
  const rel = Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7 ? '=' : '≈';
  return T(`${rel} ${num2(x, d).de}`, `${rel} ${num2(x, d).en}`);
};

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;

function choices(r: Rnd, right: Txt, wrong: readonly Txt[]): Pick<Task, 'kind' | 'options' | 'answer' | 'tolerance' | 'unit'> {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { kind: 'choice', options: all, answer: all.indexOf(right) + 1, tolerance: 0, unit: T('', '') };
}
const prob = (answer: number, tolerance = 0.005) => ({ kind: 'prob' as const, answer, tolerance, unit: T('', '') });
const value = (answer: number, unit = T('', ''), tolerance = 0.05) => ({ kind: 'num' as const, answer, tolerance, unit });

const throwsUnit = T('mal', 'times');

const builders: Record<Exclude<TaskType, 'classic'>, (r: Rnd) => Built> = {
  rel: (r) => {
    const n = pick(r, [20, 25, 40, 50, 80, 200]);
    const k = Math.round(n * (0.25 + 0.5 * r()));
    return {
      question: T(`Eine Münze wurde ${n}-mal geworfen, dabei kam ${k}-mal Kopf. Wie groß ist die relative Häufigkeit von Kopf? (Dezimalzahl oder Prozent)`, `A coin was tossed ${n} times and showed heads ${k} times. What is the relative frequency of heads? (decimal or percent)`),
      ...prob(k / n),
      solution: T(`h = k : n = ${k} : ${n} ${eq(k / n).de}`, `h = k ÷ n = ${k} ÷ ${n} ${eq(k / n).en}`),
      figure: { kind: 'rows', what: T('Kopf', 'heads'), rows: [{ name: T('Münze', 'coin'), n, k }] },
    };
  },
  expect: (r) => {
    const event = pick(r, [
      { de: 'eine gerade Zahl', en: 'an even number', ways: 3 },
      { de: 'mindestens eine 5', en: 'at least a 5', ways: 2 },
      { de: 'höchstens eine 4', en: 'at most a 4', ways: 4 },
      { de: 'keine Sechs', en: 'no six', ways: 5 },
    ]);
    const n = 6 * pick(r, [20, 50, 100, 200, 500]);
    const answer = (n * event.ways) / 6;
    return {
      question: T(`Ein fairer Würfel wird ${formatNumber(n, 'de')}-mal geworfen. Wie oft erwartest du ${event.de}?`, `A fair die is rolled ${formatNumber(n, 'en')} times. How often do you expect ${event.en}?`),
      ...value(answer, throwsUnit),
      solution: T(`${event.ways} von 6 Augenzahlen passen: p = ${event.ways}/6. Erwartet: n · p = ${formatNumber(n, 'de')} · ${event.ways}/6 = ${formatNumber(answer, 'de')}. Die wirkliche Anzahl schwankt darum.`, `${event.ways} of 6 numbers fit: p = ${event.ways}/6. Expected: n × p = ${formatNumber(n, 'en')} × ${event.ways}/6 = ${formatNumber(answer, 'en')}. The real number varies around it.`),
      figure: { kind: 'object', exp: 'die', face: event.ways === 5 ? 3 : event.ways === 3 ? 4 : event.ways === 2 ? 5 : 2, n },
    };
  },
  predict: (r) => {
    const n = pick(r, [200, 500, 1000]);
    const p = pick(r, [0.56, 0.62, 0.68, 0.72]);
    const k = Math.round(n * p);
    const factor = pick(r, [3, 4, 5]);
    const m = n * factor;
    return {
      question: T(`Ein Reißnagel landete bei ${n} Würfen ${k}-mal mit der Spitze nach oben. Schätze: Wie oft passiert das etwa bei ${formatNumber(m, 'de')} Würfen?`, `A drawing pin landed point up ${k} times in ${n} throws. Estimate: how often will this happen in ${formatNumber(m, 'en')} throws?`),
      ...value(k * factor, throwsUnit, 0.5),
      solution: T(`Schätzwert für p: h = ${k} : ${n} ${eq(k / n).de}. Erwartet: ${formatNumber(m, 'de')} · ${num2(k / n).de} = ${formatNumber(k * factor, 'de')}.`, `Estimate for p: h = ${k} ÷ ${n} ${eq(k / n).en}. Expected: ${formatNumber(m, 'en')} × ${num2(k / n).en} = ${formatNumber(k * factor, 'en')}.`),
      figure: { kind: 'rows', what: T('Spitze oben', 'point up'), rows: [{ name: T('Versuch', 'trial'), n, k }, { name: T('Voraussage', 'forecast'), n: m, k: null }] },
    };
  },
  vary: (r) => {
    const small = pick(r, [10, 20, 30]);
    const large = pick(r, [300, 500, 1000]);
    const firstSmall = r() < 0.5;
    const na = firstSmall ? small : large;
    const nb = firstSmall ? large : small;
    const right = T(firstSmall ? 'bei Gruppe A' : 'bei Gruppe B', firstSmall ? 'in group A' : 'in group B');
    return {
      question: T(`In Gruppe A wirft jede Person ${na}-mal eine Münze, in Gruppe B ${nb}-mal. Alle notieren die relative Häufigkeit von Kopf. Wo liegen die Werte weiter auseinander?`, `In group A everyone tosses a coin ${na} times, in group B ${nb} times. All note the relative frequency of heads. Where are the values spread further apart?`),
      ...choices(r, right, [T(firstSmall ? 'bei Gruppe B' : 'bei Gruppe A', firstSmall ? 'in group B' : 'in group A'), T('in beiden Gruppen gleich', 'the same in both')]),
      solution: T(`Wenige Würfe schwanken stärker: Bei ${small} Würfen kann schon ein Wurf h um ${pct(1 / small).de} ändern, bei ${large} nur um ${pct(1 / large).de}.`, `Few tosses vary more: with ${small} tosses a single one changes h by ${pct(1 / small).en}, with ${large} only by ${pct(1 / large).en}.`),
      figure: { kind: 'rows', what: T('Kopf', 'heads'), rows: [{ name: T('Gruppe A', 'group A'), n: na, k: null }, { name: T('Gruppe B', 'group B'), n: nb, k: null }] },
    };
  },
  truefalse: (r) => {
    const item = pick(r, [
      {
        q: T('„Bei 60 Würfen kommt die Sechs genau 10-mal.“', '“In 60 rolls the six appears exactly 10 times.”'),
        right: T('Falsch: 10 ist nur der erwartete Wert, die Anzahl schwankt.', 'False: 10 is only the expected value, the number varies.'),
        wrong: [T('Richtig: Die Wahrscheinlichkeit 1/6 garantiert das.', 'True: the probability 1/6 guarantees it.'), T('Richtig, aber nur mit einem fairen Würfel.', 'True, but only with a fair die.')],
        n: 60,
      },
      {
        q: T('„Je öfter man würfelt, desto sicherer ist h genau 1/6.“', '“The more often you roll, the more certain it is that h is exactly 1/6.”'),
        right: T('Falsch: h liegt immer öfter nahe bei 1/6, aber selten genau darauf.', 'False: h is more and more often close to 1/6, but rarely exactly there.'),
        wrong: [T('Richtig: Irgendwann trifft h genau 1/6 und bleibt dort.', 'True: at some point h hits exactly 1/6 and stays.'), T('Richtig ab 1000 Würfen.', 'True from 1000 rolls on.')],
        n: 6000,
      },
      {
        q: T('„Auch bei nur 10 Würfen muss die Sechs etwa 1/6 der Würfe ausmachen.“', '“Even with only 10 rolls the six must make up about 1/6 of them.”'),
        right: T('Falsch: Bei kleinen Reihen sind große Abweichungen ganz normal.', 'False: in short series large deviations are quite normal.'),
        wrong: [T('Richtig: Das Gesetz gilt für jede Anzahl.', 'True: the law holds for any number.'), T('Richtig, sonst ist der Würfel gezinkt.', 'True, otherwise the die is loaded.')],
        n: 10,
      },
      {
        q: T('„Bei 10 Würfen mit einem fairen Würfel kann die Sechs ganz fehlen.“', '“In 10 rolls of a fair die the six may not appear at all.”'),
        right: T('Richtig: Das passiert bei etwa 16 % solcher Reihen.', 'True: this happens in about 16 % of such series.'),
        wrong: [T('Falsch: Nach spätestens 6 Würfen kommt eine Sechs.', 'False: a six comes after 6 rolls at the latest.'), T('Falsch: Dann ist der Würfel sicher gezinkt.', 'False: then the die is certainly loaded.')],
        n: 10,
      },
      {
        q: T('„1040 Sechsen bei 6000 Würfen passen zu einem fairen Würfel.“', '“1040 sixes in 6000 rolls fit a fair die.”'),
        right: T('Richtig: 40 mehr als erwartet ist hier übliche Schwankung.', 'True: 40 more than expected is usual variation here.'),
        wrong: [T('Falsch: Es müssten genau 1000 sein.', 'False: there would have to be exactly 1000.'), T('Falsch: 40 zu viel ist immer verdächtig.', 'False: 40 too many is always suspicious.')],
        n: 6000,
      },
    ]);
    return {
      question: T(`Was stimmt? ${item.q.de}`, `What is correct? ${item.q.en}`),
      ...choices(r, item.right, item.wrong),
      solution: item.right,
      figure: { kind: 'object', exp: 'die', face: 6, n: item.n },
    };
  },
  after: (r) => {
    const len = pick(r, [4, 5, 6]);
    const head = r() < 0.5;
    const side = head ? T('Kopf', 'heads') : T('Zahl', 'tails');
    const before = Array.from({ length: 4 }, (_, i) => (i === 3 ? (head ? 0 : 1) : r() < 0.5 ? 1 : 0));
    return {
      question: T(`Bei einer fairen Münze kam gerade ${len}-mal nacheinander ${side.de}. Wie wahrscheinlich ist beim nächsten Wurf wieder ${side.de}?`, `A fair coin has just shown ${side.en} ${len} times in a row. How likely is ${side.en} again on the next toss?`),
      ...prob(0.5),
      solution: T(`1/2 = 50 %. Die Münze hat kein Gedächtnis: Jeder Wurf ist unabhängig von den vorherigen.`, `1/2 = 50 %. The coin has no memory: every toss is independent of the ones before.`),
      figure: { kind: 'coins', seq: [...before, ...Array.from({ length: len }, () => (head ? 1 : 0))] },
    };
  },
  read: (r) => {
    const p = pick(r, [0.3, 0.4, 0.5, 0.6, 0.7]);
    const total = 500;
    const mark = pick(r, [100, 200, 300, 400]);
    let run = simulateRun(p, total, r);
    // Die Kurve soll an der Ablesestelle im Bild liegen
    while (Math.abs(run.history[mark - 1]! - p) > 0.08) run = simulateRun(p, total, r);
    const h = run.history[mark - 1]!;
    return {
      question: T(`Das Diagramm zeigt die relative Häufigkeit eines Ergebnisses. Lies ab: Wie groß ist sie nach ${mark} Würfen? (Dezimalzahl oder Prozent)`, `The chart shows the relative frequency of a result. Read off: how large is it after ${mark} throws? (decimal or percent)`),
      ...prob(h, 0.016),
      solution: T(`Bei n = ${mark} liegt die Kurve bei h ${eq(h).de}.`, `At n = ${mark} the curve is at h ${eq(h).en}.`),
      figure: { kind: 'curve', history: run.history, mark, p: null },
    };
  },
  combine: (r) => {
    const n = pick(r, [50, 100, 200]);
    const ks = [0, 1, 2].map(() => Math.round(n * (0.1 + 0.14 * r())));
    const sum = ks.reduce((a, b) => a + b, 0);
    return {
      question: T(`Drei Gruppen würfeln je ${n}-mal und zählen die Sechsen: ${ks.join(', ')}. Wie groß ist die relative Häufigkeit, wenn ihr alles zusammenfasst? (Dezimalzahl oder Prozent)`, `Three groups roll ${n} times each and count the sixes: ${ks.join(', ')}. What is the relative frequency if you combine everything? (decimal or percent)`),
      ...prob(sum / (3 * n)),
      solution: T(`Sechsen: ${ks.join(' + ')} = ${sum}. Würfe: 3 · ${n} = ${3 * n}. h = ${sum} : ${3 * n} ${eq(sum / (3 * n)).de}. Die lange Reihe ist meist näher an 1/6.`, `Sixes: ${ks.join(' + ')} = ${sum}. Rolls: 3 × ${n} = ${3 * n}. h = ${sum} ÷ ${3 * n} ${eq(sum / (3 * n)).en}. The long series is usually closer to 1/6.`),
      figure: { kind: 'rows', what: T('Sechs', 'six'), rows: ks.map((k, i) => ({ name: T(`Gruppe ${i + 1}`, `group ${i + 1}`), n, k })) },
    };
  },
  hospital: (r) => {
    const small = pick(r, [10, 15, 20]);
    const large = small * pick(r, [3, 4, 5]);
    const inside = r() < 0.35;
    const above = (n: number) => probBetween(n, 0.5, Math.floor(n * 0.6) + 1, n);
    const within = (n: number) => probBetween(n, 0.5, Math.ceil(n * 0.4), Math.floor(n * 0.6));
    const f = inside ? within : above;
    const rightSmall = !inside;
    const smallT = T('im kleinen Krankenhaus', 'in the small hospital');
    const largeT = T('im großen Krankenhaus', 'in the large hospital');
    return {
      question: T(
        `Kleines Krankenhaus: ${small} Geburten am Tag, großes: ${large}. Vereinfacht ist jedes Kind zu 50 % ein Junge. Wo gibt es öfter Tage mit ${inside ? '40 % bis 60 % Jungen' : 'mehr als 60 % Jungen'}?`,
        `Small hospital: ${small} births a day, large one: ${large}. Simplified, each baby is a boy with 50 %. Where are there more days with ${inside ? '40 % to 60 % boys' : 'more than 60 % boys'}?`,
      ),
      ...choices(r, rightSmall ? smallT : largeT, [rightSmall ? largeT : smallT, T('in beiden etwa gleich oft', 'about equally often in both')]),
      solution: T(`Wenige Geburten schwanken stärker um 50 %. Berechnet: kleines Haus ${pct(f(small)).de}, großes ${pct(f(large)).de} der Tage.`, `Few births vary more around 50 %. Calculated: small one ${pct(f(small)).en}, large one ${pct(f(large)).en} of the days.`),
      figure: { kind: 'hospital', small, large, limit: 0.6 },
    };
  },
  gapabs: (r) => {
    const n1 = 100;
    const n2 = pick(r, [2500, 10000]);
    const k1 = 50 + pick(r, [6, 8, 10]);
    const d2 = Math.round((k1 - 50) * pick(r, [2.5, 4]));
    const k2 = n2 / 2 + d2;
    const askAbs = r() < 0.5;
    const a = T('Reihe A', 'series A');
    const b = T('Reihe B', 'series B');
    return {
      question: T(
        `Reihe A: ${k1}-mal Kopf bei ${n1} Würfen. Reihe B: ${formatNumber(k2, 'de')}-mal Kopf bei ${formatNumber(n2, 'de')} Würfen. Welche Reihe liegt ${askAbs ? 'bei der Anzahl' : 'bei der relativen Häufigkeit'} weiter von „halb und halb“ entfernt?`,
        `Series A: ${k1} heads in ${n1} tosses. Series B: ${formatNumber(k2, 'en')} heads in ${formatNumber(n2, 'en')} tosses. Which series is further from “half and half” ${askAbs ? 'in the count' : 'in the relative frequency'}?`,
      ),
      ...choices(r, askAbs ? b : a, [askAbs ? a : b, T('beide gleich weit', 'both equally far')]),
      solution: T(`Anzahl: A ${k1 - 50}, B ${d2}. Relativ: A ${num2((k1 - 50) / n1).de}, B ${num2(d2 / n2).de}. Der Abstand der Anzahl darf wachsen, obwohl der relative schrumpft.`, `Count: A ${k1 - 50}, B ${d2}. Relative: A ${num2((k1 - 50) / n1).en}, B ${num2(d2 / n2).en}. The count gap may grow while the relative gap shrinks.`),
      figure: { kind: 'rows', what: T('Kopf', 'heads'), rows: [{ name: a, n: n1, k: k1 }, { name: b, n: n2, k: k2 }] },
    };
  },
  loaded: (r) => {
    const n = pick(r, [300, 600, 1200]);
    const sd = Math.sqrt((n * 5) / 36);
    const odd = r() < 0.5;
    const k = Math.round(n / 6 + (odd ? 3.6 : 0.8) * sd * (r() < 0.5 && !odd ? -1 : 1));
    const half = Math.round(n * funnelHalfWidth(1 / 6, n));
    const sus = T('Verdächtig: außerhalb der üblichen Schwankung, aber noch kein Beweis.', 'Suspicious: outside the usual variation, but not yet proof.');
    const fine = T('Unauffällig: Das liegt in der üblichen Schwankung.', 'Unremarkable: that is within the usual variation.');
    return {
      question: T(`Bei ${formatNumber(n, 'de')} Würfen kam die Sechs ${k}-mal. Für einen fairen Würfel liegen etwa 95 % der Reihen bei ${n / 6} ± ${half} Sechsen. Was folgt?`, `In ${formatNumber(n, 'en')} rolls the six came up ${k} times. For a fair die about 95 % of series lie at ${n / 6} ± ${half} sixes. What follows?`),
      ...choices(r, odd ? sus : fine, [odd ? fine : sus, T('Bewiesen: Der Würfel ist gezinkt.', 'Proven: the die is loaded.')]),
      solution: T(`Üblich sind ${n / 6 - half} bis ${n / 6 + half}. ${k} liegt ${odd ? 'außerhalb' : 'darin'}. ${odd ? 'Das passiert bei fairen Würfeln selten, aber es passiert.' : 'Das beweist nicht, dass er fair ist.'}`, `Usual is ${n / 6 - half} to ${n / 6 + half}. ${k} is ${odd ? 'outside' : 'inside'}. ${odd ? 'For fair dice this is rare, but it happens.' : 'That does not prove it is fair.'}`),
      figure: { kind: 'bars', counts: [k], expected: n / 6 },
    };
  },
  sum: (r) => {
    const s = pick(r, [3, 4, 5, 6, 7, 8, 9, 10, 11]);
    const n = 36 * pick(r, [5, 10, 20, 50]);
    const ways = sumWays(s);
    const answer = (n * ways) / 36;
    return {
      question: T(`Zwei faire Würfel werden ${formatNumber(n, 'de')}-mal geworfen. Wie oft erwartest du die Augensumme ${s}?`, `Two fair dice are rolled ${formatNumber(n, 'en')} times. How often do you expect the sum ${s}?`),
      ...value(answer, throwsUnit),
      solution: T(`Summe ${s}: ${ways} von 36 Fällen. Erwartet: ${formatNumber(n, 'de')} · ${ways}/36 = ${formatNumber(answer, 'de')}.`, `Sum ${s}: ${ways} of 36 cases. Expected: ${formatNumber(n, 'en')} × ${ways}/36 = ${formatNumber(answer, 'en')}.`),
      figure: { kind: 'grid', s },
    };
  },
  thumb: (r) => {
    const n = pick(r, [100, 400, 2500, 10000]);
    const half = 1 / Math.sqrt(n);
    return {
      question: T(`Faustregel für die Münze: Etwa 95 % aller Reihen liegen in 0,5 ± 1 : √n. Wie groß ist die Abweichung nach oben bei n = ${formatNumber(n, 'de')}? (Dezimalzahl oder Prozent)`, `Rule of thumb for a coin: about 95 % of all series lie in 0.5 ± 1 ÷ √n. How large is the deviation upwards for n = ${formatNumber(n, 'en')}? (decimal or percent)`),
      ...prob(half, 0.0005),
      solution: T(`1 : √${formatNumber(n, 'de')} = 1 : ${Math.sqrt(n)} = ${num2(half).de}. Also etwa von ${pct(0.5 - half).de} bis ${pct(0.5 + half).de}.`, `1 ÷ √${formatNumber(n, 'en')} = 1 ÷ ${Math.sqrt(n)} = ${num2(half).en}. So from about ${pct(0.5 - half).en} to ${pct(0.5 + half).en}.`),
      figure: { kind: 'funnel', n, half, ask: 'half' },
    };
  },
  error: (r) => {
    const item = pick(r, [
      {
        q: T('Tom: „Nach fünfmal Kopf ist Zahl dran, damit es sich ausgleicht.“', 'Tom: “After five heads it is tails’ turn so that it evens out.”'),
        right: T('Die Würfe sind unabhängig. Nichts muss ausgeglichen werden.', 'The tosses are independent. Nothing has to even out.'),
        wrong: [T('Zahl ist jetzt etwas wahrscheinlicher, aber nicht sicher.', 'Tails is a bit more likely now, but not certain.'), T('Nach fünfmal Kopf ist Kopf wahrscheinlicher.', 'After five heads, heads is more likely.')],
        figure: { kind: 'coins', seq: [1, 1, 1, 1, 1] } as Figure,
      },
      {
        q: T('Mia: „Bei 1000 Würfen hatte ich 30-mal mehr Kopf als Zahl. Das Gesetz der großen Zahlen gilt also nicht.“', 'Mia: “In 1000 tosses I had 30 more heads than tails. So the law of large numbers is wrong.”'),
        right: T('Das Gesetz spricht von der relativen Häufigkeit: h = 0,515 liegt nahe bei 0,5.', 'The law is about the relative frequency: h = 0.515 is close to 0.5.'),
        wrong: [T('Richtig, die Differenz müsste immer 0 werden.', 'Right, the difference would always have to become 0.'), T('Die Münze muss gezinkt sein.', 'The coin must be loaded.')],
        figure: { kind: 'rows', what: T('Kopf', 'heads'), rows: [{ name: T('Mia', 'Mia'), n: 1000, k: 515 }] } as Figure,
      },
      {
        q: T('Ali: „Ich habe 3-mal Kopf in 4 Würfen. Also ist P(Kopf) = 75 %.“', 'Ali: “I got 3 heads in 4 tosses. So P(heads) = 75 %.”'),
        right: T('4 Würfe sind zu wenig, um eine Wahrscheinlichkeit zu schätzen.', '4 tosses are too few to estimate a probability.'),
        wrong: [T('Richtig, relative Häufigkeit und Wahrscheinlichkeit sind immer gleich.', 'Right, relative frequency and probability are always equal.'), T('Falsch, es sind 3/7.', 'Wrong, it is 3/7.')],
        figure: { kind: 'coins', seq: [1, 1, 0, 1] } as Figure,
      },
    ]);
    return {
      question: T(`Finde den Fehler. ${item.q.de}`, `Find the mistake. ${item.q.en}`),
      ...choices(r, item.right, item.wrong),
      solution: item.right,
      figure: item.figure,
    };
  },
  unequal: (r) => {
    const na = pick(r, [10, 20]);
    const nb = pick(r, [180, 380]);
    const ka = Math.round(na * 0.8);
    const kb = Math.round(nb * (0.45 + 0.1 * r()));
    const answer = (ka + kb) / (na + nb);
    const wrong = (ka / na + kb / nb) / 2;
    return {
      question: T(`Reihe A: ${ka}-mal Kopf in ${na} Würfen. Reihe B: ${kb}-mal Kopf in ${nb} Würfen. Wie groß ist die relative Häufigkeit zusammen? (Dezimalzahl oder Prozent)`, `Series A: ${ka} heads in ${na} tosses. Series B: ${kb} heads in ${nb} tosses. What is the combined relative frequency? (decimal or percent)`),
      ...prob(answer),
      solution: T(`h = (${ka} + ${kb}) : (${na} + ${nb}) = ${ka + kb} : ${na + nb} ${eq(answer).de}. Nicht den Mittelwert ${num2(wrong, 3).de} nehmen: B zählt viel mehr.`, `h = (${ka} + ${kb}) ÷ (${na} + ${nb}) = ${ka + kb} ÷ ${na + nb} ${eq(answer).en}. Do not take the average ${num2(wrong, 3).en}: B counts much more.`),
      figure: { kind: 'rows', what: T('Kopf', 'heads'), rows: [{ name: T('Reihe A', 'series A'), n: na, k: ka }, { name: T('Reihe B', 'series B'), n: nb, k: kb }] },
    };
  },
  need: (r) => {
    const half = pick(r, [0.05, 0.04, 0.02, 0.01]);
    const n = Math.round(1 / (half * half));
    return {
      question: T(`Die relative Häufigkeit beim Münzwurf soll zu etwa 95 % höchstens ${num2(half * 100, 0).de} Prozentpunkte von 50 % abweichen. Wie viele Würfe braucht man nach der Faustregel 1 : √n mindestens?`, `The relative frequency of a coin should differ from 50 % by at most ${num2(half * 100, 0).en} percentage points in about 95 % of cases. How many tosses are needed at least by the rule of thumb 1 ÷ √n?`),
      ...value(n, T('Würfe', 'tosses'), 0.5),
      solution: T(`1 : √n ≤ ${num2(half).de}, also √n ≥ ${Math.round(1 / half)} und n ≥ ${formatNumber(n, 'de')}. Halb so breit braucht viermal so viele Würfe.`, `1 ÷ √n ≤ ${num2(half).en}, so √n ≥ ${Math.round(1 / half)} and n ≥ ${formatNumber(n, 'en')}. Half the width needs four times as many tosses.`),
      figure: { kind: 'funnel', n, half, ask: 'n' },
    };
  },
};

/** Reihe „0“: dieselben Aufgaben (und Nummern) wie vor dem Ausbau. */
function classic(nr: number): Task {
  const t = lawTask(nr, seededRandom(nr * 7919 + 83));
  const n = (l: 'de' | 'en') => formatNumber(t.n, l);
  if (t.kind === 'expected') {
    const coin = t.exp === 'coin';
    const v = formatNumber(t.answer, 'de');
    const p = coin ? '0,5' : '1/6';
    return {
      type: 'classic',
      level: 0,
      question: coin
        ? T(`Eine Münze wird ${n('de')}-mal geworfen. Wie oft erwartest du „Zahl“?`, `A coin is tossed ${n('en')} times. How often do you expect “tails”?`)
        : T(`Ein Würfel wird ${n('de')}-mal geworfen. Wie oft erwartest du die Augenzahl ${t.face}?`, `A die is rolled ${n('en')} times. How often do you expect a ${t.face}?`),
      ...value(t.answer, throwsUnit, 0.5),
      solution: T(`Erwartet: n · p = ${n('de')} · ${p} = ${v}. Tatsächlich schwankt die Anzahl um diesen Wert.`, `Expected: n × p = ${n('en')} × ${coin ? '0.5' : '1/6'} = ${formatNumber(t.answer, 'en')}. In reality the number varies around this value.`),
      figure: { kind: 'object', exp: t.exp, face: t.face, n: t.n },
      classic: t,
    };
  }
  return {
    type: 'classic',
    level: 0,
    question: T(`Ein Reißnagel wurde ${n('de')}-mal geworfen und landete ${formatNumber(t.k, 'de')}-mal mit der Spitze nach oben. Schätze die Wahrscheinlichkeit dafür (als Dezimalzahl oder in %).`, `A drawing pin was thrown ${n('en')} times and landed point up ${formatNumber(t.k, 'en')} times. Estimate the probability of this (as a decimal or in %).`),
    ...prob(t.answer, 0.0051),
    solution: T(`Schätzwert = relative Häufigkeit: h = ${formatNumber(t.k, 'de')} : ${n('de')} ${eq(t.answer).de}. Die Simulation nutzte p = ${num2(t.p, 2).de}.`, `Estimate = relative frequency: h = ${formatNumber(t.k, 'en')} ÷ ${n('en')} ${eq(t.answer).en}. The simulation used p = ${num2(t.p, 2).en}.`),
    figure: { kind: 'curve', history: t.history!, mark: t.n, p: t.p },
    classic: t,
  };
}

/** Aufgabe Nr. `nr` der Reihe 0 (wie bisher), 1 (Grundlagen) oder 2 (erweitert). */
export function makeTask(nr: number, level: 0 | 1 | 2): Task {
  const k = Math.max(1, Math.min(999, Math.round(nr) || 1));
  if (level === 0) return classic(k);
  const list = level === 1 ? BASIC_TYPES : ADVANCED_TYPES;
  const type = list[(k - 1) % list.length] as Exclude<TaskType, 'classic'>;
  const r = seededRandom(k * 92821 + level * 31);
  r();
  return { type, level, ...builders[type](r) };
}

export interface Verdict {
  ok: boolean;
  got: number | null;
}

const toNumber = (s: string): number | null => (/^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : null);

/** Bruch „2/5“, Dezimalzahl „0,4“ oder Prozent „40 %“. */
export function parseAnswer(raw: string, kind: Task['kind']): number | null {
  const s = raw.replace(/\s/g, '').replace(/,/g, '.').replace('−', '-');
  const percent = s.endsWith('%');
  const body = percent ? s.slice(0, -1) : s;
  const parts = body.split('/');
  if (parts.length === 2) {
    const a = toNumber(parts[0]!);
    const b = toNumber(parts[1]!);
    return a === null || b === null || b === 0 || percent ? null : a / b;
  }
  const v = parts.length === 1 ? toNumber(body) : null;
  if (v === null) return null;
  if (kind !== 'prob') return percent ? null : v;
  return percent || v > 1 ? v / 100 : v;
}

export function checkTask(task: Task, raw: string): Verdict {
  const joined = joinThousands(raw, task.answer);
  if (task.classic) return checkLaw(task.classic, joined);
  const got = parseAnswer(joined, task.kind);
  if (got === null) return { ok: false, got: null };
  return { ok: Math.abs(got - task.answer) <= task.tolerance + 1e-9, got };
}
