/** Daten und Rechenlogik „Bestimmen und Ordnen“: Merkmalstabellen, Schlüssel, Gruppen und Rangstufen. */

/* ---------- Bestimmungsschlüssel ---------- */

export type SetId = 'tiere' | 'blaetter';
export const THINGS = {
  tiere: ['marienkaefer', 'ameise', 'honigbiene', 'schmetterling', 'heuschrecke', 'spinne', 'schnecke', 'regenwurm'],
  blaetter: ['eiche', 'ahorn', 'kastanie', 'linde', 'birke', 'buche', 'fichte', 'kiefer'],
} as const satisfies Record<SetId, readonly string[]>;
export type Thing = (typeof THINGS)[SetId][number];
/** Merkmal als Ja-Nein-Frage; der Buchstabe steht im geteilten Link */
export interface Trait {
  id: string;
  key: string;
  yes: readonly Thing[];
}
export const TRAITS: Record<SetId, readonly Trait[]> = {
  tiere: [
    { id: 'beine', key: 'b', yes: ['marienkaefer', 'ameise', 'honigbiene', 'schmetterling', 'heuschrecke', 'spinne'] },
    { id: 'haus', key: 'h', yes: ['schnecke'] },
    { id: 'acht', key: 'a', yes: ['spinne'] },
    { id: 'fluegel', key: 'f', yes: ['marienkaefer', 'honigbiene', 'schmetterling', 'heuschrecke'] },
    { id: 'deckel', key: 'd', yes: ['marienkaefer'] },
    { id: 'sprung', key: 's', yes: ['heuschrecke'] },
    { id: 'schuppen', key: 'c', yes: ['schmetterling'] },
    { id: 'bunt', key: 'r', yes: ['marienkaefer', 'schmetterling'] },
  ],
  blaetter: [
    { id: 'nadel', key: 'n', yes: ['fichte', 'kiefer'] },
    { id: 'paar', key: 'p', yes: ['kiefer'] },
    { id: 'finger', key: 'f', yes: ['kastanie'] },
    { id: 'lappen', key: 'l', yes: ['eiche', 'ahorn'] },
    { id: 'spitz', key: 's', yes: ['ahorn'] },
    { id: 'saege', key: 'g', yes: ['linde', 'birke', 'kastanie'] },
    { id: 'herz', key: 'h', yes: ['linde'] },
  ],
};
export const trait = (set: SetId, id: string): Trait => TRAITS[set].find((t) => t.id === id)!;
export const has = (set: SetId, thing: Thing, id: string): boolean => trait(set, id).yes.includes(thing);

export interface Step {
  /** Frage */
  q: string;
  /** Ziel bei ja und nein: Nummer der nächsten Frage oder ein Name */
  yes: number | Thing;
  no: number | Thing;
}
/** fertiger Schlüssel; Nummer 1 steht an Stelle 0 */
export const KEY: Record<SetId, readonly Step[]> = {
  tiere: [
    { q: 'beine', yes: 3, no: 2 },
    { q: 'haus', yes: 'schnecke', no: 'regenwurm' },
    { q: 'acht', yes: 'spinne', no: 4 },
    { q: 'fluegel', yes: 5, no: 'ameise' },
    { q: 'deckel', yes: 'marienkaefer', no: 6 },
    { q: 'sprung', yes: 'heuschrecke', no: 7 },
    { q: 'schuppen', yes: 'schmetterling', no: 'honigbiene' },
  ],
  blaetter: [
    { q: 'nadel', yes: 2, no: 3 },
    { q: 'paar', yes: 'kiefer', no: 'fichte' },
    { q: 'finger', yes: 'kastanie', no: 4 },
    { q: 'lappen', yes: 5, no: 6 },
    { q: 'spitz', yes: 'ahorn', no: 'eiche' },
    { q: 'saege', yes: 7, no: 'buche' },
    { q: 'herz', yes: 'linde', no: 'birke' },
  ],
};
export interface Walk {
  /** besuchte Fragen (Nummern ab 1) mit Antwort */
  path: { n: number; yes: boolean }[];
  /** nächste Frage oder null am Ziel */
  next: number | null;
  end: Thing | null;
}
/** Antworten „j“ und „n“ durch den Schlüssel verfolgen; Überzähliges wird verworfen */
export function walk(set: SetId, answers: string): Walk {
  const path: Walk['path'] = [];
  let at: number | Thing = 1;
  for (const c of answers) {
    if (typeof at !== 'number' || (c !== 'j' && c !== 'n')) break;
    path.push({ n: at, yes: c === 'j' });
    const s: Step = KEY[set][at - 1]!;
    at = c === 'j' ? s.yes : s.no;
  }
  return { path, next: typeof at === 'number' ? at : null, end: typeof at === 'number' ? null : at };
}
/** richtige Antworten für ein Lebewesen */
export function answersFor(set: SetId, thing: Thing): string {
  let out = '';
  for (let w = walk(set, out); w.next !== null; w = walk(set, out)) out += has(set, thing, KEY[set][w.next - 1]!.q) ? 'j' : 'n';
  return out;
}

