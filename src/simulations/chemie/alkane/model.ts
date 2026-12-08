/**
 * Rechenlogik „Alkane und homologe Reihe“: Daten der n-Alkane C₁–C₁₀,
 * Konstitutionsisomere C₄–C₇ als Kohlenstoffgerüste, Benennung nach IUPAC
 * (längste Kette, niedrigste Lokanten, alphabetische Reihenfolge),
 * 2D-Koordinaten für die Darstellung, Verbrennung, Aufgaben.
 *
 * Siede- und Schmelztemperaturen bei 1013 hPa, gerundet nach CRC Handbook of
 * Chemistry and Physics (97. Aufl.), Abschnitt „Physical Constants of Organic
 * Compounds“.
 */

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

/* ------------------------------------------------------------------ */
/* Homologe Reihe                                                      */
/* ------------------------------------------------------------------ */

const STEM_DE = ['Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct', 'Non', 'Dec'];
const STEM_EN = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];

/** Name des unverzweigten Alkans mit n C-Atomen */
export function alkaneName(n: number): Loc {
  return L(`${STEM_DE[n - 1]}an`, `${STEM_EN[n - 1]}ane`);
}

/** Name des Alkylrests mit n C-Atomen (unverzweigt) */
export function alkylName(n: number): Loc {
  return L(`${STEM_DE[n - 1]!.toLowerCase()}yl`, `${STEM_EN[n - 1]}yl`);
}

export interface NAlkane {
  n: number;
  /** Siedetemperatur in °C */
  bp: number;
  /** Schmelztemperatur in °C */
  mp: number;
}

export const SERIES: NAlkane[] = [
  { n: 1, bp: -161.5, mp: -182.5 },
  { n: 2, bp: -88.6, mp: -182.8 },
  { n: 3, bp: -42.1, mp: -187.6 },
  { n: 4, bp: -0.5, mp: -138.3 },
  { n: 5, bp: 36.1, mp: -129.7 },
  { n: 6, bp: 68.7, mp: -95.3 },
  { n: 7, bp: 98.4, mp: -90.6 },
  { n: 8, bp: 125.7, mp: -56.8 },
  { n: 9, bp: 150.8, mp: -53.5 },
  { n: 10, bp: 174.1, mp: -29.7 },
];

export const N_MAX = SERIES.length;

export const hydrogens = (n: number): number => 2 * n + 2;

/** Molare Masse in g/mol (C 12,011; H 1,008) */
export const molarMass = (n: number): number => 12.011 * n + 1.008 * hydrogens(n);

export type State = 'g' | 'l' | 's';
export function stateAt(T: number, a: { bp: number; mp: number }): State {
  return T >= a.bp ? 'g' : T >= a.mp ? 'l' : 's';
}
export const STATE_NAME: Record<State, Loc> = {
  g: L('gasförmig', 'gaseous'),
  l: L('flüssig', 'liquid'),
  s: L('fest', 'solid'),
};

/** Summenformel in sim-core-Schreibweise („C_5H_12“) */
export function sumFormula(n: number): string {
  return `C${n > 1 ? `_${n}` : ''}H_${hydrogens(n)}`;
}

/** Halbstrukturformel („CH_3–CH_2–CH_3“) */
export function condensedFormula(n: number): string {
  if (n === 1) return 'CH_4';
  if (n === 2) return 'CH_3–CH_3';
  return ['CH_3', ...Array(n - 2).fill('CH_2'), 'CH_3'].join('–');
}

/** Vollständige Verbrennung: a CnH2n+2 + b O2 → c CO2 + d H2O (kleinste ganze Zahlen) */
export function combustion(n: number): { alkane: number; o2: number; co2: number; h2o: number } {
  // 1 CnH(2n+2) + (3n+1)/2 O2 → n CO2 + (n+1) H2O
  const odd = (3 * n + 1) % 2 !== 0;
  const f = odd ? 2 : 1;
  return { alkane: f, o2: ((3 * n + 1) / 2) * f, co2: n * f, h2o: (n + 1) * f };
}

/* ------------------------------------------------------------------ */
/* Kohlenstoffgerüste                                                  */
/* ------------------------------------------------------------------ */

/** Gerüst: Nachbarlisten der C-Atome */
export type Skeleton = number[][];

