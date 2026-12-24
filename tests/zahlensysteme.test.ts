import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import type { Base } from '../src/simulations/mathematik/zahlensysteme/common';
import simulation, { moving } from '../src/simulations/mathematik/zahlensysteme/index';
import * as M from '../src/simulations/mathematik/zahlensysteme/model';
import { PRESETS } from '../src/simulations/mathematik/zahlensysteme/presets';
import { oldMessage, oldResult, type OldState } from '../src/simulations/mathematik/zahlensysteme/scene-alt';
import { bundleMessage, bundleResult } from '../src/simulations/mathematik/zahlensysteme/scene-buendeln';
import { showsSolution } from '../src/simulations/mathematik/zahlensysteme/scene-quiz';
import { hourLabel, placeGroups, readSteps, romanMessage, romanResult, type RomanState } from '../src/simulations/mathematik/zahlensysteme/scene-roemisch';
import { bumpDigit, PLACE_MAX, placeMessage, placeResult } from '../src/simulations/mathematik/zahlensysteme/scene-stellen';
import { convertMessage, convertResult, convertRows, convertSteps, type ConvertState } from '../src/simulations/mathematik/zahlensysteme/scene-umrechnen';
import { compareMessage, compareResult, systemRows } from '../src/simulations/mathematik/zahlensysteme/scene-vergleich';
import { checkTask, makeTask, MAX_TASK, TYPES } from '../src/simulations/mathematik/zahlensysteme/tasks';
import { CAPTIONS, IMAGES } from '../src/simulations/mathematik/zahlensysteme/tiles';

const base = (veiled = false, lang: 'de' | 'en' = 'de'): Base => ({ fmt: new Formatter(lang), say: (de, en) => (lang === 'en' ? en : de), veiled, lang });
const BASES = Array.from({ length: 15 }, (_, i) => i + 2);

/** Unabhängige Referenz: römische Zahl aus Ziffernbausteinen je Dezimalstelle. */
function romanRef(n: number): string {
  const unit = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const ten = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'];
  const hundred = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'];
  const thousand = ['', 'M', 'MM', 'MMM'];
  return thousand[Math.floor(n / 1000)]! + hundred[Math.floor(n / 100) % 10]! + ten[Math.floor(n / 10) % 10]! + unit[n % 10]!;
}

describe('Stellenwertsysteme', () => {
  it('hin und zurück für alle Basen', () => {
    for (const b of BASES)
      for (let n = 0; n <= PLACE_MAX; n++) {
        const s = M.toBase(n, b);
        expect(s).toBe(n.toString(b).toUpperCase());
        expect(M.parseBase(s, b)).toBe(n);
        expect(M.valueOf(M.toDigits(n, b), b)).toBe(n);
        expect(M.toDigits(n, b).every((d) => d >= 0 && d < b)).toBe(true);
      }
  });
  it('ungültige Ziffern werden abgelehnt', () => {
    expect(M.parseBase('12', 2)).toBeNull();
    expect(M.parseBase('', 10)).toBeNull();
    expect(M.parseBase('G', 16)).toBeNull();
    expect(M.parseBase('ff', 16)).toBe(255);
    expect(M.minBase('103')).toBe(4);
    expect(M.minBase('A1')).toBe(11);
    expect(M.minBase('0')).toBe(2);
    expect(M.minBase('?')).toBeNull();
  });
  it('Beispielwerte von Hand', () => {
    expect(M.toBase(11, 2)).toBe('1011');
    expect(M.toBase(255, 16)).toBe('FF');
    expect(M.toBase(200, 12)).toBe('148');
    expect(M.toBase(100, 8)).toBe('144');
    expect(M.toBase(194, 5)).toBe('1234');
    expect(M.toBase(2026, 2)).toBe('11111101010');
  });
});

