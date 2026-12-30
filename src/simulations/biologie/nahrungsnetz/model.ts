/**
 * Rechenlogik „Nahrungsnetz und Energiefluss“ (ohne Zeichnen).
 * Arten und Verbindungen nach `docs/biologie/steckbriefe/nahrungsnetz.md`.
 * Alles ist ein Modell mit wenigen Arten: Folgen sind Tendenzen, keine Vorhersage.
 */

export type Habitat = 'wald' | 'see' | 'wiese';
export const HABITATS: readonly Habitat[] = ['wald', 'see', 'wiese'];

export type SpeciesId =
  | 'eiche' | 'graeser' | 'raupe' | 'waldmaus' | 'reh' | 'blaumeise' | 'fuchs' | 'sperber' | 'waldkauz'
  | 'algen' | 'schilf' | 'wasserfloh' | 'schnecke' | 'rotauge' | 'hecht' | 'graureiher'
  | 'wgras' | 'klee' | 'feldmaus' | 'heuschrecke' | 'spinne' | 'bussard' | 'storch';

export type DecomposerId = 'regenwurm' | 'pilze' | 'bakterien';

/** Verbindung: `from` wird von `to` gefressen (Pfeilrichtung: Weg der Stoffe und der Energie) */
export interface Link {
  from: SpeciesId;
  to: SpeciesId;
  /** seltene Verbindung */
  rare?: boolean;
  /** was gefressen wird, falls wichtig */
  part?: 'eicheln';
}

export interface Web {
  /** Arten in Zeilen von den Produzenten aufwärts, links nach rechts */
  rows: readonly (readonly SpeciesId[])[];
  links: readonly Link[];
  /** Beispielkette für die Ansicht „Nahrungskette“ (Produzent zuerst) */
  chain: readonly SpeciesId[];
  decomposers: readonly DecomposerId[];
}

export const WEBS: Record<Habitat, Web> = {
  wald: {
    rows: [
      ['eiche', 'graeser'],
      ['raupe', 'waldmaus', 'reh'],
      ['blaumeise', 'waldkauz', 'fuchs'],
      ['sperber'],
    ],
    links: [
      { from: 'eiche', to: 'raupe' },
      { from: 'eiche', to: 'waldmaus', part: 'eicheln' },
      { from: 'graeser', to: 'waldmaus' },
      { from: 'graeser', to: 'reh' },
      { from: 'raupe', to: 'blaumeise' },
      { from: 'waldmaus', to: 'waldkauz' },
      { from: 'waldmaus', to: 'fuchs' },
      { from: 'reh', to: 'fuchs', rare: true },
      { from: 'blaumeise', to: 'sperber' },
    ],
    chain: ['eiche', 'raupe', 'blaumeise', 'sperber'],
    decomposers: ['regenwurm', 'pilze', 'bakterien'],
  },
  see: {
    rows: [
      ['schilf', 'algen'],
      ['schnecke', 'wasserfloh'],
      ['rotauge'],
      ['hecht', 'graureiher'],
    ],
    links: [
      { from: 'algen', to: 'wasserfloh' },
      // Ergänzung zum Steckbrief: Schlammschnecken weiden Algenbeläge ab
      { from: 'algen', to: 'schnecke' },
      { from: 'wasserfloh', to: 'rotauge' },
      { from: 'rotauge', to: 'hecht' },
      { from: 'rotauge', to: 'graureiher' },
    ],
    chain: ['algen', 'wasserfloh', 'rotauge', 'hecht'],
    decomposers: ['pilze', 'bakterien'],
  },
  wiese: {
    rows: [
      ['klee', 'wgras'],
      ['feldmaus', 'heuschrecke'],
      ['bussard', 'storch', 'spinne'],
    ],
    links: [
      // Ergänzung zum Steckbrief: Feldmäuse fressen auch Klee
      { from: 'klee', to: 'feldmaus' },
      { from: 'wgras', to: 'feldmaus' },
      { from: 'wgras', to: 'heuschrecke' },
      { from: 'feldmaus', to: 'bussard' },
      { from: 'feldmaus', to: 'storch' },
      { from: 'heuschrecke', to: 'storch' },
      { from: 'heuschrecke', to: 'spinne' },
    ],
    chain: ['wgras', 'heuschrecke', 'spinne'],
    decomposers: ['regenwurm', 'pilze', 'bakterien'],
  },
};

