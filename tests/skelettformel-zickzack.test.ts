import { substitution } from '../src/simulations/chemie/nukleophile-substitution/reactions';
import { skeletalFrame } from '../src/sim-core/chem';
/**
 * Skelettformel: Kein C-Atom darf unsichtbar sein (gerade durchlaufende Linie).
 * Prüffunktion `skeletalIssues` und alle Simulationen, die eine Skelettformel zeigen.
 */
import { describe, expect, it } from 'vitest';
import { buildMolecule, MOLECULES, skeletalIssues, type Molecule, type MoleculeSpec } from '../src/sim-core/chem';
import * as ALKANE from '../src/simulations/chemie/alkane/model';
import * as ALKENE from '../src/simulations/chemie/alkene-alkine/model';
import * as ALKOHOLE from '../src/simulations/chemie/alkohole/model';
import * as ACID from '../src/simulations/chemie/carbonsaeuren/model';
import * as ISO from '../src/simulations/chemie/isomerie/model';
import * as OX from '../src/simulations/chemie/oxidation-alkohole/model';
import { SKELETONS } from '../src/simulations/chemie/eliminierung/skeleton';
import { MOLS } from '../src/simulations/chemie/arzneimittel/devices';
import * as EA from '../src/simulations/chemie/elektrophile-addition/common';
import * as RS from '../src/simulations/chemie/radikalische-substitution/common';

const S3 = Math.sqrt(3) / 2;
const mk = (atoms: MoleculeSpec['atoms'], bonds: MoleculeSpec['bonds']): Molecule => buildMolecule({ id: 't', name: { de: '', en: '' }, formula: '', atoms, bonds });
const ids = (m: Pick<Molecule, 'atoms' | 'bonds'>) => skeletalIssues(m).map((i) => i.atom);

