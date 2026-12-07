import { describe, expect, it } from 'vitest';
import {
  advanceConc,
  analyzeCell,
  cellAtFraction,
  concCellAnode,
  concCellEnd,
  concCellSigned,
  concCellVoltage,
  crossingPh,
  fitLine,
  initialConcRun,
  kelvin,
  kspCellVoltage,
  kspFromVoltage,
  logRatio,
  meterRound,
  pairOption,
  pairPotential,
  phCellVoltage,
  phPair,
  phPotential,
  protonsPerElectron,
  saltOption,
  SERIES_LOGS,
  slope,
  zFromSlope,
  concCellAt,
  concCellCurrent,
  METAL_PAIRS,
  PAIRS,
  PH_PAIRS,
  R_INTERNAL,
  SALTS,
  silverOverPrecipitate,
  tintStrength,
  type ConcCellSetup,
  type HalfState,
} from '../src/simulations/chemie/nernst/model';
import { readFileSync } from 'node:fs';
import def from '../src/simulations/chemie/nernst/index';
import {
  actualReaction,
  cellLines,
  concCellLines,
  concValue,
  halfCellLines,
  kspLines,
  lgTerm,
  nernstFormula,
  phLines,
  poleText,
  slopeText,
  type PanelContext,
} from '../src/simulations/chemie/nernst/panels';

describe('Nernst: Prüfwerte aus dem Steckbrief', () => {
  it('Nernst-Faktor 0,0592 V bei 25 °C und 0,0661 V bei 60 °C', () => {
    expect(slope()).toBeCloseTo(0.05916, 5);
    expect(slope(kelvin(60))).toBeCloseTo(0.0661, 4);
  });
  it('Kupfer bei 0,01 mol/L: 0,281 V', () => {
    expect(pairPotential(pairOption('cu'), { ox: 0.01 })).toBeCloseTo(0.2808, 4);
  });
  it('Silber bei 0,001 mol/L: 0,623 V', () => {
    expect(pairPotential(pairOption('ag'), { ox: 0.001 })).toBeCloseTo(0.6225, 4);
  });
  it('Konzentrationszelle Kupfer 1 / 0,001 mol/L: 0,0887 V, Minuspol verdünnt', () => {
    expect(concCellSigned(2, 0.001, 1)).toBeCloseTo(0.08874, 5);
    expect(concCellAnode(0.001, 1)).toBe('left');
    expect(concCellAnode(1, 0.001)).toBe('right');
    expect(concCellAnode(0.1, 0.1)).toBeNull();
  });
  it('Fe³⁺ 0,1 / Fe²⁺ 0,01 mol/L: 0,829 V', () => {
    expect(pairPotential(pairOption('fe3'), { ox: 0.1, red: 0.01 })).toBeCloseTo(0.8292, 4);
    expect(logRatio(pairOption('fe3'), { ox: 0.1, red: 0.01 })).toBeCloseTo(1, 10);
  });
  it('Daniell 0,1 / 0,001 mol/L: 1,041 V', () => {
    const a = analyzeCell({ opt: pairOption('zn'), c: { ox: 0.1 } }, { opt: pairOption('cu'), c: { ox: 0.001 } });
    expect(a.signed).toBeCloseTo(1.0408, 4);
    expect(a.cathode).toBe('right');
    expect(a.standard.lgQ).toBeCloseTo(2, 10);
    expect(a.standard.lgK).toBeCloseTo(37.19, 2);
    expect(a.standard.dE0 - (slope() / 2) * a.standard.lgQ).toBeCloseTo(a.signed, 10);
  });
  it('pH 7: Wasserstoff −0,414 V, Sauerstoff 0,816 V', () => {
    expect(phPotential(phPair('h'), 7)).toBeCloseTo(-0.4141, 4);
    expect(phPotential(phPair('o2'), 7)).toBeCloseTo(0.8159, 4);
  });
  it('Permanganat bei pH 3: 1,226 V', () => {
    expect(phPotential(phPair('mno4'), 3)).toBeCloseTo(1.226, 3);
  });
  it('AgCl: U = 0,459 V gegen 0,1 mol/L', () => {
    expect(kspCellVoltage(saltOption('agcl'), 0.1, 0.1)).toBeCloseTo(0.4586, 4);
  });
  it('Umpolung Cu/Ag bei 10⁻⁸ mol/L: Silber wird Anode, ΔE = 0,013 V', () => {
    const a = analyzeCell({ opt: pairOption('cu'), c: { ox: 1 } }, { opt: pairOption('ag'), c: { ox: 1e-8 } });
    expect(a.cathode).toBe('left');
    expect(a.reversed).toBe(true);
    expect(Math.abs(a.signed)).toBeCloseTo(0.01327, 4);
    expect(a.standard.lgQ).toBeGreaterThan(a.standard.lgK);
  });
});

