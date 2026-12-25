import { describe, expect, it } from 'vitest';
import {
  bindingPerNucleon,
  CO2_PER_KG_COAL,
  MEASURED,
  measuredAt,
  measuredBinding,
  plantPower,
  PWR,
  uraniumPerDay,
  chain,
  channelBalanced,
  channelEnergy,
  CHANNELS,
  coalEquivalent,
  collisionsNeeded,
  curve,
  E_THERMAL,
  energyAfter,
  fissionEnergy,
  fusionEnergy,
  householdYears,
  massDefect,
  multiplication,
  remaining,
  stableZ,
  uraniumHeat,
  WASTE,
  xi,
} from '../src/simulations/physik/kernspaltung/model';
import { checkTask, makeTask } from '../src/simulations/physik/kernspaltung/tasks';
import { formatNumber } from '../src/sim-core';
import { bindingMessage } from '../src/simulations/physik/kernspaltung/scene-nucleus';
import { chainState, energyOf, evText, factor } from '../src/simulations/physik/kernspaltung/scene-chain';
import { energyText, massText, wagons } from '../src/simulations/physik/kernspaltung/scene-plant';
import { halfLifeText, percentText, timeText } from '../src/simulations/physik/kernspaltung/scene-waste';

const createFmt = () =>
  ({
    num: (x: number, d = 2) => formatNumber(x, 'de', { decimals: d }),
    fixed: (x: number, d = 2) => x.toFixed(d).replace('.', ','),
  }) as never;

describe('Kernspaltung', () => {
  it('Bindungsenergie pro Nukleon: Maximum bei Eisen (≈ 8,8 MeV)', () => {
    let best = 20;
    for (let A = 20; A <= 240; A++) if (bindingPerNucleon(A) > bindingPerNucleon(best)) best = A;
    expect(best).toBeGreaterThan(50);
    expect(best).toBeLessThan(70);
    expect(bindingPerNucleon(56)).toBeCloseTo(8.8, 0);
    expect(bindingPerNucleon(235)).toBeCloseTo(7.6, 0);
  });

  it('stabile Kerne: mehr Neutronen bei großen Kernen', () => {
    expect(Math.abs(stableZ(56) - 26)).toBeLessThanOrEqual(1);
    expect(stableZ(238)).toBeLessThan(238 / 2);
  });

  it('Spaltung liefert etwa 170–200 MeV, Fusion D+T etwa 17,6 MeV', () => {
    expect(fissionEnergy()).toBeGreaterThan(150);
    expect(fissionEnergy()).toBeLessThan(210);
    expect(fusionEnergy()).toBeCloseTo(17.6, 0);
    expect(curve(4)).toBeCloseTo(7.07, 2);
  });

  it('Kettenreaktion: k = 1 bleibt konstant, k > 1 wächst exponentiell', () => {
    expect(chain(100, 1, 10)).toBe(100);
    expect(chain(1, 2, 10)).toBe(1024);
    expect(multiplication(2.5, 0.4)).toBeCloseTo(1, 12);
  });
});

describe('Spaltkanäle, Massendefekt, Kraftwerk', () => {
  it('alle Spaltkanäle erhalten Nukleonen- und Protonenzahl', () => {
    for (const c of CHANNELS) expect(channelBalanced(c)).toBe(true);
  });
  it('jede Spaltung setzt etwa 150–210 MeV frei', () => {
    for (const c of CHANNELS) {
      const e = channelEnergy(c);
      expect(e).toBeGreaterThan(150);
      expect(e).toBeLessThan(210);
    }
  });
  it('Massendefekt: D-T etwa 17,6 MeV, Sonne etwa 0,7 % der Masse', () => {
    expect(massDefect('dt').E).toBeCloseTo(17.6, 1);
    expect(massDefect('sonne').share).toBeGreaterThan(0.006);
    expect(massDefect('sonne').share).toBeLessThan(0.008);
    expect(massDefect('spaltung').E).toBeGreaterThan(150);
  });
  it('1 g Uran-235 liefert etwa 23 MWh, so viel wie fast 3 t Kohle', () => {
    const J = uraniumHeat(1);
    expect(J / 3.6e9).toBeGreaterThan(21);
    expect(J / 3.6e9).toBeLessThan(24);
    expect(coalEquivalent(J) / 1000).toBeCloseTo(2.8, 0);
    expect(householdYears(J)).toBeGreaterThan(1.5);
  });
});

