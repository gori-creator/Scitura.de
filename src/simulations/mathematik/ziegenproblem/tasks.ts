/**
 * „Üben“: 14 Aufgabenarten in zwei Niveaus. Aufgabennummer und Art hängen fest
 * zusammen; jede Lösung wird aus denselben Werten berechnet, die in der Aufgabe stehen.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { fraction, ruleChance, type Fraction } from './model';

export interface Txt {
  de: string;
  en: string;
}

export type TaskType =
  | 'stayN'
  | 'switchN'
  | 'expected'
  | 'assign'
  | 'statement'
  | 'tree'
  | 'series'
  | 'rule'
  | 'random'
  | 'partial'
  | 'boxes'
  | 'lazy'
  | 'error'
  | 'prison';

export const BASIC_TYPES: readonly TaskType[] = ['stayN', 'switchN', 'expected', 'assign', 'statement', 'tree', 'series'];
export const ADVANCED_TYPES: readonly TaskType[] = ['rule', 'random', 'partial', 'boxes', 'lazy', 'error', 'prison'];

/** Skizze zur Aufgabe; Gesuchtes erscheint als „?“. */
export type Sketch =
  /** Türreihe: `chosen` markiert, `opened` Ziegen offen, `car` (falls bekannt) sichtbar */
  | { kind: 'doors'; n: number; chosen: number; opened: number[]; car?: number; note?: Txt }
  | { kind: 'tree'; n: number; ask: 'car' | 'goat' }
  | { kind: 'series'; games: number; wins: number; strategy: Txt }
  /** Schachteln, je zwei Münzen (true = Gold) */
  | { kind: 'boxes'; boxes: [boolean, boolean][] }
  | { kind: 'cells'; named: number; ask: number };

export interface Task {
  type: TaskType;
  level: 1 | 2;
  question: Txt;
  /** prob: Wahrscheinlichkeit 0–1; num: Zahl; choice: Nummer ab 1 */
  kind: 'prob' | 'num' | 'choice';
  answer: number;
  tolerance: number;
  unit: Txt;
  options?: Txt[];
  solution: Txt[];
  hint: Txt;
  sketch: Sketch;
}

const T = (de: string, en: string): Txt => ({ de, en });
const n2 = (x: number, d = 2): Txt => ({ de: formatNumber(x, 'de', { decimals: d }), en: formatNumber(x, 'en', { decimals: d }) });
const pct = (p: number): Txt => ({ de: `${n2(p * 100, 1).de} %`, en: `${n2(p * 100, 1).en} %` });
const frac = (f: Fraction): string => (f.num === 0 ? '0' : f.num === f.den ? '1' : `${f.num}/${f.den}`);
/** „2/3 ≈ 66,7 %“ */
const fp = (f: Fraction): Txt => {
  const v = f.num / f.den;
  const rel = Math.abs(Math.round(v * 1000) - v * 1000) < 1e-9 ? '=' : '≈';
  return T(`${frac(f)} ${rel} ${pct(v).de}`, `${frac(f)} ${rel} ${pct(v).en}`);
};

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;

function choices(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { kind: 'choice' as const, options: all, answer: all.indexOf(right) + 1, tolerance: 0, unit: T('', '') };
}

const prob = (f: Fraction) => ({ kind: 'prob' as const, answer: f.num / f.den, tolerance: 0.005, unit: T('', '') });
const num = (answer: number, unit = T('', '')) => ({ kind: 'num' as const, answer, tolerance: 0.05, unit });

/** Türen offen: alle außer `chosen` und `keep`. */
const openAll = (n: number, chosen: number, keep: number): number[] => Array.from({ length: n }, (_, i) => i).filter((i) => i !== chosen && i !== keep);

const FORM = T('(Bruch, Dezimalzahl oder Prozent)', '(fraction, decimal or percent)');
const q = (de: string, en: string): Txt => T(`${de} ${FORM.de}`, `${en} ${FORM.en}`);

type Built = Omit<Task, 'type' | 'level'>;
type Builder = (r: Rnd) => Built;