export const speciesOf = (h: Habitat): SpeciesId[] => WEBS[h].rows.flat();
export const ALL_SPECIES: readonly SpeciesId[] = HABITATS.flatMap(speciesOf);
export const habitatOf = (s: SpeciesId): Habitat => HABITATS.find((h) => speciesOf(h).includes(s))!;

export const preyOf = (h: Habitat, s: SpeciesId): Link[] => WEBS[h].links.filter((l) => l.to === s);
export const eatersOf = (h: Habitat, s: SpeciesId): Link[] => WEBS[h].links.filter((l) => l.from === s);

/** Ernährungsstufe: 1 = Produzent, 2 = Konsument 1. Ordnung … */
export function level(h: Habitat, s: SpeciesId): number {
  const prey = preyOf(h, s);
  return prey.length ? 1 + Math.max(...prey.map((l) => level(h, l.from))) : 1;
}

/** Voreingestellte Art der Ansicht „Eine Art fehlt“ */
export const DEFAULT_GONE: Record<Habitat, SpeciesId> = { wald: 'blaumeise', see: 'rotauge', wiese: 'heuschrecke' };

/* ---------- Eine Art fehlt ---------- */

export type Tendency = 'mehr' | 'weniger' | 'unklar';

export interface Cause {
  /** Art, von der die Wirkung ausgeht */
  via: SpeciesId;
  /** `nahrung`: via wird von der Art gefressen; `fresser`: via frisst die Art */
  kind: 'nahrung' | 'fresser';
  /** Zustand von via */
  state: 'weg' | 'mehr' | 'weniger';
  dir: 1 | -1;
  /** nur schwache oder ausgeglichene Wirkung */
  weak: boolean;
  /** Ausweichnahrung bzw. weitere Fresser */
  other: SpeciesId[];
  rare: boolean;
}

export interface Effect {
  id: SpeciesId;
  tendency: Tendency;
  /** Schritt der Kette: 1 = direkt */
  step: number;
  causes: Cause[];
}

/**
 * Folgen, wenn `gone` fehlt. Schritt für Schritt entlang der Verbindungen:
 * Jede Art wird nur einmal (im nächsten Schritt) beurteilt.
 * - Fehlt eine Art und gibt es Ausweichnahrung bzw. weitere Fresser, ist die Folge unklar.
 * - Seltene Verbindungen wirken nur schwach.
 * - Indirekt: Mehr Nahrung oder weniger Nahrung wirkt nur klar, wenn es keine andere gibt.
 * - Widersprechen sich zwei klare Wirkungen, ist die Folge unklar.
 */
