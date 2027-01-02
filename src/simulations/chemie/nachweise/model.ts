/**
 * Nachweisreaktionen: Gase, Wasser, Halogenid- und Sulfat-Ionen,
 * Flammenfärbung. Ergebnis jeder Probe in jedem Test. Reine Rechenlogik.
 */

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

export type TestId = 'glimm' | 'knall' | 'kalk' | 'wasser' | 'silber' | 'barium' | 'flamme';
export const TESTS: TestId[] = ['glimm', 'knall', 'kalk', 'wasser', 'silber', 'barium', 'flamme'];

export type SampleId = 'o2' | 'h2' | 'co2' | 'luft' | 'h2o' | 'nacl' | 'kbr' | 'ki' | 'na2so4' | 'licl' | 'cucl2' | 'cacl2';
export const SAMPLES: SampleId[] = ['o2', 'h2', 'co2', 'luft', 'h2o', 'nacl', 'kbr', 'ki', 'na2so4', 'licl', 'cucl2', 'cacl2'];

export interface TestInfo {
  name: Loc;
  reagent: Loc;
  detects: Loc;
  positive: Loc;
  /** nur für Gase oder nur für Lösungen sinnvoll */
  kind: 'gas' | 'loesung' | 'beide';
}

export const TEST_INFO: Record<TestId, TestInfo> = {
  glimm: { name: L('Glimmspanprobe', 'glowing splint test'), reagent: L('glimmender Holzspan', 'glowing wooden splint'), detects: L('Sauerstoff', 'oxygen'), positive: L('Der Span flammt hell auf.', 'The splint bursts into flame.'), kind: 'gas' },
  knall: { name: L('Knallgasprobe', 'squeaky pop test'), reagent: L('Flamme an der Öffnung', 'flame at the opening'), detects: L('Wasserstoff', 'hydrogen'), positive: L('Ploppen oder Pfeifen.', 'A pop or squeak.'), kind: 'gas' },
  kalk: { name: L('Kalkwasserprobe', 'limewater test'), reagent: L('Kalkwasser Ca(OH)₂(aq)', 'limewater Ca(OH)₂(aq)'), detects: L('Kohlenstoffdioxid', 'carbon dioxide'), positive: L('Kalkwasser wird milchig trüb.', 'Limewater turns milky.'), kind: 'gas' },
  wasser: { name: L('Wassernachweis', 'test for water'), reagent: L('weißes Kupfersulfat CuSO₄', 'white copper sulfate CuSO₄'), detects: L('Wasser', 'water'), positive: L('Das weiße Pulver wird blau.', 'The white powder turns blue.'), kind: 'beide' },
  silber: { name: L('Silbernitrat-Probe', 'silver nitrate test'), reagent: L('Silbernitrat-Lösung AgNO₃ (mit Salpetersäure)', 'silver nitrate solution AgNO₃ (with nitric acid)'), detects: L('Chlorid-, Bromid-, Iodid-Ionen', 'chloride, bromide, iodide ions'), positive: L('Niederschlag: weiß (Cl⁻), gelblich (Br⁻), gelb (I⁻).', 'Precipitate: white (Cl⁻), cream (Br⁻), yellow (I⁻).'), kind: 'loesung' },
  barium: { name: L('Bariumchlorid-Probe', 'barium chloride test'), reagent: L('Bariumchlorid-Lösung BaCl₂ (mit Salzsäure)', 'barium chloride solution BaCl₂ (with hydrochloric acid)'), detects: L('Sulfat-Ionen', 'sulfate ions'), positive: L('Weißer Niederschlag von Bariumsulfat.', 'White precipitate of barium sulfate.'), kind: 'loesung' },
  flamme: { name: L('Flammenfärbung', 'flame test'), reagent: L('Magnesiastäbchen in der Brennerflamme', 'magnesia rod in the burner flame'), detects: L('Metall-Ionen (Li, Na, K, Ca, Cu …)', 'metal ions (Li, Na, K, Ca, Cu …)'), positive: L('Typische Farbe der Flamme.', 'Characteristic flame colour.'), kind: 'loesung' },
};

export interface SampleInfo {
  name: Loc;
  formula: string;
  kind: 'gas' | 'loesung' | 'fluessig';
  /** Farbe der Lösung (Anzeige) */
  color?: string;
}