const T25 = 298.15;
const half = (key: string, ox: number, red?: number): HalfState => ({ opt: pairOption(key), c: red === undefined ? { ox } : { ox, red } });

describe('Paare und Nernst-Gerade', () => {
  it('alle Paare haben eindeutige Schlüssel, nur fe3 hat eine gelöste reduzierte Form', () => {
    expect(new Set(PAIRS.map((p) => p.key)).size).toBe(PAIRS.length);
    expect(PAIRS.filter((p) => p.red.aqueous).map((p) => p.key)).toEqual(['fe3']);
    expect(METAL_PAIRS.length).toBe(PAIRS.length - 1);
    expect(pairOption('gibtsnicht').key).toBe('cu');
  });

  it('bei 1 mol/L ist E = E°, zehnfache Verdünnung senkt E um 0,059 V/z', () => {
    for (const p of PAIRS) {
      const c1 = p.red.aqueous ? { ox: 1, red: 1 } : { ox: 1 };
      const c2 = p.red.aqueous ? { ox: 0.1, red: 1 } : { ox: 0.1 };
      expect(pairPotential(p, c1)).toBeCloseTo(p.cell.E0, 10);
      expect(pairPotential(p, c1) - pairPotential(p, c2)).toBeCloseTo(slope() / p.cell.z, 10);
    }
  });

  it('Fe³⁺/Fe²⁺ hängt nur vom Verhältnis ab', () => {
    const p = pairOption('fe3');
    expect(pairPotential(p, { ox: 0.1, red: 0.1 })).toBeCloseTo(pairPotential(p, { ox: 1e-4, red: 1e-4 }), 10);
    expect(logRatio(p, { ox: 1e-3, red: 1e-1 })).toBeCloseTo(-2, 10);
  });

  it('Messreihe liegt exakt auf einer Geraden; z aus der Steigung', () => {
    for (const key of ['ag', 'cu', 'zn']) {
      const opt = pairOption(key);
      const pts = SERIES_LOGS.map((x) => ({ x, y: pairPotential(opt, { ox: 10 ** x }) }));
      const fit = fitLine(pts)!;
      expect(fit.n).toBe(7);
      expect(fit.r2).toBeCloseTo(1, 12);
      expect(fit.intercept).toBeCloseTo(opt.cell.E0, 10);
      expect(zFromSlope(fit.slope)).toBe(opt.cell.z);
    }
  });

  it('bei 60 °C ist die Gerade steiler, z wird mit dem passenden Faktor trotzdem richtig erkannt', () => {
    const T = kelvin(60);
    const opt = pairOption('ag');
    const fit = fitLine(SERIES_LOGS.map((x) => ({ x, y: pairPotential(opt, { ox: 10 ** x }, T) })))!;
    expect(fit.slope).toBeCloseTo(slope(T), 10);
    expect(zFromSlope(fit.slope, T)).toBe(1);
  });

  it('fitLine: zu wenige oder gleiche x-Werte geben null, zFromSlope fängt Unsinn ab', () => {
    expect(fitLine([])).toBeNull();
    expect(fitLine([{ x: 0, y: 1 }])).toBeNull();
    expect(fitLine([{ x: -1, y: 1 }, { x: -1, y: 2 }])).toBeNull();
    expect(zFromSlope(0)).toBe(0);
    expect(zFromSlope(-0.03)).toBe(0);
    expect(zFromSlope(0.5)).toBe(1);
  });

  it('tintStrength: 0 unter 10⁻⁴ mol/L, 1 ab 1 mol/L, dazwischen linear in lg c', () => {
    expect(tintStrength(0)).toBe(0);
    expect(tintStrength(1e-6)).toBe(0);
    expect(tintStrength(1e-2)).toBeCloseTo(0.5, 10);
    expect(tintStrength(3)).toBe(1);
  });
});

