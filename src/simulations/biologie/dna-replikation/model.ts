/**
 * DNA: Geometrie der Doppelhelix, Basenpaarung, Ablauf der Verdopplung,
 * Meselson-Stahl-Versuch und Größen. Reine Rechenlogik ohne Zeichnen.
 */
import { complementDna, hydrogenBonds, type DnaBase } from '../../../sim-core/bio';

/* ---------------- Doppelhelix ---------------- */

/** Abstand zweier Basenpaare entlang der Achse (nm) */
export const RISE_NM = 0.34;
/** Basenpaare je Windung (gerundet) */
export const BP_PER_TURN = 10;
/** Dicke der Doppelhelix (nm) */
export const DIAMETER_NM = 2;
/** Winkel zwischen den beiden Rückgraten in der Helix (Grad): schmale Seite = kleine Furche */
export const GROOVE_DEG = 140;

export type Strand = 'a' | 'b';

/**
 * Winkel eines Rückgrats um die Helixachse. `bp` = Platz entlang der Achse,
 * `windung` 0 (Leiter) bis 1 (Doppelhelix). Strang a läuft 5′→3′ in Richtung
 * wachsender `bp`, Strang b entgegengesetzt. Der Winkel wächst mit `bp`: Die
 * Helix ist rechtsgängig (im rechtshändigen Koordinatensystem von `helixPoint`).
 * Strang a liegt um den Furchenwinkel zurück: Dadurch sind die Phosphate, die sich
 * über die kleine Furche am nächsten stehen, wie in der B-DNA zum 3′-Ende versetzt.
 */
export function strandAngle(strand: Strand, bp: number, rot: number, windung: number): number {
  const delta = ((180 - (180 - GROOVE_DEG) * windung) * Math.PI) / 180;
  const twist = ((2 * Math.PI) / BP_PER_TURN) * windung;
  return twist * bp + rot + 1.5 * Math.PI + (strand === 'a' ? -delta / 2 : delta / 2);
}

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

/** Punkt auf einem Kreiszylinder um die z-Achse (rechtshändiges System) */
export function helixPoint(theta: number, z: number, radius: number): Point3 {
  return { x: radius * Math.cos(theta), y: radius * Math.sin(theta), z };
}

/** senkrecht: Achse zeigt nach oben; waagerecht: Achse zeigt nach rechts */
export type Orientation = 'vertical' | 'horizontal';

/**
 * Ansicht auf den Bildschirm: `x` nach rechts, `y` nach oben, `d` zum Betrachter.
 * Beide Fälle sind reine Drehungen (keine Spiegelung), der Drehsinn bleibt also erhalten.
 */
export function project(p: Point3, o: Orientation): { x: number; y: number; d: number } {
  return o === 'vertical' ? { x: p.x, y: p.z, d: -p.y } : { x: p.z, y: p.x, d: p.y };
}

/** Breite der beiden Furchen entlang der Achse (nm) bei der fertigen Helix */
export function grooveWidths(): { minor: number; major: number } {
  const pitch = BP_PER_TURN * RISE_NM;
  return { minor: (pitch * GROOVE_DEG) / 360, major: (pitch * (360 - GROOVE_DEG)) / 360 };
}

/** Windungen der DNA um einen Histonkern (Nukleosom, etwa 147 Basenpaare) */
export const WRAP_TURNS = 1.7;

/** Weg der DNA um den Histonkern (`t` 0–1, Achse z): linksgängig, anders als die Doppelhelix selbst. */
export function wrapPoint(t: number, radius: number, height: number): Point3 {
  return helixPoint(-t * WRAP_TURNS * 2 * Math.PI, (t - 0.5) * height, radius);
}

/* ---------------- Basenpaarung ---------------- */

export const MAX_SEQ = 12;

/** Eingabe auf A, C, G, T beschränken (mindestens 4, höchstens `MAX_SEQ` Basen) */
export function cleanSeq(raw: string): string {
  const s = raw.toUpperCase().replace(/[^ACGT]/g, '').slice(0, MAX_SEQ);
  return s.length >= 4 ? s : 'ATGCCGATT';
}