describe('Bündeln', () => {
  it('die Menge bleibt bei jedem Schritt gleich', () => {
    for (const b of [2, 5, 8, 10, 12])
      for (let n = 0; n <= M.bundleMax(b); n += b === 10 ? 7 : 1)
        for (let step = 0; step <= 3; step++) {
          const r = M.bundle(n, b, step);
          expect(M.bundleValue(r.count, b)).toBe(n);
          for (let k = 0; k < step; k++) expect(r.count[k]!).toBeLessThan(b);
        }
  });
  it('nach drei Schritten stehen die Ziffern da (solange vier Stufen reichen)', () => {
    for (const b of [2, 5, 8, 10, 12]) {
      const n = Math.min(M.bundleMax(b), b ** 4 - 1);
      const r = M.bundle(n, b, 3);
      expect(M.toDigits(n, b)).toEqual(r.count.slice(0, M.toDigits(n, b).length).reverse());
    }
  });
  it('Texte: Einzahl und Mehrzahl, Zahl zur Basis', () => {
    expect(bundleResult(base(), { base: 10, n: 11, step: 3 })).toContain('1 Päckchen, 1 Einzelne');
    expect(bundleResult(base(), { base: 2, n: 13, step: 3 })).toContain('1101₂');
    expect(bundleResult(base(false, 'en'), { base: 10, n: 11, step: 1 })).toBe('1 packet, 1 single');
    expect(bundleMessage(base(), { base: 8, n: 20, step: 0 }).text).toContain('einzeln');
  });
});

describe('Umrechnen', () => {
  it('beide Verfahren liefern dieselben Ziffern, zurück ergibt die Zahl', () => {
    for (const b of BASES)
      for (let n = 0; n <= 600; n++) {
        const want = M.toDigits(n, b);
        expect(M.divisionSteps(n, b).map((s) => s.r).reverse()).toEqual(want);
        expect(M.powerSteps(n, b).map((s) => s.digit)).toEqual(want);
        expect(M.hornerSteps(want, b).at(-1)!.after).toBe(n);
        for (const s of M.divisionSteps(n, b)) expect(s.q * b + s.r).toBe(s.n);
        for (const s of M.powerSteps(n, b)) expect(s.digit * s.power + s.rest).toBe(s.before);
      }
  });
  it('13 zur Basis 2: Reste 1, 0, 1, 1', () => {
    expect(M.divisionSteps(13, 2).map((s) => s.r)).toEqual([1, 0, 1, 1]);
    const s: ConvertState = { way: 'div', base: 2, n: 13, step: 13 };
    expect(convertSteps('div', 13, 2)).toBe(4);
    expect(convertRows(base(), s).map((r) => r.mark)).toEqual(['1', '0', '1', '1']);
    expect(convertResult(base(), s)).toBe('13 = 1101₂');
    expect(convertResult(base(), { ...s, way: 'zurueck' })).toBe('1101₂ = 13');
    expect(convertMessage(base(), s).text).toContain('von unten');
  });
  it('höchstens 13 Schritte (passt zum Regler)', () => {
    for (const b of BASES) expect(convertSteps('pot', PLACE_MAX, b)).toBeLessThanOrEqual(13);
  });
});

describe('Stellenwerttafel', () => {
  it('Antippen erhöht genau eine Ziffer und bleibt im Bereich', () => {
    for (const b of [2, 7, 10, 16])
      for (const n of [0, 9, 255, 4095])
        for (let k = 0; k < 4; k++) {
          const next = bumpDigit(n, b, k);
          expect(next).toBeGreaterThanOrEqual(0);
          expect(next).toBeLessThanOrEqual(PLACE_MAX);
          const rest = (v: number) => v - (Math.floor(v / b ** k) % b) * b ** k;
          expect(rest(next)).toBe(rest(n));
        }
    expect(bumpDigit(9, 10, 0)).toBe(0);
    expect(bumpDigit(11, 2, 2)).toBe(15);
  });
  it('Ergebniszeile und Meldungen', () => {
    expect(placeResult(base(), { base: 2, n: 11 })).toBe('1011₂ = 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11');
    expect(placeMessage(base(), { base: 10, n: 200 }).text).toContain('0 hält eine Stelle frei');
    expect(placeMessage(base(), { base: 16, n: 17 }).text).toContain('0 bis F');
  });
});

