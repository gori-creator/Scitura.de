import { describe, expect, it } from 'vitest';
import {
  checkBalance,
  drawGasElectrode,
  drawLightBulb,
  drawMotor,
  drawResistor,
  drawTestTube,
  formatSci,
  superscriptInt,
  redoxRoleColors,
  metalSurfaceColor,
  aqueousColor,
  testTubeProfile,
  equationText,
  galvanicReaction,
  halfCellById,
  halfCellSpeciesState,
  HALF_CELLS,
  parseFormula,
  withHalfCellStates,
  type ChemTheme,
  type HalfCell,
} from '../src/sim-core/chem';

const hc = (id: string): HalfCell => {
  const c = halfCellById(id);
  if (!c) throw new Error(id);
  return c;
};

describe('galvanicReaction: zwei Halbzellen verbinden', () => {
  it('Daniell-Element: Zn + Cu²⁺ → Zn²⁺ + Cu, z = 2, ΔE° = 1,10 V', () => {
    const r = galvanicReaction(hc('cu'), hc('zn'));
    expect(equationText(r.overall)).toBe('Cu²⁺ + Zn → Cu + Zn²⁺');
    expect(r.z).toBe(2);
    expect(r.dE0).toBeCloseTo(1.1, 10);
    expect(equationText(r.oxidation)).toBe('Zn → Zn²⁺ + 2 e⁻');
    expect(equationText(r.reduction)).toBe('Cu²⁺ + 2 e⁻ → Cu');
  });

  it('Zn/Ag: Silber-Teilgleichung mal 2, ΔE° bleibt 1,56 V', () => {
    const r = galvanicReaction(hc('ag'), hc('zn'));
    expect(r.cathodeFactor).toBe(2);
    expect(r.anodeFactor).toBe(1);
    expect(equationText(r.overall)).toBe('2 Ag⁺ + Zn → 2 Ag + Zn²⁺');
    expect(r.dE0).toBeCloseTo(1.56, 10);
  });

  it('Al/Cu: kgV der Elektronenzahlen ist 6', () => {
    const r = galvanicReaction(hc('cu'), hc('al'));
    expect(r.z).toBe(6);
    expect(equationText(r.overall)).toBe('3 Cu²⁺ + 2 Al → 3 Cu + 2 Al³⁺');
  });

  it('Ni/Cl₂ aus dem Unterrichtsbeispiel: 1,62 V', () => {
    const r = galvanicReaction(hc('cl2'), hc('ni'));
    expect(r.dE0).toBeCloseTo(1.62, 10);
    expect(equationText(r.overall)).toBe('Cl₂ + Ni → 2 Cl⁻ + Ni²⁺');
  });

  it('Sn²⁺/Fe³⁺ an Platin: 2 Fe³⁺ + Sn²⁺ → 2 Fe²⁺ + Sn⁴⁺, 0,62 V', () => {
    const r = galvanicReaction(hc('fe3-fe2'), hc('sn4'));
    expect(equationText(r.overall)).toBe('2 Fe³⁺ + Sn²⁺ → 2 Fe²⁺ + Sn⁴⁺');
    expect(r.dE0).toBeCloseTo(0.62, 10);
  });

  it('kürzt H⁺ und H₂O, wenn sie auf beiden Seiten stehen (Permanganat gegen Wasserstoffperoxid → O₂)', () => {
    const r = galvanicReaction(hc('mno4'), hc('o2-h2o2'));
    // 2 MnO₄⁻ + 16 H⁺ + 5 H₂O₂ → 2 Mn²⁺ + 8 H₂O + 5 O₂ + 10 H⁺ → gekürzt 6 H⁺
    expect(equationText(r.overall)).toBe('2 MnO₄⁻ + 6 H⁺ + 5 H₂O₂ → 2 Mn²⁺ + 8 H₂O + 5 O₂');
    expect(r.z).toBe(10);
  });

  it('Pb/Cu (Unterrichtsskript): 0,47 V; Kathode und Anode vertauscht ergibt −0,47 V', () => {
    expect(galvanicReaction(hc('cu'), hc('pb')).dE0).toBeCloseTo(0.47, 10);
    expect(galvanicReaction(hc('pb'), hc('cu')).dE0).toBeCloseTo(-0.47, 10);
  });

  it('jede Kombination aus der Tabelle ergibt eine ausgeglichene Gleichung ohne Elektronen', () => {
    let n = 0;
    for (const c of HALF_CELLS) {
      for (const a of HALF_CELLS) {
        if (c === a) continue;
        const r = galvanicReaction(c, a);
        const all = [...r.overall.reactants, ...r.overall.products];
        expect(all.some((t) => t.formula.electron)).toBe(false);
        expect(checkBalance(r.overall).balanced).toBe(true);
        expect(checkBalance(r.reduction).balanced).toBe(true);
        expect(checkBalance(r.oxidation).balanced).toBe(true);
        expect(r.z % c.z).toBe(0);
        expect(r.z % a.z).toBe(0);
        n++;
      }
    }
    expect(n).toBe(HALF_CELLS.length * (HALF_CELLS.length - 1));
  });

  it('Elektronen in Oxidation und Reduktion sind gleich viele (z)', () => {
    const r = galvanicReaction(hc('cr2o7'), hc('fe3-fe2'));
    const eRed = r.reduction.reactants.find((t) => t.formula.electron)!.coefficient;
    const eOx = r.oxidation.products.find((t) => t.formula.electron)!.coefficient;
    expect(eRed).toBe(6);
    expect(eOx).toBe(6);
    expect(r.z).toBe(6);
  });
});

