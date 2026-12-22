/** Elektronenbilanz, räumliche Symmetrie, Zeitleiste und Rückwärtssuche. */
import { describe, expect, it } from 'vitest';
import { ReactionTimeline, validateReaction, ballRadius, electronArrowPoint, type ReactionSpec } from '../src/sim-core/chem';
import { motion } from '../src/sim-core';
import { substitution } from '../src/simulations/chemie/nukleophile-substitution/reactions';
import { REACTIONS } from '../src/simulations/chemie/nukleophile-substitution/model';

describe.each(REACTIONS)('Reaktionskern · %s', (r) => {
  const spec = substitution(r);
  const timeline = new ReactionTimeline(spec);
  it('erhält alle Atome, Valenzelektronen und Ladungen auch während des Umbaus', () => {
    expect(validateReaction(spec)).toEqual([]);
    const sn1 = r === 'sn1';
    const n = r === 'sn2' ? 7 : r === 'sn2b' ? 10 : 20;
    const valence = r === 'sn2' ? 22 : r === 'sn2b' ? 28 : 48;
    for (let t = 0; t <= timeline.duration; t += 0.125) {
      const { atoms, bonds } = timeline.sample(t);
      const list = Object.values(atoms);
      expect(list).toHaveLength(n);
      expect(list.reduce((sum, a) => sum + a.charge, 0)).toBeCloseTo(sn1 ? 0 : -1, 6);
      expect(list.reduce((sum, a) => sum + 2 * a.pairs + a.radical, 0) + bonds.reduce((sum, b) => sum + 2 * b.order, 0)).toBeCloseTo(
        valence,
        6,
      );
      for (const a of list) expect(a.pairs).toBeGreaterThanOrEqual(-1e-6);
    }
  });
  it('liest exakt dieselben Bilder in umgekehrter Reihenfolge', () => {
    const ts = Array.from({ length: 64 }, (_, i) => (i * timeline.duration) / 63);
    const states = ts.map((t) => timeline.sample(t));
    for (const i of ts.keys()) expect(timeline.sample(ts.at(-1 - i)!)).toEqual(states.at(-1 - i));
    expect(timeline.sample(-1)).toEqual(timeline.sample(0));
    expect(timeline.sample(100)).toEqual(timeline.sample(timeline.duration));
  });
  it('führt ganze Gruppen und Elektronen auf dem gezeichneten Weg', () => {
    for (const frame of spec.frames)
      for (const flight of frame.flights ?? []) {
        const t = (flight.window[0] + flight.window[1]) / 2;
        const state = timeline.sample(t);
        const path = state.paths[0]!;
        const k = motion.move(motion.span(0.5, ...motion.FLIGHT.glide));
        const p = motion.curvePoint(path.from, path.control, path.to, k);
        expect(state.atoms[flight.ids[0]!]!.x).toBeCloseTo(p.x, 4);
        expect(state.atoms[flight.ids[0]!]!.y).toBeCloseTo(p.y, 4);
      }
    for (const e of spec.arrows) {
      const a = timeline.sample((e.window[0] + e.window[1]) / 2).arrows.find((x) => x.from === e.from)!;
      expect(a.draw).toBe(1);
      expect(a.position).toEqual(electronArrowPoint(a.start, a.end, a.glide, a.bend));
    }
  });
  it('hält Atome und Elektronenwege auch bei gedrehtem Schrägbild frei', () => {
    let distance = Infinity,
      clearance = Infinity;
    for (const rotation of [-60, 20, 60]) {
      for (let t = 0; t <= timeline.duration; t += 0.125) {
        const state = timeline.sample(t, { rotation });
        const atoms = Object.values(state.atoms);
        for (const a of atoms) {
          for (const b of atoms) {
            if (a.id < b.id) distance = Math.min(distance, Math.hypot(a.x - b.x, a.y - b.y));
          }
          for (const e of state.arrows) {
            for (let n = 0; n <= 16; n++) {
              const p = electronArrowPoint(e.start, e.end, n / 16, e.bend);
              clearance = Math.min(clearance, Math.hypot(a.x - p.x, a.y - p.y) - ballRadius(a.el));
            }
          }
        }
      }
    }
    expect(distance).toBeGreaterThan(0.6);
    expect(clearance).toBeGreaterThan(0);
  });
  it('fasst in der Klammer nur die beteiligten Teilchen und nennt deren Ladung', () => {
    for (const f of spec.frames) {
      if (!f.transition) continue;
      const { ids, charge } = f.transition;
      const sum = ids.reduce((s, id) => s + (f.atoms[id]!.charge ?? 0), 0);
      expect(charge).toBe(sum > 0 ? '+' : sum < 0 ? '−' : '');
      // Keine Bindung führt aus der Klammer heraus.
      for (const b of f.bonds) expect(ids.includes(b.a)).toBe(ids.includes(b.b));
    }
  });
  if (r !== 'sn1')
    it('lässt alle drei Gruppen sichtbar auf die andere Seite klappen', () => {
      const x = (t: number) => ['R0', 'R1', 'R2'].map((id) => timeline.sample(t, { rotation: 0 }).atoms[id]!.x - timeline.sample(t, { rotation: 0 }).atoms.C!.x);
      expect(Math.max(...x(0))).toBeLessThan(0);
      expect(Math.min(...x(timeline.duration))).toBeGreaterThan(0);
    });
  it('zeigt auch bei reduzierter Bewegung alle Untertitel ohne Verschiebung', () => {
    for (const c of spec.captions) {
      expect(timeline.subtitleAt(c.at + 0.8, true)).toEqual({ text: c.text, alpha: 1, shift: 0 });
    }
  });
  it('bewahrt bei Ansichtswechseln die Zeit und die chemische Konfiguration', () => {
    for (const frame of spec.frames) {
      const sample = timeline.sample(frame.at);
      for (const view of ['lewis', 'skeletal', 'density', 'ballstick', 'spacefill'] as const) {
        const state = timeline.sample(frame.at, { view });
        expect(state.bonds).toEqual(sample.bonds);
        expect(state.energy).toBe(sample.energy);
        for (const atom of Object.values(state.atoms)) expect(atom.charge).toBeCloseTo(frame.atoms[atom.id]!.charge ?? 0);
      }
    }
  });
});

