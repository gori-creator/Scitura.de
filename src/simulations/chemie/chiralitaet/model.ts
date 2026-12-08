/**
 * Rechenlogik „Chiralität und Fischer-Projektion“: Moleküle mit einem
 * (möglichen) Stereozentrum, beschrieben durch die vier Gruppen in
 * Fischer-Lage (oben, unten, links, rechts). Daraus: räumliche Lage
 * (Tetraeder), Spiegelbild, CIP-Konfiguration R/S (räumlich und nach der
 * Fischer-Regel), D/L-Zuordnung; Aufgaben.
 */

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

export type Slot = 'top' | 'bottom' | 'left' | 'right';
export const SLOTS: Slot[] = ['top', 'bottom', 'left', 'right'];

export interface Group {
  /** Anzeige, z. B. „COOH“ (mit Ziffern als Index) */
  label: string;
  /** Element für die Farbe der Kugel */
  el: 'H' | 'C' | 'O' | 'N' | 'F' | 'Cl' | 'Br';
  /** relative Kugelgröße */
  size: number;
}

export const GROUPS: Record<string, Group> = {
  H: { label: 'H', el: 'H', size: 0.62 },
  OH: { label: 'OH', el: 'O', size: 0.9 },
  NH2: { label: 'NH₂', el: 'N', size: 0.95 },
  CH3: { label: 'CH₃', el: 'C', size: 1 },
  C2H5: { label: 'C₂H₅', el: 'C', size: 1.12 },
  COOH: { label: 'COOH', el: 'C', size: 1.15 },
  CHO: { label: 'CHO', el: 'C', size: 1.05 },
  CH2OH: { label: 'CH₂OH', el: 'C', size: 1.12 },
  F: { label: 'F', el: 'F', size: 0.8 },
  Cl: { label: 'Cl', el: 'Cl', size: 0.95 },
  Br: { label: 'Br', el: 'Br', size: 1.05 },
};

export interface ChiralMol {
  id: string;
  name: Loc;
  /** Name der Form a und b (Form b = links und rechts vertauscht) */
  forms: [Loc, Loc];
  /** Gruppen in Fischer-Lage für Form a */
  fischer: Record<Slot, string>;
  /** CIP-Rangfolge (1 = höchste Priorität); leer = kein Stereozentrum */
  priority: string[];
  /** Gruppe, deren Seite in der Fischer-Projektion D oder L festlegt */
  dlGroup?: string;
  info: Loc;
}

