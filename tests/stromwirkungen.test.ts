import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import def from '../src/simulations/physik/stromwirkungen/index';
import { PRESETS } from '../src/simulations/physik/stromwirkungen/presets';
import { CONCEPTS, EFFECTS, MEASURES } from '../src/simulations/physik/stromwirkungen/tasks';
import {
  bodyCurrent,
  BREAKER,
  cableResistance,
  checkTask,
  contactVoltage,
  cost,
  current,
  danger,
  dayUse,
  energyKWh,
  faultOutcome,
  fuseBlows,
  heat,
  heatPower,
  holdForce,
  householdCurrent,
  layerThickness,
  makeTask,
  platedMass,
  power,
  supplyCurrents,
} from '../src/simulations/physik/stromwirkungen/model';

describe('Stromwirkungen und Sicherung', () => {
  it('mehr Spannung → mehr Strom', () => {
    expect(current(12, 'lampe', false)).toBeGreaterThan(current(6, 'lampe', false));
  });

  it('Kurzschluss: sehr großer Strom, Sicherung brennt durch', () => {
    const I = current(6, 'lampe', true);
    expect(I).toBeGreaterThan(10);
    expect(fuseBlows(I, 2)).toBe(true);
    expect(fuseBlows(current(6, 'lampe', false), 2)).toBe(false);
    expect(power(6, 'lampe', true)).toBe(0);
  });
});

describe('Gefahren', () => {
  it('Batterie ungefährlich, Steckdose lebensgefährlich', () => {
    expect(danger(bodyCurrent(1.5, false))).toBe('none');
    expect(danger(bodyCurrent(230, false))).toBe('deadly');
  });

  it('nasse Haut erhöht den Strom', () => {
    expect(bodyCurrent(24, true)).toBeGreaterThan(bodyCurrent(24, false));
    expect(danger(bodyCurrent(24, true))).toBe('cramp');
  });
});

describe('Haushalt', () => {
  it('Ströme addieren sich, über 16 A löst die Sicherung aus', () => {
    expect(householdCurrent(['kocher'])).toBeCloseTo(2000 / 230, 10);
    expect(householdCurrent(['kocher', 'toaster', 'lampe', 'laden'])).toBeLessThan(BREAKER);
    expect(householdCurrent(['kocher', 'foehn', 'heizer'])).toBeGreaterThan(BREAKER);
  });
  it('Kosten: 2 kW eine Stunde bei 0,35 €/kWh = 0,70 €', () => {
    expect(cost(2000, 1)).toBeCloseTo(0.7, 12);
  });
});

describe('Schutzmaßnahmen', () => {
  it('mit Schutzleiter löst die Sicherung aus, niemand wird durchströmt', () => {
    const o = faultOutcome(true, false, true);
    expect(o.breaker).toBe(true);
    expect(o.bodyMA).toBe(0);
  });
  it('ohne Schutzleiter: 115 mA, lebensgefährlich; mit FI wird abgeschaltet', () => {
    expect(faultOutcome(false, false, true).bodyMA).toBeCloseTo(115, 6);
    expect(faultOutcome(false, false, true).danger).toBe('deadly');
    expect(faultOutcome(false, true, true).rcd).toBe(true);
    expect(faultOutcome(false, false, false).bodyMA).toBe(0);
  });
});

describe('Vogel auf der Leitung', () => {
  it('auf einem Seil liegt fast keine Spannung an', () => {
    expect(contactVoltage('eins')).toBeLessThan(0.01);
    expect(contactVoltage('zwei')).toBe(400);
    expect(contactVoltage('boden')).toBe(230);
  });
});

describe('Übung Strom', () => {
  it('jede Aufgabe ist mit ihrer Antwort richtig, mit einer falschen nicht', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer * 1.5 + 1))).toBe(false);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(t.text.de).not.toMatch(/\d\.\d/);
      expect(t.text.en).not.toMatch(/\d,\d/);
    }
  });
});

