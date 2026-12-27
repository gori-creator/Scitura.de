import { level } from '../src/simulations/biologie/dna-replikation/scene-meselson';
import { describe, expect, it } from 'vitest';
import { complementDna, hydrogenBonds, reverseComplement } from '../src/sim-core/bio';
import {
  addTime,
  bands,
  baseShares,
  bondCount,
  BP_PER_TURN,
  chargaff,
  cleanPartner,
  cleanSeq,
  connected,
  ECOLI,
  fits,
  FORK_BP,
  forkAt,
  FRAGMENT,
  fragmentOf,
  fragments,
  grooveWidths,
  helixPoint,
  HUMAN,
  HUMAN_HAPLOID_BP,
  isPrimerSite,
  kopieTime,
  lengthM,
  molecules,
  nicks,
  ntState,
  phaseOf,
  PRIMER,
  project,
  replaceTime,
  replicationSeconds,
  RISE_NM,
  strandAngle,
  TAU_END,
  TEMPLATE,
  working,
  wrapPoint,
  type NewStrand,
  type Orientation,
  type Point3,
  type Strand,
} from '../src/simulations/biologie/dna-replikation/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/biologie/dna-replikation/tasks';

const sub = (a: Point3, b: Point3): Point3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
/** Vorzeichen der Windung (Torsion) einer Raumkurve im rechtshändigen System: > 0 rechtsgängig */
function handedness(curve: (t: number) => Point3): number {
  const p = [0, 0.5, 1, 1.5].map(curve);
  const a = sub(p[1]!, p[0]!);
  const b = sub(p[2]!, p[0]!);
  const c = sub(p[3]!, p[0]!);
  return Math.sign((a.y * b.z - a.z * b.y) * c.x + (a.z * b.x - a.x * b.z) * c.y + (a.x * b.y - a.y * b.x) * c.z);
}
const backbone = (s: Strand, rot = 0) => (bp: number) => helixPoint(strandAngle(s, bp, rot, 1), bp * RISE_NM, 1);
const onScreen = (s: Strand, o: Orientation, rot: number) => (bp: number) => {
  const q = project(backbone(s, rot)(bp), o);
  return { x: q.x, y: q.y, z: q.d };
};

it('Meselson und Stahl: die schwere Bande liegt im Röhrchen unten', () => {
  // Anteil der Höhe von oben gemessen
  expect(level(1)).toBeGreaterThan(level(0.5));
  expect(level(0.5)).toBeGreaterThan(level(0));
});

describe('DNA: Doppelhelix', () => {
  it('ist rechtsgängig: beide Stränge, auch nach dem Drehen und in beiden Bildlagen', () => {
    for (const s of ['a', 'b'] as const) {
      expect(handedness(backbone(s))).toBe(1);
      for (const o of ['vertical', 'horizontal'] as const) for (const rot of [0, 1, 2.5, 4, 5.5]) expect(handedness(onScreen(s, o, rot))).toBe(1);
    }
  });
  it('vorn steigen die Stränge nach rechts an (senkrechte Achse)', () => {
    let front = 0;
    for (let bp = 0; bp < 30; bp += 0.1) {
      const a = onScreen('a', 'vertical', 0)(bp);
      const b = onScreen('a', 'vertical', 0)(bp + 0.05);
      if (a.z < 0.9) continue;
      front++;
      expect((b.y - a.y) / (b.x - a.x)).toBeGreaterThan(0);
    }
    expect(front).toBeGreaterThan(0);
  });
  it('etwa 10 Basenpaare je Windung, 2 nm dick', () => {
    for (const s of ['a', 'b'] as const) {
      const p = backbone(s)(0);
      const q = backbone(s)(BP_PER_TURN);
      expect(q.x).toBeCloseTo(p.x, 10);
      expect(q.y).toBeCloseTo(p.y, 10);
      expect(q.z - p.z).toBeCloseTo(3.4, 10);
      expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 10);
    }
  });
  it('große und kleine Furche sind deutlich verschieden', () => {
    const { minor, major } = grooveWidths();
    expect(minor + major).toBeCloseTo(3.4, 10);
    expect(major / minor).toBeGreaterThan(1.4);
  });
  it('über die kleine Furche stehen sich die 3′-wärts versetzten Phosphate am nächsten (B-DNA)', () => {
    // Strang a läuft 5′→3′ mit wachsendem Platz, Strang b umgekehrt
    const dist = (shift: number) => {
      const p = backbone('a')(shift);
      const q = backbone('b')(-shift);
      return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
    };
    let best = 0;
    for (let s = -2.5; s <= 2.5; s += 0.1) if (dist(s) < dist(best)) best = s;
    expect(best).toBeGreaterThan(0.5);
    expect(dist(best)).toBeLessThan(dist(0));
    expect(dist(-1)).toBeGreaterThan(dist(0));
  });
  it('entwunden liegt eine flache Leiter: Rückgrate gegenüber', () => {
    for (const bp of [0, 3, 9]) {
      const a = helixPoint(strandAngle('a', bp, 0, 0), 0, 1);
      const b = helixPoint(strandAngle('b', bp, 0, 0), 0, 1);
      expect([a.x, a.y, b.x, b.y].map((x) => Math.round(x * 1000) / 1000 + 0)).toEqual([-1, 0, 1, 0]);
    }
  });
  it('die DNA liegt linksgängig um den Histonkern', () => {
    expect(handedness((t) => wrapPoint(t * 0.2, 1, 1))).toBe(-1);
  });
});

