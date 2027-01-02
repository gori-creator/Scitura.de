import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import {
  afterAffected, ANCHORS, binomial, CASES, CASES_K, chromosomes, conflict, distribution, drawFamilies, explain, FAMILIES, KARYOTYPE, marriedIn, MODES,
  pAffected, per1000, possibleModes, PUZZLES, solve, square, xChildren, childGenotypes, type Geno, type Mode, type Pedigree, type Person,
} from '../src/simulations/biologie/humangenetik/model';
import { genoText, whyText } from '../src/simulations/biologie/humangenetik/names';
import { KINDS, makeTask } from '../src/simulations/biologie/humangenetik/tasks';

/** unabhängige Gegenprobe: alle Genotypkombinationen ohne Rückverfolgung durchprobieren */
function brute(ped: Pedigree, mode: Mode, rare = false): boolean {
  const all = (p: Person) => (mode.startsWith('x') && p.sex === 'm' ? ['A', 'a'] : ['AA', 'Aa', 'aa']);
  const dom = mode.endsWith('d');
  const recurse = (i: number, g: Map<number, string>): boolean => {
    if (i === ped.length)
      return ped.every((p) => {
        const geno = g.get(p.id)!;
        if ((dom ? geno.includes('A') : !geno.includes('A')) !== p.aff) return false;
        if (rare && marriedIn(p) && !p.aff && geno.includes(dom ? 'A' : 'a')) return false;
        if (!p.parents) return true;
        const [a, b] = p.parents.map((id) => ped.find((q) => q.id === id)!) as [Person, Person];
        const [fa, mo] = a.sex === 'm' ? [a, b] : [b, a];
        return childGenotypes(g.get(fa.id)!, g.get(mo.id)!, p.sex, mode).includes(geno);
      });
    return all(ped[i]!).some((x) => recurse(i + 1, new Map(g).set(ped[i]!.id, x)));
  };
  return recurse(0, new Map());
}

const everyPedigree = [...CASES, ...FAMILIES.map((f) => f.ped), ...PUZZLES.map((p) => p.ped)];

describe('humangenetik: Erbgänge', () => {
  it('Einsetzen aller Genotypen stimmt mit der Gegenprobe überein', () => {
    for (const ped of CASES) for (const m of MODES) for (const rare of [false, true]) expect(solve(ped, m, { rare }) !== null).toBe(brute(ped, m, rare));
  });
  it('X-Vererbung bei Männern: nur ein Allel, Söhne bekommen ihr X von der Mutter', () => {
    expect(childGenotypes('a', 'AA', 'm', 'xr')).toEqual(['A']);
    expect(childGenotypes('A', 'Aa', 'f', 'xr').sort()).toEqual(['AA', 'Aa']);
    expect(childGenotypes('a', 'Aa', 'm', 'xr').sort()).toEqual(['A', 'a']);
  });
  it('die Beispiele liefern die beschriebenen Erbgänge', () => {
    expect(CASES.map((c) => possibleModes(c))).toEqual([['ar'], ['ad'], ['ar', 'xr'], ['ad', 'ar', 'xd'], MODES, ['ar', 'xr']]);
    expect(possibleModes(CASES[0]!, true)).toEqual(['ar']);
    expect(possibleModes(CASES[2]!, true)).toEqual(['xr']);
    for (const ped of CASES) for (const rare of [false, true]) expect(possibleModes(ped, rare).length).toBeGreaterThan(0);
    for (const f of FAMILIES) expect(solve(f.ped, f.mode)).not.toBeNull();
  });
  it('ohne Zusatzangabe ist ein X-chromosomaler Erbgang nie eindeutig (alle Stammbäume dieser Form)', () => {
    // 3, 4, 6, 7, 8: Geschlecht und Merkmal aller Personen frei
    const kid = (id: number, bits: number, n: number) => ({ ...FAMILIES[0]!.ped[id - 1]!, sex: ((bits >> n) & 1 ? 'm' : 'f') as 'm' | 'f' });
    const base = FAMILIES[0]!.ped;
    for (let sexBits = 0; sexBits < 16; sexBits++)
      for (let affBits = 0; affBits < 128; affBits++) {
        const ped = base.slice(0, 7).map((p, i) => {
          const s = p.id === 3 ? kid(3, sexBits, 0).sex : p.id === 4 ? kid(4, sexBits, 1).sex : p.id === 5 ? (kid(4, sexBits, 1).sex === 'm' ? 'f' : 'm') : p.id === 6 ? kid(6, sexBits, 2).sex : p.id === 7 ? kid(7, sexBits, 3).sex : p.sex;
          return { ...p, sex: s as 'm' | 'f', aff: !!((affBits >> i) & 1) };
        });
        if (solve(ped, 'xr')) expect(solve(ped, 'ar')).not.toBeNull();
        if (solve(ped, 'xd')) expect(solve(ped, 'ad')).not.toBeNull();
        // mit „selten“ bleibt X-dominant immer auch autosomal-dominant
        if (solve(ped, 'xd', { rare: true })) expect(solve(ped, 'ad', { rare: true })).not.toBeNull();
      }
  });
  it('alle Aufgabenstammbäume haben genau eine Lösung', () => {
    for (const p of PUZZLES) {
      expect(possibleModes(p.ped, p.rare)).toEqual([p.mode]);
      expect(brute(p.ped, p.mode, p.rare)).toBe(true);
      for (const m of MODES) if (m !== p.mode) expect(brute(p.ped, m, p.rare)).toBe(false);
    }
    expect(PUZZLES.filter((p) => !p.rare && p.mode === 'ar').length).toBeGreaterThan(3);
    expect(PUZZLES.filter((p) => p.rare && p.mode === 'xr').length).toBeGreaterThan(3);
  });
  it('Widerspruchsstelle ist minimal und begründet', () => {
    for (const ped of everyPedigree)
      for (const m of MODES)
        for (const rare of [false, true]) {
          const c = conflict(ped, m, rare);
          expect(c.length === 0).toBe(solve(ped, m, { rare }) !== null);
          if (!c.length) continue;
          const known = new Set(c);
          expect(solve(ped, m, { rare, known })).toBeNull();
          for (const id of c) expect(solve(ped, m, { rare, known: new Set(c.filter((x) => x !== id)) })).not.toBeNull();
          const e = explain(ped, m, rare)!;
          expect(whyText(e.why, ped, 'de').length).toBeGreaterThan(20);
          expect(whyText(e.why, ped, 'en').length).toBeGreaterThan(20);
        }
  });
  it('Regeln aus dem Steckbrief', () => {
    expect(explain(CASES[0]!, 'ad')!.why.key).toBe('domNeu');
    expect(explain(CASES[0]!, 'xr')!.why.key).toBe('xrTochter');
    expect(explain(CASES[1]!, 'ar')!.why.key).toBe('rezFrei');
  });
  it('Genotypen: offene Fälle als „A?“', () => {
    expect(genoText(new Set(['AA', 'Aa']), 'ar', 'f')).toBe('A?');
    expect(genoText(new Set(['A']), 'xr', 'm')).toBe('XᴬY');
    expect(genoText(new Set(['Aa']), 'xr', 'f')).toBe('XᴬXᵃ');
  });
});

