import { describe, expect, it } from 'vitest';
import { checkBalance, equationText, FARADAY, HALF_CELLS } from '../src/sim-core/chem';
import {
  advance,
  analyzeCell,
  bulbBrightness,
  cellDiagram,
  chargeWithoutBridge,
  compartmentsAt,
  concentrations,
  createCell,
  currentAt,
  electrodePotential,
  finalElectrons,
  HALF_CELL_OPTIONS,
  halfCellOption,
  initialRun,
  internalResistance,
  largestStandardVoltage,
  loadResistance,
  massChange,
  METER_RESISTANCE,
  motorSpeed,
  nernstFactor,
  speciesText,
  terminalVoltage,
  TRANSFERENCE_K,
  TRANSFERENCE_NO3,
  voltageAt,
  type CellSetup,
} from '../src/simulations/chemie/galvanische-zelle/model';

const o = halfCellOption;

function setup(left: string, right: string, extra: Partial<CellSetup> = {}, cl = 1, cr = 1, V = 0.1, mass = 10): CellSetup {
  return {
    left: { option: o(left), c: cl, V, mass },
    right: { option: o(right), c: cr, V, mass },
    T: 298.15,
    area: 10,
    bridge: true,
    ...extra,
  };
}

const conc = (key: string, c: number) => Object.fromEntries(o(key).ions.map((i) => [i, c]));

describe('Auswahl der Halbzellen', () => {
  it('alle Optionen verweisen auf Einträge der Kern-Tabelle', () => {
    for (const opt of HALF_CELL_OPTIONS) expect(HALF_CELLS).toContain(opt.cell);
  });

  it('jede verfolgte Ionenart steht in der Halbgleichung', () => {
    for (const opt of HALF_CELL_OPTIONS) for (const ion of opt.ions) expect(opt.cell.equation).toContain(ion);
  });

  it('Metallelektroden: das Metall steht als Reduktionsprodukt in der Halbgleichung', () => {
    for (const opt of HALF_CELL_OPTIONS.filter((x) => x.metal)) {
      expect(opt.electrode).toBe(opt.metal);
      expect(opt.cell.equation.endsWith(`-> ${opt.metal}`)).toBe(true);
    }
  });

  it('Halbzellen ohne Metall haben eine Platinelektrode', () => {
    for (const opt of HALF_CELL_OPTIONS.filter((x) => !x.metal)) expect(opt.electrode).toBe('Pt');
  });

  it('die einfache Ansicht enthält nur Metall/Metallion-Halbzellen', () => {
    for (const opt of HALF_CELL_OPTIONS.filter((x) => !x.advanced)) expect(opt.metal).toBeDefined();
  });

  it('Auswahl ist nach Standardpotenzial geordnet (Spannungsreihe)', () => {
    for (let i = 1; i < HALF_CELL_OPTIONS.length; i++) expect(HALF_CELL_OPTIONS[i]!.cell.E0).toBeGreaterThanOrEqual(HALF_CELL_OPTIONS[i - 1]!.cell.E0);
  });

  it('unbekannter Schlüssel fällt auf Zink zurück', () => {
    expect(o('xyz').key).toBe('zn');
  });

  it('Tabellenwerte (CRC): Zn −0,76 V, Cu +0,34 V, Ag +0,80 V, Pb −0,13 V, Ni −0,26 V, Cl₂ +1,36 V', () => {
    expect(o('zn').cell.E0).toBe(-0.76);
    expect(o('cu').cell.E0).toBe(0.34);
    expect(o('ag').cell.E0).toBe(0.8);
    expect(o('pb').cell.E0).toBe(-0.13);
    expect(o('ni').cell.E0).toBe(-0.26);
    expect(o('cl2').cell.E0).toBe(1.36);
  });
});

