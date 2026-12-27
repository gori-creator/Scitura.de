/**
 * Übungsaufgaben „Radioaktivität“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen und Kerne wechseln
 * mit der Aufgabennummer (reproduzierbar). Rechenwerte wie im Modell.
 */
import { seededRandom, joinThousands } from '../../../sim-core';
import { nucText } from './common';
import { daughter, elementName, nuclideName, remaining, symbolOf, timeForFraction, type DecayMode, type Localized } from './model';

export const TASK_COUNT = 12;

export interface QuizTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

const L = (de: string, en: string): Localized => ({ de, en });
/** Text, der in beiden Sprachen gleich ist (Formeln, Zahlen) */
const same = (s: string): Localized => ({ de: s, en: s });

const dec = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const dot = (v: number, d = 0) => v.toFixed(d).replace('-', '−');
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(dec), en: enText(dot) });

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const name = (z: number, a: number): Localized => nuclideName(z, a);

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(num * 97 + kind * 13);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  /** Antwortmöglichkeiten „Tochterkern“ für einen Zerfall */
  const nucChoice = (z: number, a: number, mode: DecayMode, question: Localized, solution: Localized): QuizTask => {
    const d = daughter(z, a, mode);
    const wrong = [
      { z: z - (d.z - z), a: d.a },
      { z: z - 2, a: a - 4 },
      { z: d.z, a: d.a + 1 },
    ].filter((w) => w.z >= 1 && !(w.z === d.z && w.a === d.a));
    const uniq: { z: number; a: number }[] = [];
    for (const w of wrong) if (!uniq.some((u) => u.z === w.z && u.a === w.a)) uniq.push(w);
    const opts = [d, ...uniq].map((q) => same(nucText(q.z, q.a)));
    return choice(question, opts, 0, solution);
  };
  switch (kind) {
    case 1: {
      const set = [
        { z: 6, a: 14 },
        { z: 8, a: 17 },
        { z: 7, a: 15 },
        { z: 3, a: 7 },
        { z: 5, a: 11 },
      ];
      const k = pick(set, rand);
      const p = k.z;
      const nn = k.a - k.z;
      const fmt = (a: number, b: number): Localized => L(`${a} Protonen, ${b} Neutronen`, `${a} protons, ${b} neutrons`);
      return choice(
        L(`Wie viele Protonen und Neutronen hat ${name(k.z, k.a).de}?`, `How many protons and neutrons does ${name(k.z, k.a).en} have?`),
        [fmt(p, nn), fmt(nn, p), fmt(p, k.a), fmt(k.a, nn)],
        0,
        L(`Die Ordnungszahl ${p} ist die Zahl der Protonen. Massenzahl ${k.a} minus ${p} Protonen gibt ${nn} Neutronen.`, `The atomic number ${p} is the number of protons. Mass number ${k.a} minus ${p} protons leaves ${nn} neutrons.`),
      );
    }
    case 2: {
      type P = [number, number];
      const sets: { ok: [P, P]; bad: [P, P][] }[] = [
        { ok: [[6, 12], [6, 14]], bad: [[[6, 14], [7, 14]], [[6, 12], [7, 13]], [[7, 14], [8, 16]]] },
        { ok: [[1, 1], [1, 3]], bad: [[[1, 3], [2, 3]], [[1, 1], [2, 4]], [[2, 3], [3, 6]]] },
        { ok: [[8, 16], [8, 18]], bad: [[[8, 18], [9, 18]], [[8, 16], [7, 15]], [[7, 14], [8, 17]]] },
      ];
      const s = pick(sets, rand);
      const pair = (p: [P, P]): Localized => L(`${name(...p[0]).de} und ${name(...p[1]).de}`, `${name(...p[0]).en} and ${name(...p[1]).en}`);
      return choice(
        L('Welche beiden Kerne sind Isotope?', 'Which two nuclei are isotopes?'),
        [pair(s.ok), ...s.bad.map(pair)],
        0,
        L('Isotope haben gleich viele Protonen (dasselbe Element), aber verschieden viele Neutronen. Gleiche Massenzahl bei verschiedenen Elementen ist kein Isotop.', 'Isotopes have the same number of protons (same element) but different numbers of neutrons. The same mass number in different elements does not make isotopes.'),
      );
    }
    case 3: {
      const set: { z: number; a: number }[] = [
        { z: 88, a: 226 },
        { z: 92, a: 238 },
        { z: 86, a: 222 },
        { z: 95, a: 241 },
      ];
      const k = pick(set, rand);
      const d = daughter(k.z, k.a, 'alpha');
      const opts = [d.z, k.z, k.z + 1, k.z - 1].map((z) => elementName(z));
      return choice(
        L(`${name(k.z, k.a).de} sendet α-Strahlung aus. Welches Element entsteht?`, `${name(k.z, k.a).en} emits alpha radiation. Which element forms?`),
        opts.map((o) => L(o.de, o.en)),
        0,
        L(`α-Teilchen tragen 2 Protonen weg: Ordnungszahl ${k.z} − 2 = ${d.z}. Das ist ${elementName(d.z).de} (${symbolOf(d.z)}).`, `An alpha particle carries away 2 protons: atomic number ${k.z} − 2 = ${d.z}. That is ${elementName(d.z).en} (${symbolOf(d.z)}).`),
      );
    }
    case 4: {
      const v = Math.floor(rand() * 3);
      const ab = [L('α-Strahlung', 'alpha radiation'), L('β-Strahlung', 'beta radiation'), L('γ-Strahlung', 'gamma radiation'), L('keine Strahlung', 'no radiation')];
      if (v === 0)
        return choice(L('Welche Strahlung hält schon ein Blatt Papier auf?', 'Which radiation is stopped even by a sheet of paper?'), ab, 0, L('α-Teilchen sind groß und schwer (2 Protonen, 2 Neutronen): Schon Papier hält sie auf. β geht durch Papier, γ durch Papier und Aluminium.', 'Alpha particles are large and heavy (2 protons, 2 neutrons): even paper stops them. Beta passes paper, gamma passes paper and aluminium.'));
      if (v === 1)
        return choice(L('Welche Strahlung geht durch Papier, wird aber von einem Aluminiumblech aufgehalten?', 'Which radiation passes paper but is stopped by an aluminium sheet?'), ab, 1, L('β-Teilchen (Elektronen) durchdringen Papier, werden aber von einigen Millimetern Aluminium aufgehalten.', 'Beta particles (electrons) pass paper but are stopped by a few millimetres of aluminium.'));
      return choice(L('Welche Strahlung durchdringt sogar ein Aluminiumblech und braucht dicke Bleiplatten?', 'Which radiation even passes an aluminium sheet and needs thick lead plates?'), ab, 2, L('γ-Strahlung ist energiereiche elektromagnetische Strahlung (wie Licht), ohne Masse und Ladung. Sie wird nur von dickem Blei oder Beton stark geschwächt.', 'Gamma radiation is high-energy electromagnetic radiation (like light), without mass or charge. Only thick lead or concrete weakens it strongly.'));
    }
    case 5: {
      const k = 1 + Math.floor(rand() * 4);
      const p = 100 * remaining(k, 1);
      return numeric(
        T(() => `Nach ${k} Halbwertszeit${k > 1 ? 'en' : ''}: Wie viel Prozent der Kerne sind noch übrig?`, () => `After ${k} half-li${k > 1 ? 'ves' : 'fe'}: what percentage of the nuclei is left?`),
        p,
        0.1,
        '%',
        T((f) => `Jede Halbwertszeit halbiert die Zahl: 100 % · 0,5^${k} = ${f(p, p % 1 ? 2 : 0)} %.`, (f) => `Each half-life halves the number: 100 % · 0.5^${k} = ${f(p, p % 1 ? 2 : 0)} %.`),
      );
    }
    case 6: {
      const v = Math.floor(rand() * 2);
      const opts = [
        L('Nein, bei einem einzelnen Kern entscheidet der Zufall.', 'No, for a single nucleus chance decides.'),
        L('Ja, genau nach einer Halbwertszeit.', 'Yes, exactly after one half-life.'),
        L('Ja, nach zwei Halbwertszeiten.', 'Yes, after two half-lives.'),
        L('Ja, wenn man lange genug misst.', 'Yes, if you measure long enough.'),
      ];
      return choice(
        v === 0 ? L('Würfelmodell: Kann man sagen, beim wievielten Wurf ein bestimmter Würfel aussortiert wird?', 'Dice model: can you say in which throw a particular die is removed?') : L('Kann man vorhersagen, wann ein bestimmter Kern zerfällt?', 'Can you predict when a particular nucleus decays?'),
        opts,
        0,
        L('Ein einzelner Würfel (Kern) kann früh oder spät herausfallen. Nur für sehr viele Würfel (Kerne) ist nach einer Halbwertszeit etwa die Hälfte übrig.', 'A single die (nucleus) may drop out early or late. Only for very many dice (nuclei) about half is left after one half-life.'),
      );
    }
    case 7: {
      const set: { z: number; a: number }[] = [
        { z: 38, a: 90 },
        { z: 27, a: 60 },
        { z: 6, a: 14 },
        { z: 53, a: 131 },
      ];
      const k = pick(set, rand);
      const d = daughter(k.z, k.a, 'betaMinus');
      return nucChoice(
        k.z,
        k.a,
        'betaMinus',
        L(`β⁻-Zerfall: ${nucText(k.z, k.a)} → ? + ⁰₋₁e + Antineutrino. Welcher Kern entsteht?`, `Beta-minus decay: ${nucText(k.z, k.a)} → ? + ⁰₋₁e + antineutrino. Which nucleus forms?`),
        L(`Ein Neutron wird zum Proton: Massenzahl bleibt ${d.a}, Ordnungszahl ${k.z} + 1 = ${d.z}. Es entsteht ${nucText(d.z, d.a)}. Prüfung: ${k.a} = ${d.a} + 0 und ${k.z} = ${d.z} − 1.`, `A neutron becomes a proton: mass number stays ${d.a}, atomic number ${k.z} + 1 = ${d.z}. ${nucText(d.z, d.a)} forms. Check: ${k.a} = ${d.a} + 0 and ${k.z} = ${d.z} − 1.`),
      );
    }
    case 8: {
      const set: { z: number; a: number }[] = [
        { z: 9, a: 18 },
        { z: 7, a: 13 },
        { z: 6, a: 11 },
        { z: 8, a: 15 },
      ];
      const k = pick(set, rand);
      const d = daughter(k.z, k.a, 'betaPlus');
      return nucChoice(
        k.z,
        k.a,
        'betaPlus',
        L(`β⁺-Zerfall: ${nucText(k.z, k.a)} → ? + ⁰₊₁e + Neutrino. Welcher Kern entsteht?`, `Beta-plus decay: ${nucText(k.z, k.a)} → ? + ⁰₊₁e + neutrino. Which nucleus forms?`),
        L(`Ein Proton wird zum Neutron: Massenzahl bleibt ${d.a}, Ordnungszahl ${k.z} − 1 = ${d.z}. Es entsteht ${nucText(d.z, d.a)}. Prüfung: ${k.z} = ${d.z} + 1.`, `A proton becomes a neutron: mass number stays ${d.a}, atomic number ${k.z} − 1 = ${d.z}. ${nucText(d.z, d.a)} forms. Check: ${k.z} = ${d.z} + 1.`),
      );
    }
    case 9: {
      const k = 1 + Math.floor(rand() * 4);
      const pct = 100 * Math.pow(0.5, k);
      const age = 5730 * k;
      return numeric(
        T((f) => `Eine Holzprobe enthält noch ${f(pct, pct % 1 ? 2 : 0)} % des C-14-Anteils lebenden Holzes (Halbwertszeit 5730 Jahre). Wie alt ist sie?`, (f) => `A wood sample still contains ${f(pct, pct % 1 ? 2 : 0)} % of the C-14 share of living wood (half-life 5730 years). How old is it?`),
        age,
        50,
        'a',
        T((f) => `${f(pct, pct % 1 ? 2 : 0)} % = 0,5^${k}: ${k} Halbwertszeiten, also ${k} · 5730 a = ${f(age)} a.`, (f) => `${f(pct, pct % 1 ? 2 : 0)} % = 0.5^${k}: ${k} half-lives, so ${k} · 5730 a = ${f(age)} a.`),
      );
    }
    case 10: {
      const t = pick([12, 18, 24], rand);
      const p = 100 * remaining(t, 6);
      return numeric(
        T(() => `Technetium-99m hat eine Halbwertszeit von 6,0 h. Wie viel Prozent sind nach ${t} h noch übrig?`, () => `Technetium-99m has a half-life of 6.0 h. What percentage is left after ${t} h?`),
        p,
        0.3,
        '%',
        T((f) => `${t} h : 6 h = ${t / 6} Halbwertszeiten. 100 % · 0,5^${t / 6} = ${f(p, p % 1 ? 2 : 0)} %.`, (f) => `${t} h : 6 h = ${t / 6} half-lives. 100 % · 0.5^${t / 6} = ${f(p, p % 1 ? 2 : 0)} %.`),
      );
    }
    case 11: {
      const set = [
        { ba: 141, kr: 92, bz: 56, kz: 36, sym: ['Ba', 'Kr'] },
        { ba: 144, kr: 89, bz: 56, kz: 36, sym: ['Ba', 'Kr'] },
        { ba: 139, kr: 95, bz: 54, kz: 38, sym: ['Xe', 'Sr'] },
        { ba: 140, kr: 94, bz: 54, kz: 38, sym: ['Xe', 'Sr'] },
      ];
      const k = pick(set, rand);
      const x = 236 - k.ba - k.kr;
      return numeric(
        L(`Kernspaltung: ²³⁵₉₂U + ¹₀n → ${nucText(k.bz, k.ba)} + ${nucText(k.kz, k.kr)} + x ¹₀n. Wie groß ist x?`, `Fission: ²³⁵₉₂U + ¹₀n → ${nucText(k.bz, k.ba)} + ${nucText(k.kz, k.kr)} + x ¹₀n. What is x?`),
        x,
        0,
        '',
        L(`Massenzahlen: 235 + 1 = 236 = ${k.ba} + ${k.kr} + x, also x = ${x}. (Ordnungszahlen: 92 = ${k.bz} + ${k.kz}, passt.)`, `Mass numbers: 235 + 1 = 236 = ${k.ba} + ${k.kr} + x, so x = ${x}. (Atomic numbers: 92 = ${k.bz} + ${k.kz}, fits.)`),
      );
    }
    default: {
      const k = pick([2, 3, 4], rand);
      const days = 8 * k;
      const frac = 1 / Math.pow(2, k);
      const word = k === 2 ? ['ein Viertel', 'a quarter'] : k === 3 ? ['ein Achtel', 'an eighth'] : ['ein Sechzehntel', 'a sixteenth'];
      void timeForFraction;
      return numeric(
        L(`Iod-131 hat eine Halbwertszeit von 8,0 Tagen. Nach wie vielen Tagen ist nur noch ${word[0]} übrig?`, `Iodine-131 has a half-life of 8.0 days. After how many days is only ${word[1]} left?`),
        days,
        0.5,
        'd',
        T((f) => `${word[0]} = 0,5^${k} (${f(frac * 100, (frac * 100) % 1 ? 2 : 0)} %), also ${k} Halbwertszeiten: ${k} · 8 d = ${days} d.`, (f) => `${word[1]} = 0.5^${k} (${f(frac * 100, (frac * 100) % 1 ? 2 : 0)} %), so ${k} half-lives: ${k} · 8 d = ${days} d.`),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(/[a-z%°]+$/i, '');
  // Tausenderpunkt („17.190“) bei großen Antworten
  if (!task.options && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