describe('DNA: Basenpaarung', () => {
  it('Prüfwerte', () => {
    expect(complementDna('ATGCCGATT')).toBe('TACGGCTAA');
    expect(reverseComplement('ATGCCGATT')).toBe('AATCGGCAT');
    expect(bondCount('ATGCCGATT')).toBe(22);
    expect(chargaff(30)).toEqual({ A: 30, T: 30, G: 20, C: 20 });
    expect(hydrogenBonds('A', 'T')).toBe(2);
    expect(hydrogenBonds('G', 'C')).toBe(3);
  });
  it('nur A–T und G–C passen', () => {
    for (const a of ['A', 'C', 'G', 'T'] as const) {
      const good = (['A', 'C', 'G', 'T'] as const).filter((b) => fits(a, b));
      expect(good).toEqual([complementDna(a)]);
    }
  });
  it('Anteile und Eingaben', () => {
    const s = baseShares('ATGCCGATT');
    expect(s.A).toBeCloseTo(s.T, 10);
    expect(s.G).toBeCloseTo(s.C, 10);
    expect(s.A + s.T + s.G + s.C).toBeCloseTo(1, 10);
    expect(baseShares('ATGC', 'T---').pairs).toBe(1);
    expect(cleanSeq('atg c-x')).toBe('ATGC');
    expect(cleanSeq('a')).toBe('ATGCCGATT');
    expect(cleanPartner('ATGC', 'TTC')).toBe('T-C-');
  });
});

/** Zeitschritte der Verdopplung */
const TIMES = Array.from({ length: Math.round(TAU_END * 20) + 1 }, (_, i) => i / 20);
const present = (s: NewStrand, tau: number) => Array.from({ length: FORK_BP }, (_, i) => i).filter((i) => ntState(s, i, tau) !== 'none');

describe('DNA: Verdopplung', () => {
  it('Nukleotide lagern sich nur an getrennte Vorlagen an', () => {
    for (const s of ['lead', 'lag'] as const) for (let i = 0; i < FORK_BP; i++) expect(forkAt(addTime(s, i))).toBeGreaterThanOrEqual(i + 1);
  });
  // Die Vorlage des Leitstrangs läuft 3′→5′ nach rechts: Der neue Strang wächst also nach rechts (5′→3′), zur Gabel hin.
  it('Leitstrang wächst zur Gabel hin und ohne Lücken am 3′-Ende', () => {
    for (let i = 1; i < FORK_BP; i++) expect(addTime('lead', i)).toBeGreaterThan(addTime('lead', i - 1));
    for (const tau of TIMES) {
      const p = present('lead', tau);
      expect(p).toEqual(p.map((_, k) => k));
    }
  });
  it('Okazaki-Fragmente wachsen von der Gabel weg, jedes am 3′-Ende', () => {
    for (let k = 0; k < fragments; k++) {
      for (let i = k * FRAGMENT; i < (k + 1) * FRAGMENT - 1; i++) expect(addTime('lag', i)).toBeGreaterThan(addTime('lag', i + 1));
      // das erste Nukleotid liegt am Gabelende und ist Teil eines Primers
      expect(isPrimerSite('lag', (k + 1) * FRAGMENT - 1)).toBe(true);
      expect(isPrimerSite('lag', k * FRAGMENT)).toBe(false);
    }
    // spätere Fragmente liegen näher an der weiterlaufenden Gabel
    for (let k = 1; k < fragments; k++) expect(addTime('lag', (k + 1) * FRAGMENT - 1)).toBeGreaterThan(addTime('lag', k * FRAGMENT - 1));
    expect(fragmentOf(FRAGMENT)).toBe(1);
  });
  it('Primer aus RNA werden durch DNA ersetzt, hineinwachsend am 3′-Ende', () => {
    for (const s of ['lead', 'lag'] as const) {
      const sites = Array.from({ length: FORK_BP }, (_, i) => i).filter((i) => isPrimerSite(s, i));
      expect(sites.length).toBe(PRIMER * (s === 'lead' ? 1 : fragments));
      for (const i of sites) {
        expect(ntState(s, i, addTime(s, i))).toBe('rna');
        expect(replaceTime(s, i)!).toBeGreaterThan(addTime(s, i));
        expect(ntState(s, i, TAU_END)).toBe('dna');
      }
    }
    // Folgestrang: ersetzt wird von rechts nach links, Leitstrang von links nach rechts
    expect(replaceTime('lag', 4)!).toBeGreaterThan(replaceTime('lag', 5)!);
    expect(replaceTime('lead', 1)!).toBeGreaterThan(replaceTime('lead', 0)!);
    // das nächste Fragment ist fertig, bevor es in den Primer hineinwächst
    expect(replaceTime('lag', 5)!).toBeGreaterThan(addTime('lag', FRAGMENT));
  });
  it('Ligase verbindet: am Anfang offen, am Ende ein durchgehender Strang', () => {
    for (const n of nicks()) {
      expect(connected(n.strand, n.at, n.sealed - 0.1)).toBe(false);
      expect(connected(n.strand, n.at, n.sealed)).toBe(true);
      expect(n.sealed).toBeLessThanOrEqual(TAU_END);
    }
    for (const s of ['lead', 'lag'] as const) {
      expect(present(s, TAU_END).length).toBe(FORK_BP);
      for (let b = 1; b < FORK_BP; b++) expect(connected(s, b, TAU_END)).toBe(true);
    }
  });
  it('Enzyme arbeiten in sinnvoller Reihenfolge', () => {
    const seen = new Set<string>();
    for (const tau of TIMES) for (const w of working(tau)) seen.add(w.enzyme);
    expect([...seen].sort()).toEqual(['helicase', 'ligase', 'polLag', 'polLead', 'polReplace', 'primase']);
    expect(working(0)).toEqual([]);
    expect(working(TAU_END).length).toBe(0);
  });
  it('Fortschritt und Phasen', () => {
    expect(kopieTime(0)).toEqual({ tau: 0, wind: 0 });
    expect(kopieTime(100)).toEqual({ tau: TAU_END, wind: 1 });
    expect(phaseOf(0)).toBe('start');
    expect(phaseOf(40)).toBe('anlagern');
    expect(phaseOf(100)).toBe('fertig');
    expect(TEMPLATE.length).toBe(FORK_BP);
    expect(TEMPLATE.startsWith('ATGCCGATT')).toBe(true);
  });
});

