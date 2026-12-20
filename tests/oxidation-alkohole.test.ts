import { describe, expect, it } from 'vitest';
import { ALCOHOLS, COMPOUNDS, OX_SLOWMO, OX_TIMELINE, oxTimeScale, TASK_KINDS, checkTask, countAtoms, hCounts, makeTask, oxAt, oxPhaseIndex, oxPhases, oxStepInfo, oxTotal, oxWin, oxidationNumber, productAt, roman, testResult, zigzagAtoms, type OxKind } from '../src/simulations/chemie/oxidation-alkohole/model';

const C = COMPOUNDS;

describe('Oxidation von Alkoholen', () => {
  it('Summenformeln stimmen', () => {
    expect(countAtoms(C.ethanol!)).toEqual({ C: 2, H: 6, O: 1 });
    expect(countAtoms(C.ethanal!)).toEqual({ C: 2, H: 4, O: 1 });
    expect(countAtoms(C.ethansaeure!)).toEqual({ C: 2, H: 4, O: 2 });
    expect(countAtoms(C.propanon!)).toEqual({ C: 3, H: 6, O: 1 });
    expect(countAtoms(C.tbutanol!)).toEqual({ C: 4, H: 10, O: 1 });
    expect(countAtoms(C.methanal!)).toEqual({ C: 1, H: 2, O: 1 });
    expect(countAtoms(C.methansaeure!)).toEqual({ C: 1, H: 2, O: 2 });
  });

  it('feste H-Richtungen passen zur H-Zahl', () => {
    for (const c of Object.values(C)) {
      const h = hCounts(c);
      c.atoms.forEach((a, i) => {
        if (a[3]) expect(a[3].length, `${c.id} Atom ${i}`).toBe(h[i]);
      });
    }
  });

  it('Oxidationszahlen des funktionellen C-Atoms', () => {
    const ox = (id: string) => oxidationNumber(C[id]!, C[id]!.fc);
    expect([ox('methanol'), ox('methanal'), ox('methansaeure')]).toEqual([-2, 0, 2]);
    expect([ox('ethanol'), ox('ethanal'), ox('ethansaeure')]).toEqual([-1, 1, 3]);
    expect([ox('propan2ol'), ox('propanon')]).toEqual([0, 2]);
    expect(ox('tbutanol')).toBe(1);
    expect(roman(-1)).toBe('−I');
    expect(roman(3)).toBe('+III');
  });

  it('Produkte: primär → Aldehyd → Säure, sekundär → Keton, tertiär → nichts', () => {
    expect(productAt('ethanol', 1).compound.id).toBe('ethanal');
    expect(productAt('ethanol', 2).compound.id).toBe('ethansaeure');
    expect(productAt('propan2ol', 1).compound.id).toBe('propanon');
    expect(productAt('propan2ol', 2)).toMatchObject({ reacted: false });
    expect(productAt('tbutanol', 1)).toMatchObject({ reacted: false });
    expect(productAt('tbutanol', 1).compound.id).toBe('tbutanol');
  });

  it('Nachweise: nur Aldehyde, Fehling und Tollens erst warm', () => {
    expect(testResult('fehling', 'ethanal', false)).toBe('warten');
    expect(testResult('fehling', 'ethanal', true)).toBe('positiv');
    expect(testResult('tollens', 'propanon', true)).toBe('negativ');
    expect(testResult('schiff', 'propanal', false)).toBe('positiv');
  });

  it('Aufgaben haben eine gültige Lösung', () => {
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const kind of TASK_KINDS) {
      for (let k = 0; k < 20; k++) {
        const t = makeTask(kind, r);
        if (t.choices) {
          expect(t.answer).toBeGreaterThanOrEqual(1);
          expect(t.answer).toBeLessThanOrEqual(t.choices.length);
          expect(new Set(t.choices.map((c) => c.de)).size, kind).toBe(t.choices.length);
        }
        expect(checkTask(t, String(t.answer).replace('-', '−'))).toBe(true);
      }
    }
  });
});