export const MOLS: ChiralMol[] = [
  {
    id: 'milch',
    name: L('Milchsäure', 'lactic acid'),
    forms: [L('L-(+)-Milchsäure', 'L-(+)-lactic acid'), L('D-(−)-Milchsäure', 'D-(−)-lactic acid')],
    fischer: { top: 'COOH', bottom: 'CH3', left: 'OH', right: 'H' },
    priority: ['OH', 'COOH', 'CH3', 'H'],
    dlGroup: 'OH',
    info: L('L-Milchsäure entsteht im Muskel bei Sauerstoffmangel; Bakterien im Joghurt bilden oft beide Formen.', 'L-lactic acid is formed in muscles when oxygen is short; bacteria in yoghurt often produce both forms.'),
  },
  {
    id: 'alanin',
    name: L('Alanin', 'alanine'),
    forms: [L('L-Alanin', 'L-alanine'), L('D-Alanin', 'D-alanine')],
    fischer: { top: 'COOH', bottom: 'CH3', left: 'NH2', right: 'H' },
    priority: ['NH2', 'COOH', 'CH3', 'H'],
    dlGroup: 'NH2',
    info: L('In den Proteinen aller Lebewesen kommen fast nur L-Aminosäuren vor.', 'The proteins of all living things contain almost only L-amino acids.'),
  },
  {
    id: 'glycerin',
    name: L('Glycerinaldehyd', 'glyceraldehyde'),
    forms: [L('D-(+)-Glycerinaldehyd', 'D-(+)-glyceraldehyde'), L('L-(−)-Glycerinaldehyd', 'L-(−)-glyceraldehyde')],
    fischer: { top: 'CHO', bottom: 'CH2OH', left: 'H', right: 'OH' },
    priority: ['OH', 'CHO', 'CH2OH', 'H'],
    dlGroup: 'OH',
    info: L('Der einfachste Zucker. Nach ihm richtet sich die D/L-Bezeichnung aller Zucker.', 'The simplest sugar. The D/L naming of all sugars is based on it.'),
  },
  {
    id: 'butanol',
    name: L('Butan-2-ol', 'butan-2-ol'),
    forms: [L('(R)-Butan-2-ol', '(R)-butan-2-ol'), L('(S)-Butan-2-ol', '(S)-butan-2-ol')],
    fischer: { top: 'C2H5', bottom: 'CH3', left: 'H', right: 'OH' },
    priority: ['OH', 'C2H5', 'CH3', 'H'],
    info: L('Beide Formen haben dieselbe Siedetemperatur (99,5 °C) und Dichte; sie drehen polarisiertes Licht in entgegengesetzte Richtungen.', 'Both forms have the same boiling point (99.5 °C) and density; they rotate polarised light in opposite directions.'),
  },
  {
    id: 'bcf',
    name: L('Bromchlorfluormethan', 'bromochlorofluoromethane'),
    forms: [L('Bromchlorfluormethan, Form A', 'bromochlorofluoromethane, form A'), L('Bromchlorfluormethan, Form B', 'bromochlorofluoromethane, form B')],
    fischer: { top: 'Br', bottom: 'F', left: 'Cl', right: 'H' },
    priority: ['Br', 'Cl', 'F', 'H'],
    info: L('Das einfachste chirale Molekül: vier verschiedene Atome an einem C-Atom.', 'The simplest chiral molecule: four different atoms on one carbon atom.'),
  },
  {
    id: 'propanol',
    name: L('Propan-2-ol', 'propan-2-ol'),
    forms: [L('Propan-2-ol', 'propan-2-ol'), L('Propan-2-ol', 'propan-2-ol')],
    fischer: { top: 'CH3', bottom: 'CH3', left: 'H', right: 'OH' },
    priority: [],
    info: L('Zwei gleiche Gruppen (CH₃) am mittleren C-Atom: Das Molekül hat eine Spiegelebene und ist achiral.', 'Two identical groups (CH₃) on the central carbon atom: the molecule has a mirror plane and is achiral.'),
  },
];

export const molById = (id: string): ChiralMol => MOLS.find((m) => m.id === id) ?? MOLS[0]!;

/** Gruppen in Fischer-Lage für Form a oder b (b: links/rechts vertauscht) */
export function fischerOf(m: ChiralMol, form: 'a' | 'b'): Record<Slot, string> {
  const f = m.fischer;
  return form === 'a' ? { ...f } : { top: f.top, bottom: f.bottom, left: f.right, right: f.left };
}

export function isChiral(m: ChiralMol): boolean {
  const g = Object.values(m.fischer);
  return new Set(g).size === 4;
}

/** Tetraeder-Richtungen in Fischer-Lage (x rechts, y oben, z zum Betrachter): senkrecht nach hinten, waagerecht nach vorn */
const S = Math.sqrt(2 / 3);
const C = Math.sqrt(1 / 3);
export const DIR: Record<Slot, [number, number, number]> = {
  top: [0, S, -C],
  bottom: [0, -S, -C],
  left: [-S, 0, C],
  right: [S, 0, C],
};

const cross = (a: number[], b: number[]) => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;

/** CIP-Konfiguration aus der räumlichen Lage */
export function cip(m: ChiralMol, form: 'a' | 'b'): 'R' | 'S' | null {
  if (!isChiral(m) || m.priority.length !== 4) return null;
  const f = fischerOf(m, form);
  const slotOf = (g: string) => SLOTS.find((s) => f[s] === g)!;
  const v = m.priority.slice(0, 3).map((g) => DIR[slotOf(g)]);
  return dot(v[0]!, cross(v[1]!, v[2]!)) < 0 ? 'R' : 'S';
}

