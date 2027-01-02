import { describe, expect, it } from 'vitest';
import { cardiacOutput, CYCLE, cycleTable, endDiastolic, endSystolic, heartAt, heartSound, load, ORGANS, phaseStarts, SAT, saturation, SECTIONS, STATIONS, stationAt } from '../src/simulations/biologie/herz-kreislauf/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/herz-kreislauf/tasks';

const table = cycleTable();

describe('Herz: Prüfwerte aus dem Steckbrief', () => {
  it('Zyklus, Volumen und Druck in Ruhe', () => {
    expect(60 / 75).toBeCloseTo(CYCLE, 12);
    expect(endDiastolic()).toBeCloseTo(120, 0);
    expect(endSystolic()).toBeCloseTo(50, 0);
    expect((endDiastolic() - endSystolic()) / endDiastolic()).toBeCloseTo(0.58, 2);
    const ao = table.map((x) => x.pAo);
    expect(Math.abs(Math.max(...ao) - 120)).toBeLessThan(2);
    expect(Math.abs(Math.min(...ao) - 80)).toBeLessThan(2);
    expect(Math.abs(Math.max(...table.map((x) => x.pV)) - 121)).toBeLessThan(4);
  });
  it('vier Phasen, je einmal und in der richtigen Reihenfolge', () => {
    const order = table.filter((x, i) => i === 0 || x.phase !== table[i - 1]!.phase).map((x) => x.phase);
    expect(order).toEqual(['anspannung', 'austreibung', 'entspannung', 'fuellung']);
    const s = phaseStarts();
    // Austreibung etwa 0,3 s
    expect((s.entspannung - s.austreibung) * CYCLE).toBeGreaterThan(0.24);
    expect((s.entspannung - s.austreibung) * CYCLE).toBeLessThan(0.32);
  });
  it('Klappen folgen allein dem Druckunterschied, nie beide offen', () => {
    for (const x of table) {
      expect(x.mitral).toBe(x.pA > x.pV);
      expect(x.aortic).toBe(x.pV > x.pAo);
      expect(x.mitral && x.aortic).toBe(false);
    }
  });
  it('bei geschlossenen Klappen bleibt das Volumen gleich', () => {
    for (let i = 1; i < table.length; i++) if (!table[i - 1]!.mitral && !table[i - 1]!.aortic) expect(table[i]!.vol).toBeCloseTo(table[i - 1]!.vol, 10);
  });
  it('der Zyklus schließt sich', () => {
    const a = table[0]!;
    const b = table[table.length - 1]!;
    for (const k of ['pV', 'pA', 'pAo', 'vol'] as const) expect(Math.abs(a[k] - b[k])).toBeLessThan(1);
    expect(heartAt(1.25)).toBe(heartAt(0.25));
  });
  it('Herztöne beim Schließen der Klappen', () => {
    expect(heartSound(0)?.nr).toBe(1);
    expect(heartSound(phaseStarts().entspannung + 0.001)?.nr).toBe(2);
    expect(heartSound(0.2)).toBeNull();
  });
});

describe('Kreislauf, Gefäße, Belastung', () => {
  it('Stationen schließen lückenlos an', () => {
    STATIONS.forEach((s, i) => expect(s.from).toBeCloseTo(i ? STATIONS[i - 1]!.to : 0, 12));
    expect(STATIONS[STATIONS.length - 1]!.to).toBe(1);
  });
  it('Sauerstoff wechselt nur in den Kapillaren', () => {
    expect(stationAt(0.22).id).toBe('la');
    expect(saturation(0.22)).toBe(SAT.arm);
    expect(saturation(0.4)).toBe(SAT.reich);
    expect(saturation(0.7)).toBe(SAT.reich);
    expect(saturation(0.95)).toBe(SAT.arm);
  });
  it('durch jeden Abschnitt fließen rund 5 L/min', () => {
    for (const s of SECTIONS) expect(Math.abs(s.v * s.area * 0.06 - 5)).toBeLessThan(0.6);
  });
  it('Herzminutenvolumen und Verteilung', () => {
    expect(cardiacOutput(75, 70)).toBeCloseTo(5.25, 12);
    expect(cardiacOutput(150, 100)).toBeCloseTo(15, 12);
    expect(load(0)).toMatchObject({ rate: 75, stroke: 70 });
    expect(load(71)).toMatchObject({ rate: 150, stroke: 100 });
    for (let b = 0; b <= 100; b++) {
      const l = load(b);
      expect(ORGANS.reduce((s, o) => s + l.organs[o], 0)).toBeCloseTo(l.output, 9);
      for (const o of ORGANS) expect(l.organs[o]).toBeGreaterThan(0);
      expect(l.organs.gehirn).toBeCloseTo(0.75, 9);
    }
  });
});

describe('Herz: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, level)));
  it('jede Aufgabe ist lösbar, eindeutig und zweisprachig', () => {
    for (const t of all) {
      expect(KINDS[t.level]).toContain(t.kind);
      expect(t.question.de).not.toBe(t.question.en);
      expect(t.question.de + t.solution.de).not.toMatch(/undefined|NaN|\{|\||\d\.\d/);
      expect(t.question.en + t.solution.en).not.toMatch(/undefined|NaN|\{|\||\d,\d/);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        for (let i = 1; i <= t.choices.length; i++) expect(checkTask(t, String(i))).toBe(i === t.answer);
      } else {
        expect(checkTask(t, t.answer.toFixed(2).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer * 1.5 + 6))).toBe(false);
      }
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('„Weg ordnen“: die Ziffern ergeben den echten Weg', () => {
    const ids = STATIONS.map((s) => s.id);
    for (const t of all.filter((x) => x.kind === 'ordnen')) {
      const items = String(t.data.items).split(',');
      let at = ids.indexOf(t.data.start as never);
      for (const c of String(t.answer)) {
        at = (at + 1) % ids.length;
        expect(items[Number(c) - 1]).toBe(ids[at]);
      }
    }
  });
  it('alle Bilder kommen vor: Herzphasen, Gefäße, Klappenpunkte', () => {
    const seen = (kind: string, key: string) => new Set(all.filter((t) => t.kind === kind).map((t) => t.data[key])).size;
    expect(seen('phase', 'p')).toBe(4);
    expect(seen('gefaess', 'k')).toBe(3);
    expect(seen('kurve', 'i')).toBe(4);
    expect(seen('teil', 'part')).toBe(8);
    expect(seen('deutung', 'item')).toBe(6);
    expect(seen('aussage', 'right')).toBe(6);
  });
  it('Tausendertrennung mit Leerzeichen, Punkt oder Komma ist erlaubt', () => {
    const t = all.find((x) => x.kind === 'tag' && !x.data.v)!;
    for (const sep of [' ', '.', ',']) expect(checkTask(t, String(t.answer).replace(/(\d{3})$/, `${sep}$1`))).toBe(true);
  });
});