describe('Skelettformel als Zickzack', () => {
  it('alle Bindungen gleich lang, Ketten-Winkel 120°, keine geraden C-C-C-Linien', () => {
    for (const c of Object.values(COMPOUNDS)) {
      const a = zigzagAtoms(c);
      for (const [i, j] of c.bonds) {
        const d = Math.hypot(a[i]![1] - a[j]![1], a[i]![2] - a[j]![2]);
        expect(d, `${c.id} ${i}-${j}`).toBeCloseTo(1, 6);
      }
      if (c.id === 'tbutanol') continue; // Y-Form, eigener Test unten
      // jedes Atom mit zwei Nachbarn: Winkel 120° (kein gerader Strich)
      a.forEach((p, i) => {
        const nb = c.bonds.filter((b) => b[0] === i || b[1] === i).map((b) => a[b[0] === i ? b[1] : b[0]]!);
        for (let x = 0; x < nb.length; x++)
          for (let y = x + 1; y < nb.length; y++) {
            const u = [nb[x]![1] - p[1], nb[x]![2] - p[2]], v = [nb[y]![1] - p[1], nb[y]![2] - p[2]];
            const ang = (Math.acos(u[0]! * v[0]! + u[1]! * v[1]!) * 180) / Math.PI;
            expect(ang, `${c.id} Atom ${i}`).toBeCloseTo(120, 3);
          }
      });
    }
  });
});

describe('2-Methylpropan-2-ol als Y in der Skelettformel', () => {
  it('zwei C unten links/rechts (120°), OH senkrecht oben, drittes CH₃ senkrecht unten', () => {
    const c = COMPOUNDS.tbutanol!;
    const a = zigzagAtoms(c);
    const m = a[c.fc]!;
    const rel = (i: number) => [a[i]![1] - m[1], a[i]![2] - m[2]] as const;
    const o = c.atoms.findIndex((x) => x[0] === 'O');
    expect(rel(o)[0]).toBeCloseTo(0, 6);
    expect(rel(o)[1]).toBeCloseTo(-1, 6);
    const below = [0, 2, 3].map(rel);
    expect(below.filter((p) => Math.abs(p[0]) < 1e-6 && p[1] > 0.99)).toHaveLength(1);
    const diag = below.filter((p) => Math.abs(p[0]) > 0.1);
    expect(diag).toHaveLength(2);
    for (const p of diag) expect(p[1]).toBeCloseTo(0.5, 6);
    expect(diag[0]![0] * diag[1]![0]).toBeLessThan(0);
  });
});