/** Liest eine Kurzschreibweise nur aus C und Klammern („CC(C)CC“). */
export function parseSkeleton(code: string): Skeleton {
  const adj: number[][] = [];
  const stack: number[] = [];
  let prev = -1;
  for (const ch of code) {
    if (ch === 'C') {
      const i = adj.length;
      adj.push([]);
      if (prev >= 0) {
        adj[prev]!.push(i);
        adj[i]!.push(prev);
      }
      prev = i;
    } else if (ch === '(') stack.push(prev);
    else if (ch === ')') prev = stack.pop()!;
    else throw new Error(`Unbekanntes Zeichen ${ch}`);
  }
  return adj;
}

/** Alle Konstitutionsisomere C₄–C₇ mit Siedetemperatur (°C, CRC) */
export interface Isomer {
  code: string;
  bp: number;
}

export const ISOMERS: Record<number, Isomer[]> = {
  4: [
    { code: 'CCCC', bp: -0.5 },
    { code: 'CC(C)C', bp: -11.7 },
  ],
  5: [
    { code: 'CCCCC', bp: 36.1 },
    { code: 'CC(C)CC', bp: 27.8 },
    { code: 'CC(C)(C)C', bp: 9.5 },
  ],
  6: [
    { code: 'CCCCCC', bp: 68.7 },
    { code: 'CC(C)CCC', bp: 60.3 },
    { code: 'CCC(C)CC', bp: 63.3 },
    { code: 'CC(C)C(C)C', bp: 58.0 },
    { code: 'CC(C)(C)CC', bp: 49.7 },
  ],
  7: [
    { code: 'CCCCCCC', bp: 98.4 },
    { code: 'CC(C)CCCC', bp: 90.0 },
    { code: 'CCC(C)CCC', bp: 92.0 },
    { code: 'CCC(CC)CC', bp: 93.5 },
    { code: 'CC(C)C(C)CC', bp: 89.8 },
    { code: 'CC(C)CC(C)C', bp: 80.5 },
    { code: 'CC(C)(C)CCC', bp: 79.2 },
    { code: 'CCC(C)(C)CC', bp: 86.1 },
    { code: 'CC(C)(C)C(C)C', bp: 80.9 },
  ],
};

export const isomerCount = (n: number): number => ISOMERS[n]?.length ?? 0;

/* ------------------------------------------------------------------ */
/* Benennung                                                           */
/* ------------------------------------------------------------------ */

/** Längster Weg von start aus (ohne Rückweg zu from); alle gleich langen Wege */
function longestFrom(adj: Skeleton, start: number, from: number): number[][] {
  let best: number[][] = [[start]];
  for (const nb of adj[start]!) {
    if (nb === from) continue;
    for (const p of longestFrom(adj, nb, start)) {
      const cand = [start, ...p];
      if (cand.length > best[0]!.length) best = [cand];
      else if (cand.length === best[0]!.length && best[0]!.length > 1) best.push(cand);
    }
  }
  return best;
}

/** Alle längsten Ketten (jede Richtung einzeln) */
export function longestChains(adj: Skeleton): number[][] {
  const ends = adj.map((nb, i) => (nb.length <= 1 ? i : -1)).filter((i) => i >= 0);
  let all: number[][] = [];
  for (const e of ends) all.push(...longestFrom(adj, e, -1));
  const max = Math.max(...all.map((p) => p.length));
  all = all.filter((p) => p.length === max);
  return all;
}

/** Größe eines Astes (Zahl der C) und ob er unverzweigt ist */
function branch(adj: Skeleton, start: number, from: number): { size: number; straight: boolean } {
  let size = 1;
  let straight = true;
  const next = adj[start]!.filter((x) => x !== from);
  if (next.length > 1) straight = false;
  for (const nb of next) {
    const b = branch(adj, nb, start);
    size += b.size;
    straight &&= b.straight;
  }
  return { size, straight };
}

export interface Substituent {
  /** Lokant (Stelle in der Hauptkette, ab 1) */
  locant: number;
  /** C-Atome im Rest */
  size: number;
  /** Atom der Hauptkette */
  at: number;
  /** erstes Atom des Rests */
  root: number;
}

export interface Naming {
  name: Loc;
  /** Hauptkette (Atomindizes in Nummerierungsrichtung) */
  chain: number[];
  subs: Substituent[];
}