/** Drehsinn 1 → 2 → 3 im Fischer-Bild (Bildschirm, y nach unten) und ob die Gruppe mit Rang 4 waagerecht steht */
export function fischerRule(m: ChiralMol, form: 'a' | 'b'): { clockwise: boolean; lowestHorizontal: boolean; result: 'R' | 'S' } | null {
  if (!isChiral(m) || m.priority.length !== 4) return null;
  const f = fischerOf(m, form);
  const P: Record<Slot, [number, number]> = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
  const slotOf = (g: string) => SLOTS.find((s) => f[s] === g)!;
  const [p1, p2, p3] = m.priority.slice(0, 3).map((g) => P[slotOf(g)]);
  const area = (p2![0] - p1![0]) * (p3![1] - p1![1]) - (p2![1] - p1![1]) * (p3![0] - p1![0]);
  const clockwise = area > 0;
  const low = slotOf(m.priority[3]!);
  const lowestHorizontal = low === 'left' || low === 'right';
  return { clockwise, lowestHorizontal, result: clockwise !== lowestHorizontal ? 'R' : 'S' };
}

/** D/L nach der Seite der bestimmenden Gruppe in der Fischer-Projektion */
export function dl(m: ChiralMol, form: 'a' | 'b'): 'D' | 'L' | null {
  if (!m.dlGroup) return null;
  const f = fischerOf(m, form);
  return f.right === m.dlGroup ? 'D' : f.left === m.dlGroup ? 'L' : null;
}

/** Zahl der Stereoisomere bei n Stereozentren (ohne meso-Formen) */
export const stereoisomers = (n: number): number => 2 ** n;

/* ---------- Aufgaben ---------- */

export type TaskKind = 'chiralWhich' | 'centers' | 'priority' | 'rsFischer' | 'dl' | 'swapOnce' | 'swapTwice' | 'props' | 'racemate' | 'fischerRule' | 'count2' | 'protein';
export const TASK_KINDS: TaskKind[] = ['chiralWhich', 'priority', 'rsFischer', 'dl', 'swapOnce', 'props', 'fischerRule', 'centers', 'swapTwice', 'racemate', 'count2', 'protein'];

export interface ChiTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  show?: { mol: string; form: 'a' | 'b' };
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const gl = (g: string) => GROUPS[g]!.label;