describe('Konzentrationszelle im Betrieb', () => {
  const setup: ConcCellSetup = { z: 2, cLeft: 0.001, cRight: 1, V: 0.1, T: T25, R: 10 };

  it('Endmenge: beide Seiten treffen sich in der Mitte', () => {
    const end = concCellEnd(setup);
    expect(end).toBeCloseTo((0.999 / 2) * 0.1 * 2, 12);
    const c = concCellAt(setup, end);
    expect(c.cLeft).toBeCloseTo(0.5005, 10);
    expect(c.cRight).toBeCloseTo(0.5005, 10);
    expect(concCellVoltage(setup, end)).toBeCloseTo(0, 10);
  });

  it('Stoffmenge bleibt erhalten, Startstrom U/(R + Rᵢ)', () => {
    const c = concCellAt(setup, 0.03);
    expect(c.cLeft + c.cRight).toBeCloseTo(1.001, 12);
    expect(concCellCurrent(setup, 0)).toBeCloseTo(concCellVoltage(setup, 0) / (10 + R_INTERNAL), 12);
  });

  it('Spannung fällt monoton, Ladung = n(e⁻)·F, am Ende fertig', () => {
    let run = initialConcRun();
    let last = concCellVoltage(setup, 0);
    for (let i = 0; i < 40; i++) {
      run = advanceConc(setup, run, 3600 * 50);
      const u = concCellVoltage(setup, run.ne);
      expect(u).toBeLessThanOrEqual(last + 1e-12);
      last = u;
    }
    expect(run.Q).toBeCloseTo(run.ne * 96485.33212, 3);
    // Zeitkonstante am Ende etwa ein Dreivierteljahr: nach zehn Jahren ausgeglichen
    run = advanceConc(setup, run, 3600 * 24 * 3650);
    expect(run.done).toBe(true);
    expect(run.ne).toBeLessThanOrEqual(concCellEnd(setup) + 1e-12);
    expect(advanceConc(setup, run, 100)).toBe(run);
  });

  it('feinere Schritte liefern dasselbe Ergebnis (Integration unabhängig von dt)', () => {
    const coarse = advanceConc(setup, initialConcRun(), 3600 * 100);
    let fine = initialConcRun();
    for (let i = 0; i < 100; i++) fine = advanceConc(setup, fine, 3600);
    expect(fine.ne / coarse.ne).toBeCloseTo(1, 4);
    expect(fine.t).toBeCloseTo(coarse.t, 3);
  });

  it('größerer Widerstand: langsamere Entladung', () => {
    const a = advanceConc(setup, initialConcRun(), 36000);
    const b = advanceConc({ ...setup, R: 1000 }, initialConcRun(), 36000);
    expect(b.ne).toBeLessThan(a.ne);
  });

  it('gleiche Konzentrationen: sofort fertig, ohne Ladung', () => {
    const s = { ...setup, cLeft: 0.1, cRight: 0.1 };
    const r = advanceConc(s, initialConcRun(), 10);
    expect(r.done).toBe(true);
    expect(r.Q).toBe(0);
  });

  it('Seiten getauscht: Vorzeichen kehrt um, Betrag gleich', () => {
    expect(concCellSigned(2, 1, 0.001)).toBeCloseTo(-concCellSigned(2, 0.001, 1), 12);
    expect(concCellSigned(1, 0.01, 1)).toBeCloseTo(2 * slope(), 12);
  });
});