describe('Animation des Oxidationsschritts', () => {
  it('Schritt 0 hat keine Animation; die Art folgt aus Produkt und Stoffklasse', () => {
    expect(oxStepInfo('ethanol', 0)).toBeNull();
    expect(oxStepInfo('ethanol', 1)).toMatchObject({ kind: 'dehydro' });
    expect(oxStepInfo('ethanol', 2)).toMatchObject({ kind: 'insertO' });
    expect(oxStepInfo('propan2ol', 1)).toMatchObject({ kind: 'dehydro' });
    expect(oxStepInfo('propan2ol', 2)).toMatchObject({ kind: 'none' });
    expect(oxStepInfo('tbutanol', 1)).toMatchObject({ kind: 'none' });
    expect(oxStepInfo('methanol', 2)).toMatchObject({ kind: 'insertO' });
  });

  it('H-Abgabe: zwei H weg (eins am O, eins am C), O bleibt, Bindung zum O wird doppelt', () => {
    for (const a of ALCOHOLS) {
      for (const s of [1, 2]) {
        const info = oxStepInfo(a, s)!;
        if (info.kind !== 'dehydro') continue;
        const { from, to, oxygen } = info;
        expect(countAtoms(from).H - countAtoms(to).H, `${a} ${s}`).toBe(2);
        expect(countAtoms(from).O).toBe(countAtoms(to).O);
        expect(from.atoms[oxygen]![0]).toBe('O');
        expect(hCounts(from)[oxygen]).toBe(1);
        expect(hCounts(to)[oxygen]).toBe(0);
        expect(hCounts(from)[from.fc]).toBeGreaterThanOrEqual(1);
        expect(hCounts(from)[from.fc]! - hCounts(to)[to.fc]!).toBe(1);
        // Atome behalten ihre Nummer, damit die Animation sie ineinander überführen kann
        expect(to.atoms.map((x) => x[0])).toEqual(from.atoms.map((x) => x[0]));
        expect(oxidationNumber(to, to.fc) - oxidationNumber(from, from.fc)).toBe(2);
      }
    }
  });

  it('O-Einschub: ein O mehr, gleich viele H, ein H wandert vom C ans neue O', () => {
    for (const a of ['methanol', 'ethanol', 'propan1ol'] as const) {
      const info = oxStepInfo(a, 2)!;
      const { from, to, newO } = info;
      expect(info.kind).toBe('insertO');
      expect(countAtoms(to).O).toBe(countAtoms(from).O + 1);
      expect(countAtoms(to).H).toBe(countAtoms(from).H);
      expect(newO).toBe(from.atoms.length);
      expect(to.atoms[newO]![0]).toBe('O');
      expect(hCounts(to)[newO]).toBe(1);
      expect(hCounts(from)[from.fc]! - hCounts(to)[to.fc]!).toBe(1);
      expect(to.bonds.some(([x, y]) => (x === to.fc && y === newO) || (y === to.fc && x === newO))).toBe(true);
      expect(oxidationNumber(to, to.fc) - oxidationNumber(from, from.fc)).toBe(2);
    }
  });

  it('keine Reaktion: Stoff bleibt, Produkt gleich Ausgangsstoff', () => {
    for (const [a, s] of [['tbutanol', 1], ['tbutanol', 2], ['propan2ol', 2], ['butan2ol', 2]] as const) {
      const info = oxStepInfo(a, s)!;
      expect(info.kind).toBe('none');
      expect(info.to.id).toBe(info.from.id);
    }
  });

  it('Zeitplan: alle Fenster liegen in [0, Gesamtdauer], langsam (8–21 s), Reihenfolge stimmt', () => {
    for (const kind of Object.keys(OX_TIMELINE) as OxKind[]) {
      const { total, win } = OX_TIMELINE[kind];
      expect(total).toBeGreaterThanOrEqual(8);
      expect(total).toBeLessThanOrEqual(21);
      for (const [key, [a, b]] of Object.entries(win)) {
        expect(a, `${kind} ${key}`).toBeGreaterThanOrEqual(0);
        expect(b, `${kind} ${key}`).toBeLessThanOrEqual(total);
        expect(b, `${kind} ${key}`).toBeGreaterThan(a);
      }
      expect(win.out![1]).toBeCloseTo(total, 6);
      expect(oxWin(kind, 'in', 0)).toBe(0);
      expect(oxWin(kind, 'out', total)).toBe(1);
      expect(oxWin(kind, 'out', 0)).toBe(0);
    }
    const d = OX_TIMELINE.dehydro.win;
    // erst Glühen, dann Flug, dann Elektronen, dann Draht, am Ende Wasser weg
    expect(d.pulse![0]).toBeLessThan(d.fly1![0]);
    // Zeitlupe liegt vor dem Bindungsbruch
    expect(OX_SLOWMO.dehydro![1]).toBeLessThanOrEqual(d.fly1![0]);
    expect(oxTimeScale('dehydro', 1.8)).toBeLessThan(1);
    expect(oxTimeScale('dehydro', 1)).toBe(1);
    expect(oxTimeScale('none', 1.1)).toBe(1);
    expect(d.fly1![1]).toBeLessThanOrEqual(d.hop1![0] + 1e-9);
    expect(d.hop2![1]).toBeLessThanOrEqual(d.float![0] + 1e-9);
    expect(d.wire![1]).toBeLessThanOrEqual(d.out![0]);
    expect(oxTotal('dehydro')).toBe(OX_TIMELINE.dehydro.total);
    // ein fehlendes Fenster gilt als abgeschlossen
    expect(oxWin('none', 'wire', 0)).toBe(1);
  });

  it('Oxidationszahl zählt in Einerschritten hoch und endet beim Produktwert', () => {
    expect([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => oxAt(-1, 1, k))).toEqual([-1, -1, 0, 0, 1, 1]);
    expect(oxAt(1, 3, 0)).toBe(1);
    expect(oxAt(1, 3, 1)).toBe(3);
    expect(oxAt(2, 2, 0.5)).toBe(2);
    const seen = new Set<number>();
    for (let i = 0; i <= 100; i++) seen.add(oxAt(0, 2, i / 100));
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });

  it('Phasentexte: drei Zeilen, zweisprachig, aufsteigende Beginnzeiten', () => {
    for (const [a, s] of [['ethanol', 1], ['ethanol', 2], ['tbutanol', 1], ['propan2ol', 2]] as const) {
      const info = oxStepInfo(a, s)!;
      const ph = oxPhases(info);
      expect(ph).toHaveLength(3);
      ph.forEach((p, i) => {
        expect(p.text.de.length).toBeGreaterThan(5);
        expect(p.text.en.length).toBeGreaterThan(5);
        if (i > 0) expect(p.at).toBeGreaterThan(ph[i - 1]!.at);
      });
      expect(oxPhaseIndex(info, 0)).toBe(-1);
      expect(oxPhaseIndex(info, oxTotal(info.kind))).toBe(2);
    }
  });
});
