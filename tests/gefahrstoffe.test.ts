import { describe, expect, it } from 'vitest';
import { checkBalance, GHS_CODES, GHS_INFO, molarMass, parseEquation, type GhsCode } from '../src/sim-core/chem';
import {
  AIRBAG_EQUATION,
  airbagGas,
  amountUnit,
  checkLabel,
  chosenCodes,
  clpOralCategory,
  CLP_ORAL_LIMITS,
  DENSITY_NAN3,
  dust,
  energyJ,
  everydayCount,
  FUELS,
  fuel,
  ghsFromIndex,
  logPosition,
  M_NAN3,
  molarVolumeAt,
  PICTOGRAM_MEANING,
  POWER_REFS,
  powerW,
  scaledDoseMg,
  SIGNAL_NAME,
  sortedByToxicity,
  substance,
  SUBSTANCES,
  timeFromExp,
  TOX,
  tox,
} from '../src/simulations/chemie/gefahrstoffe/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/gefahrstoffe/tasks';

const ids = (c: readonly GhsCode[]) => [...c].sort().join(',');

describe('Gefahrstoffe: Kennzeichnung', () => {
  it('Einstufung typischer Stoffe (CLP, GESTIS)', () => {
    expect(ids(substance('spiritus').pictograms)).toBe('GHS02,GHS07');
    expect(ids(substance('aceton').pictograms)).toBe('GHS02,GHS07');
    expect(ids(substance('benzin').pictograms)).toBe('GHS02,GHS07,GHS08,GHS09');
    expect(ids(substance('propan').pictograms)).toBe('GHS02,GHS04');
    expect(ids(substance('abfluss').pictograms)).toBe('GHS05');
    expect(ids(substance('hcl37').pictograms)).toBe('GHS05,GHS07');
    expect(ids(substance('h2o2-30').pictograms)).toBe('GHS05,GHS07');
    expect(ids(substance('methanol').pictograms)).toBe('GHS02,GHS06,GHS08');
    expect(ids(substance('kno3').pictograms)).toBe('GHS03');
  });

  it('Kochsalz, Speiseessig und Wasserstoffperoxid 3 % sind nicht gekennzeichnet', () => {
    for (const id of ['kochsalz', 'essig', 'h2o2-3'] as const) {
      const s = substance(id);
      expect(s.pictograms).toHaveLength(0);
      expect(s.signal).toBe('none');
      expect(s.hazards).toHaveLength(0);
    }
  });

  it('dieselbe Verbindung, andere Konzentration, andere Kennzeichnung', () => {
    expect(substance('h2o2-3').pictograms.length).toBeLessThan(substance('h2o2-30').pictograms.length);
    expect(substance('hcl37').signal).toBe('danger');
  });

  it('Signalwort „Achtung“ nur bei Kaliumnitrat, sonst „Gefahr“ oder keines', () => {
    for (const s of SUBSTANCES) {
      if (s.pictograms.length === 0) expect(s.signal).toBe('none');
      else if (s.id === 'kno3') expect(s.signal).toBe('warning');
      else expect(s.signal).toBe('danger');
    }
  });

  it('Piktogramme und H-Sätze passen zusammen', () => {
    const hCodes = (s: (typeof SUBSTANCES)[number]) => s.hazards.map((h) => h.code).join(' ');
    for (const s of SUBSTANCES) {
      const h = hCodes(s);
      if (s.pictograms.includes('GHS02')) expect(h).toMatch(/H22[045]/);
      if (s.pictograms.includes('GHS03')) expect(h).toContain('H272');
      if (s.pictograms.includes('GHS04')) expect(h).toContain('H280');
      if (s.pictograms.includes('GHS05')) expect(h).toMatch(/H314|H318/);
      if (s.pictograms.includes('GHS06')) expect(h).toMatch(/H30[01]/);
      if (s.pictograms.includes('GHS07')) expect(h).toMatch(/H302|H304|H319|H335|H336/);
      if (s.pictograms.includes('GHS08')) expect(h).toMatch(/H340|H350|H370|H304/);
      if (s.pictograms.includes('GHS09')) expect(h).toContain('H411');
      if (s.pictograms.length > 0) expect(s.hazards.length).toBeGreaterThan(0);
    }
  });

  it('alle Piktogramme außer GHS01 kommen bei mindestens einem Stoff vor', () => {
    for (const c of GHS_CODES) {
      const used = SUBSTANCES.some((s) => s.pictograms.includes(c));
      expect(used).toBe(c !== 'GHS01');
    }
  });

  it('jedes Piktogramm hat Bedeutung und Beispiel in beiden Sprachen', () => {
    for (const c of GHS_CODES) {
      const m = PICTOGRAM_MEANING[c];
      for (const t of [m.meaning, m.example]) {
        expect(t.de.length).toBeGreaterThan(5);
        expect(t.en.length).toBeGreaterThan(5);
      }
    }
    expect(SIGNAL_NAME.danger.de).toBe('Gefahr');
    expect(SIGNAL_NAME.warning.de).toBe('Achtung');
  });

  it('Stoffe sind eindeutig und haben zweisprachige Namen', () => {
    expect(new Set(SUBSTANCES.map((s) => s.id)).size).toBe(SUBSTANCES.length);
    for (const s of SUBSTANCES) {
      expect(s.name.de.length).toBeGreaterThan(3);
      expect(s.name.en.length).toBeGreaterThan(3);
      for (const h of s.hazards) expect(h.text.en.length).toBeGreaterThan(5);
    }
  });

  it('Auswertung der Auswahl: richtig, falsch, fehlend, Signalwort', () => {
    const ok = checkLabel('spiritus', ['GHS02', 'GHS07'], 'danger');
    expect(ok.perfect).toBe(true);
    const part = checkLabel('benzin', ['GHS02', 'GHS07', 'GHS05'], 'danger');
    expect(part.hit).toEqual(['GHS02', 'GHS07']);
    expect(part.wrong).toEqual(['GHS05']);
    expect(part.missed.sort()).toEqual(['GHS08', 'GHS09']);
    expect(part.perfect).toBe(false);
    expect(checkLabel('kno3', ['GHS03'], 'danger').signalOk).toBe(false);
    expect(checkLabel('kochsalz', [], 'none').perfect).toBe(true);
    expect(checkLabel('kochsalz', ['GHS07'], 'none').perfect).toBe(false);
  });

  it('Piktogramm-Nummern und Auswahl-Zeichenfolgen', () => {
    expect(ghsFromIndex(1)).toBe('GHS01');
    expect(ghsFromIndex(9)).toBe('GHS09');
    expect(chosenCodes([false, true, false, false, false, false, true, false, false])).toEqual(['GHS02', 'GHS07']);
    expect(chosenCodes(new Array(9).fill(false))).toEqual([]);
  });
});