describe('Zelle aus zwei Halbzellen', () => {
  it('Standardbedingungen: Daniell 1,10 V, Q = 1, ΔᵣG ≈ −212 kJ/mol', () => {
    const a = analyzeCell(half('zn', 1), half('cu', 1));
    expect(a.signed).toBeCloseTo(1.1, 2);
    expect(a.standard.lgQ).toBeCloseTo(0, 12);
    expect(a.standard.z).toBe(2);
    expect(a.dG).toBeCloseTo(-212, 0);
    expect(a.reversed).toBe(false);
  });

  it('Seitentausch spiegelt das Vorzeichen, Kathode bleibt Kupfer', () => {
    const a = analyzeCell(half('cu', 0.01), half('zn', 0.5));
    const b = analyzeCell(half('zn', 0.5), half('cu', 0.01));
    expect(a.signed).toBeCloseTo(-b.signed, 12);
    expect(a.cathode).toBe('left');
    expect(b.cathode).toBe('right');
  });

  it('gleiches Paar, gleiche Konzentration: keine Kathode', () => {
    const a = analyzeCell(half('cu', 0.1), half('cu', 0.1));
    expect(a.cathode).toBeNull();
    expect(actualReaction(a, half('cu', 0.1), half('cu', 0.1))).toBeNull();
  });

  it('Cu/Ag mit z = 2: lg Q enthält c(Ag⁺)²', () => {
    const a = analyzeCell(half('cu', 0.1), half('ag', 0.01));
    expect(a.standard.z).toBe(2);
    expect(a.standard.lgQ).toBeCloseTo(-1 - 2 * -2, 10);
  });

  it('cellAtFraction: Start, halbe Strecke und Gleichgewicht', () => {
    const l = half('zn', 0.1);
    const r = half('cu', 0.001);
    const start = cellAtFraction(l, r, 0);
    expect(start.e).toBe(0);
    expect(start.U).toBeCloseTo(1.0408, 4);
    const mid = cellAtFraction(l, r, 0.5);
    expect(mid.U).toBeCloseTo(start.U / 2, 4);
    const end = cellAtFraction(l, r, 1);
    expect(end.U).toBeLessThan(1e-6);
    // Kupfer ist praktisch aufgebraucht, Zink entsprechend mehr
    expect(end.right.c.ox).toBeLessThan(1e-30);
    expect(end.left.c.ox).toBeCloseTo(0.101, 6);
    expect(end.e).toBeCloseTo(0.002, 6);
  });

  it('Gleichgewicht: Q = K', () => {
    const end = cellAtFraction(half('zn', 1), half('cu', 1), 1);
    const a = analyzeCell(end.left, end.right);
    expect(a.standard.lgQ).toBeCloseTo(a.standard.lgK, 2);
  });

  it('Fe³⁺/Fe²⁺ gegen Kupfer: Fe²⁺ entsteht, Fe³⁺ wird verbraucht', () => {
    const l = half('cu', 0.1);
    const r = half('fe3', 0.1, 0.01);
    const a = analyzeCell(l, r);
    expect(a.cathode).toBe('right');
    const end = cellAtFraction(l, r, 1);
    expect(end.right.c.red!).toBeGreaterThan(0.01);
    expect(end.right.c.ox).toBeLessThan(0.1);
    expect(end.U).toBeLessThan(1e-6);
  });

  it('Monotonie: mehr Fortschritt, weniger Spannung', () => {
    let last = Infinity;
    for (const f of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
      const p = cellAtFraction(half('ni', 1), half('ag', 0.1), f);
      expect(p.U).toBeLessThanOrEqual(last + 1e-9);
      last = p.U;
    }
  });
});

