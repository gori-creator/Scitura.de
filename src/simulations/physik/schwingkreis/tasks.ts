/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { CONCEPTS_ADVANCED, CONCEPTS_BASIC, type Concept, type Txt } from './concepts';
import { capacitanceFor, criticalResistance, fieldEnergy, maxCurrent, resonanceFrequency, STATIONS, switchOff, thomsonPeriod } from './model';
import type { ImageKey } from './tiles';

export type TaskKind = 'period' | 'freq' | 'scale' | 'cap' | 'energy' | 'imax' | 'tau' | 'damping' | 'tune' | 'switchoff' | 'concept' | 'expert';

/** Reihenfolge der Aufgabenarten: abwechselnd Grundniveau und erhöhtes Niveau. */
export const KINDS: readonly TaskKind[] = ['period', 'freq', 'scale', 'cap', 'energy', 'imax', 'tau', 'damping', 'tune', 'switchoff', 'concept', 'expert'];

export interface LcTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Txt;
  /** Zahl in `unit` bzw. Nummer der richtigen Antwort (ab 1). */
  answer: number;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  unit: string;
  choices: Txt[] | null;
  solution: Txt;
  photo: ImageKey;
  extra: [ImageKey, ImageKey];
}

type Body = Omit<LcTask, 'kind' | 'level'>;
type Rand = () => number;
type Lang = 'de' | 'en';

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;
const txt = (de: string, en: string): Txt => ({ de, en });
const both = (f: (l: Lang) => string): Txt => ({ de: f('de'), en: f('en') });
const n = (x: number, l: Lang) => formatNumber(x, l, { decimals: 4 });
/** Ergebnis mit drei gültigen Ziffern. */
export const show = (x: number, l: Lang): string => formatNumber(x, l, { decimals: x === 0 ? 0 : Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)))) });