describe('humangenetik: Zufall, X, Karyogramm, Alter', () => {
  it('Rechenprobe: vier Kinder mit p = 0,25', () => {
    const want = [31.6, 42.2, 21.1, 4.7, 0.4];
    want.forEach((w, k) => expect(binomial(4, k, 0.25) * 100).toBeCloseTo(w, 1));
    expect(pAffected('Aa', 'Aa')).toBe(0.25);
    expect(square('Aa', 'aa').flat().sort()).toEqual(['Aa', 'Aa', 'aa', 'aa']);
  });
  it('ausgeloste Familien nähern sich der Rechnung, bleiben beim Vergrößern gleich, jedes Kind neu', () => {
    const big = drawFamilies('Aa', 'Aa', 1000, 1);
    expect(drawFamilies('Aa', 'Aa', 20, 1)).toEqual(big.slice(0, 20));
    const d = distribution(big);
    for (let k = 0; k < 5; k++) expect(Math.abs(d[k]! / 1000 - binomial(4, k, 0.25))).toBeLessThan(0.05);
    const a = afterAffected(big);
    expect(Math.abs(a.hits / a.of - 0.25)).toBeLessThan(0.08);
    expect(distribution(drawFamilies('AA', 'aa', 50, 2))[0]).toBe(50);
  });
  it('X: betroffene Töchter nur mit betroffenem Vater', () => {
    for (const mother of ['AA', 'Aa', 'aa'] as Geno[]) {
      expect(xChildren('A', mother).filter((c) => c.sex === 'f' && c.aff)).toEqual([]);
      expect(xChildren('A', mother).filter((c) => c.sex === 'm' && c.aff).length).toBe(mother.split('a').length - 1);
    }
    expect(xChildren('a', 'Aa').filter((c) => c.aff).length).toBe(2);
  });
  it('Karyotypen stimmen mit der Zahl der Chromosomen überein', () => {
    for (const f of CASES_K) expect(chromosomes(f).length).toBe(Number(KARYOTYPE[f].split(',')[0]));
    expect(chromosomes('xx21').filter((c) => c === 21).length).toBe(3);
  });
  it('Alterskurve geht durch die Stützwerte und steigt', () => {
    for (const [age, n] of ANCHORS) expect(per1000(age)).toBeCloseTo(1000 / n, 6);
    for (let a = 21; a <= 45; a++) expect(per1000(a)).toBeGreaterThan(per1000(a - 1));
  });
});

describe('humangenetik: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(/[,.]/, '.')).sort();
  it('sieben Arten je Niveau, eindeutig, richtig und in beiden Sprachen gleich', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 280; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        if (t.kind !== 'alter') expect(nums(t.question.en)).toEqual(nums(t.question.de));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(t.choices.length).toBeGreaterThanOrEqual(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(Math.round(t.answer * 10) / 10).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer + 7))).toBe(false);
        }
        const d = t.data as Record<string, number | string>;
        if (t.kind === 'erbgang' || t.kind === 'erbgangx') {
          const p = PUZZLES[d.puzzle as number]!;
          expect(possibleModes(p.ped, d.rare === 1)).toEqual([p.mode]);
        }
        if (t.kind === 'genotyp') {
          const p = PUZZLES[d.puzzle as number]!;
          const set = solve(p.ped, p.mode)!.get(d.person as number)!;
          expect(genoText(set, p.mode, p.ped[(d.person as number) - 1]!.sex)).toBe(d.right);
        }
      }
  });
});