describe('DNA: Meselson und Stahl', () => {
  it('semikonservativ: Hybrid 2/2^g, Rest leicht', () => {
    expect(bands('semi', 0)).toEqual([{ heavy: 1, share: 1 }]);
    expect(bands('semi', 1)).toEqual([{ heavy: 0.5, share: 1 }]);
    for (const [g, hybrid] of [[2, 0.5], [3, 0.25], [4, 0.125]] as const) {
      expect(bands('semi', g)).toEqual([{ heavy: 0.5, share: hybrid }, { heavy: 0, share: 1 - hybrid }]);
    }
  });
  it('konservativ: schwer 1/2^g, Rest leicht, nie Hybrid', () => {
    for (let g = 1; g <= 4; g++) expect(bands('kons', g)).toEqual([{ heavy: 1, share: 1 / 2 ** g }, { heavy: 0, share: 1 - 1 / 2 ** g }]);
  });
  it('dispersiv: eine Bande, die nach oben wandert', () => {
    for (let g = 0; g <= 4; g++) expect(bands('disp', g)).toEqual([{ heavy: 1 / 2 ** g, share: 1 }]);
  });
  it('jedes Tochtermolekül hat genau einen Strang vom Elternmolekül', () => {
    for (let g = 1; g <= 4; g++) {
      const before = molecules('semi', g - 1);
      const after = molecules('semi', g);
      before.forEach(([a, b], i) => {
        // Tochter 1 behält Strang a, Tochter 2 Strang b; der andere ist neu (leicht)
        expect(after[2 * i]).toEqual([a, 0]);
        expect(after[2 * i + 1]).toEqual([0, b]);
      });
      // die zwei ursprünglichen schweren Stränge bleiben erhalten
      expect(after.flat().filter((x) => x === 1).length).toBe(2);
    }
  });
});

describe('DNA: Größen', () => {
  it('Länge', () => {
    expect(lengthM(HUMAN_HAPLOID_BP)).toBeCloseTo(1.09, 2);
    expect(lengthM(HUMAN.bp)).toBeCloseTo(2.18, 2);
  });
  it('E. coli: etwa 38 Minuten', () => {
    expect(replicationSeconds(ECOLI.bp, 1, ECOLI.speed)).toBe(2300);
  });
});

describe('DNA: Aufgaben', () => {
  it('Zahlen ab 1000 mit Tausendertrennung', () => {
    const t = { level: 'advanced' as const, question: { de: '', en: '' }, answer: 2300, tolerance: 0, solution: { de: '', en: '' } };
    for (const raw of ['2300', '2.300', '2 300']) expect(checkTask(t, raw), raw).toBe('ok');
  });
  it('jede Art ist lösbar, zwei Niveaus, gleiche Nummer gleiche Aufgabe', () => {
    const levels = new Set<string>();
    for (let n = 1; n <= TASK_COUNT * 6; n++) {
      const t = makeTask(n);
      levels.add(t.level);
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      expect(t).toEqual(makeTask(n));
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${n}`).toBe(t.options.length);
      expect(checkTask(t, '')).toBe('invalid');
    }
    expect(TASK_COUNT).toBeGreaterThanOrEqual(10);
    expect([...levels].sort()).toEqual(['advanced', 'basic']);
  });
});