describe('Gefahrstoffe: Giftigkeit (LD50)', () => {
  it('Hochrechnung LD50 · Körpermasse (von Hand: 192 mg/kg · 60 kg = 11 520 mg)', () => {
    expect(scaledDoseMg(192, 60)).toBe(11520);
    expect(scaledDoseMg(3000, 70)).toBe(210000);
    expect(scaledDoseMg(29700, 70) / 1000).toBeCloseTo(2079, 9);
    expect(scaledDoseMg(7060, 70) / 1000).toBeCloseTo(494.2, 9);
    expect(scaledDoseMg(55, 70) / 1000).toBeCloseTo(3.85, 9);
  });

  it('lineares Verhalten in der Körpermasse', () => {
    for (const t of TOX) {
      expect(scaledDoseMg(t.ld50, 100)).toBeCloseTo(5 * scaledDoseMg(t.ld50, 20), 6);
    }
  });

  it('Reihenfolge der Giftigkeit: Nikotin und Koffein sind giftiger als Salz und Zucker', () => {
    const order = sortedByToxicity().map((t) => t.id);
    expect(order[0]).toBe('nikotin');
    expect(order.indexOf('koffein')).toBeLessThan(order.indexOf('kochsalz'));
    expect(order.indexOf('kochsalz')).toBeLessThan(order.indexOf('zucker'));
    expect(order[order.length - 1]).toBe('zucker');
    for (let i = 1; i < order.length; i++) expect(tox(order[i]!).ld50).toBeGreaterThanOrEqual(tox(order[i - 1]!).ld50);
  });

  it('Werte liegen im Bereich der Log-Skala und die Spanne enthält den Wert', () => {
    for (const t of TOX) {
      expect(t.ld50).toBeGreaterThan(1);
      expect(t.ld50).toBeLessThan(1e5);
      if (t.range) {
        expect(t.range[0]).toBeLessThanOrEqual(t.ld50);
        expect(t.range[1]).toBeGreaterThanOrEqual(t.ld50);
      }
    }
  });

  it('Einstufungsgrenzen der akuten oralen Toxizität (CLP)', () => {
    expect(CLP_ORAL_LIMITS.map((c) => c.limit)).toEqual([5, 50, 300, 2000]);
    expect(clpOralCategory(4)).toBe(1);
    expect(clpOralCategory(5)).toBe(1);
    expect(clpOralCategory(5.1)).toBe(2);
    expect(clpOralCategory(50)).toBe(2);
    expect(clpOralCategory(55)).toBe(3);
    expect(clpOralCategory(192)).toBe(3);
    expect(clpOralCategory(1944)).toBe(4);
    expect(clpOralCategory(3000)).toBe(0);
    expect(clpOralCategory(29700)).toBe(0);
  });

  it('Mengen mit passender Einheit', () => {
    expect(amountUnit(500)).toEqual({ value: 500, unit: 'mg' });
    expect(amountUnit(13440)).toEqual({ value: 13.44, unit: 'g' });
    expect(amountUnit(2079000)).toEqual({ value: 2.079, unit: 'kg' });
    expect(amountUnit(1000).unit).toBe('g');
    expect(amountUnit(999.9).unit).toBe('mg');
  });

  it('Alltagsvergleich nur bei Stoffen mit Alltagseinheit', () => {
    expect(everydayCount(tox('koffein'), 13440)).toBeCloseTo(168, 9);
    expect(everydayCount(tox('kochsalz'), 210000)).toBeCloseTo(35, 9);
    expect(everydayCount(tox('zucker'), 2079000)).toBeCloseTo(693, 9);
    expect(everydayCount(tox('nikotin'), 3850)).toBeNull();
    expect(everydayCount(tox('paracetamol'), 136080)).toBeNull();
  });

  it('Position auf der Log-Skala', () => {
    expect(logPosition(1, 1, 1e5)).toBe(0);
    expect(logPosition(1e5, 1, 1e5)).toBe(1);
    expect(logPosition(100, 1, 1e5)).toBeCloseTo(0.4, 12);
    expect(logPosition(0.001, 1, 1e5)).toBe(0);
    expect(logPosition(1e9, 1, 1e5)).toBe(1);
  });
});