describe('pH-Abhängigkeit', () => {
  it('H⁺ je Elektron aus der Halbgleichung', () => {
    expect(protonsPerElectron(phPair('h'))).toBe(1);
    expect(protonsPerElectron(phPair('o2'))).toBe(1);
    expect(protonsPerElectron(phPair('mno4'))).toBeCloseTo(8 / 5, 12);
    expect(protonsPerElectron(phPair('cr2o7'))).toBeCloseTo(14 / 6, 12);
    expect(protonsPerElectron(phPair('cl2'))).toBe(0);
    expect(protonsPerElectron(phPair('i2'))).toBe(0);
  });

  it('pH-unabhängige Paare bleiben waagerecht', () => {
    for (const key of ['cl2', 'br2', 'i2', 'fe3']) {
      const p = phPair(key);
      expect(phPotential(p, 0)).toBeCloseTo(phPotential(p, 14), 12);
    }
  });

  it('Messkette: U = 0,059 V · pH, gleich E(Standard) − E(Probe)', () => {
    for (const pH of [0, 4, 7, 12]) expect(phCellVoltage(pH)).toBeCloseTo(phPotential(phPair('h'), 0) - phPotential(phPair('h'), pH), 10);
  });

  it('Permanganat oxidiert Chlorid nur unter pH ≈ 1,6', () => {
    const x = crossingPh(phPair('mno4'), phPair('cl2'))!;
    expect(x).toBeCloseTo(1.585, 2);
    expect(phPotential(phPair('mno4'), x)).toBeCloseTo(phPotential(phPair('cl2'), x), 10);
    expect(crossingPh(phPair('h'), phPair('o2'))).toBeNull();
  });

  it('H₂ und O₂ verschieben sich parallel: Abstand immer 1,23 V', () => {
    for (const pH of [0, 7, 14]) expect(phPotential(phPair('o2'), pH) - phPotential(phPair('h'), pH)).toBeCloseTo(1.23, 2);
  });

  it('PH_PAIRS: Grundniveau H, O₂, Cl₂', () => {
    expect(PH_PAIRS.filter((p) => !p.advanced).map((p) => p.key)).toEqual(['h', 'o2', 'cl2']);
  });
});

describe('Löslichkeitsprodukt', () => {
  it('Rückrechnung aus der exakten Spannung trifft den Tabellenwert', () => {
    for (const salt of SALTS) {
      const U = kspCellVoltage(salt, 0.1, 0.1);
      expect(kspFromVoltage(U, 0.1, 0.1).Ksp / salt.Ksp).toBeCloseTo(1, 10);
      expect(silverOverPrecipitate(salt, 0.1)).toBeCloseTo(salt.Ksp / 0.1, 20);
    }
  });

  it('gerundeter Messwert: Abweichung höchstens etwa 2 %', () => {
    for (const salt of SALTS) {
      const U = meterRound(kspCellVoltage(salt, 0.1, 0.1));
      const r = kspFromVoltage(U, 0.1, 0.1).Ksp / salt.Ksp;
      expect(Math.abs(r - 1)).toBeLessThan(0.025);
    }
  });

  it('schwerer löslich → größere Spannung (AgCl < AgBr < AgI)', () => {
    const u = SALTS.map((s) => kspCellVoltage(s, 0.1, 0.1));
    expect(u[0]!).toBeLessThan(u[1]!);
    expect(u[1]!).toBeLessThan(u[2]!);
    expect(meterRound(0.45861)).toBe(0.459);
  });
});

