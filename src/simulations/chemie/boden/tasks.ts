/**
 * Übungsaufgaben „Boden und Dünger“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar); alle Lösungen werden aus dem Modell
 * gerechnet.
 */
import { equationText, parseEquation } from '../../../sim-core/chem';
import { availability, harvest, IONS, LIMING_EQUATION, maxSurplus, nitrateMgL, NITRATE_LIMIT, NO3_PER_N, nutrientFactor, SOIL_IDS, SOILS, type IonId, type Localized, type MainNutrient, type ReserveId } from './model';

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

/** kleiner, reproduzierbarer Zufallsgenerator (mulberry32) */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

/** Kalkbedarf in t CaCO₃/ha für einen pH-Anstieg von `from` auf `to` im Boden `id` */
export const limeFor = (id: (typeof SOIL_IDS)[number], from: number, to: number): number => (to - from) * SOILS[id].limePerPh;

/** wie viele Ionen `b` ein Ion `a` am Tonteilchen ersetzt (Ladungsverhältnis) */
export const exchangeRatio = (a: IonId, b: IonId): number => Math.abs(IONS[a].charge) / Math.abs(IONS[b].charge);

const NUTRIENT_NAME: Record<MainNutrient, Localized> = { N: L('Stickstoff', 'nitrogen'), P: L('Phosphor', 'phosphorus'), K: L('Kalium', 'potassium') };

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 97 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const most = SOIL_IDS.reduce((a, b) => (SOILS[b].limePerPh > SOILS[a].limePerPh ? b : a));
      return choice(
        L('Welcher Boden braucht für denselben pH-Anstieg am meisten Kalk?', 'Which soil needs the most lime for the same rise in pH?'),
        [L('Sandboden', 'sandy soil'), L('Lehmboden', 'loam soil'), L('Tonboden', 'clay soil'), L('Waldboden', 'forest soil')],
        ['sand', 'lehm', 'ton', 'wald'].indexOf(most),
        L('Der Tonboden hat viele Austauschplätze und puffert stark: Er braucht je pH-Einheit 8 t Kalk je Hektar, der Sandboden nur 2,5 t.', 'Clay soil has many exchange sites and buffers strongly: it needs 8 t of lime per hectare for each pH unit, sandy soil only 2.5 t.'),
      );
    }
    case 2:
      return choice(
        L('Warum wird Nitrat ausgewaschen, Ammonium aber kaum?', 'Why is nitrate washed out but ammonium hardly at all?'),
        [
          L('Nitrat ist negativ geladen und wird vom negativen Tonteilchen nicht gehalten; Ammonium ist positiv und bleibt haften.', 'Nitrate is negatively charged and is not held by the negative clay particle; ammonium is positive and sticks.'),
          L('Nitrat ist schwerer als Ammonium und sinkt deshalb.', 'Nitrate is heavier than ammonium and therefore sinks.'),
          L('Ammonium löst sich nicht in Wasser.', 'Ammonium does not dissolve in water.'),
          L('Nitrat wird von den Wurzeln nie aufgenommen.', 'Roots never take up nitrate.'),
        ],
        0,
        L('Gleiche Ladungen stoßen sich ab, ungleiche ziehen sich an. Das Tonteilchen ist negativ: Es hält Kationen wie Ammonium fest, Anionen wie Nitrat nicht.', 'Like charges repel, unlike charges attract. The clay particle is negative: it holds cations such as ammonium but not anions such as nitrate.'),
      );
    case 3: {
      return choice(
        L('Bei welchem pH-Wert sind die meisten Nährstoffe gut verfügbar?', 'At which pH are most nutrients readily available?'),
        [L('etwa 4 bis 5', 'about 4 to 5'), L('etwa 6 bis 7', 'about 6 to 7'), L('etwa 8 bis 9', 'about 8 to 9'), L('unter 4', 'below 4')],
        1,
        L('Bei pH 6 bis 7 sind Stickstoff, Phosphor, Kalium, Calcium und Magnesium gut verfügbar, und Aluminium und Schwermetalle sind noch fest gebunden. Das ist der Bereich, den man beim Kalken anstrebt.', 'At pH 6 to 7 nitrogen, phosphorus, potassium, calcium and magnesium are readily available, while aluminium and heavy metals are still bound. This is the range liming aims for.'),
      );
    }
    case 4: {
      // Dauben der Minimumtonne aus dem Modell; das Minimum liegt mindestens 3 Prozentpunkte unter dem nächsten
      let fert = { N: 160, P: 0, K: 60 };
      let reserve: ReserveId = 'arm';
      for (let tries = 0; tries < 60; tries++) {
        const f = { N: pick([60, 100, 160, 200, 240], rand), P: pick([0, 10, 30, 60, 80], rand), K: pick([0, 40, 80, 120, 200], rand) };
        const res: ReserveId = rand() < 0.5 ? 'arm' : 'gut';
        const vals = (['N', 'P', 'K'] as const).map((n) => nutrientFactor(n, f[n], res) * 100).sort((a, b) => a - b);
        if (vals[1]! - vals[0]! >= 3) {
          fert = f;
          reserve = res;
          break;
        }
      }
      const h = harvest(fert, reserve);
      const pc = (n: MainNutrient) => Math.round(h.factors[n] * 100);
      const idx: Record<MainNutrient, number> = { N: 0, P: 1, K: 2 };
      return choice(
        T(
          () => `Die Dauben der Minimumtonne stehen bei Stickstoff ${pc('N')} %, Phosphor ${pc('P')} %, Kalium ${pc('K')} %. Welcher Nährstoff begrenzt den Ertrag?`,
          () => `The staves of the minimum barrel stand at nitrogen ${pc('N')} %, phosphorus ${pc('P')} %, potassium ${pc('K')} %. Which nutrient limits the yield?`,
        ),
        [NUTRIENT_NAME.N, NUTRIENT_NAME.P, NUTRIENT_NAME.K],
        idx[h.limiting],
        T(
          () => `Das Minimumgesetz: Der knappste Nährstoff bestimmt den Ertrag. Hier ist es ${NUTRIENT_NAME[h.limiting].de}, die kürzeste Daube. Mehr von den anderen Nährstoffen hilft nicht.`,
          () => `Law of the minimum: the scarcest nutrient decides the yield. Here it is ${NUTRIENT_NAME[h.limiting].en}, the shortest stave. More of the other nutrients does not help.`,
        ),
      );
    }
    case 5:
      return choice(
        L('Welcher Grenzwert gilt für Nitrat im Trinkwasser?', 'What is the limit for nitrate in drinking water?'),
        [L('50 mg/L', '50 mg/L'), L('5 mg/L', '5 mg/L'), L('500 mg/L', '500 mg/L'), L('0,5 mg/L', '0.5 mg/L')],
        0,
        L(`Die Trinkwasserverordnung erlaubt höchstens ${NITRATE_LIMIT} mg Nitrat je Liter. Zu viel Nitrat belastet vor allem Säuglinge.`, `The drinking water ordinance allows at most ${NITRATE_LIMIT} mg of nitrate per litre. Too much nitrate is a particular risk for infants.`),
      );
    case 6: {
      const more = availability('cd', 5) > availability('cd', 7);
      return choice(
        L('Was passiert mit Cadmium im Boden, wenn der pH-Wert sinkt?', 'What happens to cadmium in the soil when the pH falls?'),
        [L('Es wird beweglicher und kann von Pflanzen aufgenommen werden.', 'It becomes more mobile and plants can take it up.'), L('Es wird fester gebunden.', 'It is bound more firmly.'), L('Es verschwindet aus dem Boden.', 'It disappears from the soil.'), L('Nichts, der pH-Wert spielt keine Rolle.', 'Nothing, the pH does not matter.')],
        more ? 0 : 1,
        L('Bei saurem pH lösen sich Schwermetalle wie Cadmium und Zink besser und werden beweglich. Kalken macht sie weniger beweglich; sie bleiben aber im Boden.', 'At acidic pH heavy metals such as cadmium and zinc dissolve better and become mobile. Liming makes them less mobile, but they stay in the soil.'),
      );
    }
    case 7: {
      const right = equationText(parseEquation(LIMING_EQUATION));
      const eq = (s: string) => equationText(parseEquation(s));
      const wrong = [eq('CaCO3(s) + 2 OH-(aq) -> Ca^2+(aq) + CO2(g) + 3 H2O(l)'), eq('CaCO3(s) -> CaO(s) + CO2(g)'), eq('Ca^2+(aq) + 2 H3O+(aq) -> CaCO3(s) + 2 H2O(l)')];
      return choice(
        L('Welche Ionengleichung beschreibt das Kalken eines sauren Bodens?', 'Which ionic equation describes liming an acidic soil?'),
        [
          L(right, right),
          ...wrong.map((w) => L(w, w)),
        ],
        0,
        L('Der Kalk (Calciumcarbonat) reagiert mit den Oxonium-Ionen des sauren Bodens: Sie werden verbraucht, der pH steigt. Calcium-Ionen gehen in Lösung, Kohlenstoffdioxid entweicht.', 'The lime (calcium carbonate) reacts with the oxonium ions of the acidic soil: they are used up and the pH rises. Calcium ions go into solution and carbon dioxide escapes.'),
      );
    }
    case 8: {
      const id = pick(SOIL_IDS, rand);
      const from = SOILS[id].ph;
      const delta = pick([0.4, 0.5, 0.6, 0.8, 1.0], rand);
      const to = Math.min(from + delta, SOILS[id].target[1]);
      const a = limeFor(id, from, to);
      const dpH = to - from;
      const name = SOILS[id].name;
      return numeric(
        T(
          (f) => `Ein ${name.de} hat den pH ${f(from, 1)}. Er soll auf pH ${f(to, 1)} gekalkt werden. Er braucht ${f(SOILS[id].limePerPh, 1)} t CaCO₃/ha je pH-Einheit. Wie viel t CaCO₃/ha sind nötig?`,
          (f) => `A ${name.en} has pH ${f(from, 1)}. It is to be limed to pH ${f(to, 1)}. It needs ${f(SOILS[id].limePerPh, 1)} t CaCO₃/ha per pH unit. How many t CaCO₃/ha are needed?`,
        ),
        a,
        0.06,
        't/ha',
        T((f) => `${f(dpH, 1)} pH-Einheiten · ${f(SOILS[id].limePerPh, 1)} t/ha = ${f(a, 2)} t CaCO₃/ha.`, (f) => `${f(dpH, 1)} pH units × ${f(SOILS[id].limePerPh, 1)} t/ha = ${f(a, 2)} t CaCO₃/ha.`),
      );
    }
    case 9: {
      const s = pick([20, 30, 40, 50, 60], rand);
      const mm = pick([150, 200, 250, 300], rand);
      const a = nitrateMgL(s, mm);
      return numeric(
        T(
          (f) => `Der Stickstoffüberschuss beträgt ${f(s)} kg N/ha, das Sickerwasser ${f(mm)} mm im Jahr. Wie viel mg Nitrat je Liter hat das Sickerwasser? (M(NO₃⁻) = 62,00 g/mol, M(N) = 14,01 g/mol)`,
          (f) => `The nitrogen surplus is ${f(s)} kg N/ha and the seepage water ${f(mm)} mm a year. How many mg of nitrate per litre does the seepage water contain? (M(NO₃⁻) = 62.00 g/mol, M(N) = 14.01 g/mol)`,
        ),
        a,
        Math.max(1, a * 0.015),
        'mg/L',
        T(
          (f) => `Nitrat = ${f(s)} kg · ${f(NO3_PER_N, 2)} = ${f(s * NO3_PER_N, 1)} kg NO₃⁻. Wasser: ${f(mm)} mm = ${f(mm * 1e4, 0)} L je Hektar. ${f(s * NO3_PER_N * 1e6, 0)} mg : ${f(mm * 1e4, 0)} L ≈ ${f(a, 1)} mg/L.`,
          (f) => `Nitrate = ${f(s)} kg × ${f(NO3_PER_N, 2)} = ${f(s * NO3_PER_N, 1)} kg NO₃⁻. Water: ${f(mm)} mm = ${f(mm * 1e4, 0)} L per hectare. ${f(s * NO3_PER_N * 1e6, 0)} mg ÷ ${f(mm * 1e4, 0)} L ≈ ${f(a, 1)} mg/L.`,
        ),
      );
    }
    case 10: {
      const mm = pick([150, 200, 250, 300, 350], rand);
      const a = maxSurplus(mm);
      return numeric(
        T(
          (f) => `Bei ${f(mm)} mm Sickerwasser im Jahr: Welcher Stickstoffüberschuss (in kg N/ha) ist gerade noch erlaubt, damit das Sickerwasser den Grenzwert von ${NITRATE_LIMIT} mg Nitrat je Liter einhält?`,
          (f) => `With ${f(mm)} mm of seepage water a year: what nitrogen surplus (in kg N/ha) is just allowed so that the seepage water keeps the limit of ${NITRATE_LIMIT} mg nitrate per litre?`,
        ),
        a,
        Math.max(1, a * 0.04),
        'kg/ha',
        T((f) => `${NITRATE_LIMIT} mg/L · ${f(mm * 1e4, 0)} L = ${f(NITRATE_LIMIT * mm * 1e4 / 1e6, 1)} kg Nitrat je Hektar; geteilt durch ${f(NO3_PER_N, 2)}: ${f(a, 1)} kg N/ha.`, (f) => `${NITRATE_LIMIT} mg/L × ${f(mm * 1e4, 0)} L = ${f(NITRATE_LIMIT * mm * 1e4 / 1e6, 1)} kg nitrate per hectare; divided by ${f(NO3_PER_N, 2)}: ${f(a, 1)} kg N/ha.`),
      );
    }
    case 11: {
      const pairs: [IonId, IonId][] = [['Ca', 'K'], ['Al', 'Na'], ['Mg', 'NH4'], ['Al', 'H'], ['Ca', 'Na']];
      const [a, b] = pick(pairs, rand);
      const r = exchangeRatio(a, b);
      const nm = (id: IonId, lang: 'de' | 'en') => IONS[id].name[lang];
      return numeric(
        L(`Wie viele ${nm(b, 'de')}en ersetzt ein ${nm(a, 'de')} am Tonteilchen? (Es kommt nur auf die Ladung an.)`, `How many ${nm(b, 'en')}s does one ${nm(a, 'en')} replace on the clay particle? (Only the charge matters.)`),
        r,
        0,
        '',
        L(`Ein ${nm(a, 'de')} trägt ${Math.abs(IONS[a].charge)} Ladungen und belegt ${Math.abs(IONS[a].charge)} Plätze; ein ${nm(b, 'de')} belegt ${Math.abs(IONS[b].charge)}. Also ${Math.abs(IONS[a].charge)} : ${Math.abs(IONS[b].charge)} = ${r}.`, `One ${nm(a, 'en')} carries ${Math.abs(IONS[a].charge)} charges and takes ${Math.abs(IONS[a].charge)} sites; one ${nm(b, 'en')} takes ${Math.abs(IONS[b].charge)}. So ${Math.abs(IONS[a].charge)} : ${Math.abs(IONS[b].charge)} = ${r}.`),
      );
    }
    default: {
      const m = pick([0.5, 1, 2, 5, 10, 20], rand);
      const a = m * NO3_PER_N;
      return numeric(
        T(
          (f) => `Wie viel kg Nitrat (NO₃⁻) entsprechen ${f(m, 1)} kg Nitrat-Stickstoff? (M(NO₃⁻) = 62,00 g/mol, M(N) = 14,01 g/mol)`,
          (f) => `How many kg of nitrate (NO₃⁻) correspond to ${f(m, 1)} kg of nitrate nitrogen? (M(NO₃⁻) = 62.00 g/mol, M(N) = 14.01 g/mol)`,
        ),
        a,
        Math.max(0.02, a * 0.01),
        'kg',
        T((f) => `In 62,00 g Nitrat stecken 14,01 g Stickstoff. Faktor 62,00 : 14,01 = ${f(NO3_PER_N, 2)}; ${f(m, 1)} kg · ${f(NO3_PER_N, 2)} ≈ ${f(a, 2)} kg Nitrat.`, (f) => `62.00 g of nitrate contain 14.01 g of nitrogen. Factor 62.00 ÷ 14.01 = ${f(NO3_PER_N, 2)}; ${f(m, 1)} kg × ${f(NO3_PER_N, 2)} ≈ ${f(a, 2)} kg nitrate.`),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/[a-zA-Z°/]+$/, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