export function cascade(h: Habitat, gone: SpeciesId): Effect[] {
  const links = WEBS[h].links;
  const known = new Map<SpeciesId, Tendency | 'weg'>([[gone, 'weg']]);
  const out: Effect[] = [];
  let front: SpeciesId[] = [gone];
  for (let step = 1; front.length; step++) {
    const next = new Set<SpeciesId>();
    for (const l of links) {
      if (front.includes(l.from) && !known.has(l.to)) next.add(l.to);
      if (front.includes(l.to) && !known.has(l.from)) next.add(l.from);
    }
    const found: Effect[] = [];
    for (const id of speciesOf(h)) {
      if (!next.has(id)) continue;
      const causes: Cause[] = [];
      for (const l of links) {
        const kind = l.to === id ? 'nahrung' : l.from === id ? 'fresser' : null;
        if (!kind) continue;
        const via = kind === 'nahrung' ? l.from : l.to;
        if (!front.includes(via)) continue;
        const state = known.get(via)!;
        if (state === 'unklar') continue;
        const more = state === 'mehr';
        const dir: 1 | -1 = kind === 'nahrung' ? (more ? 1 : -1) : more ? -1 : 1;
        const others = (kind === 'nahrung' ? preyOf(h, id) : eatersOf(h, id))
          .filter((x) => !x.rare)
          .map((x) => (kind === 'nahrung' ? x.from : x.to))
          .filter((x) => x !== via && x !== gone);
        const other = others.filter((x) => (known.get(x) ?? 'unklar') === 'unklar');
        // ausgleichen können andere Verbindungen: beim Wegfall immer, sonst nur bei der Nahrung
        const buffered = other.length > 0 && (state === 'weg' || kind === 'nahrung');
        causes.push({ via, kind, state, dir, weak: !!l.rare || buffered, other, rare: !!l.rare });
      }
      if (!causes.length) continue;
      const strong = new Set(causes.filter((c) => !c.weak).map((c) => c.dir));
      const tendency: Tendency = strong.size === 1 ? (strong.has(1) ? 'mehr' : 'weniger') : 'unklar';
      found.push({ id, tendency, step, causes });
    }
    for (const e of found) known.set(e.id, e.tendency);
    out.push(...found);
    front = found.map((e) => e.id);
  }
  return out;
}

/** Die Art, über die eine Wirkung läuft (klare Ursache zuerst), bis zurück zur fehlenden Art */
export function trace(effects: readonly Effect[], id: SpeciesId): SpeciesId[] {
  const e = effects.find((x) => x.id === id);
  if (!e) return [id];
  const c = e.causes.find((x) => !x.weak) ?? e.causes[0]!;
  return [...trace(effects, c.via), id];
}

/* ---------- Pfeile knüpfen ---------- */

export type LinkVerdict = 'richtig' | 'falschherum' | 'nein';

export function judge(h: Habitat, from: SpeciesId, to: SpeciesId): LinkVerdict {
  const links = WEBS[h].links;
  if (links.some((l) => l.from === from && l.to === to)) return 'richtig';
  if (links.some((l) => l.from === to && l.to === from)) return 'falschherum';
  return 'nein';
}

export type Arrow = [SpeciesId, SpeciesId];

/** Pfeile aus dem Link-Text „0.2,1.3“ (Nummern der Arten im Lebensraum) */
export function parseArrows(h: Habitat, text: string): Arrow[] {
  const ids = speciesOf(h);
  const out: Arrow[] = [];
  for (const part of text.split(',')) {
    const m = /^(\d{1,2})\.(\d{1,2})$/.exec(part.trim());
    if (!m) continue;
    const a = ids[Number(m[1])];
    const b = ids[Number(m[2])];
    if (!a || !b || a === b || out.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) continue;
    out.push([a, b]);
  }
  return out;
}

export function formatArrows(h: Habitat, arrows: readonly Arrow[]): string {
  const ids = speciesOf(h);
  return arrows.map(([a, b]) => `${ids.indexOf(a)}.${ids.indexOf(b)}`).join(',');
}

/** neuer Pfeil; ein vorhandener Pfeil zwischen denselben Arten wird ersetzt */
export function addArrow(arrows: readonly Arrow[], from: SpeciesId, to: SpeciesId): Arrow[] {
  return [...arrows.filter(([a, b]) => !((a === from && b === to) || (a === to && b === from))), [from, to]];
}

export const rightArrows = (h: Habitat, arrows: readonly Arrow[]): number => arrows.filter(([a, b]) => judge(h, a, b) === 'richtig').length;

/** Stufe ist vollständig erkannt: alle Nahrungsverbindungen gezogen (Produzenten: eine eigene) */
export function complete(h: Habitat, s: SpeciesId, arrows: readonly Arrow[]): boolean {
  const need = preyOf(h, s);
  if (need.length) return need.every((l) => arrows.some(([a, b]) => a === l.from && b === s));
  return arrows.some(([a, b]) => a === s && judge(h, a, b) === 'richtig');
}

/* ---------- Nahrungskette legen ---------- */