function substituentsOf(adj: Skeleton, chain: number[]): Substituent[] {
  const inChain = new Set(chain);
  const subs: Substituent[] = [];
  chain.forEach((c, i) => {
    for (const nb of adj[c]!) {
      if (inChain.has(nb)) continue;
      const b = branch(adj, nb, c);
      if (!b.straight) throw new Error('verzweigter Rest wird nicht benannt');
      subs.push({ locant: i + 1, size: b.size, at: c, root: nb });
    }
  });
  return subs;
}

const MULT_DE = ['', 'Di', 'Tri', 'Tetra'];
const MULT_EN = ['', 'di', 'tri', 'tetra'];

/** Vergleicht Lokantenfolgen (aufsteigend sortiert) – negativ, wenn a kleiner */
function cmpLocants(a: number[], b: number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return a.length - b.length;
}

/** Name eines Alkans aus dem Gerüst nach IUPAC */
export function nameSkeleton(adj: Skeleton): Naming {
  const chains = longestChains(adj);
  let best: { chain: number[]; subs: Substituent[] } | null = null;
  for (const chain of chains) {
    const subs = substituentsOf(adj, chain);
    if (!best) {
      best = { chain, subs };
      continue;
    }
    // 1. mehr Substituenten, 2. niedrigere Lokanten, 3. alphabetisch erster Rest niedriger
    if (subs.length !== best.subs.length) {
      if (subs.length > best.subs.length) best = { chain, subs };
      continue;
    }
    const c = cmpLocants(
      subs.map((s) => s.locant).sort((x, y) => x - y),
      best.subs.map((s) => s.locant).sort((x, y) => x - y),
    );
    if (c < 0) best = { chain, subs };
    else if (c === 0) {
      const order = (ss: Substituent[]) => [...ss].sort((x, y) => alkylName(x.size).en.localeCompare(alkylName(y.size).en) || x.locant - y.locant).map((s) => s.locant);
      if (cmpLocants(order(subs), order(best.subs)) < 0) best = { chain, subs };
    }
  }
  const { chain, subs } = best!;
  const parent = alkaneName(chain.length);
  // Gruppen gleicher Reste, alphabetisch nach Restnamen (ohne Vervielfacher)
  const groups = new Map<number, number[]>();
  for (const s of subs) groups.set(s.size, [...(groups.get(s.size) ?? []), s.locant]);
  const sorted = [...groups.entries()].sort((a, b) => alkylName(a[0]).en.localeCompare(alkylName(b[0]).en));
  const parts = (lang: 'de' | 'en') =>
    sorted.map(([size, locs]) => {
      const l = locs.sort((x, y) => x - y);
      const mult = (lang === 'de' ? MULT_DE : MULT_EN)[l.length - 1]!;
      const rest = alkylName(size)[lang];
      return `${l.join(',')}-${mult}${rest}`;
    });
  const de = parts('de');
  const en = parts('en');
  let nameDe = de.length ? `${de.join('-')}${parent.de.toLowerCase()}` : parent.de;
  // Erster Buchstabe groß (deutsch)
  nameDe = nameDe.replace(/[A-Za-zäöü]/, (c) => c.toUpperCase());
  const nameEn = en.length ? `${en.join('-')}${parent.en}` : parent.en;
  return { name: L(nameDe, nameEn), chain, subs };
}

/* ------------------------------------------------------------------ */
/* Koordinaten                                                         */
/* ------------------------------------------------------------------ */

export interface Pt {
  x: number;
  y: number;
}

/**
 * 2D-Lage der C-Atome in Bindungslängen: Hauptkette waagerecht (gerade für die
 * Strukturformel, Zickzack für Skelettformel und Modelle), Reste senkrecht ab.
 */