describe('Zellspannung unter Standardbedingungen (Prüfwerte 1, 2, 6)', () => {
  it('Daniell-Element: ΔE° = 0,34 V − (−0,76 V) = 1,10 V, Zink ist Anode', () => {
    const a = analyzeCell(o('zn'), o('cu'), conc('zn', 1), conc('cu', 1));
    expect(a.U).toBeCloseTo(1.1, 10);
    expect(a.anode).toBe('left');
    expect(a.cathode).toBe('right');
    expect(a.meterLeftToRight).toBeCloseTo(1.1, 10);
  });

  it('vertauschte Halbzellen: Anode wandert mit, umgepoltes Messgerät zeigt −1,10 V', () => {
    const a = analyzeCell(o('cu'), o('zn'), conc('cu', 1), conc('zn', 1));
    expect(a.anode).toBe('right');
    expect(a.cathode).toBe('left');
    expect(a.U).toBeCloseTo(1.1, 10);
    expect(a.meterLeftToRight).toBeCloseTo(-1.1, 10);
  });

  it('Zn/Ag: 1,56 V, Silber-Teilgleichung mal 2', () => {
    const a = analyzeCell(o('zn'), o('ag'), conc('zn', 1), conc('ag', 1));
    expect(a.U).toBeCloseTo(1.56, 10);
    expect(a.reaction.cathodeFactor).toBe(2);
    expect(equationText(a.reaction.overall)).toBe('2 Ag⁺ + Zn → 2 Ag + Zn²⁺');
  });

  it('Pb/Cu: 0,47 V; Ni/Cl₂: 1,62 V', () => {
    expect(analyzeCell(o('pb'), o('cu'), conc('pb', 1), conc('cu', 1)).U).toBeCloseTo(0.47, 10);
    expect(analyzeCell(o('ni'), o('cl2'), conc('ni', 1), conc('cl2', 1)).U).toBeCloseTo(1.62, 10);
  });

  it('gegen die Standard-Wasserstoff-Halbzelle: Cu 0,34 V (Cu Kathode), Zn 0,76 V (Zn Anode)', () => {
    const cu = analyzeCell(o('h'), o('cu'), conc('h', 1), conc('cu', 1));
    expect(cu.U).toBeCloseTo(0.34, 10);
    expect(cu.cathode).toBe('right');
    const zn = analyzeCell(o('h'), o('zn'), conc('h', 1), conc('zn', 1));
    expect(zn.U).toBeCloseTo(0.76, 10);
    expect(zn.anode).toBe('right');
  });

  it('Sn²⁺/Fe³⁺ an Platin: 0,62 V, 2 Fe³⁺ + Sn²⁺ → 2 Fe²⁺ + Sn⁴⁺', () => {
    const a = analyzeCell(o('sn4'), o('fe3'), conc('sn4', 1), conc('fe3', 1));
    expect(a.U).toBeCloseTo(0.62, 10);
    expect(equationText(a.reaction.overall)).toBe('2 Fe³⁺ + Sn²⁺ → 2 Fe²⁺ + Sn⁴⁺');
  });

  it('Mg/Cu: 2,71 V', () => {
    expect(analyzeCell(o('mg'), o('cu'), conc('mg', 1), conc('cu', 1)).U).toBeCloseTo(2.71, 10);
  });

  it('gleiche Halbzelle bei gleicher Konzentration: keine Spannung', () => {
    expect(analyzeCell(o('zn'), o('zn'), conc('zn', 1), conc('zn', 1)).U).toBe(0);
  });

  it('größte Spannung der einfachen Auswahl: Mg/Ag (3,17 V), vertieft Mg/Cl₂ (3,73 V)', () => {
    const b = largestStandardVoltage(false);
    expect(b).toMatchObject({ anode: 'mg', cathode: 'ag' });
    expect(b.dE0).toBeCloseTo(3.17, 10);
    const v = largestStandardVoltage(true);
    expect(v).toMatchObject({ anode: 'mg', cathode: 'cl2' });
    expect(v.dE0).toBeCloseTo(3.73, 10);
  });

  it('alle Kombinationen: ausgeglichene Gleichungen, U = |ΔE°| bei 1 mol/L, Kathode hat das höhere E°', () => {
    for (const a of HALF_CELL_OPTIONS) {
      for (const b of HALF_CELL_OPTIONS) {
        if (a === b) continue;
        const r = analyzeCell(a, b, conc(a.key, 1), conc(b.key, 1));
        expect(r.U).toBeCloseTo(Math.abs(b.cell.E0 - a.cell.E0), 10);
        const cat = r.cathode === 'right' ? b : a;
        const an = r.cathode === 'right' ? a : b;
        expect(cat.cell.E0).toBeGreaterThanOrEqual(an.cell.E0);
        expect(checkBalance(r.reaction.overall).balanced).toBe(true);
        expect(checkBalance(r.reaction.oxidation).balanced).toBe(true);
        expect(checkBalance(r.reaction.reduction).balanced).toBe(true);
      }
    }
  });
});