it('SN2 hat eine gemeinsame Spitze mit zwei halben Bindungen und invertiert den Tetraeder', () => {
  const t = new ReactionTimeline(substitution('sn2'));
  const peak = t.sample(10);
  expect(peak.energy).toBe(78);
  expect(peak.bonds.filter((b) => b.order === 0.5)).toHaveLength(2);
  expect(peak.atoms.Br!.charge).toBe(-0.5);
  expect(peak.atoms.O!.charge).toBe(-0.5);
  for (const id of ['R0', 'R1', 'R2']) {
    const p = t.spec.frames[0]!.atoms[id]!,
      q = t.spec.frames.at(-1)!.atoms[id]!;
    expect(p.x / Math.hypot(p.x, p.y, p.z!)).toBeCloseTo(-1 / 3);
    expect(q.x).toBeCloseTo(-p.x);
    expect(peak.atoms[id]!.before.x).toBe(0);
  }
});
it('SN1 durchläuft ein ebenes Kation und gibt das Proton an das zweite Wasser ab', () => {
  const t = new ReactionTimeline(substitution('sn1'));
  const intermediate = t.sample(15);
  expect(intermediate.energy).toBe(70);
  expect(intermediate.atoms.C!.charge).toBe(1);
  expect(intermediate.atoms.Br!.pairs).toBe(4);
  expect(intermediate.atoms.O!.charge).toBe(0);
  const [p, q, h] = ['R0', 'R1', 'R2'].map((id) => intermediate.atoms[id]!.before);
  expect([p!.x, q!.x, h!.x]).toEqual([0, 0, 0]);
  expect((p!.y * q!.y + p!.z! * q!.z!) / 1.55 ** 2).toBeCloseTo(-0.5);
  expect(t.sample(30).atoms.O!.charge).toBe(1);
  expect(t.sample(45).atoms.W!.charge).toBe(1);
  expect(t.sample(45).atoms.O!.charge).toBe(0);
});

describe('Fehler in der Reaktionsbeschreibung', () => {
  const rejects = (change: (s: ReactionSpec) => void) => {
    const spec = substitution('sn2');
    change(spec);
    expect(validateReaction(spec)).not.toHaveLength(0);
    expect(() => new ReactionTimeline(spec)).toThrow();
  };
  it('erkennt verlorene Atome und erfundene IDs', () => {
    rejects((s) => delete s.frames[1]!.atoms.H);
    rejects((s) => (s.arrows[0]!.from = 'X'));
    rejects((s) => (s.captions[1]!.focus = ['X']));
  });
  it('erkennt falsche Ladungen und falsche einzelne Elektronen', () => {
    rejects((s) => (s.frames[1]!.atoms.C!.charge = 1));
    rejects((s) => (s.arrows[0]!.kind = 'single'));
    rejects((s) => (s.arrows[1]!.to = 'H'));
    rejects((s) => s.arrows.pop());
  });
  it('erkennt falsche Ordnungen, Schritte und Flugfenster', () => {
    rejects((s) => (s.frames[0]!.bonds[0]!.order = 4));
    rejects((s) => (s.steps[0] = 1));
    rejects((s) => (s.arrows[0]!.window = [0, 3]));
    rejects((s) => (s.frames[1]!.flights![0]!.window = [2, 10]));
  });
});