export function layout(adj: Skeleton, chain: number[], zigzag: boolean): Pt[] {
  const P: Pt[] = adj.map(() => ({ x: 0, y: 0 }));
  const ZX = Math.sqrt(3) / 2;
  chain.forEach((c, i) => {
    P[c] = zigzag ? { x: i * ZX, y: i % 2 === 0 ? 0 : -0.5 } : { x: i, y: 0 };
  });
  const inChain = new Set(chain);
  const placed = new Set(chain);
  chain.forEach((c, i) => {
    const subs = adj[c]!.filter((nb) => !inChain.has(nb));
    if (!subs.length) return;
    // Richtungen: im Zickzack nach außen, sonst abwechselnd oben/unten
    const outward = zigzag ? (i % 2 === 0 ? 1 : -1) : -1;
    let dirs: number[];
    if (subs.length === 1) dirs = [outward * (Math.PI / 2)];
    else dirs = zigzag ? [(outward * Math.PI) / 2 - Math.PI / 6, (outward * Math.PI) / 2 + Math.PI / 6] : [-Math.PI / 2, Math.PI / 2];
    if (zigzag && subs.length === 2) dirs = [outward > 0 ? Math.PI / 2 - 0.5 : -Math.PI / 2 - 0.5, outward > 0 ? Math.PI / 2 + 0.5 : -Math.PI / 2 + 0.5];
    subs.forEach((s, k) => {
      let a = dirs[k]!;
      let prev = c;
      let cur = s;
      let step = 0;
      while (cur !== undefined && !placed.has(cur)) {
        const p = P[prev]!;
        const dir = zigzag && step > 0 ? a + (step % 2 === 1 ? Math.PI / 3 : 0) * (a > 0 ? -1 : 1) : a;
        P[cur] = { x: p.x + Math.cos(dir), y: p.y + Math.sin(dir) };
        placed.add(cur);
        const nx = adj[cur]!.find((x) => !placed.has(x));
        prev = cur;
        cur = nx!;
        step++;
      }
    });
  });
  return P;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export type TaskKind = 'hCount' | 'nameN' | 'nFromFormula' | 'bpTrend' | 'state' | 'isoCount' | 'isoName' | 'molar' | 'o2' | 'branchBp' | 'ch2' | 'locant';
export const TASK_KINDS: TaskKind[] = ['hCount', 'nameN', 'nFromFormula', 'bpTrend', 'state', 'isoCount', 'isoName', 'molar', 'o2', 'branchBp', 'ch2', 'locant'];

export interface AlkTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  /** Gerüst zum Anzeigen (Kurzschreibweise) */
  show?: string;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const sub = (n: number) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);
/** Summenformel als Text („C₅H₁₂“) */
export const formulaPlain = (n: number) => `C${n > 1 ? sub(n) : ''}H${sub(hydrogens(n))}`;
const dec = (l: 'de' | 'en', x: number, d = 1) => {
  const s = x.toFixed(d);
  return l === 'de' ? s.replace('.', ',') : s;
};