describe('Energie und Gleichgewicht (Prüfwert 3)', () => {
  it('Daniell: ΔG° = −212,3 kJ/mol, K = 1,54 · 10³⁷', () => {
    const a = analyzeCell(o('zn'), o('cu'), conc('zn', 1), conc('cu', 1));
    expect(a.dG0).toBeCloseTo(-212.27, 2);
    expect(a.K / 1.5406e37).toBeCloseTo(1, 3);
    expect(a.Q).toBeCloseTo(1, 10);
  });

  it('Zn/Ag: ΔG° = −301,0 kJ/mol (z = 2)', () => {
    expect(analyzeCell(o('zn'), o('ag'), conc('zn', 1), conc('ag', 1)).dG0).toBeCloseTo(-301.03, 2);
  });

  it('ΔG wächst mit z, ΔE nicht: Al/Cu (z = 6)', () => {
    const a = analyzeCell(o('al'), o('cu'), conc('al', 1), conc('cu', 1));
    expect(a.reaction.z).toBe(6);
    expect(a.U).toBeCloseTo(2.0, 10);
    expect(a.dG0).toBeCloseTo((-6 * FARADAY * 2.0) / 1000, 6);
  });

  it('Q aus der Spannung stimmt mit Q aus den Konzentrationen überein (Daniell, 0,1 / 1)', () => {
    const a = analyzeCell(o('zn'), o('cu'), conc('zn', 0.1), conc('cu', 1));
    expect(a.Q).toBeCloseTo(0.1, 8);
  });
});

describe('Nernst (Prüfwert 4)', () => {
  it('Nernst-Faktor bei 25 °C: 0,05916 V', () => {
    expect(nernstFactor()).toBeCloseTo(0.05916, 5);
  });

  it('c(Zn²⁺) = 0,1 mol/L, c(Cu²⁺) = 1 mol/L: U = 1,130 V', () => {
    expect(analyzeCell(o('zn'), o('cu'), conc('zn', 0.1), conc('cu', 1)).U).toBeCloseTo(1.1296, 4);
  });

  it('c(Zn²⁺) = 1 mol/L, c(Cu²⁺) = 0,01 mol/L: U = 1,041 V', () => {
    expect(analyzeCell(o('zn'), o('cu'), conc('zn', 1), conc('cu', 0.01)).U).toBeCloseTo(1.0408, 4);
  });

  it('Elektrodenpotenzial Cu bei 0,01 mol/L: 0,34 − 0,0296·2 = 0,281 V', () => {
    expect(electrodePotential(o('cu'), { 'Cu^2+': 0.01 })).toBeCloseTo(0.2808, 4);
  });

  it('Redoxpaar Fe³⁺/Fe²⁺: Verhältnis 10 : 1 hebt E um 0,059 V', () => {
    expect(electrodePotential(o('fe3'), { 'Fe^3+': 0.1, 'Fe^2+': 0.01 })).toBeCloseTo(0.77 + 0.05916, 4);
  });

  it('Wasserstoff-Halbzelle bei pH 1: −0,059 V', () => {
    expect(electrodePotential(o('h'), { 'H+': 0.1 })).toBeCloseTo(-0.05916, 4);
  });

  it('Konzentrationszelle Zn 0,01 | Zn 1: 0,059 V, die verdünnte Seite ist Anode', () => {
    const a = analyzeCell(o('zn'), o('zn'), conc('zn', 0.01), conc('zn', 1));
    expect(a.U).toBeCloseTo(0.05916, 4);
    expect(a.anode).toBe('left');
  });

  it('höhere Temperatur vergrößert den Nernst-Faktor (R·T/F)', () => {
    expect(nernstFactor(323.15)).toBeGreaterThan(nernstFactor(298.15));
    expect(nernstFactor(323.15) / nernstFactor(298.15)).toBeCloseTo(323.15 / 298.15, 10);
  });
});

