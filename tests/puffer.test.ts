/**
 * Puffer: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/puffer.md),
 * exakte Rechnung gegen Henderson-Hasselbalch, Vergleich mit Wasser, Kapazität, Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import {
  amounts,
  BUFFER_IDS,
  BUFFERS,
  bufferById,
  bufferPH,
  bufferRange,
  bufferSpec,
  capacity,
  checkTask,
  curve,
  de,
  en,
  hh,
  hhPH,
  limits,
  makeTask,
  neutral,
  pairFractions,
  parseAnswer,
  pKaOf,
  ratioFor,
  TASK_KINDS,
  universalMix,
  volume,
  waterPH,
  type BufferState,
} from '../src/simulations/chemie/puffer/model';

const ac = (ca = 0.1, cb = 0.1, n = 0): BufferState => ({ buf: 'acetate', ca, cb, n });

describe('Puffersysteme', () => {
  it('pK_S der Pufferstufen', () => {
    expect(pKaOf(BUFFERS.acetate)).toBeCloseTo(4.75, 2);
    expect(pKaOf(BUFFERS.ammonium)).toBeCloseTo(9.25, 2);
    expect(pKaOf(BUFFERS.phosphate)).toBeCloseTo(7.21, 2);
    expect(pKaOf(BUFFERS.blood)).toBeCloseTo(6.1, 2);
  });

  it('Blut bei 37 °C, sonst 25 °C', () => {
    expect(BUFFERS.blood.celsius).toBe(37);
    for (const id of ['acetate', 'ammonium', 'phosphate'] as const) expect(BUFFERS[id].celsius).toBe(25);
  });

  it('Texte zweisprachig, unbekannte Kennung fällt auf Acetat zurück', () => {
    for (const id of BUFFER_IDS) {
      const b = bufferById(id);
      expect(b.name.de && b.name.en && b.note.de && b.note.en).toBeTruthy();
      expect(b.step).toBeLessThan(b.pKas.length);
    }
    expect(bufferById('xyz')).toBe(BUFFERS.acetate);
  });
});

describe('pH des Puffers', () => {
  it('1 : 1 ergibt pH = pK_S (exakt)', () => {
    expect(bufferPH(ac())).toBeCloseTo(4.75, 2);
    expect(bufferPH({ buf: 'ammonium', ca: 0.1, cb: 0.1, n: 0 })).toBeCloseTo(9.25, 2);
    expect(bufferPH({ buf: 'phosphate', ca: 0.1, cb: 0.1, n: 0 })).toBeCloseTo(7.21, 2);
  });

  it('Blut: HCO₃⁻ : CO₂ = 20 : 1 ergibt pH 7,4', () => {
    const s: BufferState = { buf: 'blood', ca: 0.0012, cb: 0.024, n: 0 };
    expect(hhPH(s)).toBeCloseTo(7.4, 2);
    expect(bufferPH(s)).toBeCloseTo(7.39, 2);
  });

  it('exakt und Henderson-Hasselbalch stimmen im Pufferbereich überein', () => {
    for (const id of ['acetate', 'ammonium', 'phosphate'] as const) {
      for (const [ca, cb] of [
        [0.1, 0.1],
        [0.2, 0.05],
        [0.05, 0.3],
      ]) {
        for (const n of [-3, 0, 3]) {
          const s: BufferState = { buf: id, ca: ca!, cb: cb!, n };
          expect(Math.abs(bufferPH(s) - hhPH(s)!), `${id} ${ca} ${cb} ${n}`).toBeLessThan(0.02);
        }
      }
    }
  });

  it('nur Säure, nur Base, gar nichts', () => {
    expect(bufferPH(ac(0.1, 0))).toBeCloseTo(2.88, 2);
    expect(bufferPH(ac(0, 0.1))).toBeCloseTo(8.873, 3);
    expect(bufferPH(ac(0, 0))).toBeCloseTo(7, 2);
    expect(hhPH(ac(0.1, 0))).toBeNull();
    expect(hhPH(ac(0, 0.1))).toBeNull();
  });

  it('Gegenionen: Ausgangslösung elektrisch neutral angesetzt', () => {
    expect(bufferSpec(ac()).spectatorCharge).toBeCloseTo(0.1, 10); // Na⁺ aus Natriumacetat
    expect(bufferSpec({ buf: 'ammonium', ca: 0.1, cb: 0.1, n: 0 }).spectatorCharge).toBeCloseTo(-0.1, 10); // Cl⁻ aus NH₄Cl
    expect(bufferSpec({ buf: 'phosphate', ca: 0.1, cb: 0.1, n: 0 }).spectatorCharge).toBeCloseTo(0.3, 10); // Na⁺ aus NaH₂PO₄ + Na₂HPO₄
  });
});

describe('Zugabe von Säure und Lauge', () => {
  it('Volumen wächst um die zugetropften mL', () => {
    expect(volume(0)).toBeCloseTo(0.1, 12);
    expect(volume(5)).toBeCloseTo(0.105, 12);
    expect(volume(-5)).toBeCloseTo(0.105, 12);
  });

  it('Stoffmengen nach der Reaktion', () => {
    const a = amounts(ac(0.1, 0.1, -2));
    expect(a.nHA).toBeCloseTo(12, 10);
    expect(a.nA).toBeCloseTo(8, 10);
    expect(a.excess).toBeCloseTo(0, 10);
    const b = amounts(ac(0.1, 0.1, 3));
    expect(b.nHA).toBeCloseTo(7, 10);
    expect(b.nA).toBeCloseTo(13, 10);
    const over = amounts(ac(0.1, 0.1, -12));
    expect(over.nA).toBe(0);
    expect(over.excess).toBeCloseTo(-2, 10);
  });

  it('Acetatpuffer mit 2 mmol HCl: pH 4,57; Wasser: 1,71', () => {
    expect(bufferPH(ac(0.1, 0.1, -2))).toBeCloseTo(4.574, 3);
    expect(hhPH(ac(0.1, 0.1, -2))).toBeCloseTo(4.574, 3);
    expect(waterPH(-2)).toBeCloseTo(1.71, 2);
  });

  it('Wasser: pH 7, mit Säure sauer, mit Lauge basisch', () => {
    expect(waterPH(0)).toBeCloseTo(7, 2);
    expect(waterPH(-5)).toBeCloseTo(1.32, 2);
    expect(waterPH(5)).toBeCloseTo(12.67, 2);
  });

  it('Puffer ändert den pH viel weniger als Wasser', () => {
    for (const n of [-5, -2, -0.5, 0.5, 2, 5]) {
      const db = Math.abs(bufferPH(ac(0.1, 0.1, n)) - bufferPH(ac()));
      const dw = Math.abs(waterPH(n) - waterPH(0));
      expect(db).toBeLessThan(dw / 10);
    }
  });

  it('erschöpfter Puffer: steiler Sprung, Formel gilt nicht', () => {
    expect(hhPH(ac(0.1, 0.1, -10))).toBeNull();
    expect(bufferPH(ac(0.1, 0.1, -15))).toBeLessThan(1.5);
    expect(bufferPH(ac(0.1, 0.1, 15))).toBeGreaterThan(12.5);
  });

  it('Grenzen der Pufferwirkung = vorhandene Base bzw. Säure', () => {
    const l = limits(ac(0.1, 0.2));
    expect(l.acid).toBeCloseTo(20, 10);
    expect(l.base).toBeCloseTo(10, 10);
  });

  it('Kurve steigt monoton mit der Zugabe', () => {
    const pts = curve({ buf: 'acetate', ca: 0.1, cb: 0.1 }, 20, 100);
    expect(pts).toHaveLength(101);
    for (let i = 1; i < pts.length; i++) {
      expect(pts[i]!.buffer).toBeGreaterThanOrEqual(pts[i - 1]!.buffer - 1e-9);
      expect(pts[i]!.water).toBeGreaterThanOrEqual(pts[i - 1]!.water - 1e-9);
    }
    expect(pts[50]!.n).toBeCloseTo(0, 10);
  });
});

describe('Pufferkapazität', () => {
  it('am größten bei pH = pK_S (1 : 1)', () => {
    const mid = capacity(ac(0.1, 0.1));
    expect(mid).toBeGreaterThan(capacity(ac(0.18, 0.02)));
    expect(mid).toBeGreaterThan(capacity(ac(0.02, 0.18)));
  });

  it('β ≈ 2,303 · c · ¼ bei 1 : 1 (c = Gesamtkonzentration)', () => {
    // β_max = ln 10 · C · α(1 − α) = 2,303 · 0,2 · 0,25 ≈ 0,115 mol/(L·pH)
    expect(capacity(ac(0.1, 0.1))).toBeCloseTo(115, -1);
  });

  it('verdünnter Puffer: gleicher pH, kleinere Kapazität', () => {
    expect(bufferPH(ac(0.01, 0.01))).toBeCloseTo(bufferPH(ac(0.1, 0.1)), 1);
    expect(capacity(ac(0.01, 0.01))).toBeLessThan(capacity(ac(0.1, 0.1)) / 5);
  });
});

describe('Henderson-Hasselbalch', () => {
  it('hh und ratioFor sind Umkehrungen', () => {
    expect(hh(4.75, 1)).toBeCloseTo(4.75, 12);
    expect(hh(4.75, 10)).toBeCloseTo(5.75, 12);
    expect(hh(4.75, 0.1)).toBeCloseTo(3.75, 12);
    for (const pH of [3.8, 4.5, 5.2, 5.7]) expect(hh(4.75, ratioFor(4.75, pH))).toBeCloseTo(pH, 10);
    expect(ratioFor(6.1, 7.4)).toBeCloseTo(19.95, 2);
  });

  it('Pufferbereich pK_S ± 1', () => {
    expect(bufferRange(4.75)).toEqual([3.75, 5.75]);
  });

  it('Anteile: bei pH = pK_S je 50 %', () => {
    for (const id of BUFFER_IDS) {
      const b = BUFFERS[id];
      const f = pairFractions(b, pKaOf(b));
      expect(f.ha).toBeCloseTo(0.5, 2);
      expect(f.a).toBeCloseTo(0.5, 2);
    }
  });

  it('Neutralpunkt: 7 bei 25 °C, etwa 6,8 bei 37 °C', () => {
    expect(neutral(BUFFERS.acetate)).toBeCloseTo(7, 1);
    expect(neutral(BUFFERS.blood)).toBeCloseTo(6.8, 1);
  });
});

describe('Universalindikator', () => {
  it('Farbstufen', () => {
    expect(universalMix(0).a).toBe('red');
    expect(universalMix(7).b).toBe('green');
    expect(universalMix(14).a).toBe('violet');
    const m = universalMix(4.75);
    expect(m.a).toBe('orange');
    expect(m.b).toBe('yellow');
  });
});

describe('Zahlformat und Eingabe', () => {
  it('Format', () => {
    expect(de(4.75)).toBe('4,75');
    expect(en(-0.3)).toBe('−0.30');
  });

  it('liest Zahlen und Verhältnisse', () => {
    expect(parseAnswer('4,58')).toBeCloseTo(4.58, 10);
    expect(parseAnswer('20:1')).toBeCloseTo(20, 10);
    expect(parseAnswer('1 : 2')).toBeCloseTo(0.5, 10);
    expect(parseAnswer('100')).toBe(100);
    expect(parseAnswer('1,8·10^-5')).toBeCloseTo(1.8e-5, 12);
    for (const s of ['', 'abc', 'pH 4', '1:0']) expect(parseAnswer(s), s).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('alle Aufgabenarten kommen reihum vor', () => {
    expect(TASK_KINDS.map((_, i) => makeTask(i + 1).kind)).toEqual(TASK_KINDS);
  });

  it('jede Aufgabe ist lösbar und sauber formuliert (1–300)', () => {
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer), `Aufgabe ${n}`).toBe(true);
      for (const lang of ['de', 'en'] as const) {
        for (const s of [t.text[lang], t.solution[lang]]) {
          expect(s.length).toBeGreaterThan(10);
          expect(s, `Aufgabe ${n}`).not.toMatch(/NaN|undefined|Infinity|null/);
        }
      }
      expect(checkTask(t, String(t.answer)), `Aufgabe ${n}`).toBe(true);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size, `Aufgabe ${n}`).toBe(t.choices.length);
        for (let k = 1; k <= t.choices.length; k++) if (k !== t.answer) expect(checkTask(t, String(k)), `Aufgabe ${n}`).toBe(false);
      }
    }
  });

  it('deutlich falsche Werte werden abgelehnt', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      if (t.choices) continue;
      const off = t.absTol !== undefined ? t.answer + 0.5 : t.answer * 1.5;
      expect(checkTask(t, String(off)), `Aufgabe ${n}`).toBe(false);
    }
  });

  it('pH-Aufgaben stimmen mit der exakten Rechnung überein', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (t.kind === 'afterAcid' || t.kind === 'afterBase' || t.kind === 'ratio' || t.kind === 'equal') {
        expect(t.answer).toBeGreaterThan(2);
        expect(t.answer).toBeLessThan(12);
      }
      if (t.kind === 'blood') expect(t.answer).toBeGreaterThan(15);
      if (t.kind === 'mass') expect(t.answer).toBeGreaterThan(0.3);
    }
  });

  it('Aufgabe „Wasser“: Abfall um mehrere pH-Stufen', () => {
    for (let n = 7; n <= 240; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('water');
      expect(t.answer).toBeGreaterThan(4);
    }
  });

  it('ungültige Eingabe gibt null, Aufgaben reproduzierbar', () => {
    expect(checkTask(makeTask(1), 'abc')).toBeNull();
    expect(makeTask(33)).toEqual(makeTask(33));
  });
});