describe('Übung', () => {
  it('ist reproduzierbar und wechselt die Aufgabenarten', () => {
    expect(makeTask(8)).toEqual(makeTask(8));
    expect(new Set(Array.from({ length: 24 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
  });
  it('erkennt die hinterlegte Antwort', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      const v = t.tol === 0 ? String(t.answer) : String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
      expect(checkTask(t, v)).toBe(true);
      expect(checkTask(t, String(t.answer * 3 + 1))).toBe(false);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
    expect(checkTask(makeTask(1), 'MeV')).toBeNull();
  });
  it('Texte: deutsch mit Komma, englisch mit Punkt', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      expect(t.text.en + t.solution.en).not.toMatch(/\d,\d/);
      expect(t.text.de + t.solution.de).not.toMatch(/\d\.\d/);
    }
  });
});

describe('Moderator und Abfall', () => {
  it('Wasserstoff braucht etwa 18, Graphit etwa 115 Stöße', () => {
    expect(Math.round(collisionsNeeded(1))).toBe(18);
    expect(Math.round(collisionsNeeded(12))).toBeGreaterThan(110);
    expect(Math.round(collisionsNeeded(12))).toBeLessThan(120);
    expect(collisionsNeeded(207)).toBeGreaterThan(1500);
    expect(xi(1)).toBe(1);
    expect(energyAfter(1, collisionsNeeded(1))).toBeCloseTo(E_THERMAL, 9);
  });
  it('Halbwertszeiten: nach einer Halbwertszeit die Hälfte', () => {
    for (const w of WASTE) expect(remaining(w.T, w.T)).toBeCloseTo(0.5, 9);
    expect(remaining(30.1, 100)).toBeCloseTo(0.1, 1);
  });
  it('neue Übungsarten haben eine gültige Antwort', () => {
    for (let n = 1; n <= 80; n++) {
      const t = makeTask(n);
      if (t.kind === 'moderator' || t.kind === 'halflife') expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
    }
  });
});

describe('Messwerte und Kurve', () => {
  it('Stützstellen sind geordnet, Maximum bei Nickel und Eisen', () => {
    for (let i = 1; i < MEASURED.length; i++) expect(MEASURED[i]!.A).toBeGreaterThan(MEASURED[i - 1]!.A);
    const best = [...MEASURED].sort((a, b) => b.b - a.b)[0]!;
    expect(['Fe', 'Ni']).toContain(best.sym);
    for (const m of MEASURED) expect(curve(m.A)).toBeCloseTo(m.b, 9);
    expect(measuredAt(235)!.sym).toBe('U');
    expect(measuredAt(57)).toBeUndefined();
    expect(curve(1)).toBe(0);
    expect(curve(300)).toBeCloseTo(MEASURED[MEASURED.length - 1]!.b, 9);
  });
  it('Massenüberschüsse passen zu den Bindungsenergien (U-235: 7,591 MeV je Nukleon)', () => {
    expect(measuredBinding('U', 235, 92) / 235).toBeCloseTo(7.591, 2);
    expect(measuredBinding('U', 235, 92)).toBeCloseTo(1783.87, 1);
    expect(measuredBinding('Kr', 92, 36) / 92).toBeCloseTo(8.51, 2);
  });
  it('Spaltkanäle: Lehrbuchwert Ba + Kr etwa 173 MeV, gleich dem Massendefekt', () => {
    expect(channelEnergy(CHANNELS[0]!)).toBeCloseTo(173.3, 0);
    expect(channelEnergy(CHANNELS[0]!)).toBeCloseTo(massDefect('spaltung').E, 0);
    expect(fusionEnergy()).toBeCloseTo(massDefect('dt').E, 1);
  });
});

describe('Kraftwerk', () => {
  it('Leistungsbilanz geht auf, abgeschaltet bleibt die Nachzerfallswärme', () => {
    for (const running of [true, false]) {
      const p = plantPower(running);
      expect(p.electric + p.waste).toBe(p.heat);
    }
    expect(plantPower(false).heat).toBe(234);
    expect(plantPower(true).electric / plantPower(true).heat).toBeCloseTo(1 / 3, 2);
  });
  it('rund 4 kg Uran-235 am Tag, entspricht gut 11 000 t Kohle', () => {
    const kg = uraniumPerDay(PWR.thermalMW);
    expect(kg).toBeCloseTo(4.1, 1);
    expect(coalEquivalent(uraniumHeat(kg * 1000)) / 1000).toBeCloseTo((3900e6 * 86400) / 29e6 / 1000, 0);
  });
  it('Güterwagen: Bildzahl passt in den Platz und deckt die Menge ab', () => {
    for (const kg of [2800, 1.16e7, 1.4e7]) {
      for (const cap of [1, 8, 24]) {
        const w = wagons(kg, cap);
        expect(w.count).toBeLessThanOrEqual(cap);
        expect(w.count * w.per * 60000).toBeGreaterThanOrEqual(kg - 1e-6);
      }
    }
  });
});

describe('Kohlevergleich', () => {
  it('CO₂ je kg Steinkohle entspricht rund 74 % Kohlenstoff', () => {
    expect(CO2_PER_KG_COAL).toBeCloseTo(0.74 * (44 / 12), 1);
  });
});

describe('Kettenreaktion', () => {
  it('die Beispiele sind wirklich kritisch, unter- und überkritisch', () => {
    expect(factor({ stab: 20, leck: 50 })).toBeCloseTo(1, 9);
    expect(chainState(factor({ stab: 20, leck: 50 }))).toBe('crit');
    expect(chainState(factor({ stab: 70, leck: 30 }))).toBe('sub');
    expect(chainState(factor({ stab: 10, leck: 30 }))).toBe('sup');
  });
});

describe('Zwölf Aufgabenarten (1–999)', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  const text = (n: number, d: number) => n.toFixed(d).replace('.', ',');
  it('zwei Niveaus, je sechs Arten', () => {
    for (let i = 0; i < 24; i++) expect(all[i]!.level).toBe(i % 12 < 6 ? 'basic' : 'advanced');
  });
  it('jede Lösung wird angenommen, auch die angezeigte gerundete Zahl', () => {
    for (const t of all) {
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      if (!t.choices && !Number.isInteger(t.answer)) expect(checkTask(t, text(t.answer, t.answer < 20 ? 2 : 0))).toBe(true);
      expect(t.photos.length).toBeGreaterThanOrEqual(1);
    }
  });
  it('keine doppelten Antwortmöglichkeiten', () => {
    for (const t of all) {
      if (!t.choices) continue;
      for (const l of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[l])).size).toBe(t.choices.length);
    }
  });
  it('Einheiten stehen nie nach einem umbrechbaren Leerzeichen', () => {
    for (const t of all) {
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) expect(s).not.toMatch(/\d (MeV|MWh|MJ|MW|kg|g|u|t|J|%|Jahre|years)(?![\wäöü])/);
    }
  });
  it('Aufgaben-Fotos verraten die Lösung nicht (Moderator ohne Graphit und Steuerstäbe)', () => {
    for (const t of all.filter((x) => x.kind === 'moderator')) expect(t.photos).not.toContain('steuerstaebe');
  });
  it('unsinnige Eingaben und Nummern', () => {
    expect(checkTask(makeTask(1), '')).toBeNull();
    expect(checkTask(makeTask(1), '1e3')).toBeNull();
    expect(checkTask(makeTask(1), '-2')).toBeNull();
    expect(makeTask(0)).toEqual(makeTask(1));
    expect(makeTask(5000)).toEqual(makeTask(999));
    expect(makeTask(NaN)).toEqual(makeTask(1));
  });
});