/** Gelegte Partnerbasen: je Platz die richtige Base oder `-` */
export function cleanPartner(seq: string, raw: string): string {
  const want = complementDna(seq);
  return [...want].map((b, i) => (raw[i] === b ? b : '-')).join('');
}

export function fits(template: DnaBase, partner: DnaBase): boolean {
  return complementDna(template) === partner;
}

/** Wasserstoffbrücken der vollständigen Doppelstrang-DNA zu `seq` */
export function bondCount(seq: string): number {
  const partner = complementDna(seq);
  let n = 0;
  for (let i = 0; i < seq.length; i++) n += hydrogenBonds(seq[i] as DnaBase, partner[i] as DnaBase);
  return n;
}

/** Basenanteile beider Stränge (Chargaff); `partner` darf Lücken `-` haben, dann zählen nur ganze Paare. */
export function baseShares(seq: string, partner = complementDna(seq)): Record<DnaBase, number> & { pairs: number } {
  const count = { A: 0, C: 0, G: 0, T: 0 };
  let pairs = 0;
  for (let i = 0; i < seq.length; i++) {
    const p = partner[i];
    if (!p || p === '-') continue;
    count[seq[i] as DnaBase]++;
    count[p as DnaBase]++;
    pairs++;
  }
  const f = pairs ? 1 / (2 * pairs) : 0;
  return { A: count.A * f, T: count.T * f, G: count.G * f, C: count.C * f, pairs };
}

/** Chargaff: aus dem Anteil von A folgen T, G und C (in Prozent) */
export function chargaff(a: number): { A: number; T: number; G: number; C: number } {
  return { A: a, T: a, G: 50 - a, C: 50 - a };
}

/* ---------------- Verdopplung ---------------- */

/**
 * Stark verkürzter Ausschnitt: 24 Basenpaare, die Gabel läuft von links nach rechts.
 * Oben der alte Strang 5′→3′ (Vorlage des Folgestrangs), unten 3′→5′ (Vorlage des
 * Leitstrangs). Zeit `tau` in Schritten; die Gabel rückt je Schritt um ein Paar vor.
 */
export const FORK_BP = 24;
export const FRAGMENT = 6;
export const PRIMER = 2;
export const TEMPLATE = 'ATGCCGATTACGGATCCATGGCTA';
const LAG_SPEED = 1.5;
/** Ende: Alles ist gebaut, ersetzt und verbunden. */
export const TAU_END = 33;
/** Zeitpunkt, an dem die Primer am Rand ersetzt werden (Nachbarabschnitte, nicht im Bild) */
const EDGE = 29.8;

export const fragments = FORK_BP / FRAGMENT;

export type NewStrand = 'lead' | 'lag';

export const forkAt = (tau: number): number => Math.min(FORK_BP, Math.max(0, tau));

export const fragmentOf = (i: number): number => Math.floor(i / FRAGMENT);

/** Platz im Fragment in Wuchsrichtung (0 = erstes Nukleotid, am Gabelende) */
const orderIn = (i: number): number => (fragmentOf(i) + 1) * FRAGMENT - 1 - i;

/** Zeitpunkt, zu dem das neue Nukleotid an Platz `i` angehängt wird */
export function addTime(s: NewStrand, i: number): number {
  return s === 'lead' ? i + 2 : (fragmentOf(i) + 1) * FRAGMENT + 1 + orderIn(i) / LAG_SPEED;
}

/** Ist das Nukleotid zuerst Teil eines RNA-Primers? */
export function isPrimerSite(s: NewStrand, i: number): boolean {
  return s === 'lead' ? i < PRIMER : orderIn(i) < PRIMER;
}

const fragmentDone = (k: number): number => addTime('lag', k * FRAGMENT);

/** Zeitpunkt, zu dem das RNA-Nukleotid durch DNA ersetzt wird */
export function replaceTime(s: NewStrand, i: number): number | null {
  if (!isPrimerSite(s, i)) return null;
  // Leitstrang: DNA wächst von links (Nachbarabschnitt) nach rechts hinein
  if (s === 'lead') return EDGE + 0.6 * i;
  const k = fragmentOf(i);
  // Folgestrang: Das nächste Fragment (rechts) wächst an seinem 3′-Ende nach links weiter.
  const start = k < fragments - 1 ? fragmentDone(k + 1) + 0.6 : EDGE;
  return start + 0.6 * orderIn(i);
}