function shuffle<T>(list: readonly T[], r: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const num = (answer: number, unit: string, text: Txt, solution: Txt, photo: ImageKey, extra: [ImageKey, ImageKey], tol = 0.02): Body => ({ answer, unit, text, solution, photo, extra, tol, choices: null });

function concept(list: readonly Concept[], r: Rand, round: number): Body {
  const c = list[Math.abs(round) % list.length]!;
  const options = shuffle([c.right, ...c.wrong], r);
  return { text: c.q, choices: options, answer: options.indexOf(c.right) + 1, tol: 0, unit: '', solution: c.why, photo: c.photo, extra: c.extra };
}

const BUILD: Record<TaskKind, (r: Rand, round: number) => Body> = {
  period(r) {
    const L = pick([100, 200, 250, 400, 500, 800, 1000], r);
    const C = pick([10, 20, 40, 50, 80, 100, 160], r);
    const T = thomsonPeriod(L, C * 1e-6);
    return num(
      T,
      's',
      both((l) => (l === 'de' ? `Ein Schwingkreis besteht aus einer Spule mit L = ${n(L, l)} H und einem Kondensator mit C = ${n(C, l)} µF. Wie lange dauert eine Schwingung (in s)?` : `An LC circuit consists of a coil with L = ${n(L, l)} H and a capacitor with C = ${n(C, l)} µF. How long does one oscillation take (in s)?`)),
      both((l) => `T = 2π · √(L · C) = 2π · √(${n(L, l)} H · ${n(C, l)} · 10⁻⁶ F) ≈ ${show(T, l)} s.`),
      'oszi',
      ['eisenkern', 'kondensator'],
    );
  },
  freq(r) {
    const L = pick([100, 200, 250, 500], r);
    const C = pick([50, 100, 150, 200, 250, 400], r);
    const f = resonanceFrequency(L * 1e-6, C * 1e-12) / 1e3;
    return num(
      f,
      'kHz',
      both((l) => (l === 'de' ? `Der Schwingkreis eines Radios hat L = ${n(L, l)} µH und C = ${n(C, l)} pF. Auf welche Frequenz ist er abgestimmt (in kHz)?` : `The tuning circuit of a radio has L = ${n(L, l)} µH and C = ${n(C, l)} pF. Which frequency is it tuned to (in kHz)?`)),
      both((l) => `f = 1 / (2π · √(L · C)) ≈ ${show(f, l)} kHz.`),
      'radio',
      ['ferritantenne', 'drehkondensator'],
    );
  },
  scale(r) {
    const cases = [
      { factor: 4, de: 'die Kapazität vervierfacht', en: 'the capacitance is quadrupled', right: 0 },
      { factor: 4, de: 'die Induktivität vervierfacht', en: 'the inductance is quadrupled', right: 0 },
      { factor: 0.25, de: 'die Kapazität geviertelt', en: 'the capacitance is quartered', right: 1 },
      { factor: 1, de: 'die Ladespannung verdoppelt', en: 'the charging voltage is doubled', right: 3 },
    ];
    const c = pick(cases, r);
    const choices = [txt('sie verdoppelt sich', 'it doubles'), txt('sie halbiert sich', 'it halves'), txt('sie vervierfacht sich', 'it quadruples'), txt('sie bleibt gleich', 'it stays the same')];
    const why =
      c.factor === 1
        ? txt('In der Periodendauer kommt die Spannung nicht vor: Mehr Ladung, aber auch entsprechend größerer Strom.', 'The voltage does not appear in the period: more charge, but also a correspondingly larger current.')
        : both((l) => (l === 'de' ? `T wächst mit der Wurzel aus L · C: √${n(c.factor, l)} = ${n(Math.sqrt(c.factor), l)}.` : `T grows with the square root of L · C: √${n(c.factor, l)} = ${n(Math.sqrt(c.factor), l)}.`));
    return {
      text: txt(`Was passiert mit der Periodendauer eines Schwingkreises, wenn man ${c.de}?`, `What happens to the period of an LC circuit if ${c.en}?`),
      choices,
      answer: c.right + 1,
      tol: 0,
      unit: '',
      solution: why,
      photo: 'stoppuhr',
      extra: ['kondensator', 'kupferspule'],
    };
  },
  cap(r) {
    const f = pick([600, 700, 800, 900, 1000, 1200, 1400], r);
    const L = pick([100, 200, 250], r);
    const C = capacitanceFor(f * 1e3, L * 1e-6) * 1e12;
    return num(
      C,
      'pF',
      both((l) => (l === 'de' ? `Ein Radio soll ${n(f, l)} kHz empfangen. Die Spule hat L = ${n(L, l)} µH. Auf welche Kapazität muss der Drehkondensator eingestellt werden (in pF)?` : `A radio should receive ${n(f, l)} kHz. The coil has L = ${n(L, l)} µH. Which capacitance must the variable capacitor be set to (in pF)?`)),
      both((l) => `C = 1 / (4π² · f² · L) ≈ ${show(C, l)} pF.`),
      'drehkondensator',
      ['radio', 'ferritantenne'],
    );
  },
  energy(r) {
    const L = pick([100, 200, 500, 800], r);
    const I = pick([0.05, 0.1, 0.2, 0.4], r);
    const E = fieldEnergy(L, I);
    return num(
      E,
      'J',
      both((l) => (l === 'de' ? `Durch eine Spule mit L = ${n(L, l)} H fließen ${n(I, l)} A. Wie viel Energie steckt in ihrem Magnetfeld (in J)?` : `A current of ${n(I, l)} A flows through a coil with L = ${n(L, l)} H. How much energy is stored in its magnetic field (in J)?`)),
      both((l) => `W = ½ · L · I² = ½ · ${n(L, l)} H · (${n(I, l)} A)² = ${n(E, l)} J.`),
      'eisenkern',
      ['spule', 'netzgeraet'],
    );
  },
  imax(r) {
    const L = pick([100, 200, 500, 800, 1000], r);
    const C = pick([10, 20, 40, 80, 100], r);
    const U = pick([4, 6, 8, 10, 12], r);
    const I = maxCurrent(L, C * 1e-6, U) * 1000;
    return num(
      I,
      'mA',
      both((l) => (l === 'de' ? `Ein Kondensator mit ${n(C, l)} µF wird auf ${n(U, l)} V geladen und über eine Spule mit ${n(L, l)} H entladen (ohne Widerstand). Wie groß wird der Strom höchstens (in mA)?` : `A ${n(C, l)} µF capacitor is charged to ${n(U, l)} V and discharged through a ${n(L, l)} H coil (no resistance). What is the largest current (in mA)?`)),
      both((l) => (l === 'de' ? `Energieerhaltung: ½ · C · U² = ½ · L · I², also I = U · √(C / L) ≈ ${show(I, l)} mA.` : `Conservation of energy: ½ · C · U² = ½ · L · I², so I = U · √(C / L) ≈ ${show(I, l)} mA.`)),
      'netzgeraet',
      ['kondensator', 'eisenkern'],
    );
  },
  tau(r) {
    const L = pick([100, 200, 500, 800], r);
    const R = pick([20, 50, 100, 200, 250], r);
    const tau = L / R;
    return num(
      tau,
      's',
      both((l) => (l === 'de' ? `Eine Spule mit L = ${n(L, l)} H liegt mit insgesamt R = ${n(R, l)} Ω an einer Gleichspannung. Nach welcher Zeit hat der Strom beim Einschalten etwa 63 % seines Endwerts erreicht (in s)?` : `A coil with L = ${n(L, l)} H and a total resistance of R = ${n(R, l)} Ω is connected to a DC voltage. After which time has the current reached about 63 % of its final value (in s)?`)),
      both((l) => `τ = L / R = ${n(L, l)} H / ${n(R, l)} Ω = ${n(tau, l)} s.`),
      'stoppuhr',
      ['schalter', 'gluehlampe'],
    );
  },
  damping(r) {
    const [L, C] = pick(
      [
        [100, 100],
        [400, 100],
        [90, 10],
        [160, 10],
        [100, 25],
      ] as const,
      r,
    );
    const rc = criticalResistance(L, C * 1e-6);
    const which = Math.floor(r() * 3);
    const R = Math.round(rc * [0.1, 1, 4][which]!);
    return {
      text: both((l) => (l === 'de' ? `Ein Reihenschwingkreis hat L = ${n(L, l)} H, C = ${n(C, l)} µF und R = ${n(R, l)} Ω. Wie entlädt sich der Kondensator?` : `A series LC circuit has L = ${n(L, l)} H, C = ${n(C, l)} µF and R = ${n(R, l)} Ω. How does the capacitor discharge?`)),
      choices: [txt('er schwingt mit abnehmender Amplitude', 'it oscillates with decreasing amplitude'), txt('aperiodischer Grenzfall', 'critically damped'), txt('Kriechfall', 'overdamped')],
      answer: which + 1,
      tol: 0,
      unit: '',
      solution: both((l) => (l === 'de' ? `Grenzwiderstand R_c = 2 · √(L / C) = ${show(rc, l)} Ω; eingestellt sind ${n(R, l)} Ω.` : `Critical resistance R_c = 2 · √(L / C) = ${show(rc, l)} Ω; the circuit has ${n(R, l)} Ω.`)),
      photo: 'widerstand',
      extra: ['kondensator', 'eisenkern'],
    };
  },
  tune(r) {
    const st = pick(STATIONS.slice(1, 4), r);
    const higher = r() < 0.5;
    return {
      text: txt(`Das Radio empfängt gerade „${st.de}“ (${st.f / 1e3} kHz). Du willst einen Sender mit ${higher ? 'höherer' : 'niedrigerer'} Frequenz. Wie musst du den Drehkondensator verstellen?`, `The radio is receiving “${st.en}” (${st.f / 1e3} kHz). You want a station with a ${higher ? 'higher' : 'lower'} frequency. How must you turn the variable capacitor?`),
      choices: [txt('Kapazität vergrößern', 'increase the capacitance'), txt('Kapazität verkleinern', 'decrease the capacitance')],
      answer: higher ? 2 : 1,
      tol: 0,
      unit: '',
      solution: txt('Die Frequenz ist umgekehrt proportional zur Wurzel aus L · C: Kleinere Kapazität ergibt eine höhere Frequenz.', 'The frequency is inversely proportional to the square root of L · C: a smaller capacitance gives a higher frequency.'),
      photo: 'drehkondensator',
      extra: ['kofferradio', 'ferritantenne'],
    };
  },
  switchoff(r) {
    const R = pick([50, 100, 200], r);
    const L = pick([200, 400, 800], r);
    const U = pick([6, 8, 10, 12], r);
    const k = pick([1, 2], r);
    const tau = L / (2 * R);
    const t = k * tau;
    const I = switchOff(U, R, L, t).iCoil * 1000;
    return num(
      I,
      'mA',
      both((l) =>
        l === 'de'
          ? `Zwei Zweige liegen an ${n(U, l)} V: eine Spule (${n(L, l)} H) mit Lampe und daneben eine Lampe mit Widerstand, jeder Zweig mit ${n(R, l)} Ω. Der Strom hat seinen Endwert erreicht, dann wird die Quelle abgetrennt. Wie groß ist der Spulenstrom ${n(t, l)} s später (in mA)?`
          : `Two branches are connected to ${n(U, l)} V: a coil (${n(L, l)} H) with a lamp, and next to it a lamp with a resistor, each branch with ${n(R, l)} Ω. The current has reached its final value, then the source is disconnected. What is the coil current ${n(t, l)} s later (in mA)?`,
      ),
      both((l) =>
        l === 'de'
          ? `Beim Ausschalten fließt der Strom durch beide Zweige: τ = L / (2R) = ${n(tau, l)} s. I = (U / R) · e^(−t/τ) ≈ ${show(I, l)} mA.`
          : `When switching off, the current flows through both branches: τ = L / (2R) = ${n(tau, l)} s. I = (U / R) · e^(−t/τ) ≈ ${show(I, l)} mA.`,
      ),
      'schalter',
      ['spule', 'gluehlampe'],
    );
  },
  concept: (r, round) => concept(CONCEPTS_BASIC, r, round),
  expert: (r, round) => concept(CONCEPTS_ADVANCED, r, round),
};

/** Gleichungen und Zahl mit Einheit nicht über das Zeilenende trennen. */
const glue = (s: string): string => s.replace(/ = /g, '\u00A0=\u00A0').replace(/(\d) (?=(?:H|µH|µF|pF|Ω|V|A|s|kHz|%)(?![a-zäöü]))/g, '$1\u00A0');

/** Übungsaufgabe Nummer n (gleiche Nummer → gleiche Aufgabe). */
export function makeTask(nr: number): LcTask {
  const index = (((Math.round(nr) - 1) % KINDS.length) + KINDS.length) % KINDS.length;
  const kind = KINDS[index]!;
  const r = seededRandom(Math.round(nr) * 71 + 3);
  const body = BUILD[kind](r, Math.floor((Math.round(nr) - 1) / KINDS.length));
  return { kind, level: index % 2 === 0 ? 'basic' : 'advanced', ...body, text: { de: glue(body.text.de), en: glue(body.text.en) } };
}

/** Antwort prüfen: null bei unlesbarer Eingabe. */
export function checkTask(task: LcTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.')
    .replace(/[a-zA-Zµ]+$/, '');
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const x = Number(s);
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