describe('Römische Zahlen', () => {
  it('alle von 1 bis 3999: wie die Referenz und wieder zurück', () => {
    for (let n = 1; n <= 3999; n++) {
      const s = M.toRoman(n)!;
      expect(s).toBe(romanRef(n));
      expect(M.fromRoman(s)).toBe(n);
      expect(s).not.toMatch(/IIII|XXXX|CCCC|MMMM|VV|LL|DD/);
      expect(readSteps(s).at(-1)!.total).toBe(n);
      expect(placeGroups(n).reduce((a, g) => a + g.value, 0)).toBe(n);
    }
  });
  it('außerhalb und in unüblicher Schreibweise: nichts', () => {
    for (const n of [0, -1, 4000, 2.5]) expect(M.toRoman(n)).toBeNull();
    for (const s of ['', 'IIII', 'IC', 'VX', 'IL', 'ABC', 'MMMM']) expect(M.fromRoman(s)).toBeNull();
  });
  it('Jahreszahlen und Uhr', () => {
    expect(M.toRoman(1994)).toBe('MCMXCIV');
    expect(M.toRoman(1894)).toBe('MDCCCXCIV');
    expect(M.toRoman(444)).toBe('CDXLIV');
    expect(M.toRoman(3888)!.length).toBe(15);
    expect(hourLabel(4, true)).toBe('IIII');
    expect(hourLabel(4, false)).toBe('IV');
    expect(hourLabel(9, true)).toBe('IX');
    const s: RomanState = { view: 'uhr', n: 1, step: 0, hour: 4, four: true };
    expect(romanResult(base(), s)).toContain('IIII');
    expect(romanMessage(base(), s).text).toContain('Gewohnheit');
    expect(romanResult(base(), { ...s, view: 'jahr', n: 1894 })).toContain('MDCCCXCIV = 1894');
  });
});

describe('Ägypten, Babylon, Maya, Zeit', () => {
  it('ägyptisch: Anzahlen ergeben die Zahl, keine Null nötig', () => {
    for (let n = 1; n <= M.EGYPT_MAX; n += 997) {
      const c = M.egyptCounts(n);
      expect(M.egyptValue(c)).toBe(n);
      expect(c.every((x) => x <= 9)).toBe(true);
      expect(M.egyptSigns(n)).toBe(String(n).split('').reduce((a, d) => a + Number(d), 0));
    }
    expect(M.egyptSigns(999999)).toBe(54);
    expect(M.egyptSigns(1326)).toBe(12);
  });
  it('babylonisch: Stellen zur Basis 60', () => {
    expect(M.babylonDigits(75).map((d) => d.value)).toEqual([1, 15]);
    expect(M.babylonDigits(3605).map((d) => d.value)).toEqual([1, 0, 5]);
    expect(M.babylonDigits(215999).map((d) => d.value)).toEqual([59, 59, 59]);
    for (let n = 1; n <= M.BABYLON_MAX; n += 331) {
      const d = M.babylonDigits(n);
      expect(M.valueOf(d.map((x) => x.value), 60)).toBe(n);
      expect(d.every((x) => x.tens <= 5 && x.ones <= 9 && x.tens * 10 + x.ones === x.value)).toBe(true);
    }
    // 1, 60 und 3600 bestehen aus je einem Keil
    for (const n of [1, 60, 3600]) expect(M.babylonSigns(n)).toBe(1);
  });
  it('Maya in reiner Zwanzigerzählung', () => {
    expect(M.mayaDigits(2026)).toEqual([
      { value: 5, bars: 1, dots: 0 },
      { value: 1, bars: 0, dots: 1 },
      { value: 6, bars: 1, dots: 1 },
    ]);
    expect(M.mayaDigits(0)).toEqual([{ value: 0, bars: 0, dots: 0 }]);
    expect(M.mayaSigns(0)).toBe(1);
    expect(M.mayaSigns(20)).toBe(2);
  });
  it('Zeit: hin und zurück', () => {
    expect(M.toSeconds(2, 30, 15)).toBe(9015);
    for (const t of [0, 59, 60, 3599, 3600, 86399]) {
      const x = M.fromSeconds(t);
      expect(M.toSeconds(x.h, x.m, x.s)).toBe(t);
    }
  });
  it('Meldungen: späteres Lückenzeichen ist keine Null, Maya-Kalender', () => {
    const s: OldState = { view: 'bab', egypt: 1, mixed: false, babylon: 3605, gap: true, h: 2, m: 30, s: 15, maya: 2026 };
    expect(oldMessage(base(), s).text).toContain('Eine Zahl Null war es nicht');
    expect(oldMessage(base(), { ...s, gap: false }).text).toContain('kein Zeichen');
    expect(oldMessage(base(), { ...s, view: 'maya' }).text).toContain('18 · 20 = 360');
    expect(oldResult(base(), s)).toBe('3605 = 1 · 3600 + 0 · 60 + 5 · 1');
    expect(oldResult(base(), { ...s, view: 'zeit' })).toContain('9015 s');
    expect(oldResult(base(), { ...s, view: 'aeg', egypt: 1326 })).toContain('12 Zeichen');
  });
});

