import { describe, expect, it } from 'vitest';
import {
  activity,
  alpha,
  amount,
  BIRDS,
  bodyTemp,
  bugsAt,
  BUG_IDS,
  BUG_PREF,
  canGrow,
  DAYS,
  depthPos,
  FISH,
  FISH_IDS,
  GRASS_IDS,
  inPreference,
  PARA,
  pessimumEdges,
  SECTIONS,
  sectionCounts,
  TREE_IDS,
  TREE_WINS,
  winsAt,
  mouseEnergy,
  bestGw,
  yieldAt,
  zoneAt,
} from '../src/simulations/biologie/oekologische-nische/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/oekologische-nische/tasks';

describe('Ökologische Nische: Toleranzkurven', () => {
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(FISH.forelle).toEqual({ min: 0, opt: 13, max: 25, pref: [9, 17] });
    expect(FISH.karpfen).toEqual({ min: 2, opt: 24, max: 36, pref: [18, 28] });
  });
  it('null an den Enden, 100 % im Optimum, links flacher als rechts', () => {
    for (const f of FISH_IDS) {
      const t = FISH[f];
      expect(activity(t, t.min)).toBe(0);
      expect(activity(t, t.max)).toBe(0);
      expect(activity(t, t.min - 3)).toBe(0);
      expect(activity(t, t.opt)).toBeCloseTo(1, 12);
      expect(t.opt - t.min).toBeGreaterThan(t.max - t.opt);
    }
  });
  it('Pessimum: unter 20 % an beiden Enden', () => {
    for (const f of FISH_IDS) {
      const t = FISH[f];
      const [lo, hi] = pessimumEdges(t);
      expect(activity(t, lo)).toBeCloseTo(0.2, 6);
      expect(activity(t, hi)).toBeCloseTo(0.2, 6);
      expect(zoneAt(t, lo - 0.3)).toBe('pessimum');
      expect(zoneAt(t, hi + 0.3)).toBe('pessimum');
      expect(zoneAt(t, t.opt)).toBe('optimum');
      expect(zoneAt(t, t.min)).toBe('ausserhalb');
      // der Vorzugsbereich liegt nicht im Pessimum
      expect(lo).toBeLessThan(t.pref[0]);
      expect(hi).toBeGreaterThan(t.pref[1]);
    }
    expect(zoneAt(FISH.forelle, 23)).toBe('pessimum');
  });
});

describe('Ökologische Nische: Temperaturorgel', () => {
  it('immer 40 Tiere, am Start gleich verteilt, am Ende im Vorzugsbereich', () => {
    expect(BUG_PREF.heimchen).toEqual([28, 34]);
    expect(BUG_PREF.feuerwanze).toEqual([24, 30]);
    for (const art of BUG_IDS) {
      for (let z = 0; z <= 100; z += 5) {
        const c = sectionCounts(art, z / 100);
        expect(c).toHaveLength(SECTIONS);
        expect(c.reduce((a, b) => a + b, 0), `${art} ${z}`).toBe(40);
      }
      expect(sectionCounts(art, 0)).toEqual(Array(8).fill(5));
      expect(inPreference(art, 1)).toBeGreaterThanOrEqual(30);
      expect(bugsAt(art, 0.5)).toEqual(bugsAt(art, 0.5));
    }
  });
});

describe('Ökologische Nische: Pantoffeltierchen (Lotka-Volterra)', () => {
  it('allein: Kapazitäten 100, 60, 60', () => {
    expect(PARA.aurelia.k).toBe(100);
    expect(PARA.caudatum.k).toBe(60);
    expect(PARA.bursaria.k).toBe(60);
    for (const id of ['aurelia', 'caudatum', 'bursaria'] as const) {
      expect(amount('allein', id, DAYS)).toBeGreaterThan(PARA[id].k * 0.99);
      expect(amount('allein', id, DAYS)).toBeLessThanOrEqual(PARA[id].k + 0.01);
    }
  });
  it('mit aurelia fällt caudatum bis Tag 24 unter 5', () => {
    expect(amount('aurelia-caudatum', 'caudatum', DAYS)).toBeLessThan(5);
    expect(amount('aurelia-caudatum', 'aurelia', DAYS)).toBeGreaterThan(95);
    expect(alpha('caudatum', 'aurelia')).toBeGreaterThan(PARA.caudatum.k / PARA.aurelia.k);
  });
  it('mit bursaria bleiben beide über 20', () => {
    expect(amount('caudatum-bursaria', 'caudatum', DAYS)).toBeGreaterThan(20);
    expect(amount('caudatum-bursaria', 'bursaria', DAYS)).toBeGreaterThan(20);
  });
});