/* ---------- Eigener Schlüssel ---------- */

export interface Branch {
  things: readonly Thing[];
  /** gewählte Frage oder null, solange die Gruppe nicht geteilt ist */
  q: string | null;
  yes: Branch | null;
  no: Branch | null;
  depth: number;
}
const parts = (set: SetId, things: readonly Thing[], q: string): [Thing[], Thing[]] => [things.filter((t) => has(set, t, q)), things.filter((t) => !has(set, t, q))];
/** Trennt dieses Merkmal die Gruppe? */
export const splits = (set: SetId, things: readonly Thing[], q: string): boolean => parts(set, things, q).every((p) => p.length > 0);

/** Baum aus den gewählten Merkmalen (Buchstaben in der Reihenfolge der Wahl, immer links zuerst); ungültige werden übergangen */
export function build(set: SetId, chosen: string): { root: Branch; used: string; open: Branch | null } {
  const letters = [...chosen];
  let used = '';
  let open: Branch | null = null;
  const grow = (things: readonly Thing[], depth: number): Branch => {
    const b: Branch = { things, q: null, yes: null, no: null, depth };
    if (things.length < 2) return b;
    while (letters.length && !open) {
      const t = TRAITS[set].find((x) => x.key === letters[0]);
      letters.shift();
      if (!t || !splits(set, things, t.id)) continue;
      used += t.key;
      const [y, n] = parts(set, things, t.id);
      b.q = t.id;
      b.yes = grow(y, depth + 1);
      b.no = grow(n, depth + 1);
      return b;
    }
    open ??= b;
    return b;
  };
  const root = grow(THINGS[set], 0);
  return { root, used, open };
}
export const leaves = (b: Branch): Branch[] => (b.yes && b.no ? [...leaves(b.yes), ...leaves(b.no)] : [b]);
/** durchschnittliche und größte Zahl der Fragen bis zum Namen */
export function effort(root: Branch): { mean: number; max: number } {
  const l = leaves(root);
  const n = l.reduce((a, b) => a + b.things.length, 0);
  return { mean: l.reduce((a, b) => a + b.depth * b.things.length, 0) / n, max: Math.max(...l.map((b) => b.depth)) };
}
/** kleinster möglicher Durchschnitt mit den vorhandenen Merkmalen */
export function bestMean(set: SetId): number {
  const memo = new Map<string, number>();
  const sum = (things: readonly Thing[]): number => {
    if (things.length < 2) return 0;
    const k = things.join();
    const old = memo.get(k);
    if (old !== undefined) return old;
    let best = Infinity;
    for (const t of TRAITS[set]) {
      const [y, n] = parts(set, things, t.id);
      if (y.length && n.length) best = Math.min(best, things.length + sum(y) + sum(n));
    }
    memo.set(k, best);
    return best;
  };
  return sum(THINGS[set]) / THINGS[set].length;
}

/* ---------- Ordnen nach verschiedenen Merkmalen ---------- */