const theme = { dark: false, bg: '#ffffff', text: '#1b2330', muted: '#5a6577', axis: '#3b4554', grid: '#d9dee7', font: 'sans-serif', series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'] };
const pc = (lang: 'de' | 'en', advanced = false): PanelContext => ({ theme: theme as unknown as PanelContext['theme'], lang, states: false, advanced, T: T25 });
const allText = (lines: { label?: string; text: string }[]) => lines.map((l) => `${l.label ?? ''} ${l.text}`).join('\n');

describe('Texte der Anzeigen', () => {
  it('concValue: Dezimalzahl bis 10⁻³, danach Zehnerpotenz', () => {
    expect(concValue(0.01, 'de')).toBe('0,01');
    expect(concValue(0.001, 'en')).toBe('0.001');
    expect(concValue(1e-5, 'de')).toBe('10⁻⁵');
    expect(concValue(1, 'de')).toBe('1');
  });

  it('Nernst-Faktor: 0,059 V bei 25 °C, vier Stellen sonst', () => {
    expect(slopeText(T25, 'de')).toBe('0,059 V');
    expect(slopeText(kelvin(60), 'en')).toBe('0.0661 V');
    expect(nernstFormula(pairOption('cu'), T25, 'de')).toBe('E = E° + (0,059 V/2) · lg c(Cu²⁺)');
    expect(lgTerm(pairOption('fe3'))).toContain('/c(');
  });

  it('Halbzelle: Ergebniszeile versteckbar, Messreihe nennt z', () => {
    const opt = pairOption('cu');
    const E = pairPotential(opt, { ox: 0.01 });
    const fit = fitLine(SERIES_LOGS.map((x) => ({ x, y: pairPotential(opt, { ox: 10 ** x }) })));
    const lines = halfCellLines(pc('de'), opt, { ox: 0.01 }, E, true, fit, false);
    expect(lines.some((l) => l.hidden && l.text.includes('0,281 V'))).toBe(true);
    expect(allText(lines)).toContain('z = 2');
    expect(allText(halfCellLines(pc('en'), opt, { ox: 0.01 }, E, false, null, false))).toContain('Ten times more dilute');
  });

  it('Konzentrationszelle: Pole versteckbar, Betrieb erst nach dem Start', () => {
    const s = { cLeft: 0.001, cRight: 1, U: 0.0887, running: false, t: 0, Q: 0, done: false, R: 10 };
    const lines = concCellLines(pc('de'), pairOption('cu'), s, false, true, () => '1 h');
    expect(lines.filter((l) => l.text.includes('links') || l.text.includes('scheidet')).every((l) => l.hidden)).toBe(true);
    expect(allText(lines)).not.toContain('Betrieb');
    const run = concCellLines(pc('en'), pairOption('cu'), { ...s, running: true, t: 3600, Q: 12, done: true }, false, false, () => '1 h');
    expect(allText(run)).toContain('after 1 h');
    expect(allText(run)).toContain('no more current');
  });

  it('Zelle: Umpolung wird genannt, vertieft mit lg K und ΔᵣG', () => {
    const l = half('cu', 1);
    const r = half('ag', 1e-8);
    const a = analyzeCell(l, r);
    const t = allText(cellLines(pc('de', true), l, r, a, false, false, null));
    expect(t).toContain('Umpolung');
    expect(t).toContain('lg K');
    expect(t).toContain('ΔᵣG');
    expect(actualReaction(a, l, r)!.overall).toBeTruthy();
    const basic = allText(cellLines(pc('en'), l, r, a, false, false, null));
    expect(basic).not.toContain('lg K');
  });

  it('pH: Permanganat-Grenze, Antwort hängt vom pH ab', () => {
    const t3 = allText(phLines(pc('de', true), 3, PH_PAIRS, false));
    expect(t3).toContain('pH 1,6');
    expect(t3).toContain('jetzt: nein');
    expect(allText(phLines(pc('en', true), 1, PH_PAIRS, false))).toContain('now: yes');
  });

  it('Löslichkeit: K_L und Tabellenwert erscheinen, Pole-Text', () => {
    const salt = saltOption('agcl');
    const t = allText(kspLines(pc('de', true), salt, 0.1, 0.1, 0.459, false));
    expect(t).toContain('K_L(AgCl)');
    expect(poleText('left', 'de')).toBe('links');
    expect(poleText(null, 'en')).toContain('none');
  });
});

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));

  it('fünf Ansichten, mindestens acht Beispiele, nur bekannte Schlüssel', () => {
    const mode = def.params.find((p) => p.key === 'mode') as unknown as { options: readonly { value: string }[] };
    expect(mode.options.map((o) => o.value)).toEqual(['halb', 'konz', 'zelle', 'ph', 'loes']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Paare und Salze der Beispiele gibt es', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of ['pair', 'metal', 'l', 'r']) if (typeof v[k] === 'string') expect(PAIRS.some((x) => x.key === v[k]), `${p.id}.${k}`).toBe(true);
      if (typeof v.salt === 'string') expect(SALTS.some((x) => x.key === v.salt)).toBe(true);
    }
  });

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und sind gleich', () => {
    const links = (lang: string) => {
      const md = readFileSync(`src/content/simulations/${lang}/nernst.md`, 'utf8');
      return [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    };
    const de = links('de');
    const en = links('en');
    expect(de.length).toBeGreaterThanOrEqual(20);
    expect(en).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const k = part.split('=')[0]!;
        if (k === '_hide') continue;
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
      }
    }
  });
});