describe('Faraday (Prüfwert 5)', () => {
  it('1 A·h: Zn −1,220 g, Cu +1,185 g, Ag +4,025 g', () => {
    expect(massChange('Zn', 2, 3600)).toBeCloseTo(1.2197, 3);
    expect(massChange('Cu', 2, 3600)).toBeCloseTo(1.1855, 3);
    expect(massChange('Ag', 1, 3600)).toBeCloseTo(4.0248, 3);
  });

  it('Massenänderung im Betrieb passt zur geflossenen Ladung', () => {
    const cell = createCell(setup('zn', 'cu'));
    let run = initialRun();
    run = advance(cell, run, 3600, 10);
    const s = compartmentsAt(cell, run.ne);
    const dZn = (cell.start.left.metal - s.left.metal) * 65.38;
    const dCu = (s.right.metal - cell.start.right.metal) * 63.546;
    expect(dZn).toBeCloseTo(massChange('Zn', 2, run.Q), 8);
    expect(dCu).toBeCloseTo(massChange('Cu', 2, run.Q), 8);
    expect(run.Q).toBeCloseTo(run.ne * FARADAY, 6);
  });
});

describe('Innenwiderstand und Verbraucher', () => {
  it('ohne Salzbrücke: unendlicher Innenwiderstand, kein Strom', () => {
    const cell = createCell(setup('zn', 'cu', { bridge: false }));
    expect(internalResistance(cell.setup)).toBe(Infinity);
    expect(currentAt(cell, 0, 10)).toBe(0);
    expect(terminalVoltage(cell, 0, 10)).toBe(0);
  });

  it('größere Elektrode: kleinerer Innenwiderstand, gleiche Leerlaufspannung (Fehlvorstellung 3)', () => {
    const small = createCell(setup('zn', 'cu', { area: 2 }));
    const big = createCell(setup('zn', 'cu', { area: 50 }));
    expect(internalResistance(big.setup)).toBeLessThan(internalResistance(small.setup));
    expect(voltageAt(big, 0)).toBeCloseTo(voltageAt(small, 0), 12);
    expect(currentAt(big, 0, 10)).toBeGreaterThan(currentAt(small, 0, 10));
  });

  it('mehr Lösung: gleiche Spannung, längere Laufzeit', () => {
    const small = createCell(setup('zn', 'cu', {}, 1, 1, 0.05, 100));
    const big = createCell(setup('zn', 'cu', {}, 1, 1, 0.4, 100));
    expect(voltageAt(big, 0)).toBeCloseTo(voltageAt(small, 0), 12);
    expect(big.neMax).toBeCloseTo(8 * small.neMax, 10);
  });

  it('Messgerät (10 MΩ): Klemmenspannung praktisch gleich der Leerlaufspannung', () => {
    const cell = createCell(setup('zn', 'cu'));
    expect(terminalVoltage(cell, 0, METER_RESISTANCE)).toBeCloseTo(1.1, 5);
  });

  it('Klemmenspannung = I·R; mit R_i = 20 Ω und R = 10 Ω: I = 36,7 mA', () => {
    const cell = createCell(setup('zn', 'cu'));
    expect(internalResistance(cell.setup)).toBe(20);
    expect(currentAt(cell, 0, 10)).toBeCloseTo(1.1 / 30, 10);
    expect(terminalVoltage(cell, 0, 10)).toBeCloseTo((1.1 / 30) * 10, 10);
  });

  it('Widerstände der Verbraucher', () => {
    expect(loadResistance('meter', 5)).toBe(METER_RESISTANCE);
    expect(loadResistance('resistor', 33)).toBe(33);
    expect(loadResistance('open', 33)).toBe(Infinity);
    expect(loadResistance('motor', 1)).toBeGreaterThan(0);
    expect(loadResistance('bulb', 1)).toBeGreaterThan(0);
  });

  it('Glühlampe bleibt am Daniell-Element dunkel, Motor dreht sich', () => {
    const cell = createCell(setup('zn', 'cu'));
    const Rb = loadResistance('bulb', 0);
    const I = currentAt(cell, 0, Rb);
    expect(bulbBrightness(I * I * Rb)).toBe(0);
    const Rm = loadResistance('motor', 0);
    expect(motorSpeed(terminalVoltage(cell, 0, Rm))).toBeGreaterThan(0);
  });

  it('Helligkeit und Drehzahl sind begrenzt und monoton', () => {
    expect(bulbBrightness(0)).toBe(0);
    expect(bulbBrightness(10)).toBe(1);
    expect(bulbBrightness(0.3)).toBeGreaterThan(bulbBrightness(0.1));
    expect(motorSpeed(0.1)).toBe(0);
    expect(motorSpeed(100)).toBe(8);
    expect(motorSpeed(1)).toBeGreaterThan(motorSpeed(0.5));
  });
});

