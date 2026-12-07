import { describe, expect, it } from 'vitest';
import { elementProperties } from '../src/sim-core/chem';
import {
  applyMethod,
  checkTask,
  COMPS,
  makeTask,
  METHODS,
  mixKind,
  mixtureById,
  MIXTURES,
  runSteps,
  shortestPlan,
  solved,
  step,
  startState,
  TASK_KINDS,
} from '../src/simulations/chemie/trennverfahren/model';

describe('Trennverfahren: Stoffdaten', () => {
  it('Eisen und Schwefel passen zu den Elementdaten', () => {
    const fe = elementProperties(26)!;
    const s = elementProperties(16)!;
    expect(Math.abs(COMPS.eisen.density - fe.density!) / fe.density!).toBeLessThan(0.02);
    expect(Math.abs(COMPS.schwefel.density - s.density!) / s.density!).toBeLessThan(0.05);
  });
  it('Öl und Ethanol leichter als Wasser, Siedetemperaturen', () => {
    expect(COMPS.oel.density).toBeLessThan(1);
    expect(COMPS.ethanol.bp).toBe(78);
    expect(COMPS.wasser.bp).toBe(100);
  });
});

describe('Trennverfahren: Gemischarten', () => {
  it('erkennt Gemenge, Suspension, Emulsion, Lösung', () => {
    expect(mixKind(['kies', 'sand'])).toBe('gemenge');
    expect(mixKind(['sand', 'wasser'])).toBe('suspension');
    expect(mixKind(['oel', 'wasser'])).toBe('emulsion');
    expect(mixKind(['salz', 'wasser'])).toBe('loesung');
    expect(mixKind(['ethanol', 'wasser'])).toBe('loesung');
    expect(mixKind(['sand', 'salz', 'wasser'])).toBe('suspension');
    expect(mixKind(['salz'])).toBe('rein');
  });
});

describe('Trennverfahren: einzelne Schritte', () => {
  it('Filtrieren hält gelöstes Salz nicht zurück', () => {
    expect(applyMethod(['salz', 'wasser'], 'filtrieren').ok).toBe(false);
    const r = applyMethod(['sand', 'salz', 'wasser'], 'filtrieren');
    expect(r.ok).toBe(true);
    expect(r.parts).toEqual([['sand'], ['salz', 'wasser']]);
  });
  it('Sieben nur trocken und mit verschiedener Korngröße', () => {
    expect(applyMethod(['kies', 'sand'], 'sieben').parts).toEqual([['kies'], ['sand']]);
    expect(applyMethod(['sand', 'salz'], 'sieben').ok).toBe(false);
    expect(applyMethod(['sand', 'wasser'], 'sieben').ok).toBe(false);
  });
  it('Magnet holt nur Eisen', () => {
    expect(applyMethod(['eisen', 'schwefel'], 'magnet').parts).toEqual([['eisen'], ['schwefel']]);
    expect(applyMethod(['sand', 'salz'], 'magnet').ok).toBe(false);
  });
  it('Eindampfen verliert das Wasser, Destillieren fängt es auf', () => {
    const e = applyMethod(['salz', 'wasser'], 'eindampfen');
    expect(e.parts).toEqual([['salz']]);
    expect(e.lost).toEqual(['wasser']);
    const d = applyMethod(['salz', 'wasser'], 'destillieren');
    expect(d.parts).toEqual([['wasser'], ['salz']]);
    expect(d.rough).toBe(false);
  });
  it('Ethanol destilliert zuerst, aber nicht ganz rein', () => {
    const d = applyMethod(['ethanol', 'wasser'], 'destillieren');
    expect(d.parts[0]).toEqual(['ethanol']);
    expect(d.rough).toBe(true);
  });
  it('Scheidetrichter: Wasser unten, Öl oben', () => {
    const r = applyMethod(['oel', 'wasser'], 'scheiden');
    expect(r.parts).toEqual([['wasser'], ['oel']]);
    expect(applyMethod(['ethanol', 'wasser'], 'scheiden').ok).toBe(false);
  });
  it('Lösen nur mit löslichem Stoff und ohne Wasser', () => {
    expect(applyMethod(['sand', 'salz'], 'loesen').parts).toEqual([['sand', 'salz', 'wasser']]);
    expect(applyMethod(['eisen', 'schwefel'], 'loesen').ok).toBe(false);
  });
  it('Reinstoffe lassen sich nicht trennen', () => {
    for (const m of METHODS) expect(applyMethod(['sand'], m).ok).toBe(false);
  });
});

describe('Trennverfahren: Ablauf', () => {
  it('jedes Gemisch ist lösbar, kürzester Weg plausibel', () => {
    const len: Record<string, number> = {};
    for (const mix of MIXTURES) {
      const plan = shortestPlan(mix);
      expect(plan, mix.id).not.toBeNull();
      expect(solved(runSteps(mix, plan!))).toBe(true);
      len[mix.id] = plan!.length;
    }
    expect(len).toEqual({ kiessand: 1, eisenschwefel: 1, sandwasser: 1, salzwasser: 1, oelwasser: 1, alkohol: 1, sandsalz: 3, meerwasser: 2, dreier: 4 });
  });
  it('Trennplan Sand–Salz–Eisen', () => {
    const s = runSteps(mixtureById('dreier'), ['magnet', 'loesen', 'filtrieren', 'destillieren']);
    expect(solved(s)).toBe(true);
    expect(s.portions.flat().sort()).toEqual(['eisen', 'salz', 'sand', 'wasser']);
    expect(s.lost).toEqual([]);
  });
  it('falscher Schritt ändert nichts, wird aber gezählt', () => {
    const s0 = startState(mixtureById('salzwasser'));
    const r = step(s0, 'filtrieren');
    expect(r.result.ok).toBe(false);
    expect(r.state.portions).toEqual(s0.portions);
    expect(r.state.steps.length).toBe(1);
  });
  it('Schritt wirkt auf die passende Portion', () => {
    let s = startState(mixtureById('dreier'));
    s = step(s, 'magnet').state; // [eisen] [sand, salz]
    s = step(s, 'loesen').state;
    expect(s.portions).toEqual([['eisen'], ['sand', 'salz', 'wasser']]);
  });
});

describe('Trennverfahren: Aufgaben', () => {
  it('alle Arten, beide Niveaus, Antwort prüfbar', () => {
    const kinds = new Set<string>();
    let lvl2 = 0;
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      if (t.level === 2) lvl2++;
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      }
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, 'abc')).toBe(null);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
    expect(lvl2).toBe(24);
  });
  it('Zahlenaufgaben', () => {
    const t = makeTask(TASK_KINDS.indexOf('steps') + 1);
    expect(t.answer).toBe(4);
    expect(checkTask(makeTask(TASK_KINDS.indexOf('bp') + 1), '78 °C')).toBe(true);
  });
});