export type NtState = 'none' | 'rna' | 'dna';

export function ntState(s: NewStrand, i: number, tau: number): NtState {
  if (tau < addTime(s, i)) return 'none';
  const r = replaceTime(s, i);
  return r !== null && tau < r ? 'rna' : 'dna';
}

export interface Nick {
  strand: NewStrand;
  /** Lücke im Rückgrat zwischen Platz `at − 1` und `at` */
  at: number;
  /** Zeitpunkt, zu dem die Ligase sie schließt */
  sealed: number;
}

/** Alle Stellen, die die Ligase verbinden muss: nach dem Ersetzen jedes Primers eine. */
export function nicks(): Nick[] {
  const out: Nick[] = [];
  out.push({ strand: 'lead', at: PRIMER, sealed: replaceTime('lead', PRIMER - 1)! + 0.8 });
  for (let k = 0; k < fragments; k++) {
    const b = (k + 1) * FRAGMENT;
    out.push({ strand: 'lag', at: b - PRIMER, sealed: replaceTime('lag', b - PRIMER)! + 0.8 });
  }
  return out;
}

/** Ist das Rückgrat des neuen Strangs zwischen Platz `b − 1` und `b` geschlossen? */
export function connected(s: NewStrand, b: number, tau: number): boolean {
  if (ntState(s, b - 1, tau) === 'none' || ntState(s, b, tau) === 'none') return false;
  const sealed = (at: number) => tau >= nicks().find((n) => n.strand === s && n.at === at)!.sealed;
  if (s === 'lead') {
    // der Einschnitt wandert mit der hineinwachsenden DNA von links nach rechts
    if (b <= PRIMER && ntState(s, b - 1, tau) === 'dna' && ntState(s, b, tau) === 'rna') return false;
    return b === PRIMER && ntState(s, b - 1, tau) === 'dna' ? sealed(b) : true;
  }
  const k = fragmentOf(b - 1);
  const border = (k + 1) * FRAGMENT;
  if (fragmentOf(b) !== k) {
    // Grenze zweier Fragmente: offen, solange der Primer links davon noch RNA ist
    return ntState(s, b - 1, tau) === 'dna' && k < fragments - 1 && ntState(s, b, tau) !== 'none';
  }
  // innerhalb eines Fragments: Einschnitt zwischen Rest-RNA und nachgewachsener DNA
  if (ntState(s, b - 1, tau) === 'rna' && ntState(s, b, tau) === 'dna' && replaceTime(s, b) !== null) return false;
  return b === border - PRIMER && ntState(s, b, tau) === 'dna' && replaceTime(s, b) !== null ? sealed(b) : true;
}

export type Enzyme = 'helicase' | 'primase' | 'polLead' | 'polLag' | 'polReplace' | 'ligase';

export interface Work {
  enzyme: Enzyme;
  strand: NewStrand | null;
  /** Platz (in Basenpaaren, auch dazwischen) */
  at: number;
}

/** Welche Enzyme arbeiten gerade und wo? */
export function working(tau: number): Work[] {
  const out: Work[] = [];
  if (tau > 0.2 && tau < FORK_BP) out.push({ enzyme: 'helicase', strand: null, at: forkAt(tau) });
  const lead = Math.min(FORK_BP - 1, Math.floor(tau - 2));
  if (tau >= 1 && tau < addTime('lead', PRIMER - 1)) out.push({ enzyme: 'primase', strand: 'lead', at: Math.max(0, tau - 2) });
  else if (tau >= addTime('lead', PRIMER - 1) && tau < addTime('lead', FORK_BP - 1) + 0.5) out.push({ enzyme: 'polLead', strand: 'lead', at: Math.max(0, lead) });
  for (let k = 0; k < fragments; k++) {
    const first = (k + 1) * FRAGMENT - 1;
    const t0 = addTime('lag', first);
    if (tau < t0 - 0.7 || tau >= fragmentDone(k) + 0.3) continue;
    const j = Math.min(FRAGMENT - 1, Math.max(0, Math.floor((tau - t0) * LAG_SPEED)));
    out.push({ enzyme: j < PRIMER && tau < addTime('lag', first - PRIMER) ? 'primase' : 'polLag', strand: 'lag', at: first - j });
  }
  for (const s of ['lead', 'lag'] as const) {
    for (let i = 0; i < FORK_BP; i++) {
      const r = replaceTime(s, i);
      if (r !== null && tau >= r - 0.5 && tau < r + 0.1) out.push({ enzyme: 'polReplace', strand: s, at: i });
    }
  }
  for (const n of nicks()) if (tau >= n.sealed - 0.5 && tau < n.sealed + 0.3) out.push({ enzyme: 'ligase', strand: n.strand, at: n.at - 0.5 });
  return out;
}

