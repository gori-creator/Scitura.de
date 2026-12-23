/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { dragConstant, G, round, terminalVelocity } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebene Größen in Festbreitenschrift */
  figure: Txt[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  /** Verlangte Nachkommastellen der Zahlantwort */
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;

const num = (x: number, lang: Lang, d = 2) => formatNumber(x, lang, { decimals: d });
/** Text mit Zahlen in beiden Sprachen. */
const t = (f: (n: (x: number, d?: number) => string) => [string, string]): Txt => {
  const de = f((x, d) => num(x, 'de', d))[0];
  const en = f((x, d) => num(x, 'en', d))[1];
  return { de, en };
};
/** Eine Zahl für „?“ in Rechnungen: negative in Klammern. */
const br = (s: string) => (s.startsWith('−') || s.startsWith('-') ? `(${s})` : s);

/* ---------------- Grundniveau ---------------- */
const accel: Maker = (rand) => {
  const m = pick(rand, [2, 4, 5, 20, 50, 80]);
  const F = int(rand, 3, 40) * (m >= 20 ? 10 : 1);
  const a = round(F / m, 2);
  return {
    question: t((n) => [`Auf einen Körper der Masse ${n(m)} kg wirkt die Gesamtkraft ${n(F)} N. Wie groß ist die Beschleunigung a?`, `A total force of ${n(F)} N acts on a body of mass ${n(m)} kg. What is the acceleration a?`]),
    figure: [t((n) => [`F = ${n(F)} N`, `F = ${n(F)} N`]), t((n) => [`m = ${n(m)} kg`, `m = ${n(m)} kg`])],
    answer: a,
    decimals: 2,
    unit: 'm/s²',
    solution: t((n) => [`a = F : m = ${n(F)} N : ${n(m)} kg = ${n(a)} m/s².`, `a = F : m = ${n(F)} N : ${n(m)} kg = ${n(a)} m/s².`]),
    tiles: ['taschenrechner', 'gewicht'],
  };
};

const newV: Maker = (rand) => {
  const v = int(rand, 0, 30);
  const a = pick(rand, [-6, -2, -1, 2, 3, 4, 5, 8]);
  const dt = pick(rand, [0.5, 1, 2]);
  const r = round(v + a * dt, 2);
  return {
    question: t((n) => [`Ein Körper hat v = ${n(v)} m/s und a = ${n(a)} m/s². Wie groß ist v nach einem Schritt Δt = ${n(dt)} s?`, `A body has v = ${n(v)} m/s and a = ${n(a)} m/s². What is v after one step Δt = ${n(dt)} s?`]),
    figure: [t(() => ['v_neu = v + a·Δt', 'v_new = v + a·Δt'])],
    answer: r,
    decimals: 2,
    unit: 'm/s',
    solution: t((n) => [`v_neu = ${n(v)} + ${br(n(a))}·${n(dt)} = ${n(r)} m/s.`, `v_new = ${n(v)} + ${br(n(a))}·${n(dt)} = ${n(r)} m/s.`]),
    tiles: ['stoppuhr', 'fahrrad'],
  };
};

const newX: Maker = (rand) => {
  const x = int(rand, 0, 60);
  const v = int(rand, 2, 25);
  const dt = pick(rand, [0.2, 0.5, 1, 2]);
  const r = round(x + v * dt, 2);
  return {
    question: t((n) => [`Ein Auto ist bei x = ${n(x)} m und hat v = ${n(v)} m/s. Wo ist es nach einem Euler-Schritt Δt = ${n(dt)} s?`, `A car is at x = ${n(x)} m with v = ${n(v)} m/s. Where is it after one Euler step Δt = ${n(dt)} s?`]),
    figure: [t(() => ['x_neu = x + v·Δt', 'x_new = x + v·Δt'])],
    answer: r,
    decimals: 2,
    unit: 'm',
    solution: t((n) => [`x_neu = ${n(x)} + ${n(v)}·${n(dt)} = ${n(r)} m. Beim Euler-Verfahren zählt die alte Geschwindigkeit.`, `x_new = ${n(x)} + ${n(v)}·${n(dt)} = ${n(r)} m. Euler uses the old velocity.`]),
    tiles: ['auto', 'stoppuhr'],
  };
};

const resultant: Maker = (rand) => {
  const m = pick(rand, [50, 60, 70, 80, 90]);
  const FG = round(m * G, 1);
  const FL = int(rand, 1, Math.floor(FG / 20)) * 10;
  const r = round(FG - FL, 1);
  return {
    question: t((n) => [`Ein Springer (${n(m)} kg) fällt. Der Luftwiderstand ist gerade ${n(FL)} N. Wie groß ist die Gesamtkraft nach unten? (g = 9,81 m/s²)`, `A skydiver (${n(m)} kg) is falling. Air drag is ${n(FL)} N at the moment. What is the total force downwards? (g = 9.81 m/s²)`]),
    figure: [t((n) => [`F_G = m·g = ${n(FG, 1)} N`, `F_G = m·g = ${n(FG, 1)} N`]), t((n) => [`F_L = ${n(FL)} N`, `F_L = ${n(FL)} N`])],
    answer: r,
    decimals: 1,
    unit: 'N',
    solution: t((n) => [`F = F_G − F_L = ${n(FG, 1)} − ${n(FL)} = ${n(r, 1)} N. Daraus folgt a = F : m.`, `F = F_G − F_L = ${n(FG, 1)} − ${n(FL)} = ${n(r, 1)} N. Then a = F : m.`]),
    tiles: ['fallschirmspringer', 'fallschirm'],
  };
};

interface Fact {
  q: Txt;
  o: readonly Txt[];
  s: Txt;
  tiles: [ImageKey, ImageKey];
}
function choice(options: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const out = [...options];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return { options: out, answer: out.indexOf(options[0]!) };
}
const fact =
  (list: readonly Fact[]): Maker =>
  (rand, r) => {
    const f = list[r % list.length]!;
    return { question: f.q, ...choice(f.o, rand), solution: f.s, tiles: f.tiles };
  };

export const FORCE_FACTS: readonly Fact[] = [
  {
    q: L('Ein Springer fällt mit seiner Grenzgeschwindigkeit. Welche Aussage stimmt?', 'A skydiver falls at terminal velocity. Which statement is correct?'),
    o: [
      L('Gewichtskraft und Luftwiderstand sind gleich groß und entgegengesetzt.', 'Weight and air drag are equal and opposite.'),
      L('Es wirkt überhaupt keine Kraft mehr auf ihn.', 'No force acts on him any more.'),
      L('Der Luftwiderstand ist größer als die Gewichtskraft.', 'Air drag is larger than the weight.'),
      L('Er bleibt in der Luft stehen.', 'He stands still in mid-air.'),
    ],
    s: L('Die Kräfte wirken weiter, heben sich aber auf: F_res = 0, also a = 0 und v bleibt gleich.', 'The forces still act but cancel: F_res = 0, so a = 0 and v stays the same.'),
    tiles: ['fallschirmspringer', 'fallschirm'],
  },
  {
    q: L('Zwei Kugeln gleicher Größe, eine doppelt so schwer, fallen durch Luft. Was passiert?', 'Two balls of equal size, one twice as heavy, fall through air. What happens?'),
    o: [
      L('Die schwerere erreicht eine größere Grenzgeschwindigkeit.', 'The heavier one reaches a higher terminal velocity.'),
      L('Beide fallen immer gleich schnell, auch in Luft.', 'Both always fall equally fast, even in air.'),
      L('Die leichtere ist immer schneller.', 'The lighter one is always faster.'),
      L('Die schwerere fällt doppelt so schnell, von Anfang an.', 'The heavier one falls twice as fast from the start.'),
    ],
    s: L('Grenze: v = √(2mg/(ρ·c_w·A)). Doppelte Masse gibt nur den Faktor √2 – und ganz am Anfang fallen beide fast gleich.', 'Limit: v = √(2mg/(ρ·c_d·A)). Double mass gives only the factor √2, and at the very start both fall almost alike.'),
    tiles: ['stahlkugel', 'tischtennisball'],
  },
  {
    q: L('Und ohne Luft: Welche Kugel kommt zuerst unten an?', 'And without air: which ball arrives first?'),
    o: [L('Beide gleichzeitig.', 'Both at the same time.'), L('Die schwerere.', 'The heavier one.'), L('Die leichtere.', 'The lighter one.'), L('Keine fällt.', 'Neither falls.')],
    s: L('Ohne Luft ist a = F_G : m = g, für jede Masse.', 'Without air a = F_G : m = g, for every mass.'),
    tiles: ['fallroehre', 'vogelfeder'],
  },
];

export const STEP_FACTS: readonly Fact[] = [
  {
    q: L('Was passiert in einem Zeitschritt als Erstes?', 'What happens first within one time step?'),
    o: [
      L('Aus dem Zustand wird die Kraft und daraus die Beschleunigung bestimmt.', 'The force and then the acceleration are found from the state.'),
      L('Die Zeit wird ans Ende gesetzt.', 'The time is set to the end.'),
      L('Man liest die Lösung aus einer Formelsammlung ab.', 'The answer is looked up in a formula book.'),
      L('Die Masse wird neu gemessen.', 'The mass is measured again.'),
    ],
    s: L('Kraft → a = F : m → neue Geschwindigkeit → neuer Ort.', 'Force → a = F : m → new velocity → new position.'),
    tiles: ['notizblock', 'taschenrechner'],
  },
  {
    q: L('Du halbierst Δt beim Euler-Verfahren. Was passiert ungefähr?', 'You halve Δt in the Euler method. What happens roughly?'),
    o: [
      L('Der Fehler halbiert sich, die Zahl der Schritte verdoppelt sich.', 'The error halves and the number of steps doubles.'),
      L('Das Ergebnis ist dann exakt.', 'The result is then exact.'),
      L('Der Aufwand bleibt gleich.', 'The effort stays the same.'),
      L('Der Fehler verdoppelt sich.', 'The error doubles.'),
    ],
    s: L('Euler hat Ordnung 1: halbes Δt, halber Fehler – aber doppelt so viel Rechenarbeit.', 'Euler is first order: half the step, half the error, but twice the work.'),
    tiles: ['sanduhr', 'taschenrechner'],
  },
  {
    q: L('Warum braucht man die Methode der kleinen Schritte beim Fall mit Luftwiderstand?', 'Why does one use small steps for a fall with air drag?'),
    o: [
      L('Die Kraft ändert sich mit der Geschwindigkeit, die Formel s = ½ g t² gilt nicht.', 'The force changes with velocity, so s = ½ g t² does not hold.'),
      L('Ohne Schritte hat der Körper keine Masse.', 'Without steps the body has no mass.'),
      L('Die Erdbeschleunigung ist unbekannt.', 'Gravity is unknown.'),
      L('Der Computer kann nicht multiplizieren.', 'The computer cannot multiply.'),
    ],
    s: L('Gleichmäßig beschleunigt ist nur eine Bewegung mit konstanter Kraft. Mit Luftwiderstand ändert sich a dauernd.', 'Uniform acceleration needs a constant force. With drag a keeps changing.'),
    tiles: ['rakete', 'wetterballon'],
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
const terminal: Maker = (rand) => {
  const m = int(rand, 5, 12) * 10;
  const cw = pick(rand, [0.8, 1, 1.2]);
  const A = pick(rand, [0.4, 0.5, 0.6, 0.7]);
  const v = terminalVelocity(m, dragConstant(cw, A));
  const r = round(v, 1);
  return {
    question: t((n) => [`Ein Springer (${n(m)} kg, c_w = ${n(cw, 1)}, A = ${n(A, 1)} m²) fällt in Luft (ρ = 1,2 kg/m³). Wie groß ist die Grenzgeschwindigkeit? (g = 9,81 m/s², eine Nachkommastelle)`, `A skydiver (${n(m)} kg, c_d = ${n(cw, 1)}, A = ${n(A, 1)} m²) falls in air (ρ = 1.2 kg/m³). Find the terminal velocity. (g = 9.81 m/s², one decimal)`]),
    figure: [t(() => ['v_G = √(2·m·g / (ρ·c_w·A))', 'v_T = √(2·m·g / (ρ·c_d·A))'])],
    answer: r,
    decimals: 1,
    unit: 'm/s',
    solution: t((n) => [`v_G = √(2·${n(m)}·9,81 : (1,2·${n(cw, 1)}·${n(A, 1)})) = ${n(r, 1)} m/s.`, `v_T = √(2·${n(m)}·9.81 : (1.2·${n(cw, 1)}·${n(A, 1)})) = ${n(r, 1)} m/s.`]),
    tiles: ['fallschirmspringer', 'windkanal'],
  };
};

const twoSteps: Maker = (rand) => {
  const m = pick(rand, [50, 60, 80, 100]);
  const k = pick(rand, [0.2, 0.3, 0.4, 0.5]);
  const dt = pick(rand, [1, 2]);
  const a0 = G;
  const v1 = round(a0 * dt, 2);
  const a1 = round(G - (k / m) * v1 * v1, 2);
  const v2 = round(v1 + a1 * dt, 2);
  return {
    question: t((n) => [`Fall aus der Ruhe: m = ${n(m)} kg, k = ${n(k, 1)} kg/m, Δt = ${n(dt)} s. Wie groß ist v nach zwei Euler-Schritten? (nach jedem Schritt auf 2 Stellen runden)`, `Fall from rest: m = ${n(m)} kg, k = ${n(k, 1)} kg/m, Δt = ${n(dt)} s. What is v after two Euler steps? (round to 2 decimals after each step)`]),
    figure: [t(() => ['a = g − (k/m)·v²', 'a = g − (k/m)·v²']), t(() => ['g = 9,81 m/s²', 'g = 9.81 m/s²'])],
    answer: v2,
    decimals: 2,
    unit: 'm/s',
    solution: t((n) => [`1. Schritt: v = 0 + 9,81·${n(dt)} = ${n(v1)}. 2. Schritt: a = 9,81 − (${n(k, 1)}/${n(m)})·${n(v1)}² = ${n(a1)}, v = ${n(v1)} + ${n(a1)}·${n(dt)} = ${n(v2)} m/s.`, `Step 1: v = 0 + 9.81·${n(dt)} = ${n(v1)}. Step 2: a = 9.81 − (${n(k, 1)}/${n(m)})·${n(v1)}² = ${n(a1)}, v = ${n(v1)} + ${n(a1)}·${n(dt)} = ${n(v2)} m/s.`]),
    tiles: ['notizblock', 'fallschirmspringer'],
  };
};

const errorOrder: Maker = (rand, r) => {
  const method = (['Euler', 'Heun'] as const)[r % 2]!;
  const factor = method === 'Euler' ? 4 : 16;
  const e = factor * pick(rand, [0.05, 0.1, 0.2, 0.3]);
  const dt = pick(rand, [0.4, 0.8]);
  const res = round(e / factor, 2);
  return {
    question: t((n) => [`${method === 'Euler' ? 'Euler (Ordnung 1)' : 'Heun (Ordnung 2)'}: Mit Δt = ${n(dt)} s ist der Fehler ${n(e)} m/s. Wie groß ist er ungefähr mit Δt = ${n(dt / 4)} s?`, `${method} (order ${method === 'Euler' ? 1 : 2}): with Δt = ${n(dt)} s the error is ${n(e)} m/s. About how large is it with Δt = ${n(dt / 4)} s?`]),
    figure: [t(() => ['Fehler ≈ C · Δtᵖ', 'error ≈ C · Δtᵖ'])],
    answer: res,
    decimals: 2,
    unit: 'm/s',
    solution: t((n) => [`Δt wird durch 4 geteilt: Der Fehler sinkt um 4^${method === 'Euler' ? 1 : 2} = ${n(factor)}, also ${n(e)} : ${n(factor)} = ${n(res)} m/s.`, `Δt is divided by 4: the error drops by 4^${method === 'Euler' ? 1 : 2} = ${n(factor)}, so ${n(e)} : ${n(factor)} = ${n(res)} m/s.`]),
    tiles: ['taschenrechner', 'sanduhr'],
  };
};

const cooling: Maker = (rand, r) => {
  if (r % 2 === 0) {
    const T0 = int(rand, 6, 9) * 10;
    const k = pick(rand, [0.1, 0.2]);
    const dt = pick(rand, [1, 2]);
    const T1 = round(T0 + -k * (T0 - 20) * dt, 2);
    const T2 = round(T1 + round(-k * (T1 - 20), 2) * dt, 2);
    return {
      question: t((n) => [`Tee mit ${n(T0)} °C steht bei 20 °C. Abkühlung: r = −k·(T − 20), k = ${n(k, 1)} je min, Δt = ${n(dt)} min. Welche Temperatur hat er nach zwei Schritten?`, `Tea at ${n(T0)} °C in a 20 °C room. Cooling: r = −k·(T − 20), k = ${n(k, 1)} per min, Δt = ${n(dt)} min. What is the temperature after two steps?`]),
      figure: [t(() => ['r = −k·(T − 20)', 'r = −k·(T − 20)']), t(() => ['T_neu = T + r·Δt', 'T_new = T + r·Δt'])],
      answer: T2,
      decimals: 2,
      unit: '°C',
      solution: t((n) => [`T₁ = ${n(T0)} − ${n(k, 1)}·${n(T0 - 20)}·${n(dt)} = ${n(T1)}; T₂ = ${n(T1)} − ${n(k, 1)}·${n(round(T1 - 20, 2))}·${n(dt)} = ${n(T2)} °C.`, `T₁ = ${n(T0)} − ${n(k, 1)}·${n(T0 - 20)}·${n(dt)} = ${n(T1)}; T₂ = ${n(T1)} − ${n(k, 1)}·${n(round(T1 - 20, 2))}·${n(dt)} = ${n(T2)} °C.`]),
      tiles: ['teebecher', 'thermometer'],
    };
  }
  const U0 = int(rand, 6, 12);
  const tau = pick(rand, [2, 4, 5]);
  const dt = 1;
  const U1 = round(U0 - round(U0 / tau, 2) * dt, 2);
  const U2 = round(U1 - round(U1 / tau, 2) * dt, 2);
  return {
    question: t((n) => [`Ein Kondensator (${n(U0)} V) entlädt sich mit τ = R·C = ${n(tau)} s: dU/dt = −U/τ. Wie groß ist U nach zwei Schritten Δt = 1 s?`, `A capacitor (${n(U0)} V) discharges with τ = R·C = ${n(tau)} s: dU/dt = −U/τ. What is U after two steps of Δt = 1 s?`]),
    figure: [t(() => ['U_neu = U − (U/τ)·Δt', 'U_new = U − (U/τ)·Δt'])],
    answer: U2,
    decimals: 2,
    unit: 'V',
    solution: t((n) => [`U₁ = ${n(U0)} − ${n(U0)}/${n(tau)} = ${n(U1)} V; U₂ = ${n(U1)} − ${n(U1)}/${n(tau)} = ${n(U2)} V (jeweils auf 2 Stellen gerundet).`, `U₁ = ${n(U0)} − ${n(U0)}/${n(tau)} = ${n(U1)} V; U₂ = ${n(U1)} − ${n(U1)}/${n(tau)} = ${n(U2)} V (rounded to 2 decimals).`]),
    tiles: ['kondensator', 'widerstand'],
  };
};

const energy: Maker = (rand, r) => {
  const dt = pick(rand, [0.1, 0.2, 0.25, 0.5]);
  const k = 1 + (r % 5) + int(rand, 0, 1);
  const q = 1 + (2 * dt) ** 2;
  const res = round(q ** k, 2);
  return {
    question: t((n) => [`Federschwingung mit ω = 2 s⁻¹, Euler-Verfahren mit Δt = ${n(dt)} s. Um welchen Faktor ist die Energie nach ${n(k)} ${k === 1 ? 'Schritt' : 'Schritten'} gewachsen? (2 Stellen)`, `Spring oscillation with ω = 2 s⁻¹, Euler method with Δt = ${n(dt)} s. By what factor has the energy grown after ${n(k)} ${k === 1 ? 'step' : 'steps'}? (2 decimals)`]),
    figure: [t(() => ['je Schritt: E_neu = E·(1 + (ω·Δt)²)', 'per step: E_new = E·(1 + (ω·Δt)²)'])],
    answer: res,
    decimals: 2,
    unit: '',
    solution: t((n) => [`(1 + (2·${n(dt)})²)^${n(k)} = ${n(q, 4)}^${n(k)} ≈ ${n(res)}. Die echte Feder behält ihre Energie.`, `(1 + (2·${n(dt)})²)^${n(k)} = ${n(q, 4)}^${n(k)} ≈ ${n(res)}. A real spring keeps its energy.`]),
    tiles: ['gewicht', 'stativ'],
  };
};

export const MYTH_FACTS: readonly Fact[] = [
  {
    q: L('Ein Programm rechnet eine Bahn mit Δt = 0,001 s auf 10 Stellen aus. Ist das Ergebnis exakt?', 'A program computes a path with Δt = 0.001 s to 10 digits. Is the result exact?'),
    o: [
      L('Nein: Es bleibt eine Näherung, mit Schritt- und Rundungsfehler und den Fehlern des Modells.', 'No: it stays an approximation, with step and rounding errors and the errors of the model.'),
      L('Ja, Computer rechnen immer exakt.', 'Yes, computers are always exact.'),
      L('Ja, weil 10 Stellen angezeigt werden.', 'Yes, because 10 digits are shown.'),
      L('Nein, aber nur, weil g sich ändert.', 'No, but only because g changes.'),
    ],
    s: L('Angezeigte Stellen sind nicht gleich richtige Stellen. Dazu kommt, dass c_w, ρ und g nur ungefähr bekannt sind.', 'Displayed digits are not correct digits. And c_d, ρ and g are only roughly known.'),
    tiles: ['laptop', 'taschenrechner'],
  },
  {
    q: L('Ein Fußball wird aus Bodenhöhe mit 25 m/s geschossen. Welcher Winkel bringt ihn am weitesten?', 'A football is kicked from ground level at 25 m/s. Which angle carries it farthest?'),
    o: [
      L('Etwas weniger als 45°, wegen des Luftwiderstands.', 'A bit less than 45°, because of air drag.'),
      L('Immer genau 45°.', 'Always exactly 45°.'),
      L('Etwas mehr als 45°.', 'A bit more than 45°.'),
      L('90°.', '90°.'),
    ],
    s: L('45° gilt nur ohne Luft und bei gleicher Start- und Landehöhe. Mit Luft ist ein flacherer Winkel besser.', '45° holds only without air and with equal start and landing height. With air a flatter angle wins.'),
    tiles: ['fussball', 'fussballtor'],
  },
  {
    q: L('„Je kleiner Δt, desto besser, und es kostet nichts.“ Was ist richtig?', '“The smaller Δt the better, and it costs nothing.” What is right?'),
    o: [
      L('Kleineres Δt kostet mehr Rechenschritte, und bei begrenzter Stellenzahl wird es irgendwann wieder ungenauer.', 'A smaller Δt needs more steps, and with limited digits it eventually gets less accurate again.'),
      L('Stimmt: Rechenzeit ist immer null.', 'Correct: computing time is always zero.'),
      L('Kleineres Δt macht das Ergebnis immer ungenauer.', 'A smaller Δt always makes it less accurate.'),
      L('Δt spielt keine Rolle.', 'Δt does not matter.'),
    ],
    s: L('Zehnmal kleineres Δt heißt zehnmal mehr Schritte. Mit kurzen Zahlen summieren sich dann Rundungsfehler.', 'Ten times smaller Δt means ten times more steps. With short numbers rounding errors then add up.'),
    tiles: ['sanduhr', 'wanduhr'],
  },
  {
    q: L('Bei der Federschwingung wächst die berechnete Amplitude immer weiter. Woran liegt das am ehesten?', 'In a spring oscillation the computed amplitude keeps growing. Most likely why?'),
    o: [
      L('Am Euler-Verfahren: Es fügt in jedem Schritt Energie hinzu.', 'The Euler method: it adds energy in every step.'),
      L('Echte Federn werden immer stärker.', 'Real springs always get stronger.'),
      L('Die Masse nimmt zu.', 'The mass increases.'),
      L('Das ist Resonanz mit der Luft.', 'It is resonance with the air.'),
    ],
    s: L('Euler nimmt für den Ort die alte Geschwindigkeit. Euler-Cromer (erst v, dann x) bleibt beschränkt.', 'Euler uses the old velocity for the position. Euler-Cromer (first v, then x) stays bounded.'),
    tiles: ['gewicht', 'stativ'],
  },
];

const MAKERS: readonly Maker[] = [accel, newV, newX, resultant, fact(FORCE_FACTS), fact(STEP_FACTS), terminal, twoSteps, errorOrder, cooling, energy, fact(MYTH_FACTS)];

/** Aufgabe Nr. `n` (1–999); gleiche Nummer, gleiche Aufgabe. */
export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const r = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, r);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, decimals: 0, unit: '', ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(m\/s²|m\/s|°C|N|V|m|s)\s*$/u, '')
    .replace(/\s/g, '')
    .replace(',', '.');
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : null;
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  // Halbe Einheit der letzten verlangten Stelle (mit etwas Spielraum)
  return Math.abs(x - task.answer) <= 0.51 * 10 ** -task.decimals ? 'ok' : 'wrong';
}