describe('Zustandsangaben für Halbzellen-Teilchen', () => {
  it('Ionen (aq), Gase (g), Wasser (l), Metalle (s)', () => {
    expect(halfCellSpeciesState(parseFormula('Zn^2+'))).toBe('aq');
    expect(halfCellSpeciesState(parseFormula('Zn'))).toBe('s');
    expect(halfCellSpeciesState(parseFormula('H2'))).toBe('g');
    expect(halfCellSpeciesState(parseFormula('Cl2'))).toBe('g');
    expect(halfCellSpeciesState(parseFormula('H2O'))).toBe('l');
    expect(halfCellSpeciesState(parseFormula('Hg'))).toBe('l');
    expect(halfCellSpeciesState(parseFormula('PbSO4'))).toBe('s');
    expect(halfCellSpeciesState(parseFormula('H2O2'))).toBe('aq');
    expect(halfCellSpeciesState(parseFormula('e-'))).toBeUndefined();
  });

  it('withHalfCellStates schreibt die Gleichung des Daniell-Elements mit Zuständen', () => {
    const r = galvanicReaction(hc('cu'), hc('zn'));
    expect(equationText(withHalfCellStates(r.overall))).toBe('Cu²⁺(aq) + Zn(s) → Cu(s) + Zn²⁺(aq)');
    expect(equationText(withHalfCellStates(r.oxidation))).toBe('Zn(s) → Zn²⁺(aq) + 2 e⁻');
  });

  it('withHalfCellStates ändert die Eingabe nicht', () => {
    const r = galvanicReaction(hc('cu'), hc('zn'));
    withHalfCellStates(r.overall);
    expect(r.overall.reactants[0]!.formula.state).toBeUndefined();
  });
});

// Node kennt Path2D nicht: einfache Attrappe für die Zeichentests.
if (typeof (globalThis as { Path2D?: unknown }).Path2D === 'undefined') {
  (globalThis as { Path2D?: unknown }).Path2D = class {
    moveTo(): void {}
    lineTo(): void {}
    arc(): void {}
    bezierCurveTo(): void {}
    quadraticCurveTo(): void {}
    closePath(): void {}
  };
}