describe('Gefahrstoffe: Gasbildung (Airbag)', () => {
  it('Gleichung ist ausgeglichen', () => {
    const eq = parseEquation(AIRBAG_EQUATION);
    expect(checkBalance(eq).balanced).toBe(true);
  });

  it('molare Masse von Natriumazid: 22,990 + 3 · 14,007', () => {
    expect(M_NAN3).toBeCloseTo(65.011, 2);
    expect(molarMass('NaN3')).toBeCloseTo(65.011, 2);
  });

  it('molares Volumen bei 25 °C und 1 bar: 24,79 L/mol', () => {
    expect(molarVolumeAt(25)).toBeCloseTo(24.79, 2);
    expect(molarVolumeAt(0)).toBeCloseTo(22.7, 1);
  });

  it('65,011 g NaN₃ = 1 mol, daraus 1,5 mol N₂ = 37,2 L', () => {
    const r = airbagGas(M_NAN3, 25);
    expect(r.nSolid).toBeCloseTo(1, 12);
    expect(r.nGas).toBeCloseTo(1.5, 12);
    expect(r.vGas).toBeCloseTo(37.19, 1);
    expect(r.vSolid).toBeCloseTo(35.22, 1);
  });

  it('Faktor Gas : Feststoff etwa 1 056, unabhängig von der Masse', () => {
    const a = airbagGas(65, 25);
    const b = airbagGas(100, 25);
    const c = airbagGas(10, 25);
    expect(a.factor).toBeGreaterThan(1040);
    expect(a.factor).toBeLessThan(1070);
    expect(b.factor).toBeCloseTo(a.factor, 6);
    expect(c.factor).toBeCloseTo(a.factor, 6);
  });

  it('Gasvolumen und Faktor wachsen proportional zur Kelvin-Temperatur', () => {
    const cold = airbagGas(65, 25);
    const hot = airbagGas(65, 300);
    expect(hot.factor / cold.factor).toBeCloseTo(573.15 / 298.15, 6);
    expect(hot.factor).toBeGreaterThan(2000);
    expect(hot.factor).toBeLessThan(2050);
  });

  it('Volumen des Feststoffs aus der Dichte, Würfelkante ∛Faktor', () => {
    expect(DENSITY_NAN3).toBeCloseTo(1.846, 3);
    const r = airbagGas(100, 25);
    expect(r.vSolid).toBeCloseTo(100 / 1.846, 9);
    expect(r.edgeRatio ** 3).toBeCloseTo(r.factor, 6);
    expect(r.edgeRatio).toBeGreaterThan(10);
    expect(r.edgeRatio).toBeLessThan(10.3);
  });

  it('Gasmenge wächst linear mit der Masse', () => {
    expect(airbagGas(100, 25).vGas).toBeCloseTo(2 * airbagGas(50, 25).vGas, 9);
  });
});