describe('Betrieb bis zum Gleichgewicht (Fehlvorstellung 4)', () => {
  it('Daniell: Cu²⁺ begrenzt (0,1 mol), nicht das Zink', () => {
    const cell = createCell(setup('zn', 'cu'));
    expect(cell.limiting).toEqual({ side: 'right', species: 'Cu^2+', metal: false });
    expect(cell.neMax).toBeCloseTo(0.2, 12);
  });

  it('Gleichgewicht: Restkonzentration c(Cu²⁺) entspricht K', () => {
    const cell = createCell(setup('zn', 'cu'));
    const f = finalElectrons(cell);
    expect(f.reason).toBe('equilibrium');
    const cCu = f.rest / 0.1;
    const cZn = 0.2 / 0.1; // 1 + 1 mol/L
    expect(cZn / cCu / 1.5406e37).toBeCloseTo(1, 2);
  });

  it('Spannung bleibt lange fast konstant und bricht am Ende ein', () => {
    const cell = createCell(setup('zn', 'cu'));
    // Hälfte umgesetzt: c(Zn²⁺) = 1,5, c(Cu²⁺) = 0,5 → 1,10 − 0,0296·lg 3 = 1,086 V
    expect(voltageAt(cell, 0.1)).toBeCloseTo(1.1 - (nernstFactor() / 2) * Math.log10(3), 10);
    expect(voltageAt(cell, 0.18)).toBeGreaterThan(1.06);
    expect(voltageAt(cell, 0.2 * (1 - 1e-6))).toBeLessThan(0.95);
    expect(voltageAt(cell, 0.2)).toBe(0);
  });

  it('Spannung fällt beim Entladen monoton', () => {
    const cell = createCell(setup('zn', 'cu'));
    let last = Infinity;
    for (let i = 0; i <= 100; i++) {
      const u = voltageAt(cell, (0.2 * i) / 100);
      expect(u).toBeLessThanOrEqual(last + 1e-12);
      last = u;
    }
  });

  it('Betrieb mit 10 Ω läuft etwa 150 h und endet im Gleichgewicht, viel Zink bleibt übrig', () => {
    const cell = createCell(setup('zn', 'cu'));
    let run = initialRun();
    for (let i = 0; i < 400 && run.done === 'running'; i++) run = advance(cell, run, 3600, 10);
    expect(run.done).toBe('equilibrium');
    expect(run.t / 3600).toBeGreaterThan(140);
    expect(run.t / 3600).toBeLessThan(160);
    expect(run.Q).toBeCloseTo(0.2 * FARADAY, 0);
    const s = compartmentsAt(cell, run.ne);
    expect(s.left.metal * 65.38).toBeGreaterThan(3);
    expect(concentrations(s.left, 0.1)['Zn^2+']).toBeCloseTo(2, 6);
  });

  it('Energie: abgegebene Arbeit ≤ −ΔG (bei stark schwankender Spannung)', () => {
    const cell = createCell(setup('zn', 'cu'));
    let run = initialRun();
    for (let i = 0; i < 400 && run.done === 'running'; i++) run = advance(cell, run, 3600, 10);
    // −ΔG ≈ n(Cu²⁺)·z·F·ΔE ≈ 0,1·212 kJ = 21,2 kJ; die Spannung fällt erst spät, W liegt knapp darunter
    expect(run.W).toBeGreaterThan(20000);
    expect(run.W).toBeLessThan(21300);
    expect(run.Wload / run.W).toBeCloseTo(10 / 30, 2);
  });

  it('wenig Zink, viel Kupfersulfat: das Zink ist zuerst verbraucht', () => {
    const cell = createCell(setup('zn', 'cu', {}, 1, 2, 0.5, 2));
    expect(cell.limiting).toEqual({ side: 'left', species: 'Zn', metal: true });
    const f = finalElectrons(cell);
    expect(f.reason).toBe('metal');
    let run = initialRun();
    for (let i = 0; i < 400 && run.done === 'running'; i++) run = advance(cell, run, 3600, 10);
    expect(run.done).toBe('metal');
    expect(compartmentsAt(cell, run.ne).left.metal).toBeCloseTo(0, 9);
  });

  it('Zelle mit nur Gasen als Edukte (H₂/Cl₂) läuft ohne Ende', () => {
    const cell = createCell(setup('h', 'cl2'));
    expect(finalElectrons(cell).reason).toBe('gas');
    let run = initialRun();
    run = advance(cell, run, 36000, 10);
    expect(run.done).toBe('running');
    expect(voltageAt(cell, run.ne)).toBeLessThan(1.36);
  });

  it('ohne Salzbrücke läuft nichts, nur die Zeit', () => {
    const cell = createCell(setup('zn', 'cu', { bridge: false }));
    const run = advance(cell, initialRun(), 100, 10);
    expect(run.ne).toBe(0);
    expect(run.t).toBe(100);
  });

  it('Entladung ist unabhängig von der Schrittzerlegung', () => {
    const cell = createCell(setup('zn', 'cu'));
    const a = advance(cell, initialRun(), 36000, 10);
    let b = initialRun();
    for (let i = 0; i < 36; i++) b = advance(cell, b, 1000, 10);
    expect(b.ne).toBeCloseTo(a.ne, 9);
  });

  it('Zn/Ag: Silber-Ionen begrenzen, je Elektron ein Ag⁺', () => {
    const cell = createCell(setup('zn', 'ag'));
    expect(cell.perRight.ions['Ag+']).toBeCloseTo(-1, 12);
    expect(cell.perLeft.ions['Zn^2+']).toBeCloseTo(0.5, 12);
    expect(cell.perLeft.metal).toBeCloseTo(-0.5, 12);
    expect(cell.neMax).toBeCloseTo(0.1, 12);
  });

  it('Redoxzelle an Platin: Fe³⁺ wird zu Fe²⁺, Sn²⁺ zu Sn⁴⁺, keine Metallbilanz', () => {
    const cell = createCell(setup('sn4', 'fe3'));
    expect(cell.perRight.ions['Fe^3+']).toBeCloseTo(-1, 12);
    expect(cell.perRight.ions['Fe^2+']).toBeCloseTo(1, 12);
    expect(cell.perLeft.ions['Sn^2+']).toBeCloseTo(-0.5, 12);
    expect(cell.perLeft.ions['Sn^4+']).toBeCloseTo(0.5, 12);
    expect(cell.perLeft.metal).toBe(0);
    expect(cell.perRight.metal).toBe(0);
  });
});