describe('skeletalIssues (Prüffunktion)', () => {
  it('gerade Kette: das mittlere C ist unsichtbar', () => {
    expect(ids(mk([['C', 0, 0], ['C', 1, 0], ['C', 2, 0]], [[0, 1], [1, 2]]))).toEqual([1]);
  });
  it('Zickzack mit 120° ist in Ordnung', () => {
    expect(ids(mk([['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0], ['C', 3 * S3, -0.5]], [[0, 1], [1, 2], [2, 3]]))).toEqual([]);
  });
  it('C–C–O gerade zählt ebenfalls (das C wäre unsichtbar)', () => {
    expect(ids(mk([['C', 0, 0], ['C', 1, 0], ['O', 2, 0]], [[0, 1], [1, 2]]))).toEqual([1]);
  });
  it('Dreifachbindung (Alkin) und Allen sind linear und richtig', () => {
    expect(ids(mk([['C', 0, 0], ['C', 1, 0], ['C', 2, 0]], [[0, 1, 3], [1, 2]]))).toEqual([]);
    expect(ids(mk([['C', 0, 0], ['C', 1, 0], ['C', 2, 0]], [[0, 1, 2], [1, 2, 2]]))).toEqual([]);
  });
  it('Kreuz um ein C (zwei C-Nachbarn gegenüber) wird gefunden', () => {
    const cross = mk([['C', 0, 0], ['C', -1, 0], ['C', 1, 0], ['C', 0, 1], ['O', 0, -1]], [[0, 1], [0, 2], [0, 3], [0, 4]]);
    expect(skeletalIssues(cross)).toMatchObject([{ atom: 0, reason: 'cross' }]);
  });
  it('„Y“ (zwei C unten, OH oben, CH₃ unten) ist in Ordnung', () => {
    const y = mk([['C', 0, 0], ['C', -S3, 0.5], ['C', S3, 0.5], ['C', 0, 1], ['O', 0, -1]], [[0, 1], [0, 2], [0, 3], [0, 4]]);
    expect(ids(y)).toEqual([]);
  });
  it('H an C zählt nicht als Nachbar (Methan, Ethan)', () => {
    expect(ids(MOLECULES.find((m) => m.id === 'ethane')!)).toEqual([]);
  });
});

describe('Skelettformel in allen Simulationen ohne unsichtbare C-Atome', () => {
  it('Molekül-Bibliothek (sim-core): nur die bekannten Lewis-Gitter-Einträge sind ausgenommen', () => {
    // Diese Einträge sind für die Strukturformel (rechte Winkel, feste H-Richtungen) angelegt und
    // werden in keiner Simulation als Skelettformel gezeigt. Neue Einträge müssen die Prüfung bestehen.
    const lewisOnly = ['dichloromethane', '2-methylpropane', 'tert-butyl-radical', 'tert-butyl-chloride'];
    expect(MOLECULES.filter((m) => ids(m).length).map((m) => m.id)).toEqual(lewisOnly);
  });

  it('Alkane: alle Isomere und Aufgaben-Moleküle im Zickzack-Layout', () => {
    const codes = new Set<string>();
    for (const l of Object.values(ALKANE.ISOMERS)) l.forEach((i) => codes.add(i.code));
    for (let n = 1; n <= ALKANE.N_MAX; n++) {
      codes.add('C'.repeat(n));
      for (let k = 0; k < 30; k++) {
        const t = ALKANE.makeTask(n) as { show?: string };
        if (t.show) codes.add(t.show);
      }
    }
    for (const code of codes) {
      const adj = ALKANE.parseSkeleton(code);
      const P = ALKANE.layout(adj, ALKANE.nameSkeleton(adj).chain, true);
      const bonds: Molecule['bonds'] = [];
      adj.forEach((nb, a) => nb.forEach((b) => a < b && bonds.push({ a, b, order: 1 })));
      expect(ids({ atoms: P.map((p) => ({ el: 'C', x: p.x, y: p.y })), bonds }), code).toEqual([]);
    }
  });

  it('Alkohole (Reihen und Isomerensätze)', () => {
    const frames = [...ALKOHOLE.SETS.flatMap((s) => s.list), ...Array.from({ length: ALKOHOLE.N_MAX }, (_, i) => ALKOHOLE.alkanolFrame(i + 1))];
    const bad = frames.filter((fr) => {
      const { atoms, bonds } = ALKOHOLE.frameGeometry(fr, false);
      return ids(mk(atoms.map((a) => [a.el, a.x, a.y]), bonds)).length > 0;
    });
    expect(bad.map((f) => f.id)).toEqual([]);
  });

  it('Alkene und Alkine (Reihen und Isomerensätze)', () => {
    const frames = [...ALKENE.ISOMER_SETS.flatMap((s) => s.list), ...ALKENE.FAMILIES.flatMap((f) => [2, 3, 4, 5, 6].map((n) => ALKENE.seriesFrame(f, n)))];
    for (const fr of frames) {
      const { P, bonds } = ALKENE.frameGeometry(fr);
      expect(ids(mk(P.map((q) => ['C', q.x, q.y]), bonds)), JSON.stringify(fr)).toEqual([]);
    }
  });

  it('Carbonsäuren: Skelettlage für alle Kettenlängen, mit Chlor und als Anion', () => {
    for (let n = 1; n <= ACID.N_MAX; n++)
      for (const anion of [false, true])
        for (const cl of [0, 1, 2, 3]) {
          const f = ACID.zigzagFrame(ACID.acidFrame(n, anion, cl));
          expect(ids(mk(f.atoms.map(([el, x, y]) => [el, x, y]), f.bonds.map(([a, b, o]) => [a, b, o ?? 1]))), `n=${n} cl=${cl}`).toEqual([]);
        }
  });

  it('Isomerie: Skelettlage der Gitter-Isomere; die Gitterlage selbst hätte unsichtbare C', () => {
    let gridWithIssue = 0;
    for (const s of ISO.SETS)
      for (const m of s.list) {
        const bonds = m.bonds.map(([a, b, o]) => [a, b, o ?? 1] as [number, number, 1 | 2]);
        const sk = ISO.skeletalAtoms(m);
        expect(ids(mk(sk.map(([el, x, y]) => [el, x, y]), bonds)), m.id).toEqual([]);
        // Bindungslängen bleiben 1 (Zickzack-Lage ist gleich lang gezeichnet)
        for (const [a, b] of m.bonds) expect(Math.hypot(sk[a]![1] - sk[b]![1], sk[a]![2] - sk[b]![2]), `${m.id} ${a}-${b}`).toBeCloseTo(1, 6);
        if (m.grid && ids(mk(m.atoms.map(([el, x, y]) => [el, x, y]), bonds)).length) gridWithIssue++;
      }
    expect(gridWithIssue).toBeGreaterThan(0);
  });

  it('Oxidation von Alkoholen: Zickzack-Lage aller Stoffe', () => {
    for (const c of Object.values(OX.COMPOUNDS)) {
      const a = OX.zigzagAtoms(c);
      expect(ids(mk(a.map(([el, x, y]) => [el, x, y]), c.bonds.map(([i, j, o]) => [i, j, o ?? 1]))), c.id).toEqual([]);
    }
  });

  it('Eliminierung: Skelette der Halogenalkane, Alkene und Alkohole', () => {
    for (const [k, s] of Object.entries(SKELETONS))
      expect(ids({ atoms: s.atoms.map((a) => ({ el: a.text ?? 'C', x: a.x, y: a.y })), bonds: s.bonds.map(([a, b, o]) => ({ a, b, order: o })) }), k).toEqual([]);
  });

  it('Arzneimittel: Salicylsäure und Acetylsalicylsäure', () => {
    for (const [k, m] of Object.entries(MOLS)) expect(ids(m), k).toEqual([]);
  });

  it('Elektrophile Addition: Hexan, Hex-1-en, 1,2-Dibromhexan (Skelett in der Probe)', () => {
    for (const m of [EA.hexane(), EA.hexene(), EA.dibromohexane()]) expect(ids(m), m.id).toEqual([]);
  });

  it('Radikalische Substitution: Produkte der Selektivitäts-Szene', () => {
    for (const x of ['Cl', 'Br'] as const) {
      for (const k of ['prim-X', 'sec-X'] as const) expect(ids(RS.propylMolecule(k, x)), `${k} ${x}`).toEqual([]);
      for (const k of ['prim-X', 'tert-X', 'prim-rad'] as const) expect(ids(RS.isobutylMolecule(k, x)), `${k} ${x}`).toEqual([]);
    }
  });
});

it('Nukleophile Substitution: alle Schlüsselbilder einschließlich der Übergangszustände', () => {
  for (const id of ['sn2', 'sn2b', 'sn1'] as const) {
    const { atoms, frames } = substitution(id);
    for (const frame of frames) expect(skeletalIssues(skeletalFrame(atoms, frame)), id + ' · ' + frame.at).toEqual([]);
  }
});
