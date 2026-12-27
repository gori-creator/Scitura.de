/** Endabnahme Informatik, Teil 1: Korrekturen aus der Durchsicht (docs/agenten/ABNAHME-INFORMATIK.md). */
import { describe, expect, it } from 'vitest';
import { makeTask as sortierenTask } from '../src/simulations/informatik/sortieren/tasks';
import binaer from '../src/simulations/informatik/binaerzahlen';
import roboter from '../src/simulations/informatik/roboter-programmieren';
import pseudocode from '../src/simulations/informatik/pseudocode-werkstatt';
import pixel from '../src/simulations/informatik/pixelgrafik';
import gatter from '../src/simulations/informatik/logikgatter';

describe('sortieren: Aufgaben wechseln von Runde zu Runde', () => {
  const kinds = Array.from({ length: 18 }, (_, i) => i + 1);
  it('jede Aufgabenart ist in sechs Runden nicht immer gleich', () => {
    expect(sortierenTask(18).kind).toBe(18);
    expect(sortierenTask(19).kind).toBe(1);
    const same = kinds.filter((k) => new Set(Array.from({ length: 6 }, (_, r) => JSON.stringify({ ...sortierenTask(k + 18 * r), n: 0 }))).size < 2);
    expect(same).toEqual([]);
  });
});

describe('_hide=1 verdeckt die gefragten Werte', () => {
  const keys = (d: { readouts?: readonly { key: string; spoiler?: boolean }[] }) => (d.readouts ?? []).filter((r) => r.spoiler).map((r) => r.key);
  it('Ergebnisse unter der Bühne', () => {
    expect(keys(roboter)).toEqual(['blocks', 'cmds', 'conds']);
    expect(keys(pseudocode)).toEqual(['conds', 'calls']);
    expect(keys(pixel)).toEqual(['size']);
    expect(keys(gatter)).toEqual(['formula', 'gates']);
  });
  it('Binärzahlen: auch der Regler mit der Dezimalzahl', () => {
    expect(binaer.params.find((p) => p.key === 'n')).toMatchObject({ spoiler: true });
  });
});
