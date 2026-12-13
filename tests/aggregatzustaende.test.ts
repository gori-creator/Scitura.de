/**
 * Aggregatzustände: Stoffdaten (Abgleich mit dem Chemie-Kern), Zustand bei einer
 * Temperatur, Übergänge, Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import { elementProperties } from '../src/sim-core/chem';
import {
  atTransition,
  checkTask,
  fmtT,
  makeTask,
  parseAnswer,
  PARTICLE_TEXT,
  ROOM,
  STATE_NAME,
  stateAt,
  STATES,
  substanceById,
  SUBSTANCES,
  TASK_KINDS,
  TRANSITION_INFO,
  transitionBetween,
  TRANSITIONS,
  transitionsOnPath,
} from '../src/simulations/chemie/aggregatzustaende/model';

describe('Stoffdaten', () => {
  it('hat 13 Stoffe mit sinnvollen Werten', () => {
    expect(SUBSTANCES).toHaveLength(13);
    for (const s of SUBSTANCES) {
      expect(s.mp).toBeGreaterThan(-273);
      expect(s.bp).toBeGreaterThanOrEqual(s.mp);
      expect(s.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(s.name.de.length).toBeGreaterThan(2);
      expect(s.name.en.length).toBeGreaterThan(2);
      if (s.sublimes) expect(s.bp).toBe(s.mp);
    }
    expect(new Set(SUBSTANCES.map((s) => s.id)).size).toBe(SUBSTANCES.length);
  });

  it('Elemente stimmen mit dem Chemie-Kern überein (± 1 °C)', () => {
    for (const s of SUBSTANCES.filter((x) => x.z)) {
      const e = elementProperties(s.z!)!;
      expect(Math.abs(s.mp - e.meltingPoint!)).toBeLessThanOrEqual(1);
      expect(Math.abs(s.bp - e.boilingPoint!)).toBeLessThanOrEqual(1);
    }
  });

  it('Schulbuchwerte', () => {
    expect([substanceById('wasser').mp, substanceById('wasser').bp]).toEqual([0, 100]);
    expect([substanceById('ethanol').mp, substanceById('ethanol').bp]).toEqual([-114, 78]);
    expect([substanceById('stickstoff').mp, substanceById('stickstoff').bp]).toEqual([-210, -196]);
    expect([substanceById('kochsalz').mp, substanceById('kochsalz').bp]).toEqual([801, 1465]);
    expect(substanceById('co2').sublimes).toBe(true);
    expect(substanceById('co2').mp).toBe(-79);
  });

  it('fällt bei unbekannter Kennung auf Wasser zurück', () => {
    expect(substanceById('gibt-es-nicht').id).toBe('wasser');
  });
});

describe('Zustand bei einer Temperatur', () => {
  const w = substanceById('wasser');
  it('Wasser: Eis, Wasser, Dampf', () => {
    expect(stateAt(w, -10)).toBe('solid');
    expect(stateAt(w, 20)).toBe('liquid');
    expect(stateAt(w, 120)).toBe('gas');
  });

  it('an der Grenze gilt der wärmere Zustand', () => {
    expect(stateAt(w, 0)).toBe('liquid');
    expect(stateAt(w, 100)).toBe('gas');
    expect(atTransition(w, 0)).toBe('mp');
    expect(atTransition(w, 100)).toBe('bp');
    expect(atTransition(w, 50)).toBeNull();
  });

  it('Trockeneis ist nie flüssig', () => {
    const c = substanceById('co2');
    for (let t = -273; t <= 3000; t += 7) expect(stateAt(c, t)).not.toBe('liquid');
    expect(stateAt(c, -100)).toBe('solid');
    expect(stateAt(c, -50)).toBe('gas');
    expect(atTransition(c, -79)).toBe('mp');
  });

  it('bei Raumtemperatur: Quecksilber und Brom flüssig, Sauerstoff gasförmig, Eisen fest', () => {
    expect(stateAt(substanceById('quecksilber'), ROOM)).toBe('liquid');
    expect(stateAt(substanceById('brom'), ROOM)).toBe('liquid');
    expect(stateAt(substanceById('sauerstoff'), ROOM)).toBe('gas');
    expect(stateAt(substanceById('butan'), ROOM)).toBe('gas');
    expect(stateAt(substanceById('eisen'), ROOM)).toBe('solid');
    expect(stateAt(substanceById('kochsalz'), ROOM)).toBe('solid');
  });

  it('jeder Stoff durchläuft beim Erwärmen fest → (flüssig →) gasförmig', () => {
    for (const s of SUBSTANCES) {
      let last = 0;
      for (let t = -273; t <= 3000; t += 1) {
        const k = STATES.indexOf(stateAt(s, t));
        expect(k).toBeGreaterThanOrEqual(last);
        last = k;
      }
      expect(stateAt(s, -273)).toBe('solid');
      expect(stateAt(s, 3000)).toBe('gas');
    }
  });
});

describe('Übergänge', () => {
  it('sechs Übergänge, je zwei Zustände, Paare mit umgekehrter Energie', () => {
    expect(TRANSITIONS).toHaveLength(6);
    for (const tr of TRANSITIONS) {
      const i = TRANSITION_INFO[tr];
      expect(i.from).not.toBe(i.to);
      expect(transitionBetween(i.from, i.to)).toBe(tr);
      const back = TRANSITION_INFO[transitionBetween(i.to, i.from)!];
      expect(back.absorbs).toBe(!i.absorbs);
    }
  });

  it('Energie wird zugeführt, wenn die Teilchen beweglicher werden', () => {
    const order = (s: string) => STATES.indexOf(s as never);
    for (const tr of TRANSITIONS) {
      const i = TRANSITION_INFO[tr];
      expect(i.absorbs).toBe(order(i.to) > order(i.from));
    }
    expect(TRANSITION_INFO.schmelzen.absorbs).toBe(true);
    expect(TRANSITION_INFO.kondensieren.absorbs).toBe(false);
    expect(TRANSITION_INFO.resublimieren.absorbs).toBe(false);
  });

  it('Weg beim Erwärmen und Abkühlen', () => {
    const w = substanceById('wasser');
    expect(transitionsOnPath(w, -20, 120)).toEqual(['schmelzen', 'verdampfen']);
    expect(transitionsOnPath(w, 120, -20)).toEqual(['kondensieren', 'erstarren']);
    expect(transitionsOnPath(w, 20, 80)).toEqual([]);
    expect(transitionsOnPath(w, 120, 50)).toEqual(['kondensieren']);
    expect(transitionsOnPath(substanceById('co2'), -100, 20)).toEqual(['sublimieren']);
    expect(transitionsOnPath(substanceById('co2'), 20, -100)).toEqual(['resublimieren']);
    expect(transitionsOnPath(substanceById('stickstoff'), 20, -200)).toEqual(['kondensieren']);
  });

  it('Texte in beiden Sprachen', () => {
    for (const st of STATES) {
      expect(STATE_NAME[st].de.length).toBeGreaterThan(2);
      expect(PARTICLE_TEXT[st].en.length).toBeGreaterThan(40);
    }
    for (const tr of TRANSITIONS) {
      expect(TRANSITION_INFO[tr].example.de.length).toBeGreaterThan(20);
      expect(TRANSITION_INFO[tr].example.en.length).toBeGreaterThan(20);
    }
  });
});

describe('Format und Eingabe', () => {
  it('Temperaturen mit echtem Minuszeichen', () => {
    expect(fmtT('de', -78)).toBe('−78 °C');
    expect(fmtT('de', 100)).toBe('100 °C');
    expect(fmtT('en', -0.4)).toBe('0 °C');
  });

  it('liest Antworten', () => {
    expect(parseAnswer('−196')).toBe(-196);
    expect(parseAnswer('-196 °C')).toBe(-196);
    expect(parseAnswer('373 K')).toBe(373);
    expect(parseAnswer('2,5')).toBe(2.5);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('heiß')).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('zwölf Aufgabenarten, je sechs Grund- und erhöhtes Niveau', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const levels = TASK_KINDS.map((_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 1)).toHaveLength(6);
    expect(levels.filter((l) => l === 2)).toHaveLength(6);
  });

  it('ist für dieselbe Nummer immer gleich', () => {
    for (let n = 1; n <= 30; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('jede Aufgabe ist mit der eigenen Lösung richtig und eindeutig', () => {
    for (let n = 1; n <= 360; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % 12]);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(SUBSTANCES.some((s) => s.id === t.substance)).toBe(true);
      if (t.choices) {
        expect(t.tol).toBe(0);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.choices.length).toBeGreaterThanOrEqual(2);
      }
      expect(t.text.de).not.toMatch(/undefined|NaN/);
      expect(t.solution.en).not.toMatch(/undefined|NaN/);
    }
  });

  it('falsche Antworten werden erkannt', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer + 5))).toBe(false);
    }
  });

  it('Zustandsfrage passt zum Modell', () => {
    for (let n = 1; n <= 360; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('state');
      const temp = Number(t.text.de.match(/bei (−?\d+) °C\?/)![1]!.replace('−', '-'));
      expect(STATES[t.answer - 1]).toBe(stateAt(substanceById(t.substance), temp));
      expect(atTransition(substanceById(t.substance), temp)).toBeNull();
    }
  });

  it('Kelvin: Temperatur + 273', () => {
    for (let n = 10; n <= 360; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('kelvin');
      const s = substanceById(t.substance);
      expect([s.mp + 273, s.bp + 273]).toContain(t.answer);
    }
  });

  it('Gase zählen: Antwort zwischen 0 und 5', () => {
    for (let n = 7; n <= 360; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('count');
      expect(t.answer).toBeGreaterThanOrEqual(0);
      expect(t.answer).toBeLessThanOrEqual(5);
    }
  });

  it('Trockeneis sublimiert', () => {
    const t = makeTask(12);
    expect(t.kind).toBe('dryIce');
    expect(t.choices![t.answer - 1]!.de).toMatch(/sublimiert/);
  });
});