describe('Gefahrstoffe: Leistung = Energie : Zeit', () => {
  const tnt = fuel('tnt');
  const benzin = fuel('benzin');

  it('Energie je kg: TNT-Äquivalent 4,184 MJ, Benzin etwa zehnmal so viel', () => {
    expect(tnt.mjPerKg).toBe(4.184);
    expect(energyJ(tnt)).toBeCloseTo(4.184e6, 6);
    expect(benzin.mjPerKg / tnt.mjPerKg).toBeGreaterThan(10);
    expect(benzin.mjPerKg / tnt.mjPerKg).toBeLessThan(10.5);
    expect(fuel('zucker').mjPerKg).toBe(17);
  });

  it('Rechenbeispiele von Hand', () => {
    // 4,184 MJ in 10 µs = 4,184 · 10¹¹ W
    expect(powerW(tnt, 1e-5)).toBeCloseTo(4.184e11, 0);
    // 43 MJ in 100 s = 0,43 MW
    expect(powerW(benzin, 100)).toBeCloseTo(4.3e5, 6);
    // 4,184 MJ in 1 ms = 4,184 GW
    expect(powerW(tnt, 1e-3) / 1e9).toBeCloseTo(4.184, 9);
  });

  it('gleiche Energie in kürzerer Zeit ergibt größere Leistung (umgekehrt proportional)', () => {
    expect(powerW(benzin, 1) / powerW(benzin, 100)).toBeCloseTo(100, 9);
    expect(powerW(tnt, 1e-5)).toBeGreaterThan(powerW(benzin, 100));
  });

  it('Zehnerpotenz-Regler', () => {
    expect(timeFromExp(0)).toBe(1);
    expect(timeFromExp(-5)).toBeCloseTo(1e-5, 18);
    expect(timeFromExp(2)).toBe(100);
    expect(timeFromExp(-0.5)).toBeCloseTo(0.316227766, 6);
  });

  it('typische Zeiten sind Zehnerpotenzen im Reglerbereich', () => {
    for (const f of FUELS) {
      expect(f.typicalExp).toBeGreaterThanOrEqual(-5);
      expect(f.typicalExp).toBeLessThanOrEqual(3);
      expect(Number.isInteger(f.typicalExp)).toBe(true);
    }
  });

  it('Vergleichsleistungen aufsteigend, Kraftwerksblock 1 GW', () => {
    const w = POWER_REFS.map((p) => p.w);
    expect([...w].sort((a, b) => a - b)).toEqual(w);
    expect(w[w.length - 1]).toBe(1e9);
  });
});

describe('Gefahrstoffe: Zerteilungsgrad', () => {
  it('Würfel 10 mm: Oberfläche 6 cm²', () => {
    const d = dust(0);
    expect(d.count).toBe(1);
    expect(d.edgeMm).toBe(10);
    expect(d.areaCm2).toBeCloseTo(6, 12);
    expect(d.factor).toBeCloseTo(1, 12);
  });

  it('Kante durch 10: zehnfache Oberfläche, 1000 Würfel', () => {
    const d = dust(1);
    expect(d.count).toBeCloseTo(1000, 6);
    expect(d.edgeMm).toBeCloseTo(1, 12);
    expect(d.areaCm2).toBeCloseTo(60, 9);
  });

  it('Mehl: Kante 0,01 mm → 6 000 cm² = 0,6 m²', () => {
    const d = dust(3);
    expect(d.areaCm2).toBeCloseTo(6000, 6);
    expect(d.factor).toBeCloseTo(1000, 6);
    expect(d.count).toBeCloseTo(1e9, -2);
  });

  it('das Volumen bleibt gleich: Anzahl · Kante³ = 1 000 mm³', () => {
    for (const k of [0, 0.5, 1, 2, 3, 4]) {
      const d = dust(k);
      expect(d.count * d.edgeMm ** 3).toBeCloseTo(1000, 6);
    }
  });

  it('Oberfläche wächst stetig mit k', () => {
    let last = 0;
    for (let k = 0; k <= 4; k += 0.5) {
      const a = dust(k).areaCm2;
      expect(a).toBeGreaterThan(last);
      last = a;
    }
  });
});