export const SAMPLE_INFO: Record<SampleId, SampleInfo> = {
  o2: { name: L('Sauerstoff', 'oxygen'), formula: 'O₂', kind: 'gas' },
  h2: { name: L('Wasserstoff', 'hydrogen'), formula: 'H₂', kind: 'gas' },
  co2: { name: L('Kohlenstoffdioxid', 'carbon dioxide'), formula: 'CO₂', kind: 'gas' },
  luft: { name: L('Luft', 'air'), formula: 'N₂, O₂ …', kind: 'gas' },
  h2o: { name: L('Wasser', 'water'), formula: 'H₂O', kind: 'fluessig' },
  nacl: { name: L('Natriumchlorid-Lösung', 'sodium chloride solution'), formula: 'Na⁺ + Cl⁻', kind: 'loesung' },
  kbr: { name: L('Kaliumbromid-Lösung', 'potassium bromide solution'), formula: 'K⁺ + Br⁻', kind: 'loesung' },
  ki: { name: L('Kaliumiodid-Lösung', 'potassium iodide solution'), formula: 'K⁺ + I⁻', kind: 'loesung' },
  na2so4: { name: L('Natriumsulfat-Lösung', 'sodium sulfate solution'), formula: '2 Na⁺ + SO₄²⁻', kind: 'loesung' },
  licl: { name: L('Lithiumchlorid-Lösung', 'lithium chloride solution'), formula: 'Li⁺ + Cl⁻', kind: 'loesung' },
  cucl2: { name: L('Kupferchlorid-Lösung', 'copper chloride solution'), formula: 'Cu²⁺ + 2 Cl⁻', kind: 'loesung', color: '#6fb7c9' },
  cacl2: { name: L('Calciumchlorid-Lösung', 'calcium chloride solution'), formula: 'Ca²⁺ + 2 Cl⁻', kind: 'loesung' },
};

export interface Result {
  positive: boolean;
  /** Beobachtung */
  text: Loc;
  /** Reaktionsgleichung (bei positivem Ergebnis) */
  eq?: string;
  /** Farbe von Niederschlag, Pulver oder Flamme */
  color?: string;
  /** Art der Anzeige */
  show: 'flame' | 'splint' | 'pop' | 'cloudy' | 'precip' | 'powder' | 'none';
}

const FLAME: Partial<Record<SampleId, [string, Loc, string]>> = {
  nacl: ['#ffb300', L('gelb (Natrium)', 'yellow (sodium)'), 'Na⁺'],
  na2so4: ['#ffb300', L('gelb (Natrium)', 'yellow (sodium)'), 'Na⁺'],
  kbr: ['#b07ae0', L('violett (Kalium; durch Cobaltglas betrachten)', 'violet (potassium; view through cobalt glass)'), 'K⁺'],
  ki: ['#b07ae0', L('violett (Kalium; durch Cobaltglas betrachten)', 'violet (potassium; view through cobalt glass)'), 'K⁺'],
  licl: ['#e0213a', L('karminrot (Lithium)', 'crimson (lithium)'), 'Li⁺'],
  cucl2: ['#2fbf71', L('grün (Kupfer)', 'green (copper)'), 'Cu²⁺'],
  cacl2: ['#e0602a', L('ziegelrot (Calcium)', 'brick red (calcium)'), 'Ca²⁺'],
};

const NEG = (de: string, en: string, show: Result['show'] = 'none'): Result => ({ positive: false, text: L(de, en), show });

