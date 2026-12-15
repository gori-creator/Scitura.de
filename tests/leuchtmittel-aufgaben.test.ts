import { describe, expect, it } from 'vitest';
import { checkTask, co2Saved, efficacyOf, energySaved, makeTask, TASK_COUNT } from '../src/simulations/chemie/leuchtmittel/tasks';
import { co2PerYear, ledWavelength, phosphorLoss, photonEnergy, wienPeak } from '../src/simulations/chemie/leuchtmittel/model';

describe('Leuchtmittel – Aufgaben', () => {
  it('hat 12 Arten, sechs grundlegend und sechs erhöht', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= 12; n++) expect(makeTask(n).level).toBe(n <= 6 ? 'basic' : 'advanced');
  });

  it('ist reproduzierbar und wechselt die Zahlen nach einer Runde', () => {
    expect(makeTask(5)).toEqual(makeTask(5));
    const a = new Set<string>();
    for (const n of [7, 19, 31, 43, 55, 67]) a.add(makeTask(n).question.de);
    expect(a.size).toBeGreaterThan(2);
  });

  it('hat vollständige Texte in beiden Sprachen und keine NaN', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang].length, `${n} ${lang}`).toBeGreaterThan(10);
        expect(t.solution[lang].length, `${n} ${lang}`).toBeGreaterThan(10);
        expect(t.question[lang] + t.solution[lang], `${n} ${lang}`).not.toMatch(/NaN|undefined|Infinity/);
        for (const o of t.options ?? []) expect(o[lang].length).toBeGreaterThan(1);
      }
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(t.tolerance).toBeGreaterThan(0);
        expect(t.unit).toBeTruthy();
      }
    }
  });

  it('prüft Auswahl (Nummer) und Zahlen mit Toleranz und Einheit', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      if (t.options) {
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '99')).toBe('invalid');
      } else {
        const a = t.answer;
        expect(checkTask(t, String(a).replace('.', ','))).toBe('ok');
        expect(checkTask(t, `${a.toFixed(2)} ${t.unit}`)).toBe('ok');
        expect(checkTask(t, String(a + (t.tolerance ?? 0) * 3))).toBe('wrong');
      }
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });

  it('rechnet die Zahlenaufgaben mit dem Modell nach', () => {
    const find = (kind: number) => Array.from({ length: 24 }, (_, i) => makeTask(kind + 12 * i));
    for (const t of find(7)) {
      const T = Number(t.question.de.match(/Temperatur (\d+) K/)![1]);
      expect(t.answer).toBeCloseTo(wienPeak(T), 5);
    }
    for (const t of find(8)) {
      const eg = Number(t.question.en.match(/band gap ([\d.]+) eV/)![1]);
      expect(t.answer).toBeCloseTo(ledWavelength(eg), 5);
    }
    for (const t of find(9)) {
      const nm = Number(t.question.de.match(/Wellenlänge (\d+) nm/)![1]);
      expect(t.answer).toBeCloseTo(photonEnergy(nm), 5);
    }
    for (const t of find(10)) {
      const [, lm, w] = t.question.de.match(/gibt (\d+) lm Lichtstrom ab und nimmt (\d+) W/)!;
      expect(t.answer).toBeCloseTo(efficacyOf(Number(lm), Number(w)), 5);
    }
    for (const t of find(11)) {
      const [, hd, g] = t.question.de.match(/brennt (\d+) Stunden am Tag; der Strom setzt (\d+) g/)!;
      expect(t.answer).toBeCloseTo(co2Saved(Number(hd), Number(g)), 5);
    }
    for (const t of find(12)) {
      const nm = Number(t.question.de.match(/Photon von (\d+) nm/)![1]);
      expect(t.answer).toBeCloseTo(phosphorLoss(254, nm), 5);
    }
  });

  it('Prüfwerte aus dem Steckbrief', () => {
    expect(co2PerYear('gluehlampe', 3, 380)).toBeCloseTo(24.97, 2);
    expect(energySaved(3)).toBeCloseTo(56.94, 2);
    expect(co2Saved(3, 380)).toBeCloseTo(21.64, 2);
    expect(phosphorLoss(254, 546)).toBeCloseTo(2.61, 2);
    expect(efficacyOf(806, 60)).toBeCloseTo(13.43, 2);
  });
});