describe('Gefahrstoffe: Aufgaben', () => {
  it('12 Aufgabenarten, die ersten sechs grundlegend, die anderen erhöht', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= 12; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(n);
      expect(t.level).toBe(n <= 6 ? 'basic' : 'advanced');
    }
  });

  it('nach Aufgabe 12 beginnt die Reihe von vorn, Ergebnis reproduzierbar', () => {
    expect(makeTask(13).kind).toBe(1);
    expect(JSON.stringify(makeTask(7))).toBe(JSON.stringify(makeTask(7)));
  });

  it('Auswahlaufgaben: genau eine richtige Antwort, Optionen verschieden, Lösung vorhanden', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '0')).toBe('invalid');
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      }
    }
  });

  it('Rechenaufgaben: richtige Antwort wird akzeptiert, falsche nicht', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (t.options) continue;
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
      expect(checkTask(t, `${t.answer}${t.unit ? ` ${t.unit}` : ''}`)).toBe('ok');
      expect(checkTask(t, String(t.answer * 2 + 5))).toBe('wrong');
      expect(checkTask(t, 'abc')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
    }
  });

  it('Aufgabe 7: LD50 · Körpermasse in g (von Hand)', () => {
    let found = 0;
    for (let n = 7; n <= 240; n += 12) {
      const t = makeTask(n);
      const m = /LD50 von ([\d  ]+) mg\/kg.*? für (\d+) kg/.exec(t.question.de);
      expect(m).not.toBeNull();
      const ld = Number(m![1]!.replace(/\s/g, ''));
      const kg = Number(m![2]);
      expect(t.answer).toBeCloseTo((ld * kg) / 1000, 6);
      expect(t.unit).toBe('g');
      found++;
    }
    expect(found).toBeGreaterThan(10);
  });

  it('Aufgabe 8: Stickstoffvolumen aus Natriumazid stimmt mit dem Modell überein', () => {
    for (let n = 8; n <= 240; n += 12) {
      const t = makeTask(n);
      const m = /enthält ([\d,]+) g Natriumazid/.exec(t.question.de);
      expect(m).not.toBeNull();
      const mass = Number(m![1]!.replace(',', '.'));
      expect(t.answer).toBeCloseTo(Math.round(airbagGas(mass, 25).vGas * 10) / 10, 6);
      // Rundung mit M = 65,0 g/mol und V_m = 24,8 L/mol liegt innerhalb der Toleranz
      expect(Math.abs((mass / 65) * 1.5 * 24.8 - t.answer)).toBeLessThanOrEqual(t.tolerance!);
    }
  });

  it('Aufgabe 9: Oberfläche nach dem Zerteilen', () => {
    for (let n = 9; n <= 240; n += 12) {
      const t = makeTask(n);
      expect([10, 100, 1000]).toContain(t.answer);
    }
  });

  it('Aufgabe 10: Leistung in GW', () => {
    const answers = new Set<number>();
    for (let n = 10; n <= 240; n += 12) {
      const t = makeTask(n);
      answers.add(Math.round(t.answer * 1000) / 1000);
      expect(t.unit).toBe('GW');
    }
    for (const a of answers) expect([4.184, 418.4]).toContain(a);
  });

  it('Aufgabe 5: Auswahl mit dem kleinsten LD50 ist richtig', () => {
    const t = makeTask(5);
    expect(t.options![t.answer]!.de).toContain('Koffein');
  });

  it('in den Aufgaben stehen keine ASCII-Formeln wie H2O2 oder NaN3', () => {
    for (let n = 1; n <= 24; n++) {
      const t = makeTask(n);
      const all = JSON.stringify([t.question, t.options, t.solution]);
      expect(all).not.toMatch(/H2O|NaN3|N2\b|H2SO/);
    }
  });
});

describe('Gefahrstoffe: Prüfung PR #691', () => {
  it('Piktogramm GHS07 heißt nicht wie das Signalwort', () => {
    expect(GHS_INFO.GHS07.short.de).not.toBe(SIGNAL_NAME.warning.de);
    expect(GHS_INFO.GHS07.short.en.toLowerCase()).not.toBe(SIGNAL_NAME.warning.en.toLowerCase());
  });
  it('jedes Piktogramm eines Stoffs ist durch einen H-Satz begründet (Benzin: GHS07 über H315/H336)', () => {
    expect(substance('benzin').hazards.map((h) => h.code).join(' ')).toMatch(/H315/);
    for (const s of SUBSTANCES) for (const h of s.hazards) expect(h.short.de.length).toBeGreaterThan(2);
  });
  it('Koffein und Acetylsalicylsäure: Etikett Kategorie 4, Einzelwert rechnerisch Kategorie 3', () => {
    for (const id of ['koffein', 'aspirin'] as const) {
      expect(clpOralCategory(tox(id).ld50)).toBe(3);
      expect(tox(id).labelCat).toBe(4);
    }
  });
});