describe('Ansichten: Texte zu den Zahlen', () => {
  const v = { lang: 'de' as const, fmt: createFmt() };
  it('Bindung: angezeigte Summe passt zu A mal B je Nukleon', () => {
    expect(bindingMessage(v, { A: 235 }).B).toContain('1784');
    expect(bindingMessage(v, { A: 57 }).B).toContain('geschätzt');
  });
  it('Abfall: Zeit und Rest lesbar', () => {
    expect(timeText(v, -1.1)).toContain('Tagen');
    expect(timeText(v, 2)).toContain('Jahren');
    expect(percentText(v, 0.5)).toBe('50\u00a0%');
    expect(percentText(v, 1e-9)).toContain('<');
    expect(halfLifeText(v, 8.02 / 365.25)).toContain('Tage');
  });
  it('Moderator: Energie fällt von 2 MeV bis zur thermischen Energie', () => {
    expect(energyOf('wasser', 0)).toBe(2e6);
    expect(energyOf('wasser', 100)).toBe(E_THERMAL);
    expect(evText(v, 2e6)).toContain('MeV');
    expect(evText(v, 0.025)).toContain('eV');
  });
  it('Energie- und Massenangaben mit passender Einheit', () => {
    expect(energyText(v, uraniumHeat(1))).toContain('MWh');
    expect(energyText(v, uraniumHeat(5000))).toContain('GWh');
    expect(massText(v, 4.1)).toBe('4,1\u00a0kg');
    expect(massText(v, coalEquivalent(uraniumHeat(1)))).toContain('t');
  });
});