describe('Verkupfern und Schrottkran', () => {
  it('Faraday: etwa 1,19 g Kupfer und 4 g Silber pro Amperestunde', () => {
    expect(platedMass(1, 60, 'cu')).toBeCloseTo(1.186, 2);
    expect(platedMass(1, 60, 'ag')).toBeCloseTo(4.025, 2);
    expect(platedMass(2, 30, 'cu')).toBeCloseTo(platedMass(1, 60, 'cu'), 9);
  });
  it('Schichtdicke in Mikrometern', () => {
    // 1 g Kupfer auf 50 cm²: 1 / (8,96 · 50) cm ≈ 22 µm
    expect(layerThickness(1, 'cu', 50)).toBeCloseTo(22.3, 1);
  });
  it('Haltekraft wächst mit Windungen mal Strom und bleibt begrenzt', () => {
    expect(holdForce(500, 0)).toBe(0);
    expect(holdForce(500, 2)).toBeCloseTo(holdForce(1000, 1), 9);
    expect(holdForce(1000, 5)).toBeGreaterThan(holdForce(500, 3));
    expect(holdForce(1000, 5)).toBeLessThan(12000);
    // Beispiele: 500 Windungen, 3 A heben 600 kg; 300 Windungen, 2 A nicht 1000 kg
    expect(holdForce(500, 3)).toBeGreaterThan(600 * 9.81);
    expect(holdForce(300, 2)).toBeLessThan(1000 * 9.81);
  });
  it('neue Übungsarten kommen vor und sind lösbar', () => {
    const kinds = new Set(Array.from({ length: 24 }, (_, i) => makeTask(i + 1).kind));
    expect(kinds.size).toBe(12);
    for (let n = 1; n <= 80; n++) {
      const t = makeTask(n);
      if (t.kind === 'plate' || t.kind === 'magnet') {
        expect(checkTask(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
        expect(t.answer).toBeGreaterThan(0);
      }
    }
  });
});

/* Unabhängig nachgerechnet: Formeln hier neu hingeschrieben, nicht aus dem Modell abgeleitet. */

const DEVICE_OHM = { lampe: 12, heiz: 4, spule: 6, wasser: 20 } as const;
const zahl = (s: string): number[] => (s.replace(/\u00a0/g, ' ').match(/\d+(?:,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));

describe('Ohm, Leistung, Wärme und Energie', () => {
  it('I = U/R und P = U·I für jedes Gerät und jede Spannung', () => {
    for (const [d, R] of Object.entries(DEVICE_OHM)) {
      for (let U = 1; U <= 12; U++) {
        const I = current(U, d as keyof typeof DEVICE_OHM, false);
        expect(I).toBeCloseTo(U / R, 12);
        expect(power(U, d as keyof typeof DEVICE_OHM, false)).toBeCloseTo((U * U) / R, 12);
      }
    }
  });
  it('Leitungswiderstand R = ρ·l/A mit Kupfer', () => {
    expect(cableResistance(10, 1.5)).toBeCloseTo((2 * 1.78e-8 * 10) / 1.5e-6, 9) // Hin- und Rückleiter;
    expect(cableResistance(20, 1.5)).toBeCloseTo(2 * cableResistance(10, 1.5), 12);
  });
  it('Q = R·I²·t: doppelter Strom, vierfache Wärme', () => {
    expect(heat(10, 0.3, 600)).toBeCloseTo(18000, 6);
    expect(heat(20, 0.3, 600)).toBeCloseTo(4 * heat(10, 0.3, 600), 6);
    expect(heatPower(16, 0.24)).toBeCloseTo(61.44, 6);
  });
  it('E = P·t in kWh', () => {
    expect(energyKWh(2000, 5 / 60)).toBeCloseTo(1 / 6, 12);
    expect(energyKWh(17, 24)).toBeCloseTo(0.408, 12);
  });
  it('viel Watt heißt nicht viel Verbrauch: Kocher 5 Minuten braucht weniger als der Kühlschrank', () => {
    const day = dayUse(5, 5);
    const E = (id: string) => {
      const d = day.find((x) => x.id === id)!;
      return (d.P * d.hours) / 1000;
    };
    expect(day).toHaveLength(7);
    expect(E('kocher')).toBeLessThan(E('kuehl'));
    expect(dayUse(30, 5).find((x) => x.id === 'kocher')!.hours).toBeCloseTo(0.5, 12);
  });
});

describe('Was Sicherung und FI sehen', () => {
  it('Überlast: beide Leiter gleich, nur die Sicherung schaltet', () => {
    const c = supplyCurrents('ueberlast', true, true, true, false);
    expect(c.L).toBe(c.N);
    expect(c.diffMA).toBe(0);
    expect(c.breaker).toBe(true);
    expect(c.rcd).toBe(false);
  });
  it('beide Leiter berührt: Strom durch den Körper, weder FI noch Sicherung', () => {
    const c = supplyCurrents('beide', true, true, false, true);
    expect(c.bodyMA).toBeCloseTo((230 / 2000) * 1000, 9);
    expect(c.diffMA).toBe(0);
    expect(c.rcd || c.breaker).toBe(false);
  });
  it('Gehäuseschluss: mit Schutzleiter löst die Sicherung aus, ohne misst der FI erst beim Berühren', () => {
    expect(supplyCurrents('defekt', true, false, true, false).breaker).toBe(true);
    expect(supplyCurrents('defekt', false, true, true, false).rcd).toBe(false);
    const c = supplyCurrents('defekt', false, true, true, true);
    expect(c.rcd).toBe(true);
    expect((c.L - c.N) * 1000).toBeCloseTo(c.diffMA, 6);
  });
});

describe('Faraday mit Wertigkeit und molarer Masse', () => {
  const METALLE = { cu: [63.546, 2], ag: [107.868, 1], ni: [58.693, 2] } as const;
  it('m = I·t·M / (z·F) für Kupfer, Silber und Nickel', () => {
    for (const [id, [M, z]] of Object.entries(METALLE)) {
      for (const I of [0.5, 1, 2]) {
        expect(platedMass(I, 45, id as 'cu' | 'ag' | 'ni')).toBeCloseTo((I * 45 * 60 * M) / (z * 96485.33), 2);
      }
    }
  });
});

describe('Aufgaben: aus dem Aufgabentext nachgerechnet', () => {
  const alle = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('zwölf Arten auf zwei Niveaus, je zur Hälfte', () => {
    const erste = alle.slice(0, 12);
    expect(new Set(erste.map((t) => t.kind)).size).toBe(12);
    expect(erste.filter((t) => t.level === 'basic')).toHaveLength(6);
  });

  it('Rechenaufgaben', () => {
    for (const t of alle) {
      const n = zahl(t.text.de);
      if (t.kind === 'I') expect(t.answer).toBeCloseTo(n[0]! / n[1]!, 9);
      if (t.kind === 'ohm') expect(t.answer).toBeCloseTo((n[0]! * n[0]!) / n[1]!, 9);
      if (t.kind === 'heat') expect(t.answer).toBeCloseTo((n[0]! * n[2]! ** 2 * n[1]! * 60) / 1000, 9);
      if (t.kind === 'magnet') expect(t.answer * n[2]!).toBeCloseTo(n[0]! * n[1]!, 9);
      if (t.kind === 'body') expect(t.answer).toBeCloseTo((n[1]! / n[0]!) * 1000, 9);
      if (t.kind === 'rcd') expect(t.answer).toBeCloseTo((n[0]! - n[1]!) * 1000, 6);
      // Pro Amperestunde steht gerundet im Text
      if (t.kind === 'plate') expect(t.answer).toBeCloseTo((n[0]! / 60) * n[1]! * n[2]!, 1);
    }
  });

  it('Sicherung und Kosten', () => {
    for (const t of alle) {
      const n = zahl(t.text.de);
      if (t.kind === 'fuse') {
        const P = n.slice(1).reduce((a, b) => a + b, 0);
        expect(t.answer).toBe(P / 230 > 16 ? 1 : 2);
      }
      if (t.kind === 'cost') {
        const h = /eine Stunde/.test(t.text.de) ? 1 : n[1]!;
        expect(t.answer).toBeCloseTo((n[0]! / 1000) * h * 0.35, 9);
      }
    }
  });

  it('Auswahlaufgaben haben eindeutige Antworten in beiden Sprachen', () => {
    for (const t of alle) {
      if (!t.choices) continue;
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(t.answer).toBeGreaterThanOrEqual(1);
      expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
    }
  });

  it('die gerundete Lösung gilt, Einheit und Komma sind erlaubt', () => {
    for (const t of alle) {
      if (t.choices) continue;
      const s = t.answer.toFixed(t.answer < 1 ? 3 : 2).replace('.', ',');
      expect(checkTask(t, s)).toBe(true);
      expect(checkTask(t, `${s} ${t.unit}`)).toBe(true);
    }
  });

  it('Fotos und Skizzenbeschriftungen verraten die Zahl nicht', () => {
    for (const t of alle) {
      if (t.choices || t.kind === 'rcd') continue;
      const lösung = `${String(Math.round(t.answer * 100) / 100).replace('.', ',')}\u00a0${t.unit}`;
      for (const l of t.labels) expect(l.de).not.toBe(lösung);
      expect(t.photos.length).toBeGreaterThan(0);
      expect(t.photos.length).toBeLessThanOrEqual(3);
    }
  });

  it('ungültige Nummern und Eingaben', () => {
    expect(makeTask(0).text.de).toBe(makeTask(1).text.de);
    expect(makeTask(Number.NaN).text.de).toBe(makeTask(1).text.de);
    expect(makeTask(5000).text.de).toBe(makeTask(999).text.de);
    expect(checkTask(makeTask(3), '')).toBeNull();
    expect(checkTask(makeTask(3), 'viel')).toBeNull();
  });

  it('jede Fehlvorstellung hat eine richtige und zwei falsche Antworten', () => {
    expect(CONCEPTS.length).toBeGreaterThanOrEqual(6);
    for (const c of CONCEPTS) expect(c.wrong).toHaveLength(2);
    expect(MEASURES.map((m) => m.kind)).toContain(4);
    expect(EFFECTS.every((e) => e.photos.length > 0)).toBe(true);
  });
});

describe('Links im Lernmaterial und Beispiele', () => {
  const params = def.params as unknown as { key: string; type: string; options?: { value: string }[]; min?: number; max?: number; step?: number }[];
  const prüfe = (key: string, value: string) => {
    const p = params.find((x) => x.key === key);
    expect(p, `Parameter ${key}`).toBeDefined();
    if (p!.options) expect(p!.options.map((o) => o.value), key).toContain(value);
    if (p!.min !== undefined) expect(Number(value), key).toBeGreaterThanOrEqual(p!.min);
    if (p!.max !== undefined) expect(Number(value), key).toBeLessThanOrEqual(p!.max);
  };

  it('jeder Link nennt bekannte Parameter mit gültigen Werten', () => {
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/stromwirkungen.md`, 'utf8');
      const links = [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
      expect(links.length).toBeGreaterThanOrEqual(20);
      for (const l of links) for (const [k, v] of new URLSearchParams(l)) if (!k.startsWith('_')) prüfe(k, v);
    }
  });

  it('mindestens zwölf Beispiele, jeder Wert gültig', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const p of PRESETS) for (const [k, v] of Object.entries(p.values)) prüfe(k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
  });
});