const nWord = (n: number): Txt => T(`${n} Türen`, `${n} doors`);

const builders: Record<TaskType, Builder> = {
  stayN: (r) => {
    const n = pick(r, [3, 4, 5, 6, 8, 10]);
    const f = fraction(1, n);
    return {
      question: q(`Ziegenproblem mit ${n} Türen: Du wählst eine Tür, die Moderation öffnet ${n - 2} Ziegentür${n > 3 ? 'en' : ''}. Wie groß ist die Gewinnchance, wenn du bleibst?`, `Monty Hall with ${n} doors: you pick one, the host opens ${n - 2} goat door${n > 3 ? 's' : ''}. What is your chance of winning if you stay?`),
      ...prob(f),
      solution: [T('Bleiben gewinnt nur, wenn die erste Wahl das Auto war.', 'Staying wins only if your first pick was the car.'), T(`P = ${fp(f).de}`, `P = ${fp(f).en}`)],
      hint: T('Wie oft triffst du beim ersten Mal das Auto?', 'How often does your first pick hit the car?'),
      sketch: { kind: 'doors', n, chosen: 0, opened: openAll(n, 0, 1) },
    };
  },
  switchN: (r) => {
    const n = pick(r, [3, 4, 5, 6, 8, 10]);
    const f = fraction(n - 1, n);
    return {
      question: q(`${n} Türen, die Moderation öffnet alle Türen außer deiner und einer weiteren (nie das Auto). Wie groß ist die Gewinnchance beim Wechseln?`, `${n} doors, the host opens all doors but yours and one other (never the car). What is your chance of winning if you switch?`),
      ...prob(f),
      solution: [T('Wechseln gewinnt genau dann, wenn die erste Wahl falsch war.', 'Switching wins exactly when the first pick was wrong.'), T(`P = 1 − 1/${n} = ${fp(f).de}`, `P = 1 − 1/${n} = ${fp(f).en}`)],
      hint: T('Gegenereignis: Die erste Wahl war eine Ziege.', 'Complement: the first pick was a goat.'),
      sketch: { kind: 'doors', n, chosen: 0, opened: openAll(n, 0, 1) },
    };
  },
  expected: (r) => {
    const n = pick(r, [3, 4, 5, 10]);
    const sw = r() < 0.7;
    const k = n * pick(r, [30, 40, 60, 100, 200]);
    const wins = (k * (sw ? n - 1 : 1)) / n;
    const s = sw ? T('wechselt immer', 'always switches') : T('bleibt immer', 'always stays');
    return {
      question: T(`Jemand spielt ${formatNumber(k, 'de')}-mal mit ${n} Türen und ${s.de}. Wie viele Siege sind zu erwarten?`, `Someone plays ${formatNumber(k, 'en')} times with ${n} doors and ${s.en}. How many wins do you expect?`),
      ...num(wins, T('Siege', 'wins')),
      solution: [T(`P = ${sw ? n - 1 : 1}/${n}`, `P = ${sw ? n - 1 : 1}/${n}`), T(`Erwartete Siege: ${formatNumber(k, 'de')} · ${sw ? n - 1 : 1}/${n} = ${formatNumber(wins, 'de')}`, `Expected wins: ${formatNumber(k, 'en')} × ${sw ? n - 1 : 1}/${n} = ${formatNumber(wins, 'en')}`)],
      hint: T('Anzahl der Spiele mal Gewinnwahrscheinlichkeit.', 'Number of games times probability of winning.'),
      sketch: { kind: 'doors', n, chosen: 0, opened: openAll(n, 0, 1), note: T(`${formatNumber(k, 'de')} Spiele, ${sw ? 'Wechseln' : 'Bleiben'}`, `${formatNumber(k, 'en')} games, ${sw ? 'switching' : 'staying'}`) },
    };
  },
  assign: (r) => {
    const car = Math.floor(r() * 3);
    const chosen = Math.floor(r() * 3);
    const stays = car === chosen;
    const options = [T('Bleiben gewinnt', 'Staying wins'), T('Wechseln gewinnt', 'Switching wins')];
    return {
      question: T(`Ein Fall von dreien: Das Auto steht hinter Tür ${car + 1}, du wählst Tür ${chosen + 1}. Die Moderation öffnet danach eine Ziegentür. Was gewinnt?`, `One of the cases: the car is behind door ${car + 1}, you pick door ${chosen + 1}. The host then opens a goat door. What wins?`),
      kind: 'choice',
      options,
      answer: stays ? 1 : 2,
      tolerance: 0,
      unit: T('', ''),
      solution: [
        stays ? T('Du hast das Auto schon: Bleiben gewinnt.', 'You already have the car: staying wins.') : T('Du hast eine Ziege. Die Moderation zeigt die andere Ziege, also steht das Auto hinter der übrigen Tür: Wechseln gewinnt.', 'You have a goat. The host shows the other goat, so the car is behind the remaining door: switching wins.'),
      ],
      hint: T('Steht das Auto hinter deiner Tür?', 'Is the car behind your door?'),
      sketch: { kind: 'doors', n: 3, chosen, opened: [], car },
    };
  },
  statement: (r) => {
    const items: [Txt, boolean, Txt, Sketch?][] = [
      [T('„Es sind noch zwei Türen zu, also gewinnt Wechseln mit 50 %.“', '“Two doors are still closed, so switching wins with 50 %.”'), false, T('Die Moderation wählt nicht zufällig: Wechseln gewinnt mit 2/3.', 'The host does not choose at random: switching wins with 2/3.')],
      [T('„Die Moderation gibt mir keine Information, sie öffnet ja immer eine Ziege.“', '“The host gives me no information, she always opens a goat.”'), false, T('Welche Tür sie nicht öffnet, verrät viel über das Auto.', 'Which door she does not open tells a lot about the car.')],
      [T('„Wechseln gewinnt in jedem einzelnen Spiel.“', '“Switching wins every single game.”'), false, T('Wechseln verliert, wenn die erste Wahl richtig war (1/3).', 'Switching loses when the first pick was right (1/3).')],
      [T('„Wechseln gewinnt genau dann, wenn die erste Wahl eine Ziege war.“', '“Switching wins exactly when the first pick was a goat.”'), true, T('Die Moderation zeigt die andere Ziege, übrig bleibt das Auto.', 'The host shows the other goat, the car remains.')],
      [T('„Verliert man zehnmal in Folge beim Wechseln, ist die Rechnung 2/3 falsch.“', '“If you lose ten times in a row when switching, the calculation 2/3 is wrong.”'), false, T('Das ist selten, aber möglich. Erst viele Spiele zeigen die 2/3.', 'This is rare but possible. Only many games show the 2/3.'), { kind: 'series', games: 10, wins: 0, strategy: T('Wechseln', 'switching') }],
      [T('„Bei 10 Türen und 8 geöffneten Ziegentüren lohnt sich das Wechseln sehr.“', '“With 10 doors and 8 goat doors opened, switching pays off a lot.”'), true, T('Wechseln gewinnt mit 9/10.', 'Switching wins with 9/10.'), { kind: 'doors', n: 10, chosen: 0, opened: openAll(10, 0, 1) }],
    ];
    const [text, truth, why, own] = pick(r, items);
    const options = [T('richtig', 'true'), T('falsch', 'false')];
    return {
      question: T(`Richtig oder falsch? ${text.de}`, `True or false? ${text.en}`),
      kind: 'choice',
      options,
      answer: truth ? 1 : 2,
      tolerance: 0,
      unit: T('', ''),
      solution: [why],
      hint: T('Die Moderation weiß, wo das Auto steht, und zeigt nur Ziegen.', 'The host knows where the car is and shows only goats.'),
      sketch: own ?? { kind: 'doors', n: 3, chosen: 0, opened: [2] },
    };
  },
  tree: (r) => {
    const n = pick(r, [3, 4, 5, 6, 8, 10]);
    const ask = r() < 0.5 ? 'car' : 'goat';
    const f = ask === 'car' ? fraction(1, n) : fraction(n - 1, n);
    return {
      question: q(`Ergänze im Baumdiagramm (${n} Türen) den Zweig zur ersten Wahl „${ask === 'car' ? 'Auto' : 'Ziege'}“.`, `Complete the tree diagram (${n} doors): the branch for the first pick “${ask === 'car' ? 'car' : 'goat'}”.`),
      ...prob(f),
      solution: [T(`${ask === 'car' ? '1 Auto' : `${n - 1} Ziegen`} unter ${n} Türen`, `${ask === 'car' ? '1 car' : `${n - 1} goats`} among ${n} doors`), T(`P = ${fp(f).de}`, `P = ${fp(f).en}`)],
      hint: T('Wie viele der Türen haben das Gesuchte?', 'How many of the doors have what is asked for?'),
      sketch: { kind: 'tree', n, ask },
    };
  },
  series: (r) => {
    const games = pick(r, [10, 20, 25, 40, 50]);
    const sw = r() < 0.5;
    const wins = Math.round(games * (sw ? 0.66 : 0.34) + Math.floor(r() * 5) - 2);
    const f = fraction(wins, games);
    const s = sw ? T('Wechseln', 'switching') : T('Bleiben', 'staying');
    return {
      question: T(`Spielreihe beim ${s.de} (3 Türen): ${wins} Siege in ${games} Spielen. Wie groß ist die relative Häufigkeit der Siege? (Prozent, Bruch oder Dezimalzahl)`, `Series of games when ${s.en} (3 doors): ${wins} wins in ${games} games. What is the relative frequency of winning? (percent, fraction or decimal)`),
      ...prob(f),
      solution: [T(`h = ${wins}/${games} = ${pct(wins / games).de}`, `h = ${wins}/${games} = ${pct(wins / games).en}`), T(`Zum Vergleich: Die Wahrscheinlichkeit ist ${sw ? '2/3' : '1/3'}.`, `For comparison: the probability is ${sw ? '2/3' : '1/3'}.`)],
      hint: T('Relative Häufigkeit = Siege durch Spiele.', 'Relative frequency = wins divided by games.'),
      sketch: { kind: 'series', games, wins, strategy: s },
    };
  },
  rule: (r) => {
    const rule = pick(r, ['mean', 'nice', 'random'] as const);
    const chance = ruleChance(rule).switch;
    const options = [T('Wechseln lohnt sich', 'Switching pays off'), T('Bleiben lohnt sich', 'Staying pays off'), T('Es ist egal', 'It makes no difference')];
    const answer = rule === 'nice' ? 1 : rule === 'mean' ? 2 : 3;
    const text = {
      mean: T('Die Moderation bietet den Wechsel nur an, wenn du auf dem Auto stehst. Sie hat eine Ziegentür geöffnet und bietet ihn an.', 'The host offers a switch only if you have the car. She has opened a goat door and is offering it.'),
      nice: T('Die Moderation bietet den Wechsel nur an, wenn du auf einer Ziege stehst. Sie hat eine Ziegentür geöffnet und bietet ihn an.', 'The host offers a switch only if you have a goat. She has opened a goat door and is offering it.'),
      random: T('Die Moderation weiß nicht, wo das Auto ist, öffnet zufällig eine Tür und zeigt zufällig eine Ziege.', 'The host does not know where the car is, opens a door at random and happens to show a goat.'),
    }[rule];
    return {
      question: T(`Geänderte Regel (3 Türen): ${text.de} Was ist richtig?`, `Changed rule (3 doors): ${text.en} What is correct?`),
      kind: 'choice',
      options,
      answer,
      tolerance: 0,
      unit: T('', ''),
      solution: [T(`Unter dieser Bedingung gewinnt Wechseln mit ${fp(chance).de}.`, `Under this condition switching wins with ${fp(chance).en}.`), T(`Also: ${options[answer - 1]!.de}.`, `So: ${options[answer - 1]!.en}.`)],
      hint: T('Überlege, bei welcher ersten Wahl es überhaupt zu diesem Moment kommt.', 'Think about which first picks lead to this moment at all.'),
      sketch: { kind: 'doors', n: 3, chosen: 0, opened: [2], note: rule === 'mean' ? T('Angebot nur bei Auto', 'offer only with car') : rule === 'nice' ? T('Angebot nur bei Ziege', 'offer only with goat') : T('Tür zufällig geöffnet', 'door opened at random') },
    };
  },
  random: (r) => {
    const stay = r() < 0.5;
    const f = stay ? ruleChance('random').stay : ruleChance('random').switch;
    return {
      question: q(`Die Moderation weiß nicht, wo das Auto ist. Du wählst Tür 1, sie öffnet zufällig Tür 2 oder 3 und zeigt eine Ziege. Wie groß ist die Gewinnchance beim ${stay ? 'Bleiben' : 'Wechseln'}?`, `The host does not know where the car is. You pick door 1, she opens door 2 or 3 at random and shows a goat. What is your chance of winning if you ${stay ? 'stay' : 'switch'}?`),
      ...prob(f),
      solution: [
        T('6 gleich wahrscheinliche Fälle, in 2 davon käme das Auto zum Vorschein: Sie scheiden aus.', '6 equally likely cases; in 2 of them the car would be shown: they drop out.'),
        T(`Von den übrigen 4 gewinnen je 2: P = ${fp(f).de}`, `Of the remaining 4, 2 win each way: P = ${fp(f).en}`),
      ],
      hint: T('Zähle nur die Spiele, in denen wirklich eine Ziege zu sehen ist.', 'Count only the games where a goat is actually shown.'),
      sketch: { kind: 'doors', n: 3, chosen: 0, opened: [2], note: T('Tür zufällig geöffnet', 'door opened at random') },
    };
  },
  partial: (r) => {
    const n = pick(r, [4, 4, 4, 5, 6]);
    const k = n === 4 ? 1 : pick(r, [1, 2]);
    const f = fraction(n - 1, n * (n - 1 - k));
    return {
      question: q(`${n} Türen, die Moderation weiß Bescheid und öffnet nur ${k} Ziegentür${k > 1 ? 'en' : ''}. Du wechselst zu einer bestimmten der ${n - 1 - k} anderen geschlossenen Türen. Wie groß ist die Gewinnchance?`, `${n} doors, the host knows and opens only ${k} goat door${k > 1 ? 's' : ''}. You switch to one particular door of the ${n - 1 - k} other closed ones. What is your chance of winning?`),
      ...prob(f),
      solution: [
        T(`Mit ${n - 1}/${n} war die erste Wahl falsch.`, `With ${n - 1}/${n} the first pick was wrong.`),
        T(`Dann liegt das Auto hinter einer von ${n - 1 - k} Türen: P = ${n - 1}/${n} · 1/${n - 1 - k} = ${fp(f).de}`, `Then the car is behind one of ${n - 1 - k} doors: P = ${n - 1}/${n} × 1/${n - 1 - k} = ${fp(f).en}`),
      ],
      hint: T('Erst „erste Wahl falsch“, dann auf die übrigen Türen verteilen.', 'First “first pick wrong”, then share among the remaining doors.'),
      sketch: { kind: 'doors', n, chosen: 0, opened: Array.from({ length: k }, (_, i) => n - 1 - i) },
    };
  },
  boxes: (r) => {
    const extra = pick(r, [0, 0, 1, 2]);
    const boxes: [boolean, boolean][] = [
      [true, true],
      [true, false],
      [false, false],
    ];
    if (extra === 1) boxes.splice(1, 0, [true, true]);
    if (extra === 2) boxes.splice(2, 0, [true, false]);
    let gold = 0;
    let both = 0;
    for (const b of boxes)
      for (const k of [0, 1] as const) {
        if (!b[k]) continue;
        gold++;
        if (b[1 - k]) both++;
      }
    const f = fraction(both, gold);
    return {
      question: q(`${boxes.length} Schachteln mit je zwei Münzen (siehe Bild). Du wählst zufällig eine Schachtel und ziehst blind eine Münze: Sie ist aus Gold. Wie wahrscheinlich ist die andere Münze auch Gold?`, `${boxes.length} boxes with two coins each (see picture). You pick a box at random and draw a coin without looking: it is gold. How likely is the other coin gold too?`),
      ...prob(f),
      solution: [T(`Es gibt ${gold} Goldmünzen, alle gleich wahrscheinlich.`, `There are ${gold} gold coins, all equally likely.`), T(`Bei ${both} davon liegt daneben Gold: P = ${fp(f).de}`, `For ${both} of them the neighbour is gold: P = ${fp(f).en}`)],
      hint: T('Zähle die Goldmünzen, nicht die Schachteln.', 'Count the gold coins, not the boxes.'),
      sketch: { kind: 'boxes', boxes },
    };
  },
  lazy: (r) => {
    const door = pick(r, [2, 3]);
    const f = ruleChance('lazy', door - 1).switch;
    return {
      question: q(`Faule Moderation: Du wählst Tür 1. Sie nimmt, wenn möglich, die rechte Tür 3 und öffnet gerade Tür ${door}. Wie groß ist die Gewinnchance beim Wechseln?`, `Lazy host: you pick door 1. She takes the right door 3 if possible and has just opened door ${door}. What is your chance of winning if you switch?`),
      ...prob(f),
      solution:
        door === 2
          ? [T('Tür 2 öffnet sie nur, wenn sie muss: Dann steht das Auto hinter Tür 3.', 'She opens door 2 only if she has to: then the car is behind door 3.'), T(`P = ${fp(f).de}`, `P = ${fp(f).en}`)]
          : [T('Tür 3 öffnet sie, wenn das Auto hinter Tür 1 oder 2 steht (je 1/3).', 'She opens door 3 if the car is behind door 1 or 2 (1/3 each).'), T(`P = (1/3) : (2/3) = ${fp(f).de}`, `P = (1/3) ÷ (2/3) = ${fp(f).en}`)],
      hint: T('In welchen Fällen kommt es zu genau dieser Tür?', 'In which cases does exactly this door get opened?'),
      sketch: { kind: 'doors', n: 3, chosen: 0, opened: [door - 1], note: T('rechte Tür bevorzugt', 'prefers the right door') },
    };
  },
  error: (r) => {
    const items = [
      {
        q: T('„Nach dem Öffnen sind zwei Türen übrig, also 1/2 für jede.“ Wo steckt der Fehler?', '“After opening, two doors are left, so 1/2 each.” Where is the mistake?'),
        right: T('Die zwei Türen sind nicht gleich wahrscheinlich: Die Moderation hat gezielt ausgewählt.', 'The two doors are not equally likely: the host chose on purpose.'),
        wrong: [T('Es sind noch drei Türen übrig.', 'There are still three doors left.'), T('Die Wahrscheinlichkeiten müssten zusammen 2 ergeben.', 'The probabilities would have to add up to 2.')],
      },
      {
        q: T('„Es ist egal, ob die Moderation weiß, wo das Auto ist.“ Was stimmt?', '“It does not matter whether the host knows where the car is.” What is correct?'),
        right: T('Nicht egal: Öffnet sie zufällig und zeigt eine Ziege, gewinnt Wechseln nur mit 1/2.', 'It matters: if she opens at random and shows a goat, switching wins only with 1/2.'),
        wrong: [T('Es stimmt: Wechseln gewinnt immer mit 2/3.', 'It is true: switching always wins with 2/3.'), T('Zufällig geöffnet ist Wechseln sogar mit 3/4 besser.', 'Opened at random, switching is even better with 3/4.')],
      },
      {
        q: T('„Ich habe zehnmal gewechselt und nur dreimal gewonnen, also ist 2/3 falsch.“ Was stimmt?', '“I switched ten times and won only three times, so 2/3 is wrong.” What is correct?'),
        series: 3,
        right: T('Zehn Spiele schwanken stark: 2/3 ist der Wert, dem man sich bei vielen Spielen nähert.', 'Ten games vary a lot: 2/3 is the value approached over many games.'),
        wrong: [T('Dann ist die Wahrscheinlichkeit 3/10.', 'Then the probability is 3/10.'), T('Nach zehn Verlusten muss jetzt ein Sieg kommen.', 'After ten losses a win must come now.')],
      },
      {
        q: T('„Die Tür der Moderation ist offen, also verteilt sich ihr Drittel gleichmäßig auf die beiden anderen Türen.“ Was stimmt?', '“The host’s door is open, so its third is split equally between the other two doors.” What is correct?'),
        right: T('Das ganze Drittel geht auf die andere geschlossene Tür: Sie hat dann 2/3.', 'The whole third goes to the other closed door: it then has 2/3.'),
        wrong: [T('Das Drittel geht auf deine Tür.', 'The third goes to your door.'), T('Das Drittel verschwindet, beide haben 1/3.', 'The third vanishes, both have 1/3.')],
      },
    ];
    const m = pick(r, items);
    return {
      question: m.q,
      ...choices(r, m.right, m.wrong),
      solution: [T(`Richtig ist: ${m.right.de}`, `Correct: ${m.right.en}`)],
      hint: T('Frage dich, welche Information die geöffnete Tür trägt.', 'Ask yourself what information the opened door carries.'),
      sketch: 'series' in m ? { kind: 'series', games: 10, wins: 3, strategy: T('Wechseln', 'switching') } : { kind: 'doors', n: 3, chosen: 0, opened: [2] },
    };
  },
  prison: (r) => {
    const askC = r() < 0.5;
    const f = askC ? fraction(2, 3) : fraction(1, 3);
    return {
      question: q(`Drei Gefangene A, B, C: Einer wird begnadigt. Die Wache sagt A auf seine Frage: „B kommt nicht frei.“ (Bei zwei Möglichkeiten wählt sie zufällig.) Wie wahrscheinlich kommt ${askC ? 'C' : 'A'} frei?`, `Three prisoners A, B, C: one is pardoned. Asked by A, the guard says: “B will not go free.” (With two options she chooses at random.) How likely does ${askC ? 'C' : 'A'} go free?`),
      ...prob(f),
      solution: [
        T('„A frei, Wache sagt B“: 1/3 · 1/2 = 1/6. „C frei, Wache sagt B“: 1/3.', '“A free, guard says B”: 1/3 × 1/2 = 1/6. “C free, guard says B”: 1/3.'),
        T(`P(${askC ? 'C' : 'A'} frei | „B“) = ${askC ? '(1/3) : (1/2)' : '(1/6) : (1/2)'} = ${fp(f).de}`, `P(${askC ? 'C' : 'A'} free | “B”) = ${askC ? '(1/3) ÷ (1/2)' : '(1/6) ÷ (1/2)'} = ${fp(f).en}`),
      ],
      hint: T('Wie beim Ziegenproblem: Die Wache kennt das Ergebnis.', 'Just like Monty Hall: the guard knows the result.'),
      sketch: { kind: 'cells', named: 1, ask: askC ? 2 : 0 },
    };
  },
};

/** Aufgabe Nr. `nr` der Stufe 1 oder 2. */
export function makeTask(nr: number, level: 1 | 2): Task {
  const k = Math.max(1, Math.min(999, Math.round(nr) || 1));
  const list = level === 1 ? BASIC_TYPES : ADVANCED_TYPES;
  const type = list[(k - 1) % list.length]!;
  const r = seededRandom(k * 92821 + level * 31);
  r();
  return { type, level, ...builders[type](r) };
}

export interface Verdict {
  ok: boolean;
  got: number | null;
}

const toNumber = (s: string): number | null => {
  const t = s.replace(',', '.');
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(t) ? Number(t) : null;
};

/** Bruch „2/3“, Dezimalzahl „0,67“ oder Prozent „66,7 %“. */
export function parseAnswer(raw: string, kind: Task['kind']): number | null {
  const s = raw.replace(/\s/g, '').replace('−', '-');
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
  const got = parseAnswer(joinThousands(raw, task.answer), task.kind);
  if (got === null) return { ok: false, got: null };
  return { ok: Math.abs(got - task.answer) <= task.tolerance + 1e-9, got };
}