describe('Salzbrücke (Fehlvorstellungen 1 und 7)', () => {
  it('Überführungszahlen von KNO₃ ergeben zusammen 1', () => {
    expect(TRANSFERENCE_K + TRANSFERENCE_NO3).toBeCloseTo(1, 12);
  });

  it('ohne Salzbrücke stoppt die Reaktion nach weniger als 10⁻¹⁶ mol Elektronen', () => {
    const n = chargeWithoutBridge(1.1);
    expect(n).toBeLessThan(1e-16);
    expect(n).toBeGreaterThan(1e-18);
  });
});

describe('Schreibweisen', () => {
  it('Teilchen mit Hoch- und Tiefstellung', () => {
    expect(speciesText('Cu^2+')).toBe('Cu²⁺');
    expect(speciesText('Ag+')).toBe('Ag⁺');
    expect(speciesText('Cl-')).toBe('Cl⁻');
    expect(speciesText('H2')).toBe('H₂');
    expect(speciesText('Al^3+')).toBe('Al³⁺');
  });

  it('Zelldiagramme', () => {
    expect(cellDiagram(o('zn'), o('cu'))).toBe('Zn | Zn²⁺ ‖ Cu²⁺ | Cu');
    expect(cellDiagram(o('h'), o('cu'))).toBe('Pt | H₂ | H⁺ ‖ Cu²⁺ | Cu');
    expect(cellDiagram(o('ni'), o('cl2'))).toBe('Ni | Ni²⁺ ‖ Cl⁻ | Cl₂ | Pt');
    expect(cellDiagram(o('sn4'), o('fe3'))).toBe('Pt | Sn⁴⁺, Sn²⁺ ‖ Fe³⁺, Fe²⁺ | Pt');
  });
});