/** feste Reihenfolge der Karten (nicht die Lösung) */
export const CARD_ORDER: Record<number, readonly number[]> = { 3: [2, 0, 1], 4: [2, 0, 3, 1] };

export const cards = (h: Habitat): SpeciesId[] => CARD_ORDER[WEBS[h].chain.length]!.map((i) => WEBS[h].chain[i]!);

/** Plätze aus dem Link-Text: eine Ziffer je Platz (Nummer der Karte ab 1, 0 = leer) */
export function parseChain(h: Habitat, text: string): (SpeciesId | null)[] {
  const c = cards(h);
  const used = new Set<SpeciesId>();
  return c.map((_, i) => {
    const s = c[Number(text[i] ?? '0') - 1];
    if (!s || used.has(s)) return null;
    used.add(s);
    return s;
  });
}

export function formatChain(h: Habitat, slots: readonly (SpeciesId | null)[]): string {
  const c = cards(h);
  return slots.every((s) => !s) ? '' : slots.map((s) => (s ? c.indexOf(s) + 1 : 0)).join('');
}

/** Art auf einen Platz legen; war sie schon irgendwo, tauschen die Plätze */
export function place(slots: readonly (SpeciesId | null)[], s: SpeciesId, at: number): (SpeciesId | null)[] {
  const out = [...slots];
  const old = out.indexOf(s);
  if (old >= 0) out[old] = out[at] ?? null;
  out[at] = s;
  return out;
}

export const chainSolved = (h: Habitat, slots: readonly (SpeciesId | null)[]): boolean => slots.every((s, i) => s === WEBS[h].chain[i]);

/** Lösung als Link-Text */
export const solvedChain = (h: Habitat): string => formatChain(h, WEBS[h].chain);
export const solvedArrows = (h: Habitat): string => formatArrows(h, WEBS[h].links.map((l) => [l.from, l.to]));

/* ---------- Energie ---------- */

export const ETA_MIN = 5;
export const ETA_MAX = 20;
export const ETA_DEFAULT = 10;
export const START_DEFAULT = 10_000;

/** Energie in den vier Stufen, in kJ; `eta` in Prozent */
export function energy(start: number, eta: number, levels = 4): number[] {
  return Array.from({ length: levels }, (_, i) => (start * eta ** i) / 100 ** i);
}

/** nicht in die nächste Stufe gelangt (Wärme, Kot, tote Reste) */
export const lost = (e: number, eta: number): number => e - (e * eta) / 100;

/* ---------- Pyramiden ---------- */

export type PyramidType = 'energie' | 'masse' | 'zahl';

export interface PyramidLevel {
  /** Namensschlüssel */
  name: string;
  value: number;
}

/** Beispielzahlen; `turned` = Beispiel, bei dem die Pyramide nicht nach oben schmaler wird */
export function pyramid(type: PyramidType, turned: boolean, start = START_DEFAULT, eta = ETA_DEFAULT): PyramidLevel[] {
  if (type === 'energie') return energy(start, eta).map((value, i) => ({ name: `tl${i + 1}`, value }));
  if (type === 'masse') {
    return turned
      ? [
          { name: 'pyAlgen', value: 4 },
          { name: 'pyZoo', value: 21 },
        ]
      : [
          { name: 'pyGras', value: 1000 },
          { name: 'pyMaus', value: 100 },
          { name: 'pyBussard', value: 10 },
        ];
  }
  return turned
    ? [
        { name: 'pyEiche', value: 1 },
        { name: 'pyRaupen', value: 10_000 },
        { name: 'pyMeisen', value: 40 },
        { name: 'pySperber', value: 1 },
      ]
    : [
        { name: 'pyHalme', value: 100_000 },
        { name: 'pyMaeuse', value: 200 },
        { name: 'pyBussarde', value: 1 },
      ];
}

/** Breite je Stufe im Verhältnis zur breitesten (0 … 1), genau proportional */
export function widths(levels: readonly PyramidLevel[]): number[] {
  const max = Math.max(...levels.map((l) => l.value));
  return levels.map((l) => l.value / max);
}