export function makeTask(kind: TaskKind, r: () => number): ChiTask {
  switch (kind) {
    case 'chiralWhich': {
      const s = shuffled(r, L('Butan-2-ol', 'butan-2-ol'), [L('Propan-2-ol', 'propan-2-ol'), L('Ethanol', 'ethanol')]);
      return { kind, level: 1, text: L('Welches Molekül ist chiral?', 'Which molecule is chiral?'), ...s, tol: 0, solution: L('Butan-2-ol: Das C-Atom 2 trägt vier verschiedene Gruppen (OH, H, CH₃, C₂H₅). Bei Propan-2-ol sind zwei Gruppen gleich (CH₃).', 'Butan-2-ol: carbon atom 2 carries four different groups (OH, H, CH₃, C₂H₅). In propan-2-ol two groups are identical (CH₃).') };
    }
    case 'centers': {
      const s = shuffled(r, L('4', '4'), [L('3', '3'), L('6', '6')]);
      return { kind, level: 2, text: L('Wie viele Stereozentren hat ein Glucose-Molekül in der offenkettigen Form (C₁ ist die Aldehydgruppe, C₆ die CH₂OH-Gruppe)?', 'How many stereocentres does an open-chain glucose molecule have (C₁ is the aldehyde group, C₆ the CH₂OH group)?'), ...s, tol: 0, solution: L('4: die C-Atome 2 bis 5. C₁ (CHO) und C₆ (CH₂OH) tragen keine vier verschiedenen Gruppen.', '4: carbon atoms 2 to 5. C₁ (CHO) and C₆ (CH₂OH) do not carry four different groups.') };
    }
    case 'priority': {
      const m = pick(r, [molById('milch'), molById('alanin'), molById('glycerin')]);
      const s = shuffled(r, L(gl(m.priority[0]!), gl(m.priority[0]!)), [L(gl(m.priority[1]!), gl(m.priority[1]!)), L(gl(m.priority[2]!), gl(m.priority[2]!))]);
      return { kind, level: 2, text: L(`Welche Gruppe hat in ${m.name.de} nach den CIP-Regeln die höchste Priorität?`, `Which group has the highest priority in ${m.name.en} according to the CIP rules?`), ...s, tol: 0, show: { mol: m.id, form: 'a' }, solution: L(`${gl(m.priority[0]!)}: Das direkt gebundene Atom hat die größte Ordnungszahl (O vor C, N vor C).`, `${gl(m.priority[0]!)}: the directly bonded atom has the highest atomic number (O before C, N before C).`) };
    }
    case 'rsFischer': {
      const m = pick(r, [molById('milch'), molById('glycerin'), molById('alanin'), molById('butanol')]);
      const form = pick(r, ['a', 'b'] as const);
      const res = cip(m, form)!;
      const s = shuffled(r, L(res, res), [L(res === 'R' ? 'S' : 'R', res === 'R' ? 'S' : 'R'), L('achiral', 'achiral')]);
      return { kind, level: 2, text: L('Bestimme die Konfiguration (R oder S) des abgebildeten Moleküls.', 'Determine the configuration (R or S) of the molecule shown.'), ...s, tol: 0, show: { mol: m.id, form }, solution: L(`${res}: Rangfolge ${m.priority.map(gl).join(' > ')}. Steht die Gruppe mit Rang 4 waagerecht (nach vorn), kehrt man den abgelesenen Drehsinn um.`, `${res}: priorities ${m.priority.map(gl).join(' > ')}. If the group with rank 4 is horizontal (pointing forward), reverse the direction read off.`) };
    }
    case 'dl': {
      const m = pick(r, [molById('milch'), molById('alanin'), molById('glycerin')]);
      const form = pick(r, ['a', 'b'] as const);
      const res = dl(m, form)!;
      const s = shuffled(r, L(res, res), [L(res === 'D' ? 'L' : 'D', res === 'D' ? 'L' : 'D')]);
      return { kind, level: 1, text: L('Ist das abgebildete Molekül die D- oder die L-Form?', 'Is the molecule shown the D or the L form?'), ...s, tol: 0, show: { mol: m.id, form }, solution: L(`${res}: Die ${gl(m.dlGroup!)}-Gruppe steht in der Fischer-Projektion ${res === 'D' ? 'rechts (dexter)' : 'links (laevus)'}.`, `${res}: in the Fischer projection the ${gl(m.dlGroup!)} group is on the ${res === 'D' ? 'right (dexter)' : 'left (laevus)'}.`) };
    }
    case 'swapOnce': {
      const s = shuffled(r, L('das Enantiomer (Spiegelbild)', 'the enantiomer (mirror image)'), [L('dasselbe Molekül', 'the same molecule'), L('ein Konstitutionsisomer', 'a constitutional isomer')]);
      return { kind, level: 2, text: L('In einer Fischer-Projektion werden zwei Gruppen am Stereozentrum vertauscht. Was entsteht?', 'In a Fischer projection two groups at the stereocentre are swapped. What do you get?'), ...s, tol: 0, solution: L('Das Enantiomer: Jeder einzelne Tausch kehrt die Konfiguration um (R ↔ S).', 'The enantiomer: each single swap inverts the configuration (R ↔ S).') };
    }
    case 'swapTwice': {
      const s = shuffled(r, L('dasselbe Molekül', 'the same molecule'), [L('das Enantiomer', 'the enantiomer'), L('ein Racemat', 'a racemate')]);
      return { kind, level: 2, text: L('Man vertauscht zweimal hintereinander je zwei Gruppen am Stereozentrum. Was entsteht?', 'Two groups at the stereocentre are swapped twice in a row. What do you get?'), ...s, tol: 0, solution: L('Dasselbe Molekül: Zwei Vertauschungen heben sich in der Wirkung auf die Konfiguration auf.', 'The same molecule: two swaps cancel each other out in their effect on the configuration.') };
    }
    case 'props': {
      const s = shuffled(r, L('in der Drehrichtung von polarisiertem Licht', 'in the direction they rotate polarised light'), [L('in der Siedetemperatur', 'in their boiling point'), L('in der Summenformel', 'in their molecular formula')]);
      return { kind, level: 1, text: L('Worin unterscheiden sich zwei Enantiomere?', 'How do two enantiomers differ?'), ...s, tol: 0, show: { mol: 'butanol', form: 'a' }, solution: L('Sie drehen die Ebene von polarisiertem Licht um denselben Betrag in entgegengesetzte Richtungen. Siedetemperatur, Dichte und Löslichkeit sind gleich. Auch Enzyme und Geruchsrezeptoren unterscheiden sie.', 'They rotate the plane of polarised light by the same amount in opposite directions. Boiling point, density and solubility are the same. Enzymes and smell receptors can also tell them apart.') };
    }
    case 'racemate': {
      return { kind, level: 1, text: L('Ein Racemat enthält zwei Enantiomere zu gleichen Teilen. Um wie viel Grad dreht es polarisiertes Licht?', 'A racemate contains two enantiomers in equal amounts. By how many degrees does it rotate polarised light?'), answer: 0, tol: 0, solution: L('0°: Die Drehungen der beiden Enantiomere heben sich genau auf.', '0°: the rotations of the two enantiomers cancel each other out exactly.') };
    }
    case 'fischerRule': {
      const s = shuffled(r, L('nach hinten', 'backwards'), [L('nach vorn', 'forwards'), L('in der Papierebene', 'in the plane of the paper')]);
      return { kind, level: 1, text: L('Wohin zeigen in einer Fischer-Projektion die senkrechten Bindungen?', 'Where do the vertical bonds point in a Fischer projection?'), ...s, tol: 0, show: { mol: 'glycerin', form: 'a' }, solution: L('Nach hinten (vom Betrachter weg); die waagerechten Bindungen zeigen nach vorn. Die Kohlenstoffkette steht senkrecht, das höchst oxidierte C-Atom oben.', 'Backwards (away from the viewer); the horizontal bonds point forwards. The carbon chain is vertical with the most oxidised carbon atom at the top.') };
    }
    case 'count2': {
      const n = pick(r, [2, 3]);
      return { kind, level: 2, text: L(`Wie viele Stereoisomere kann ein Molekül mit ${n} Stereozentren höchstens haben?`, `At most how many stereoisomers can a molecule with ${n} stereocentres have?`), answer: stereoisomers(n), tol: 0, solution: L(`2^${n} = ${stereoisomers(n)}. Jedes Stereozentrum kann R oder S sein.`, `2^${n} = ${stereoisomers(n)}. Each stereocentre can be R or S.`) };
    }
    case 'protein': {
      const s = shuffled(r, L('L', 'L'), [L('D', 'D')]);
      return { kind, level: 1, text: L('Welche Form der Aminosäuren kommt in den Proteinen der Lebewesen fast ausschließlich vor?', 'Which form of amino acids occurs almost exclusively in the proteins of living things?'), ...s, tol: 0, show: { mol: 'alanin', form: 'a' }, solution: L('Die L-Form: In der Fischer-Projektion steht die NH₂-Gruppe links.', 'The L form: in the Fischer projection the NH₂ group is on the left.') };
    }
  }
}

export function taskFor(qn: number): ChiTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 31) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: ChiTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