/** Ergebnis eines Tests mit einer Probe */
export function result(test: TestId, s: SampleId): Result {
  const info = SAMPLE_INFO[s];
  const gas = info.kind === 'gas';
  switch (test) {
    case 'glimm':
      if (!gas) return NEG('Nicht sinnvoll: Die Glimmspanprobe prüft Gase.', 'Not useful: the splint test is for gases.');
      if (s === 'o2') return { positive: true, text: L('Der glimmende Span flammt hell auf.', 'The glowing splint bursts into flame.'), eq: 'C + O₂ → CO₂', show: 'splint' };
      if (s === 'co2') return NEG('Der Span erlischt.', 'The splint goes out.', 'splint');
      if (s === 'h2') return NEG('Der Span glimmt nicht auf (das Gas kann sich an der Glut entzünden – Vorsicht!).', 'The splint does not relight (the gas may ignite at the ember – careful!).', 'splint');
      return NEG('Der Span glimmt einfach weiter (Luft enthält nur 21 % Sauerstoff).', 'The splint just keeps glowing (air contains only 21 % oxygen).', 'splint');
    case 'knall':
      if (!gas) return NEG('Nicht sinnvoll: Die Knallgasprobe prüft Gase.', 'Not useful: the pop test is for gases.');
      if (s === 'h2') return { positive: true, text: L('Leises Ploppen (reiner Wasserstoff) oder lautes Pfeifen (Gemisch mit Luft).', 'A soft pop (pure hydrogen) or a loud squeak (mixed with air).'), eq: '2 H₂ + O₂ → 2 H₂O', show: 'pop' };
      if (s === 'co2') return NEG('Die Flamme erlischt.', 'The flame goes out.', 'pop');
      if (s === 'o2') return NEG('Kein Knall – die Flamme brennt heller.', 'No pop – the flame burns brighter.', 'pop');
      return NEG('Kein Knall.', 'No pop.', 'pop');
    case 'kalk':
      if (!gas) return NEG('Nicht sinnvoll: Gas wird in Kalkwasser eingeleitet.', 'Not useful: a gas is bubbled into limewater.');
      if (s === 'co2') return { positive: true, text: L('Kalkwasser wird milchig trüb: Calciumcarbonat fällt aus.', 'Limewater turns milky: calcium carbonate precipitates.'), eq: 'Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O', color: '#f4f4f4', show: 'cloudy' };
      if (s === 'luft') return NEG('Nur nach sehr langem Einleiten leicht trüb (0,04 % CO₂).', 'Only slightly cloudy after a very long time (0.04 % CO₂).', 'cloudy');
      return NEG('Kalkwasser bleibt klar.', 'Limewater stays clear.', 'cloudy');
    case 'wasser':
      if (s === 'h2o' || info.kind === 'loesung') return { positive: true, text: L(s === 'h2o' ? 'Das weiße Kupfersulfat wird blau.' : 'Blau – die Lösung enthält Wasser.', s === 'h2o' ? 'The white copper sulfate turns blue.' : 'Blue – the solution contains water.'), eq: 'CuSO₄ + 5 H₂O → CuSO₄ · 5 H₂O', color: '#3a7bd5', show: 'powder' };
      return NEG('Das Pulver bleibt weiß (trockenes Gas).', 'The powder stays white (dry gas).', 'powder');
    case 'silber': {
      if (info.kind !== 'loesung') return NEG(s === 'h2o' ? 'Klar: kein Niederschlag.' : 'Nicht sinnvoll: Der Test prüft gelöste Ionen.', s === 'h2o' ? 'Clear: no precipitate.' : 'Not useful: the test is for dissolved ions.', s === 'h2o' ? 'precip' : 'none');
      if (['nacl', 'licl', 'cucl2', 'cacl2'].includes(s)) return { positive: true, text: L('Weißer Niederschlag von Silberchlorid: Chlorid-Ionen.', 'White precipitate of silver chloride: chloride ions.'), eq: 'Ag⁺ + Cl⁻ → AgCl↓', color: '#f2f2f2', show: 'precip' };
      if (s === 'kbr') return { positive: true, text: L('Gelblicher Niederschlag von Silberbromid: Bromid-Ionen.', 'Cream precipitate of silver bromide: bromide ions.'), eq: 'Ag⁺ + Br⁻ → AgBr↓', color: '#efe3b0', show: 'precip' };
      if (s === 'ki') return { positive: true, text: L('Gelber Niederschlag von Silberiodid: Iodid-Ionen.', 'Yellow precipitate of silver iodide: iodide ions.'), eq: 'Ag⁺ + I⁻ → AgI↓', color: '#f0d64a', show: 'precip' };
      return NEG('Kein Niederschlag: keine Halogenid-Ionen.', 'No precipitate: no halide ions.', 'precip');
    }
    case 'barium':
      if (info.kind !== 'loesung') return NEG(s === 'h2o' ? 'Klar: kein Niederschlag.' : 'Nicht sinnvoll: Der Test prüft gelöste Ionen.', s === 'h2o' ? 'Clear: no precipitate.' : 'Not useful: the test is for dissolved ions.', s === 'h2o' ? 'precip' : 'none');
      if (s === 'na2so4') return { positive: true, text: L('Weißer Niederschlag von Bariumsulfat: Sulfat-Ionen.', 'White precipitate of barium sulfate: sulfate ions.'), eq: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓', color: '#f6f6f6', show: 'precip' };
      return NEG('Kein Niederschlag: keine Sulfat-Ionen.', 'No precipitate: no sulfate ions.', 'precip');
    case 'flamme': {
      if (info.kind !== 'loesung') return NEG(gas ? 'Nicht sinnvoll: Gase werden anders geprüft.' : 'Die Flamme bleibt blass bläulich.', gas ? 'Not useful: gases are tested differently.' : 'The flame stays pale blue.', gas ? 'none' : 'flame');
      const f = FLAME[s];
      if (!f) return NEG('Keine typische Färbung.', 'No characteristic colour.', 'flame');
      return { positive: true, text: L(`Flamme ${f[1].de}.`, `Flame ${f[1].en}.`), eq: f[2], color: f[0], show: 'flame' };
    }
  }
}

/** Unbekannte Proben für das Rätsel (Reihenfolge fest) */
export const UNKNOWN: SampleId[] = ['co2', 'kbr', 'na2so4', 'h2', 'licl', 'o2', 'cucl2', 'ki', 'cacl2', 'nacl'];
export const unknownSample = (u: number): SampleId => UNKNOWN[(Math.max(1, Math.round(u)) - 1) % UNKNOWN.length]!;

/* ---------- Aufgaben ---------- */

export type TaskKind = 'gasO2' | 'gasH2' | 'gasCO2' | 'water' | 'cl' | 'so4' | 'flameNa' | 'flameCu' | 'agColor' | 'eqCa' | 'eqAg' | 'two';
export const TASK_KINDS: TaskKind[] = ['gasO2', 'gasCO2', 'gasH2', 'water', 'flameNa', 'cl', 'so4', 'flameCu', 'agColor', 'eqCa', 'eqAg', 'two'];

export interface ProofTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const T = (k: TestId) => TEST_INFO[k].name;

export function makeTask(kind: TaskKind, r: () => number): ProofTask {
  const mk = (level: 1 | 2, text: Loc, right: Loc, wrong: Loc[], solution: Loc): ProofTask => ({ kind, level, text, ...shuffled(r, right, wrong), tol: 0, solution });
  switch (kind) {
    case 'gasO2':
      return mk(1, L('Mit welchem Test weist man Sauerstoff nach?', 'Which test detects oxygen?'), T('glimm'), [T('knall'), T('kalk')], L('Glimmspanprobe: Ein glimmender Span flammt in Sauerstoff hell auf.', 'Glowing splint test: a glowing splint bursts into flame in oxygen.'));
    case 'gasH2':
      return mk(1, L('Ein Gas gibt an der Flamme ein Ploppen. Welches Gas ist es?', 'A gas pops at a flame. Which gas is it?'), L('Wasserstoff', 'hydrogen'), [L('Sauerstoff', 'oxygen'), L('Kohlenstoffdioxid', 'carbon dioxide')], L('Wasserstoff: Knallgasprobe, 2 H₂ + O₂ → 2 H₂O.', 'Hydrogen: pop test, 2 H₂ + O₂ → 2 H₂O.'));
    case 'gasCO2':
      return mk(1, L('Ausgeatmete Luft wird durch Kalkwasser geleitet. Was beobachtet man?', 'Exhaled air is bubbled through limewater. What do you observe?'), L('Das Kalkwasser wird trüb.', 'The limewater turns cloudy.'), [L('Das Kalkwasser wird blau.', 'The limewater turns blue.'), L('Es knallt.', 'It pops.')], L('Ausgeatmete Luft enthält etwa 4 % CO₂: Ca(OH)₂ + CO₂ → CaCO₃ + H₂O, das Calciumcarbonat trübt die Lösung.', 'Exhaled air contains about 4 % CO₂: Ca(OH)₂ + CO₂ → CaCO₃ + H₂O; the calcium carbonate makes it cloudy.'));
    case 'water':
      return mk(1, L('Womit weist man Wasser nach?', 'What is used to detect water?'), L('weißes Kupfersulfat', 'white copper sulfate'), [L('Kalkwasser', 'limewater'), L('Silbernitrat', 'silver nitrate')], L('Weißes (wasserfreies) Kupfersulfat wird mit Wasser blau.', 'White (anhydrous) copper sulfate turns blue with water.'));
    case 'cl':
      return mk(1, L('Zu einer Lösung wird Silbernitrat gegeben, es fällt ein weißer Niederschlag aus. Welches Ion war enthalten?', 'Silver nitrate is added to a solution and a white precipitate forms. Which ion was present?'), L('Chlorid-Ion Cl⁻', 'chloride ion Cl⁻'), [L('Sulfat-Ion SO₄²⁻', 'sulfate ion SO₄²⁻'), L('Natrium-Ion Na⁺', 'sodium ion Na⁺')], L('Ag⁺ + Cl⁻ → AgCl (weiß). Iodid gäbe einen gelben Niederschlag.', 'Ag⁺ + Cl⁻ → AgCl (white). Iodide would give a yellow precipitate.'));
    case 'so4':
      return mk(1, L('Mit welcher Lösung weist man Sulfat-Ionen nach?', 'Which solution detects sulfate ions?'), L('Bariumchlorid', 'barium chloride'), [L('Silbernitrat', 'silver nitrate'), L('Kalkwasser', 'limewater')], L('Ba²⁺ + SO₄²⁻ → BaSO₄: weißer Niederschlag.', 'Ba²⁺ + SO₄²⁻ → BaSO₄: white precipitate.'));
    case 'flameNa':
      return mk(1, L('Welche Flammenfarbe zeigt Kochsalz?', 'What flame colour does table salt show?'), L('gelb', 'yellow'), [L('grün', 'green'), L('violett', 'violet')], L('Gelb durch Natrium. Die Färbung ist so stark, dass sie andere Farben überdeckt.', 'Yellow from sodium. It is so strong that it masks other colours.'));
    case 'flameCu':
      return mk(1, L('Eine Flamme färbt sich grün. Welches Metall-Ion war in der Probe?', 'A flame turns green. Which metal ion was in the sample?'), L('Kupfer', 'copper'), [L('Lithium', 'lithium'), L('Calcium', 'calcium')], L('Kupfer-Ionen färben die Flamme grün; Lithium karminrot, Calcium ziegelrot.', 'Copper ions colour the flame green; lithium crimson, calcium brick red.'));
    case 'agColor':
      return mk(2, L('Welcher Silberhalogenid-Niederschlag ist gelb?', 'Which silver halide precipitate is yellow?'), L('Silberiodid', 'silver iodide'), [L('Silberchlorid', 'silver chloride'), L('Silbersulfat', 'silver sulfate')], L('AgI ist gelb, AgBr gelblich, AgCl weiß.', 'AgI is yellow, AgBr cream, AgCl white.'));
    case 'eqCa':
      return mk(2, L('Welche Gleichung beschreibt die Kalkwasserprobe?', 'Which equation describes the limewater test?'), L('Ca(OH)₂ + CO₂ → CaCO₃ + H₂O', 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O'), [L('CaO + H₂O → Ca(OH)₂', 'CaO + H₂O → Ca(OH)₂'), L('C + O₂ → CO₂', 'C + O₂ → CO₂')], L('Kohlenstoffdioxid reagiert mit Calciumhydroxid zu schwer löslichem Calciumcarbonat.', 'Carbon dioxide reacts with calcium hydroxide to form poorly soluble calcium carbonate.'));
    case 'eqAg':
      return mk(2, L('Warum säuert man vor der Silbernitrat-Probe mit Salpetersäure an?', 'Why is nitric acid added before the silver nitrate test?'), L('Damit andere Ionen wie Carbonat nicht ebenfalls einen Niederschlag geben.', 'So that other ions such as carbonate do not also form a precipitate.'), [L('Damit sich das Silber auflöst.', 'So that the silver dissolves.'), L('Damit die Lösung blau wird.', 'So that the solution turns blue.')], L('Silbercarbonat oder -hydroxid würden sonst ebenfalls ausfallen und Chlorid vortäuschen. Salpetersäure bringt keine störenden Ionen mit.', 'Silver carbonate or hydroxide would otherwise also precipitate and fake chloride. Nitric acid adds no interfering ions.'));
    case 'two':
      return mk(2, L('Eine Lösung färbt die Flamme gelb und gibt mit Bariumchlorid einen weißen Niederschlag. Welcher Stoff ist gelöst?', 'A solution colours the flame yellow and gives a white precipitate with barium chloride. Which substance is dissolved?'), L('Natriumsulfat', 'sodium sulfate'), [L('Natriumchlorid', 'sodium chloride'), L('Kaliumsulfat', 'potassium sulfate')], L('Gelbe Flamme: Na⁺. Niederschlag mit Ba²⁺: SO₄²⁻. Also Na₂SO₄.', 'Yellow flame: Na⁺. Precipitate with Ba²⁺: SO₄²⁻. So Na₂SO₄.'));
  }
}

export function taskFor(qn: number): ProofTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 63) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: ProofTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