/** Zeichenkontext-Attrappe: nimmt alle Aufrufe an, merkt sich Füllungen. */
function fakeContext(): CanvasRenderingContext2D {
  const grad = { addColorStop: () => undefined };
  const target: Record<string, unknown> = {
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    measureText: () => ({ width: 10 }),
  };
  return new Proxy(target, {
    get: (o, k: string) => (k in o ? o[k] : () => undefined),
    set: (o, k: string, v) => {
      o[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

const theme: ChemTheme = {
  dark: false,
  bg: '#ffffff',
  text: '#111111',
  muted: '#666666',
  axis: '#333333',
  grid: '#dddddd',
  font: 'sans-serif',
  series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'],
};

describe('Verbraucher und Gaselektrode (Zeichnen)', () => {
  it('Lampe, Motor und Widerstand geben zwei Anschlüsse auf dem Sockel zurück, links vor rechts', () => {
    for (const draw of [
      (g: CanvasRenderingContext2D) => drawLightBulb(g, { x: 100, y: 200, size: 60, theme, brightness: 0.7 }),
      (g: CanvasRenderingContext2D) => drawMotor(g, { x: 100, y: 200, size: 60, theme, angle: 1 }),
      (g: CanvasRenderingContext2D) => drawResistor(g, { x: 100, y: 200, size: 60, theme, label: '10 Ω' }),
    ]) {
      const term = draw(fakeContext());
      expect(term.left.x).toBeLessThan(100);
      expect(term.right.x).toBeGreaterThan(100);
      expect(term.left.y).toBe(term.right.y);
      expect(term.left.y).toBeLessThan(200);
      expect(term.left.y).toBeGreaterThan(200 - 60 * 0.28);
    }
  });

  it('Helligkeit außerhalb 0–1 wird begrenzt, ohne Fehler', () => {
    expect(() => drawLightBulb(fakeContext(), { x: 0, y: 0, size: 40, theme, brightness: 5 })).not.toThrow();
    expect(() => drawLightBulb(fakeContext(), { x: 0, y: 0, size: 40, theme, brightness: -1 })).not.toThrow();
  });

  it('Gaselektrode: Anschluss oben in der Mitte', () => {
    const r = drawGasElectrode(fakeContext(), { x: 50, top: 10, bottom: 200, w: 30, theme, color: '#999999', gas: 'H₂', bubbles: 1, time: 2 });
    expect(r.terminal).toEqual({ x: 50, y: 10 });
  });
});

describe('Reagenzglas (Zeichnen)', () => {
  it('Profil: runder Boden beginnt in der Mitte, oben volle Breite', () => {
    const p = testTubeProfile(100, 20);
    expect(p[0]).toEqual([0, 0]);
    expect(p[p.length - 1]).toEqual([10, 100]);
    // Kuppe: Radius = halbe Breite
    expect(p[p.length - 2]![0]).toBeCloseTo(10, 10);
    expect(p[p.length - 2]![1]).toBeCloseTo(10, 10);
  });

  it('Oberfläche, Grenzfläche und Öffnung liegen in der richtigen Reihenfolge', () => {
    const r = drawTestTube(fakeContext(), { x: 50, y: 300, h: 200, theme, level: 0.4, liquid: '#88aaff', upper: { level: 0.1, color: '#aa44cc' } });
    expect(r.boundary).toBeCloseTo(300 - 80, 10);
    expect(r.surface).toBeCloseTo(300 - 100, 10);
    expect(r.top).toBe(100);
    expect(r.halfWidth).toBeGreaterThan(0);
  });

  it('ohne zweite Phase fallen Oberfläche und Grenzfläche zusammen; Füllstand wird begrenzt', () => {
    const r = drawTestTube(fakeContext(), { x: 0, y: 100, h: 100, theme, level: 3 });
    expect(r.surface).toBe(r.boundary);
    expect(r.surface).toBeCloseTo(100 - 95, 10);
  });
});

describe('Redox-Aussehen (redox-style)', () => {
  it('Hochzahlen und wissenschaftliche Schreibweise', () => {
    expect(superscriptInt(-37)).toBe('⁻³⁷');
    expect(superscriptInt(15)).toBe('¹⁵');
    expect(formatSci(1.54e37, 'de', 2)).toBe('1,5 · 10³⁷');
    expect(formatSci(3.56e15, 'en', 2)).toBe('3.6 · 10¹⁵');
    expect(formatSci(6.3e-17, 'de', 1)).toBe('6 · 10⁻¹⁷');
    expect(formatSci(0.46, 'de', 2)).toBe('0,46');
    expect(formatSci(0, 'de')).toBe('0');
    expect(formatSci(Infinity, 'de')).toBe('∞');
  });

  it('Rundung auf 10 hebt den Exponenten (9,96 · 10⁵ → 1,0 · 10⁶)', () => {
    expect(formatSci(9.96e5, 'de', 2)).toBe('1,0 · 10⁶');
  });

  it('Rollenfarben stammen aus den Theme-Reihen und sind verschieden', () => {
    const c = redoxRoleColors(theme);
    expect(c.ox).toBe(theme.series[1]);
    expect(c.red).toBe(theme.series[0]);
    expect(new Set(Object.values(c)).size).toBe(5);
  });

  it('Metall- und Lösungsfarben: Kupfer anders als Zink, Wasser farblos, Kupfer-Ionen kräftiger mit Konzentration', () => {
    expect(metalSurfaceColor('Cu', theme)).not.toBe(metalSurfaceColor('Zn', theme));
    expect(aqueousColor('none', 1, theme)).toBe(aqueousColor('none', 0, theme));
    expect(aqueousColor('blue', 1, theme)).not.toBe(aqueousColor('blue', 0, theme));
  });
});

describe('Überspannung (Tabelle und Modell)', () => {
  it('Tabellenwert bei 1 mA/cm², null ohne Strom, Tafel-Gerade bei großer Stromdichte', async () => {
    const { overpotential, OVERPOTENTIALS, overpotentialData, TAFEL_SLOPE } = await import('../src/sim-core/chem');
    for (const d of OVERPOTENTIALS) {
      for (const gas of ['H2', 'O2', 'Cl2'] as const) {
        const e = d[gas];
        if (e === undefined) {
          expect(overpotential(e, TAFEL_SLOPE[gas], 1)).toBeNull();
          continue;
        }
        expect(overpotential(e, TAFEL_SLOPE[gas], 1)).toBeCloseTo(e, 10);
        expect(overpotential(e, TAFEL_SLOPE[gas], 0)).toBe(0);
        const a = overpotential(e, TAFEL_SLOPE[gas], 1000)!;
        const b = overpotential(e, TAFEL_SLOPE[gas], 10000)!;
        expect(b - a).toBeCloseTo(TAFEL_SLOPE[gas], 3);
      }
    }
    expect(overpotentialData('graphite').O2).toBe(0.5);
    expect(() => overpotentialData('xx' as never)).toThrow();
  });

  it('Wasserelektrolyse an platiniertem Platin: 1,23 V + 0,46 V + 0,01 V = 1,70 V bei 1 mA/cm²', async () => {
    const { overpotential, overpotentialData, TAFEL_SLOPE } = await import('../src/sim-core/chem');
    const d = overpotentialData('pt-black');
    const U = 1.23 + overpotential(d.O2, TAFEL_SLOPE.O2, 1)! + overpotential(d.H2, TAFEL_SLOPE.H2, 1)!;
    expect(U).toBeCloseTo(1.7, 10);
  });
});