/** Fortschritt 0–100 → Verdopplungszeit und Aufwickeln (0–1) am Schluss */
export function kopieTime(t: number): { tau: number; wind: number } {
  const p = Math.min(100, Math.max(0, t));
  return { tau: (Math.min(p, 84) / 84) * TAU_END, wind: Math.max(0, (p - 85) / 15) };
}

export type Phase = 'start' | 'trennen' | 'anlagern' | 'verbinden' | 'fertig';

export function phaseOf(t: number): Phase {
  const { tau } = kopieTime(t);
  if (tau <= 0) return 'start';
  if (tau < 3) return 'trennen';
  if (tau < addTime('lag', (fragments - 1) * FRAGMENT)) return 'anlagern';
  return tau < TAU_END ? 'verbinden' : 'fertig';
}

/* ---------------- Meselson und Stahl ---------------- */

export type CopyModel = 'semi' | 'kons' | 'disp';

/** Ein Doppelstrang: Anteil von ¹⁵N (schwer) je Strang, 0–1 */
export type Duplex = readonly [number, number];

/** Alle Moleküle nach `g` Verdopplungen in ¹⁴N, ausgehend von einem ganz schweren. */
export function molecules(model: CopyModel, g: number): Duplex[] {
  let list: Duplex[] = [[1, 1]];
  for (let i = 0; i < g; i++) {
    list = list.flatMap(([a, b]): Duplex[] => {
      if (model === 'semi') return [[a, 0], [0, b]];
      if (model === 'kons') return [[a, b], [0, 0]];
      const half = (a + b) / 4;
      return [[half, half], [half, half]];
    });
  }
  return list;
}

export interface Band {
  /** Anteil ¹⁵N im Molekül: 1 schwer, 0,5 mittel (Hybrid), 0 leicht */
  heavy: number;
  /** Anteil aller Moleküle in dieser Bande */
  share: number;
}

/** Banden im Zentrifugenröhrchen, von schwer nach leicht */
export function bands(model: CopyModel, g: number): Band[] {
  const list = molecules(model, g);
  const map = new Map<number, number>();
  for (const [a, b] of list) {
    const h = (a + b) / 2;
    map.set(h, (map.get(h) ?? 0) + 1 / list.length);
  }
  return [...map].sort((x, y) => y[0] - x[0]).map(([heavy, share]) => ({ heavy, share }));
}

/** Dichte in Caesiumchlorid (g/cm³): ¹⁴N-DNA etwa 1,710, ¹⁵N-DNA etwa 1,724 */
export const density = (heavy: number): number => 1.71 + 0.014 * heavy;

/* ---------------- Größen ---------------- */

export const lengthM = (bp: number): number => bp * RISE_NM * 1e-9;

/** Dauer, wenn alle Startstellen gleichzeitig beginnen; je Startstelle zwei Gabeln. */
export const replicationSeconds = (bp: number, origins: number, speed: number): number => bp / (2 * origins * speed);

export interface Organism {
  /** Basenpaare, die bei einer Teilung verdoppelt werden */
  bp: number;
  /** Basenpaare je Sekunde und Gabel (Richtwert) */
  speed: number;
}

export const ECOLI: Organism = { bp: 4.6e6, speed: 1000 };
/** diploide menschliche Zelle */
export const HUMAN: Organism = { bp: 6.4e9, speed: 30 };
export const HUMAN_HAPLOID_BP = 3.2e9;
/** Durchmesser eines Zellkerns (µm, Richtwert) */
export const NUCLEUS_UM = 6;