describe('Ökologische Nische: Gräser, Bäume, Vögel, Körpertemperatur', () => {
  it('Gräser: allein 20 bis 40 cm, zusammen verschoben', () => {
    for (const id of GRASS_IDS) {
      expect(bestGw(id, false)).toBeGreaterThanOrEqual(20);
      expect(bestGw(id, false)).toBeLessThanOrEqual(40);
    }
    expect(bestGw('fuchsschwanz', true)).toBeLessThan(20);
    expect(Math.abs(bestGw('glatthafer', true) - 50)).toBeLessThanOrEqual(5);
    expect(bestGw('trespe', true)).toBeGreaterThan(100);
    // bei nass, mittel, trocken führt jeweils ein anderes Gras
    for (const [gw, id] of [[5, 'fuchsschwanz'], [50, 'glatthafer'], [125, 'trespe']] as const) for (const other of GRASS_IDS) if (other !== id) expect(yieldAt(id, gw, true)).toBeGreaterThan(yieldAt(other, gw, true));
  });
  it('Bäume: Durchsetzen nur, wo er wachsen kann, und nie zwei an derselben Stelle', () => {
    for (let i = 0; i <= 40; i++)
      for (let j = 0; j <= 40; j++) {
        const x = (i + 0.13) / 41;
        const y = (j + 0.27) / 41;
        const winners = TREE_IDS.filter((t) => winsAt(t, x, y));
        expect(winners.length, `${x} ${y}`).toBeLessThanOrEqual(1);
        for (const t of winners) expect(canGrow(t, x, y), `${t} ${x} ${y}`).toBe(true);
      }
    expect(winsAt('buche', 0.45, 0.5)).toBe(true);
    expect(winsAt('kiefer', 0.06, 0.5)).toBe(true);
    expect(winsAt('kiefer', 0.9, 0.08)).toBe(true);
    expect(winsAt('erle', 0.92, 0.6)).toBe(true);
    expect(winsAt('erle', 0.92, 0.08)).toBe(false);
    expect(canGrow('kiefer', 0.45, 0.5)).toBe(true);
    expect(TREE_WINS.eiche).toHaveLength(2);
  });
  it('Suchtiefen', () => {
    expect(BIRDS.graureiher.to).toBe(0.5);
    expect(BIRDS.stockente.to).toBe(0.4);
    expect(BIRDS.schwan.to).toBe(0.9);
    expect([BIRDS.reiherente.from, BIRDS.reiherente.to]).toEqual([1, 5]);
    expect([BIRDS.haubentaucher.from, BIRDS.haubentaucher.to]).toEqual([1, 6]);
    expect(depthPos(0)).toBe(0);
    expect(depthPos(6)).toBeCloseTo(1, 12);
  });
  it('gleichwarm und wechselwarm', () => {
    for (let ut = 0; ut <= 40; ut++) {
      expect(bodyTemp('maus', ut)).toBe(37);
      expect(bodyTemp('eidechse', ut)).toBe(ut);
    }
    expect(mouseEnergy(0)).toBeGreaterThan(mouseEnergy(20));
    expect(mouseEnergy(30)).toBe(1);
  });
});

describe('Ökologische Nische: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('die Lösung wird angenommen, Falsches nicht', () => {
    for (const t of all) {
      const right = t.choices ? String(t.answer) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 5)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('Antworten sind eindeutig und in beiden Sprachen da', () => {
    for (const t of all) {
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en, `${t.level} ${t.n}`).toBeTruthy();
      if (!t.choices) continue;
      expect(t.answer).toBeGreaterThanOrEqual(1);
      for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size, `${t.level} ${t.n}`).toBe(t.choices.length);
    }
  });
  it('die richtige Antwort ist nicht immer die längste', () => {
    const choice = all.filter((t) => t.choices);
    const longest = choice.filter((t) => {
      const lens = t.choices!.map((c) => c.de.length);
      return lens[t.answer - 1] === Math.max(...lens) && lens.filter((l) => l === lens[t.answer - 1]).length === 1;
    });
    expect(longest.length / choice.length).toBeLessThan(0.4);
  });
  it('Rechenaufgaben stimmen', () => {
    for (const t of all) {
      const d = t.data;
      if (t.kind === 'breite') expect(t.answer).toBe(Number(d.max) - Number(d.min));
      if (t.kind === 'anteil') expect(t.answer).toBe((Number(d.k) / 40) * 100);
      if (t.kind === 'koerper') expect(t.answer).toBe(d.lizard ? d.ut : 37);
      if (t.kind === 'ablesen') expect(t.answer).toBe([d.min, d.opt, d.max][Number(d.which)]);
    }
  });
  it('der gründelnde Schwan steht nicht als falsche Antwort bei der Stockente', () => {
    const list = all.filter((t) => t.kind === 'vogel' && t.data.bird === 'stockente');
    expect(list.length).toBeGreaterThan(0);
    for (const t of list) {
      expect(t.choices).toHaveLength(4);
      expect(t.choices!.map((c) => c.de).join()).not.toMatch(/schwan/i);
    }
  });
});
