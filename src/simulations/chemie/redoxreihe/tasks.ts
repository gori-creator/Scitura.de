/**
 * Übungsaufgaben „Redoxreihe der Metalle“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar).
 */
import { hydrogenVolume, METAL, METALS, nobler, OXIDE, oxideBalance, oxideEquation, oxideReaction, rank, reacts, reactsWithAcid, rng, saltBalance, saltEquation, saltEquations, sub, type Localized, type MetalId, type OxideId, type OxMetalId } from './model';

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

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');
/** Text mit Zahlen in beiden Sprachen */
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText(en) });

const nm = (id: MetalId) => METAL[id].name;
const capDe = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const YES_NO = [L('Ja, es bildet sich ein Belag.', 'Yes, a coating forms.'), L('Nein, es passiert nichts.', 'No, nothing happens.')];

/** zwei verschiedene Metalle */
function pair(rand: () => number): [MetalId, MetalId] {
  const a = pick(METALS, rand);
  let b = pick(METALS, rand);
  while (b === a) b = pick(METALS, rand);
  return [a, b];
}

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 37 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const [m, x] = pair(rand);
      const ok = reacts(m, x);
      return {
        n: nn,
        kind,
        level,
        question: L(`Ein Stück ${nm(m).de} wird in ${METAL[x].solution.de} getaucht. Reagiert es?`, `A piece of ${nm(m).en} is dipped into ${METAL[x].solution.en}. Does it react?`),
        options: YES_NO,
        answer: ok ? 0 : 1,
        solution: ok
          ? L(`Ja: ${capDe(nm(m).de)} ist unedler als ${nm(x).de}. ${METAL[m].symbol}-Atome geben Elektronen an ${METAL[x].ion}-Ionen ab; ${nm(x).de} scheidet sich ab.`, `Yes: ${nm(m).en} is less noble than ${nm(x).en}. ${METAL[m].symbol} atoms give electrons to ${METAL[x].ion} ions; ${nm(x).en} is deposited.`)
          : L(`Nein: ${capDe(nm(m).de)} ist edler als ${nm(x).de}. Ein Metall reagiert nur mit den Ionen edlerer Metalle.`, `No: ${nm(m).en} is nobler than ${nm(x).en}. A metal only reacts with the ions of nobler metals.`),
      };
    }
    case 2: {
      const set: MetalId[] = [];
      while (set.length < 4) {
        const m = pick(METALS, rand);
        if (!set.includes(m)) set.push(m);
      }
      const best = set.reduce((a, b) => (nobler(b, a) ? b : a));
      return choice(
        L('Welches Metall ist am edelsten?', 'Which metal is the noblest?'),
        set.map((m) => L(capDe(nm(m).de), nm(m).en)),
        set.indexOf(best),
        L(`${capDe(nm(best).de)}: Es steht in der Redoxreihe am weitesten rechts (Mg, Al, Zn, Fe, Cu, Ag). Seine Ionen nehmen am leichtesten Elektronen auf.`, `${capDe(nm(best).en)}: it is furthest to the right in the redox series (Mg, Al, Zn, Fe, Cu, Ag). Its ions take up electrons most easily.`),
      );
    }
    case 3: {
      const c = pick(
        [
          { m: 'fe' as MetalId, x: 'cu' as MetalId, a: 0 },
          { m: 'zn' as MetalId, x: 'cu' as MetalId, a: 0 },
          { m: 'cu' as MetalId, x: 'ag' as MetalId, a: 1 },
          { m: 'ag' as MetalId, x: 'cu' as MetalId, a: 3 },
        ],
        rand,
      );
      return choice(
        L(`${capDe(nm(c.m).de)} wird in ${METAL[c.x].solution.de} getaucht. Was beobachtest du?`, `${capDe(nm(c.m).en)} is dipped into ${METAL[c.x].solution.en}. What do you observe?`),
        [
          L('rotbrauner Belag, die blaue Lösung wird heller', 'red-brown coating, the blue solution gets paler'),
          L('silbrige Kristalle, die farblose Lösung wird blau', 'silvery crystals, the colourless solution turns blue'),
          L('Gasbläschen, das Metall löst sich auf', 'gas bubbles, the metal dissolves'),
          L('keine Veränderung', 'no change'),
        ],
        c.a,
        c.a === 3
          ? L('Silber ist edler als Kupfer und gibt an Cu²⁺-Ionen keine Elektronen ab.', 'Silver is nobler than copper and gives no electrons to Cu²⁺ ions.')
          : c.a === 1
            ? L('Kupfer gibt Elektronen an Ag⁺-Ionen ab: Silber scheidet sich ab, Cu²⁺-Ionen färben die Lösung blau.', 'Copper gives electrons to Ag⁺ ions: silver is deposited, Cu²⁺ ions turn the solution blue.')
            : L(`${capDe(nm(c.m).de)} gibt Elektronen an Cu²⁺-Ionen ab: Kupfer scheidet sich ab, die blauen Cu²⁺-Ionen werden weniger.`, `${capDe(nm(c.m).en)} gives electrons to Cu²⁺ ions: copper is deposited, there are fewer blue Cu²⁺ ions.`),
      );
    }
    case 4: {
      const noble = pick(['cu', 'ag'] as const, rand);
      const base = (['mg', 'al', 'zn', 'fe'] as MetalId[]).filter(() => true);
      const three: MetalId[] = [];
      while (three.length < 3) {
        const m = pick(base, rand);
        if (!three.includes(m)) three.push(m);
      }
      const opts = [noble, ...three];
      return choice(
        L('Die Metalle werden in Salzsäure gegeben. Welches Metall bildet kein Gas?', 'The metals are put into hydrochloric acid. Which metal forms no gas?'),
        opts.map((m) => L(capDe(nm(m).de), nm(m).en)),
        0,
        L(`${capDe(nm(noble).de)}: Es steht in der Redoxreihe hinter dem Wasserstoff. Die unedleren Metalle geben Elektronen an H⁺-Ionen ab; es entsteht Wasserstoff.`, `${capDe(nm(noble).en)}: it is after hydrogen in the redox series. The less noble metals give electrons to H⁺ ions; hydrogen forms.`),
      );
    }
    case 5: {
      const m = pick(METALS, rand);
      const M = METAL[m];
      const ox = rand() < 0.5;
      const eq = ox ? `${M.symbol} → ${M.ion} + ${M.z === 1 ? '' : `${M.z} `}e⁻` : `${M.ion} + ${M.z === 1 ? '' : `${M.z} `}e⁻ → ${M.symbol}`;
      return choice(
        L(`Welcher Teilschritt ist das? ${eq}`, `Which partial step is this? ${eq}`),
        [L('Oxidation (Elektronenabgabe)', 'oxidation (loss of electrons)'), L('Reduktion (Elektronenaufnahme)', 'reduction (gain of electrons)')],
        ox ? 0 : 1,
        ox ? L(`Das Atom gibt Elektronen ab und wird zum Ion: Oxidation. ${M.symbol} ist hier der Elektronendonator.`, `The atom gives up electrons and becomes an ion: oxidation. ${M.symbol} is the electron donor here.`) : L(`Das Ion nimmt Elektronen auf und wird zum Atom: Reduktion. ${M.ion} ist hier der Elektronenakzeptor.`, `The ion takes up electrons and becomes an atom: reduction. ${M.ion} is the electron acceptor here.`),
      );
    }
    case 6: {
      const m = pick(['mg', 'al', 'zn', 'fe', 'cu'] as const, rand);
      let x = pick(['cu', 'fe', 'zn', 'mg'] as const, rand);
      while ((x as string) === m) x = pick(['cu', 'fe', 'zn', 'mg'] as const, rand);
      const ok = oxideReaction(m, x).ok;
      return {
        n: nn,
        kind,
        level,
        question: L(`${capDe(nm(m).de)}pulver wird mit ${OXIDE[x].name.de} gemischt und erhitzt. Glüht das Gemisch auf?`, `${capDe(nm(m).en)} powder is mixed with ${OXIDE[x].name.en} and heated. Does the mixture glow up?`),
        options: [L('Ja, das Metall nimmt den Sauerstoff auf.', 'Yes, the metal takes the oxygen.'), L('Nein, es reagiert nicht.', 'No, there is no reaction.')],
        answer: ok ? 0 : 1,
        solution: ok
          ? L(`Ja: ${capDe(nm(m).de)} ist unedler als ${nm(x).de} und entreißt dem Oxid den Sauerstoff: ${oxideEquation(m, x)}.`, `Yes: ${nm(m).en} is less noble than ${nm(x).en} and takes the oxygen from the oxide: ${oxideEquation(m, x)}.`)
          : L(`Nein: ${capDe(nm(m).de)} ist edler als ${nm(x).de}; das unedlere Metall behält seinen Sauerstoff.`, `No: ${nm(m).en} is nobler than ${nm(x).en}; the less noble metal keeps its oxygen.`),
      };
    }
    case 7: {
      const c = pick(
        [
          ['al', 'cu'],
          ['al', 'ag'],
          ['zn', 'ag'],
          ['mg', 'ag'],
          ['al', 'fe'],
          ['fe', 'cu'],
          ['cu', 'ag'],
        ] as [MetalId, MetalId][],
        rand,
      );
      const eq = saltEquations(c[0], c[1], true);
      return numeric(
        L(`Wie viele Elektronen werden bei einem Formelumsatz übertragen? ${eq.redox}`, `How many electrons are transferred per formula conversion? ${eq.redox}`),
        eq.e,
        0,
        '',
        L(`Oxidation: ${eq.ox}; Reduktion: ${eq.red}. Abgegebene und aufgenommene Elektronen sind gleich viele: ${eq.e}.`, `Oxidation: ${eq.ox}; reduction: ${eq.red}. As many electrons are given up as taken up: ${eq.e}.`),
      );
    }
    case 8: {
      const c = pick(
        [
          ['fe', 'cu'],
          ['zn', 'cu'],
          ['cu', 'ag'],
          ['al', 'cu'],
          ['mg', 'cu'],
        ] as [MetalId, MetalId][],
        rand,
      );
      const mass = pick([0.27, 0.5, 1, 1.5, 2], rand);
      const b = saltBalance(c[0], c[1], mass, 1000, 1);
      const M = METAL[c[0]];
      const N = METAL[c[1]];
      const q = saltEquation(c[0], c[1]);
      return numeric(
        T((n) => `${n(mass, 2)} g ${M.name.de} reagieren vollständig mit ${N.solution.de} (Lösung im Überschuss). Welche Masse ${N.name.de} scheidet sich ab?`, (n) => `${n(mass, 2)} g of ${M.name.en} react completely with ${N.solution.en} (solution in excess). What mass of ${N.name.en} is deposited?`),
        b.deposited,
        b.deposited * 0.02,
        'g',
        T(
          (n) => `${saltEquations(c[0], c[1], true).redox}; n(${M.symbol}) = ${n(mass, 2)} g / ${n(M.M, 2)} g/mol = ${n(b.nMetal * 1000, 2)} mmol → n(${N.symbol}) = ${n(b.nMetal * 1000, 2)} mmol · ${q.b}/${q.a} = ${n((b.deposited / N.M) * 1000, 2)} mmol → m = ${n(b.deposited, 3)} g.`,
          (n) => `${saltEquations(c[0], c[1], true).redox}; n(${M.symbol}) = ${n(mass, 2)} g / ${n(M.M, 2)} g/mol = ${n(b.nMetal * 1000, 2)} mmol → n(${N.symbol}) = ${n(b.nMetal * 1000, 2)} mmol · ${q.b}/${q.a} = ${n((b.deposited / N.M) * 1000, 2)} mmol → m = ${n(b.deposited, 3)} g.`,
        ),
      );
    }
    case 9: {
      const c = pick(
        [
          ['fe', 'cu'],
          ['zn', 'cu'],
          ['cu', 'ag'],
        ] as [MetalId, MetalId][],
        rand,
      );
      const V = pick([50, 100], rand);
      const conc = pick([0.1, 0.2], rand);
      const b = saltBalance(c[0], c[1], 5, V, conc);
      const d = b.plate - 5;
      const M = METAL[c[0]];
      const N = METAL[c[1]];
      return numeric(
        T((n) => `Ein Blech aus ${M.name.de} (5 g, Metall im Überschuss) liegt in ${n(V)} mL ${N.solution.de} (c = ${n(conc, 1)} mol/L), bis alle ${N.ion}-Ionen verbraucht sind. Um wie viel Gramm ändert sich die Masse des Blechs? (Abnahme mit Minus)`, (n) => `A ${M.name.en} plate (5 g, metal in excess) lies in ${n(V)} mL of ${N.solution.en} (c = ${n(conc, 1)} mol/L) until all ${N.ion} ions are used up. By how many grams does the mass of the plate change? (decrease with minus)`),
        d,
        Math.max(0.003, Math.abs(d) * 0.03),
        'g',
        T(
          (n) => `n(${N.ion}) = ${n(V)} mL · ${n(conc, 1)} mol/L = ${n(b.nIon * 1000, 1)} mmol; abgeschieden ${n(b.deposited, 3)} g ${N.symbol}, gelöst ${n(b.dissolved, 3)} g ${M.symbol}; Änderung ${n(d, 3)} g.`,
          (n) => `n(${N.ion}) = ${n(V)} mL · ${n(conc, 1)} mol/L = ${n(b.nIon * 1000, 1)} mmol; deposited ${n(b.deposited, 3)} g ${N.symbol}, dissolved ${n(b.dissolved, 3)} g ${M.symbol}; change ${n(d, 3)} g.`,
        ),
      );
    }
    case 10: {
      const m = pick(['mg', 'zn', 'fe', 'al'] as const, rand);
      const mass = pick([0.05, 0.1, 0.12, 0.2], rand);
      const V = hydrogenVolume(m, mass);
      const M = METAL[m];
      return numeric(
        T((n) => `${n(mass, 2)} g ${M.name.de} lösen sich vollständig in Salzsäure. Welches Volumen Wasserstoff entsteht bei 20 °C (24,06 L/mol)?`, (n) => `${n(mass, 2)} g of ${M.name.en} dissolve completely in hydrochloric acid. What volume of hydrogen forms at 20 °C (24.06 L/mol)?`),
        V,
        V * 0.02,
        'mL',
        T(
          (n) => `n(${M.symbol}) = ${n(mass, 2)} g / ${n(M.M, 2)} g/mol = ${n((mass / M.M) * 1000, 3)} mmol; je ${M.symbol} entstehen ${M.z === 3 ? '1,5' : '1'} H₂ → ${n((mass / M.M) * (M.z / 2) * 1000, 3)} mmol · 24,06 L/mol = ${n(V, 1)} mL.`,
          (n) => `n(${M.symbol}) = ${n(mass, 2)} g / ${n(M.M, 2)} g/mol = ${n((mass / M.M) * 1000, 3)} mmol; each ${M.symbol} gives ${M.z === 3 ? '1.5' : '1'} H₂ → ${n((mass / M.M) * (M.z / 2) * 1000, 3)} mmol · 24.06 L/mol = ${n(V, 1)} mL.`,
        ),
      );
    }
    case 11: {
      const c = pick(
        [
          ['al', 'fe'],
          ['zn', 'cu'],
          ['mg', 'cu'],
          ['al', 'cu'],
        ] as [OxMetalId, OxideId][],
        rand,
      );
      const mo = pick([1, 2, 5, 10], rand);
      const b = oxideBalance(c[0], c[1], mo);
      const ox = sub(OXIDE[c[1]].formula);
      const N = METAL[c[1]];
      return numeric(
        T((n) => `${n(mo)} g ${ox} reagieren vollständig: ${oxideEquation(c[0], c[1])}. Welche Masse ${N.name.de} entsteht?`, (n) => `${n(mo)} g of ${ox} react completely: ${oxideEquation(c[0], c[1])}. What mass of ${N.name.en} forms?`),
        b.product,
        b.product * 0.02,
        'g',
        T(
          (n) => `n(${ox}) = ${n(mo)} g / ${n(mo / b.nOx, 2)} g/mol = ${n(b.nOx * 1000, 2)} mmol → n(${N.symbol}) = ${n((b.product / N.M) * 1000, 2)} mmol → m = ${n(b.product, 2)} g.`,
          (n) => `n(${ox}) = ${n(mo)} g / ${n(mo / b.nOx, 2)} g/mol = ${n(b.nOx * 1000, 2)} mmol → n(${N.symbol}) = ${n((b.product / N.M) * 1000, 2)} mmol → m = ${n(b.product, 2)} g.`,
        ),
      );
    }
    default: {
      const c = pick(
        [
          ['al', 'cu'],
          ['al', 'ag'],
          ['cu', 'ag'],
          ['mg', 'ag'],
          ['zn', 'ag'],
          ['al', 'zn'],
        ] as [MetalId, MetalId][],
        rand,
      );
      const q = saltEquation(c[0], c[1]);
      const M = METAL[c[0]];
      const N = METAL[c[1]];
      return numeric(
        L(`Ergänze mit den kleinsten ganzen Zahlen: ${q.a === 1 ? '' : `${q.a} `}${M.symbol} + ? ${N.ion} → ${q.a === 1 ? '' : `${q.a} `}${M.ion} + ? ${N.symbol}. Welche Zahl steht vor ${N.ion}?`, `Complete with the smallest whole numbers: ${q.a === 1 ? '' : `${q.a} `}${M.symbol} + ? ${N.ion} → ${q.a === 1 ? '' : `${q.a} `}${M.ion} + ? ${N.symbol}. Which number goes in front of ${N.ion}?`),
        q.b,
        0,
        '',
        L(`${q.a} ${M.symbol} ${q.a === 1 ? 'gibt' : 'geben'} ${q.e} e⁻ ab; jedes ${N.ion} nimmt ${N.z} e⁻ auf, also ${q.e} : ${N.z} = ${q.b}. ${saltEquations(c[0], c[1], true).redox}`, `${q.a} ${M.symbol} ${q.a === 1 ? 'gives' : 'give'} up ${q.e} e⁻; each ${N.ion} takes up ${N.z} e⁻, so ${q.e} : ${N.z} = ${q.b}. ${saltEquations(c[0], c[1], true).redox}`),
      );
    }
  }
}

/** Antwort prüfen: Nummer der Auswahl oder Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(mg|ml|mL|g)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}

export { rank, reactsWithAcid };