describe('Vergleichen', () => {
  it('Zeichenzahlen und die Null', () => {
    const rows = systemRows({ n: 2026, base: 2 });
    expect(rows.map((r) => r.signs)).toEqual([4, 11, 6, 10, 16, 3 + 1]);
    expect(systemRows({ n: 0, base: 2 }).filter((r) => r.signs === null).map((r) => r.id)).toEqual(['rom', 'aeg', 'bab']);
    expect(compareMessage(base(), { n: 0, base: 2 }).text).toContain('kein Zahlzeichen');
    expect(compareResult(base(), { n: 5, base: 2 })).toContain('Basis 2: 101₂, 3 Zeichen');
  });
});

describe('verdeckte Ansichten verraten nichts in den Meldungen', () => {
  it('Aufgabenlinks', () => {
    const b = base(true);
    const texts = [
      placeMessage(b, { base: 2, n: 45 }).text,
      convertMessage(b, { way: 'div', base: 2, n: 100, step: 13 }).text,
      romanMessage(b, { view: 'bauen', n: 1999, step: 15, hour: 4, four: true }).text,
      oldMessage(b, { view: 'aeg', egypt: 2305, mixed: false, babylon: 1, gap: false, h: 0, m: 0, s: 0, maya: 0 }).text,
      compareMessage(b, { n: 2026, base: 2 }).text,
    ];
    for (const t of texts) expect(t).not.toMatch(/101101|1100100|MCMXCIX|MMXXVI/);
  });
});

describe('Aufgaben 1 bis 999', () => {
  it('Sollantwort wird angenommen, Auswahl ist eindeutig, Texte sind vollständig', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      expect(t.type).toBe((n - 1) % TYPES);
      expect(t.level).toBe(t.type < 6 ? 'basic' : 'advanced');
      expect(checkTask(t, String(t.answer))).toBe('ok');
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang]).not.toMatch(/undefined|NaN|\^|_/);
        expect(t.solution[lang]).not.toMatch(/undefined|NaN|\^|_/);
      }
      if (t.options) {
        expect(t.options).toHaveLength(4);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(4);
        expect(t.solution.de).toContain(t.options[Number(t.answer) - 1]!.de);
        for (let i = 1; i <= 4; i++) if (i !== t.answer) expect(checkTask(t, String(i))).toBe('no');
      } else if (t.digits) {
        expect(t.solution.de).toContain(String(t.answer));
        expect(checkTask(t, `0${t.answer}`)).toBe('ok');
      } else {
        expect(checkTask(t, String(Number(t.answer) + 1))).toBe('no');
      }
    }
  });
  it('unabhängig aus Aufgabentext und Skizze nachgerechnet', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      const q = t.question.de;
      const k = t.sketch;
      if (t.type === 0) {
        const [, total, per] = /hast (\d+) Murmeln und legst immer (\d+) /.exec(q)!;
        const rest = q.includes('übrig');
        expect(t.answer).toBe(rest ? Number(total) % Number(per) : Math.floor(Number(total) / Number(per)));
        expect(k.kind === 'bundle' && k.n).toBe(Number(total));
      } else if (t.type === 1 && k.kind === 'digits') {
        expect(t.answer).toBe(parseInt(k.code, k.base));
      } else if (t.type === 2) {
        const number = Number(/um (.+) ägyptisch/.exec(q)![1]!.replace(/\D/g, ''));
        expect(t.answer).toBe(String(number).split('').reduce((a, d) => a + Number(d), 0));
      } else if (t.type === 3 && k.kind === 'roman') {
        expect(romanRef(Number(t.answer))).toBe(k.s);
      } else if (t.type === 4) {
        const number = Number(/man (\d+) nach/.exec(q)![1]);
        expect(t.options![Number(t.answer) - 1]!.de).toBe(romanRef(number));
        expect(t.options!.filter((o) => M.fromRoman(o.de) === number)).toHaveLength(1);
      } else if (t.type === 5 && k.kind === 'egypt') {
        expect(t.answer).toBe(k.n);
      } else if (t.type === 6) {
        const [, number, b] = /Zahl (\d+) zur Basis (\d+)/.exec(q)!;
        expect(t.answer).toBe(Number(number).toString(Number(b)).toUpperCase());
      } else if (t.type === 7 && k.kind === 'babylon') {
        expect(t.answer).toBe(k.n);
        expect(M.babylonDigits(k.n)).toHaveLength(2);
        expect(M.babylonDigits(k.n).every((d) => d.value > 0)).toBe(true);
      } else if (t.type === 8 && k.kind === 'gable') {
        expect(romanRef(Number(t.answer))).toBe(k.s);
      } else if (t.type === 9 && k.kind === 'compare') {
        const fits = Array.from({ length: 35 }, (_, i) => i + 2).filter((b) => M.parseBase(k.code, b) === k.n);
        expect(fits).toEqual([t.answer]);
      } else if (t.type === 10) {
        const [, h, m, s] = /(\d+) h (\d+) min (\d+) s/.exec(q)!;
        expect(t.answer).toBe(Number(h) * 3600 + Number(m) * 60 + Number(s));
      } else if (t.type === 11) {
        const b = Number(/Basis (\d+)/.exec(q)![1]);
        const bad = t.options!.filter((o) => M.parseBase(o.de, b) === null);
        expect(bad).toEqual([t.options![Number(t.answer) - 1]]);
      } else expect.fail(`Aufgabe ${n}: Skizze passt nicht zur Art`);
    }
  });
  it('Nummern außerhalb werden begrenzt', () => {
    expect(makeTask(-5)).toEqual(makeTask(1));
    expect(makeTask(99999)).toEqual(makeTask(MAX_TASK));
    expect(makeTask(Number.NaN)).toEqual(makeTask(1));
  });
  it('Eingaben: Tausenderabstand erlaubt, Unsinn ungültig', () => {
    const t = makeTask(11);
    const s = String(t.answer);
    expect(checkTask(t, `${s.slice(0, -3)} ${s.slice(-3)}`)).toBe('ok');
    expect(checkTask(t, `${s.slice(0, -3)}.${s.slice(-3)}`)).toBe('ok');
    for (const bad of ['', 'abc', '1,5', '-3', '1e4']) expect(checkTask(t, bad)).toBe('invalid');
    expect(checkTask(makeTask(5), '7')).toBe('invalid');
    expect(checkTask(makeTask(7), 'XY')).toBe('invalid');
  });
  it('Lösung erst nach richtiger Antwort oder zweitem Versuch', () => {
    expect(showsSolution({ verdict: 'no', tries: 1 })).toBe(false);
    expect(showsSolution({ verdict: 'no', tries: 2 })).toBe(true);
    expect(showsSolution({ verdict: 'ok', tries: 1 })).toBe(true);
  });
});