export function makeTask(n: number): AlkTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 211);
  switch (k) {
    case 'hCount': {
      const c = pick(r, [5, 6, 7, 8, 9, 10, 12, 15, 20]);
      return {
        kind: k,
        level: 1,
        text: L(`Ein Alkan hat ${c} Kohlenstoffatome. Wie viele Wasserstoffatome hat es?`, `An alkane has ${c} carbon atoms. How many hydrogen atoms does it have?`),
        answer: 2 * c + 2,
        tol: 0,
        solution: L(`Allgemeine Formel CₙH₂ₙ₊₂: 2 · ${c} + 2 = ${2 * c + 2}.`, `General formula CₙH₂ₙ₊₂: 2 · ${c} + 2 = ${2 * c + 2}.`),
      };
    }
    case 'nameN': {
      const c = pick(r, [3, 4, 5, 6, 7, 8]);
      const others = [c - 1, c + 1, c + 2].filter((x) => x >= 1 && x <= 10);
      const s = shuffle(r, alkaneName(c), others.map(alkaneName));
      return {
        kind: k,
        level: 1,
        text: L(`Wie heißt das unverzweigte Alkan ${formulaPlain(c)}?`, `What is the name of the unbranched alkane ${formulaPlain(c)}?`),
        ...s,
        tol: 0,
        solution: L(`${c} C-Atome: ${alkaneName(c).de}.`, `${c} carbon atoms: ${alkaneName(c).en}.`),
      };
    }
    case 'nFromFormula': {
      const c = pick(r, [6, 7, 8, 9, 10, 12, 16]);
      return {
        kind: k,
        level: 1,
        text: L(`Ein Alkan hat ${2 * c + 2} Wasserstoffatome. Wie viele Kohlenstoffatome hat es?`, `An alkane has ${2 * c + 2} hydrogen atoms. How many carbon atoms does it have?`),
        answer: c,
        tol: 0,
        solution: L(`2n + 2 = ${2 * c + 2}, also n = ${c}.`, `2n + 2 = ${2 * c + 2}, so n = ${c}.`),
      };
    }
    case 'bpTrend': {
      const a = pick(r, [3, 4, 5]);
      const b = a + pick(r, [2, 3, 4]);
      const right = alkaneName(b);
      const s = shuffle(r, right, [alkaneName(a), L('Beide gleich', 'Both the same')]);
      return {
        kind: k,
        level: 1,
        text: L(`Welches Alkan hat die höhere Siedetemperatur: ${alkaneName(a).de} oder ${alkaneName(b).de}?`, `Which alkane has the higher boiling point: ${alkaneName(a).en} or ${alkaneName(b).en}?`),
        ...s,
        tol: 0,
        solution: L(
          `${alkaneName(b).de}: längere Moleküle haben eine größere Oberfläche, die Van-der-Waals-Kräfte zwischen ihnen sind stärker (${dec('de', SERIES[b - 1]!.bp)} °C statt ${dec('de', SERIES[a - 1]!.bp)} °C).`,
          `${alkaneName(b).en}: longer molecules have a larger surface, so the van der Waals forces between them are stronger (${dec('en', SERIES[b - 1]!.bp)} °C instead of ${dec('en', SERIES[a - 1]!.bp)} °C).`,
        ),
      };
    }
    case 'state': {
      const c = pick(r, [2, 3, 6, 8, 10]);
      const st = stateAt(20, SERIES[c - 1]!);
      const s = shuffle(r, STATE_NAME[st], Object.values(STATE_NAME).filter((x) => x !== STATE_NAME[st]));
      return {
        kind: k,
        level: 1,
        text: L(`${alkaneName(c).de} siedet bei ${dec('de', SERIES[c - 1]!.bp)} °C. Welchen Aggregatzustand hat es bei 20 °C?`, `${alkaneName(c).en} boils at ${dec('en', SERIES[c - 1]!.bp)} °C. What is its state at 20 °C?`),
        ...s,
        tol: 0,
        solution: L(
          st === 'g' ? 'Die Siedetemperatur liegt unter 20 °C: gasförmig.' : 'Die Schmelztemperatur liegt unter, die Siedetemperatur über 20 °C: flüssig.',
          st === 'g' ? 'The boiling point is below 20 °C: gaseous.' : 'The melting point is below and the boiling point above 20 °C: liquid.',
        ),
      };
    }
    case 'isoCount': {
      const c = pick(r, [4, 5, 6]);
      return {
        kind: k,
        level: 2,
        text: L(`Wie viele Konstitutionsisomere gibt es mit der Formel ${formulaPlain(c)}?`, `How many constitutional isomers have the formula ${formulaPlain(c)}?`),
        answer: isomerCount(c),
        tol: 0,
        solution: L(
          `${isomerCount(c)}: ${ISOMERS[c]!.map((i) => nameSkeleton(parseSkeleton(i.code)).name.de).join(', ')}.`,
          `${isomerCount(c)}: ${ISOMERS[c]!.map((i) => nameSkeleton(parseSkeleton(i.code)).name.en).join(', ')}.`,
        ),
      };
    }
    case 'isoName': {
      const c = pick(r, [5, 6, 7]);
      const list = ISOMERS[c]!.slice(1);
      const iso = pick(r, list);
      const right = nameSkeleton(parseSkeleton(iso.code)).name;
      const wrong = ISOMERS[c]!.filter((i) => i.code !== iso.code).map((i) => nameSkeleton(parseSkeleton(i.code)).name);
      const s = shuffle(r, right, wrong.slice(0, 3));
      const nm = nameSkeleton(parseSkeleton(iso.code));
      return {
        kind: k,
        level: 2,
        text: L('Wie heißt das abgebildete Alkan?', 'What is the name of the alkane shown?'),
        ...s,
        tol: 0,
        show: iso.code,
        solution: L(
          `Längste Kette: ${nm.chain.length} C (${alkaneName(nm.chain.length).de}). So nummerieren, dass die Reste kleine Nummern bekommen: ${right.de}.`,
          `Longest chain: ${nm.chain.length} C (${alkaneName(nm.chain.length).en}). Number it so the substituents get low numbers: ${right.en}.`,
        ),
      };
    }
    case 'molar': {
      const c = pick(r, [3, 4, 5, 6, 8]);
      const M = molarMass(c);
      return {
        kind: k,
        level: 1,
        text: L(`Berechne die molare Masse von ${alkaneName(c).de} (${formulaPlain(c)}). M(C) = 12 g/mol, M(H) = 1 g/mol.`, `Calculate the molar mass of ${alkaneName(c).en} (${formulaPlain(c)}). M(C) = 12 g/mol, M(H) = 1 g/mol.`),
        answer: 12 * c + hydrogens(c),
        tol: 0.02,
        unit: 'g/mol',
        solution: L(`${c} · 12 + ${hydrogens(c)} · 1 = ${12 * c + hydrogens(c)} g/mol (genau: ${dec('de', M, 2)} g/mol).`, `${c} · 12 + ${hydrogens(c)} · 1 = ${12 * c + hydrogens(c)} g/mol (exactly: ${dec('en', M, 2)} g/mol).`),
      };
    }
    case 'o2': {
      const c = pick(r, [1, 3, 5]);
      const q = combustion(c);
      return {
        kind: k,
        level: 2,
        text: L(`Ergänze: ${formulaPlain(c)} + ? O₂ → ${c > 1 ? `${c} ` : ''}CO₂ + ${c + 1} H₂O. Wie viele O₂?`, `Complete: ${formulaPlain(c)} + ? O₂ → ${c > 1 ? `${c} ` : ''}CO₂ + ${c + 1} H₂O. How many O₂?`),
        answer: q.o2,
        tol: 0,
        solution: L(`Rechts stehen ${2 * c} + ${c + 1} = ${3 * c + 1} O-Atome, also ${q.o2} O₂.`, `There are ${2 * c} + ${c + 1} = ${3 * c + 1} O atoms on the right, so ${q.o2} O₂.`),
      };
    }
    case 'branchBp': {
      const c = 5;
      const right = nameSkeleton(parseSkeleton('CC(C)(C)C')).name;
      const s = shuffle(r, right, [alkaneName(5), nameSkeleton(parseSkeleton('CC(C)CC')).name]);
      return {
        kind: k,
        level: 2,
        text: L(`Welches Isomer von ${formulaPlain(c)} hat die niedrigste Siedetemperatur?`, `Which isomer of ${formulaPlain(c)} has the lowest boiling point?`),
        ...s,
        tol: 0,
        solution: L(
          '2,2-Dimethylpropan (9,5 °C) ist fast kugelförmig. Die Moleküle berühren sich nur auf kleiner Fläche, die Van-der-Waals-Kräfte sind schwächer als bei Pentan (36,1 °C).',
          '2,2-Dimethylpropane (9.5 °C) is almost spherical. The molecules touch over only a small area, so the van der Waals forces are weaker than in pentane (36.1 °C).',
        ),
      };
    }
    case 'ch2': {
      const right = L('CH₂', 'CH₂');
      const s = shuffle(r, right, [L('CH₃', 'CH₃'), L('CH₄', 'CH₄'), L('C₂H₆', 'C₂H₆')]);
      return {
        kind: k,
        level: 1,
        text: L('Um welche Atomgruppe unterscheiden sich zwei aufeinanderfolgende Glieder der homologen Reihe?', 'By which group of atoms do two neighbouring members of the homologous series differ?'),
        ...s,
        tol: 0,
        solution: L('Jedes Glied hat eine CH₂-Gruppe mehr als das vorige.', 'Each member has one more CH₂ group than the one before.'),
      };
    }
    case 'locant': {
      const iso = pick(r, [
        { code: 'CC(C)CCC', loc: 2 },
        { code: 'CCC(C)CC', loc: 3 },
        { code: 'CC(C)CCCC', loc: 2 },
        { code: 'CCC(C)CCC', loc: 3 },
      ]);
      const nm = nameSkeleton(parseSkeleton(iso.code));
      return {
        kind: k,
        level: 1,
        text: L(`Im Bild ist ${nm.name.de.replace(/^\d+-/, '?-')} gezeigt. An welchem C-Atom der Hauptkette sitzt die Methylgruppe?`, `The picture shows ${nm.name.en.replace(/^\d+-/, '?-')}. At which carbon atom of the main chain is the methyl group?`),
        answer: iso.loc,
        tol: 0,
        show: iso.code,
        solution: L(`Die Hauptkette wird von dem Ende her nummeriert, das näher am Rest liegt: ${nm.name.de}.`, `The main chain is numbered from the end nearer to the substituent: ${nm.name.en}.`),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/g\/mol$/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: AlkTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