export const BEINGS = ['honigbiene', 'schmetterling', 'spinne', 'schnecke', 'regenwurm', 'forelle', 'hai', 'grasfrosch', 'zauneidechse', 'amsel', 'fledermaus', 'delfin'] as const;
export type Being = (typeof BEINGS)[number];
export const CRITERIA = ['ort', 'fliegen', 'beine', 'wirbel', 'verwandt'] as const;
export type Criterion = (typeof CRITERIA)[number];
/** Gruppen je Ordnungsmerkmal; jedes Lebewesen kommt genau einmal vor */
export const GROUPS: Record<Criterion, readonly { id: string; who: readonly Being[] }[]> = {
  ort: [
    { id: 'wasser', who: ['forelle', 'hai', 'delfin'] },
    { id: 'beides', who: ['grasfrosch'] },
    { id: 'land', who: ['honigbiene', 'schmetterling', 'spinne', 'schnecke', 'regenwurm', 'zauneidechse', 'amsel', 'fledermaus'] },
  ],
  fliegen: [
    { id: 'fliegt', who: ['honigbiene', 'schmetterling', 'amsel', 'fledermaus'] },
    { id: 'fliegtnicht', who: ['spinne', 'schnecke', 'regenwurm', 'forelle', 'hai', 'grasfrosch', 'zauneidechse', 'delfin'] },
  ],
  beine: [
    { id: 'null', who: ['schnecke', 'regenwurm', 'forelle', 'hai', 'delfin'] },
    { id: 'zwei', who: ['amsel', 'fledermaus'] },
    { id: 'vier', who: ['grasfrosch', 'zauneidechse'] },
    { id: 'sechs', who: ['honigbiene', 'schmetterling'] },
    { id: 'acht', who: ['spinne'] },
  ],
  wirbel: [
    { id: 'mit', who: ['forelle', 'hai', 'grasfrosch', 'zauneidechse', 'amsel', 'fledermaus', 'delfin'] },
    { id: 'ohne', who: ['honigbiene', 'schmetterling', 'spinne', 'schnecke', 'regenwurm'] },
  ],
  verwandt: [
    { id: 'glieder', who: ['honigbiene', 'schmetterling', 'spinne'] },
    { id: 'weich', who: ['schnecke'] },
    { id: 'ringel', who: ['regenwurm'] },
    { id: 'fische', who: ['forelle', 'hai'] },
    { id: 'lurche', who: ['grasfrosch'] },
    { id: 'kriech', who: ['zauneidechse'] },
    { id: 'voegel', who: ['amsel'] },
    { id: 'saeuger', who: ['fledermaus', 'delfin'] },
  ],
};
export const groupOf = (c: Criterion, b: Being): string => GROUPS[c].find((g) => g.who.includes(b))!.id;

/* ---------- Rangstufen ---------- */

export const RANKS = ['reich', 'stamm', 'klasse', 'ordnung', 'familie', 'gattung', 'art'] as const;
export type Rank = (typeof RANKS)[number];
export const KINDS_OF = ['katze', 'hund', 'delfin', 'amsel', 'singdrossel', 'forelle', 'honigbiene', 'loewenzahn', 'sonnenblume'] as const;
export type Kind = (typeof KINDS_OF)[number];
/** Gruppen von oben (Reich) nach unten (Art); gleiche Kürzel bedeuten dieselbe Gruppe */
export const SYSTEM: Record<Kind, readonly [string, string, string, string, string, string, string]> = {
  katze: ['tiere', 'chorda', 'saeuger', 'raub', 'katzen', 'felis', 'felis-catus'],
  hund: ['tiere', 'chorda', 'saeuger', 'raub', 'hunde', 'canis', 'canis-lupus'],
  delfin: ['tiere', 'chorda', 'saeuger', 'paarhufer', 'delfine', 'tursiops', 'tursiops-truncatus'],
  amsel: ['tiere', 'chorda', 'voegel', 'sperling', 'drosseln', 'turdus', 'turdus-merula'],
  singdrossel: ['tiere', 'chorda', 'voegel', 'sperling', 'drosseln', 'turdus', 'turdus-philomelos'],
  forelle: ['tiere', 'chorda', 'strahlen', 'lachsartige', 'lachsfische', 'salmo', 'salmo-trutta'],
  honigbiene: ['tiere', 'glieder', 'insekten', 'hautfluegler', 'bienen', 'apis', 'apis-mellifera'],
  loewenzahn: ['pflanzen', 'bedeckt', 'zweikeim', 'asternartige', 'korb', 'taraxacum', 'taraxacum-officinale'],
  sonnenblume: ['pflanzen', 'bedeckt', 'zweikeim', 'asternartige', 'korb', 'helianthus', 'helianthus-annuus'],
};
/** Zahl der gemeinsamen Stufen von oben (0 bis 7) */
export function shared(a: Kind, b: Kind): number {
  let n = 0;
  while (n < 7 && SYSTEM[a][n] === SYSTEM[b][n]) n++;
  return n;
}
export const sharedRank = (a: Kind, b: Kind): Rank | null => RANKS[shared(a, b) - 1] ?? null;