describe('Simulation: Parameter, Beispiele, Bilder', () => {
  it('jedes Beispiel setzt nur gültige Werte', () => {
    const defs = new Map<string, (typeof simulation.params)[number]>(simulation.params.map((p) => [p.key, p]));
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values as Record<string, unknown>)) {
        const d = defs.get(key)!;
        expect(d, `${preset.id}: ${key}`).toBeTruthy();
        if (d.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(d.min);
          expect(value as number).toBeLessThanOrEqual(d.max);
        } else if (d.type === 'choice') expect(d.options.map((o) => o.value)).toContain(value);
      }
  });
  it('Abspielen bewegt in jeder Ansicht außer Üben etwas', () => {
    const v = Object.fromEntries(simulation.params.map((p) => [p.key, p.default])) as Record<string, unknown>;
    for (const mode of ['buendeln', 'stellen', 'umrechnen', 'roemisch', 'alt', 'vergleich']) {
      for (const ra of ['bauen', 'lesen', 'jahr', 'uhr'])
        for (const av of ['aeg', 'bab', 'zeit', 'maya']) {
          const m = moving({ ...v, mode, ra, av })!;
          expect(m.max).toBeGreaterThan(m.min);
          expect(simulation.params.some((p) => p.key === m.key)).toBe(true);
        }
    }
    expect(moving({ ...v, mode: 'ueben' })).toBeNull();
  });
  it('jedes Bild hat eine Beschriftung in beiden Sprachen', () => {
    expect(Object.keys(CAPTIONS).sort()).toEqual(Object.keys(IMAGES).sort());
    for (const c of Object.values(CAPTIONS)) expect(c.de && c.en).toBeTruthy();
  });
});
