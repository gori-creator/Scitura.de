import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseEquation } from '../src/sim-core/chem';
import {
  ACID_CORROSION,
  acidParticles,
  AIR_OXYGEN,
  anodeCalc,
  contactState,
  CORROSION_METALS,
  dissolveEquation,
  dropParticles,
  dropVoltage,
  indicatorLevel,
  magnesiumLossAt,
  oxygenParticles,
  OXYGEN_CORROSION,
  particleBalance,
  PLATE,
  protection,
  protectionAt,
  PROTECTION_IDS,
  rankTubes,
  ratesAt,
  RUST_PER_GRAM,
  rustAt,
  spectatorIons,
  SUBSTANCE_COLORS,
  T_OXIDATION,
  T_PRECIPITATE,
  T_REDUCTION,
  T_RUST,
  tube,
  TUBES,
  woolOxygenUsed,
  woolWaterRise,
  yearsToFailure,
} from '../src/simulations/chemie/korrosion/model';
import { blockCount, calcLines, drawAnodeScene, drawMetalBars } from '../src/simulations/chemie/korrosion/anode';
import { drawContactScene, drawSeriesLadder } from '../src/simulations/chemie/korrosion/contact';
import { drawDropScene, drawParticleLegend, dropStep, legendKinds, PARTICLE_LABEL } from '../src/simulations/chemie/korrosion/drop';
import { drawExampleCard, drawProtectionScene, EXAMPLE_IMAGE } from '../src/simulations/chemie/korrosion/protect';
import { drawConditionTable, drawTubeScene, drawWoolTube, rustGrade } from '../src/simulations/chemie/korrosion/tubes';
import type { Theme } from '../src/simulations/chemie/korrosion/util';
import def from '../src/simulations/chemie/korrosion/index';

/* ------------------------------------------------------------------ */
/* Zeichenfläche zum Mitschreiben: sammelt alle Texte                  */
/* ------------------------------------------------------------------ */

// Path2D gibt es in Node nicht; die Zeichenwege werden hier nur gesammelt, nicht ausgewertet.
if (!('Path2D' in globalThis))
  (globalThis as Record<string, unknown>).Path2D = class {
    moveTo() {}
    lineTo() {}
    arc() {}
    rect() {}
    closePath() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
    ellipse() {}
    roundRect() {}
    addPath() {}
  };

function recorder() {
  const texts: string[] = [];
  const handler: ProxyHandler<Record<string, unknown>> = {
    get(target, key) {
      if (key in target) return target[key as string];
      if (key === 'fillText' || key === 'strokeText') return (s: string) => texts.push(String(s));
      if (key === 'measureText') return (s: string) => ({ width: String(s).length * 6.5, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (key === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (key === 'createLinearGradient' || key === 'createRadialGradient' || key === 'createPattern') return () => ({ addColorStop() {} });
      if (key === 'getLineDash') return () => [];
      return () => undefined;
    },
    set(target, key, value) {
      target[key as string] = value;
      return true;
    },
  };
  const g = new Proxy<Record<string, unknown>>({}, handler) as unknown as CanvasRenderingContext2D;
  // Texte werden teils in Stücken (hoch-/tiefgestellt) geschrieben: zusammenfügen
  return { g, texts, all: () => texts.join('\n').replace(/ /g, ' '), joined: () => texts.join('').replace(/ /g, ' ') };
}

const theme = {
  bg: '#ffffff',
  text: '#111111',
  muted: '#666666',
  grid: '#dddddd',
  axis: '#333333',
  font: 'sans-serif',
  dark: false,
  series: ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2'],
} as unknown as Theme;
const fmt = (v: number, d: number) => v.toFixed(d).replace('.', ',');
const box = { x: 0, y: 0, w: 900, h: 560 };
const close = (a: number, b: number, tol: number) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(tol);

/* ------------------------------------------------------------------ */
/* Rostversuch                                                         */
/* ------------------------------------------------------------------ */

describe('Rostversuch', () => {
  it('sechs Gläser mit eindeutigen IDs; Ersatz für Unbekanntes ist Leitungswasser', () => {
    expect(TUBES.map((t) => t.id)).toEqual(['dry', 'boiled', 'tap', 'salt', 'copper', 'magnesium']);
    expect(tube('xyz').id).toBe('tap');
  });

  it('ohne Wasser oder mit Magnesium kein Rost, ohne Sauerstoff kaum Rost', () => {
    expect(rustAt('dry', 14)).toBe(0);
    expect(rustAt('magnesium', 14)).toBe(0);
    expect(rustAt('boiled', 14)).toBeLessThan(0.1);
    expect(rustGrade(rustAt('boiled', 14))).toBe('+');
    expect(rustAt('tap', 0)).toBe(0);
  });

  it('Reihenfolge nach zwei Wochen: Kupferdraht > Salzwasser > Leitungswasser > abgekocht', () => {
    const order = rankTubes(14);
    expect(order.slice(0, 4)).toEqual(['copper', 'salt', 'tap', 'boiled']);
    expect(rustGrade(rustAt('copper', 14))).toBe('+++');
    expect(rustGrade(rustAt('tap', 14))).toBe('++');
    expect(rustGrade(rustAt('tap', 3))).toBe('+');
  });

  it('Rost wächst monoton und bleibt unter 1; Magnesium wird verbraucht', () => {
    let last = -1;
    for (let d = 0; d <= 14; d += 0.5) {
      const r = rustAt('salt', d);
      expect(r).toBeGreaterThanOrEqual(last);
      expect(r).toBeLessThan(1);
      last = r;
    }
    expect(magnesiumLossAt(0)).toBe(0);
    expect(magnesiumLossAt(14)).toBeGreaterThan(0.6);
  });

  it('Eisenwolle: Das Wasser steigt bis zum Sauerstoffanteil der Luft (21 %)', () => {
    expect(woolOxygenUsed(0)).toBe(0);
    expect(woolWaterRise(0)).toBe(0);
    close(woolWaterRise(14), AIR_OXYGEN, 0.001);
    expect(Math.round(woolWaterRise(7) * 100)).toBe(21);
    expect(woolWaterRise(1)).toBeLessThan(woolWaterRise(3));
  });

  it('Rost je Gramm Eisen: 1,59 g FeO(OH), 2,9-faches Volumen, 329 mL Sauerstoff', () => {
    close(RUST_PER_GRAM.rust, 1.591, 0.002);
    close(RUST_PER_GRAM.volumeRatio, 2.94, 0.02);
    close(RUST_PER_GRAM.oxygenL * 1000, 329, 1);
    close(RUST_PER_GRAM.airL, 1.57, 0.01);
  });
});

/* ------------------------------------------------------------------ */
/* Teilchen im Tropfen                                                 */
/* ------------------------------------------------------------------ */

describe('Teilchen im Tropfen', () => {
  const samples = Array.from({ length: 101 }, (_, i) => i / 100);

  it('Sauerstoffkorrosion: Atome und Ladung bleiben zu jedem Zeitpunkt erhalten', () => {
    const start = particleBalance(oxygenParticles(0));
    expect(start).toEqual({ Fe: 4, O: 10, H: 8, charge: 0 });
    for (const s of samples) expect(particleBalance(oxygenParticles(s)), `s = ${s}`).toEqual(start);
  });

  it('Säurekorrosion: Atome und Ladung bleiben erhalten (2 Fe + 4 H⁺)', () => {
    const start = particleBalance(acidParticles(0));
    expect(start).toEqual({ Fe: 2, O: 0, H: 4, charge: 4 });
    for (const s of samples) expect(particleBalance(acidParticles(s)), `s = ${s}`).toEqual(start);
  });

  it('Salzwasser: Na⁺ und Cl⁻ sind Zuschauer und gleichen sich aus', () => {
    expect(particleBalance(spectatorIons(0.3)).charge).toBe(0);
    for (const s of samples) expect(particleBalance(dropParticles('salt', s))).toEqual(particleBalance(dropParticles('neutral', s)));
  });

  it('Reihenfolge im Zyklus: Oxidation, Reduktion, Fällung, Rost', () => {
    expect(T_OXIDATION).toBeLessThan(T_REDUCTION);
    expect(T_REDUCTION).toBeLessThan(T_PRECIPITATE);
    expect(T_PRECIPITATE).toBeLessThan(T_RUST);
    const kinds = (s: number) => new Set(oxygenParticles(s).map((p) => p.kind));
    expect(kinds(0.05).has('fe')).toBe(true);
    expect(kinds(0.2).has('e')).toBe(true);
    expect(kinds(0.5).has('oh')).toBe(true);
    expect(kinds(0.7).has('feoh2')).toBe(true);
    expect(kinds(0.9).has('feooh')).toBe(true);
    expect(kinds(0.9).has('fe2')).toBe(false);
    expect([0.05, 0.4, 0.7, 0.9].map((s) => dropStep('neutral', s))).toEqual([0, 1, 2, 3]);
    expect([0.05, 0.3, 0.6].map((s) => dropStep('acid', s))).toEqual([0, 1, 2]);
  });

  it('Fe²⁺ entsteht in der Mitte (Anode), OH⁻ am Rand (Kathode), Elektronen laufen im Metall', () => {
    const fe2 = oxygenParticles(0.2).filter((p) => p.kind === 'fe2');
    for (const p of fe2) expect(Math.abs(p.u)).toBeLessThan(0.3);
    const oh = oxygenParticles(T_REDUCTION + 0.01).filter((p) => p.kind === 'oh');
    expect(oh).toHaveLength(8);
    for (const p of oh) expect(Math.abs(p.u)).toBeGreaterThan(0.6);
    for (const p of oxygenParticles(0.25).filter((q) => q.kind === 'e')) expect(p.v).toBeLessThan(0);
    // Rost bildet sich als Ring zwischen Mitte und Rand
    for (const p of oxygenParticles(0.9).filter((q) => q.kind === 'feooh')) {
      expect(Math.abs(p.u)).toBeGreaterThan(0.3);
      expect(Math.abs(p.u)).toBeLessThan(0.75);
    }
  });

  it('Indikator: Säure nur blau, Salz bildet schneller Rost', () => {
    expect(indicatorLevel('neutral', 0)).toEqual({ blue: 0, pink: 0, rust: 0 });
    expect(indicatorLevel('acid', 5).pink).toBe(0);
    expect(indicatorLevel('salt', 3).rust).toBeGreaterThan(indicatorLevel('neutral', 3).rust);
  });

  it('Spannungen: 0,85 V (Sauerstoff), 0,45 V (Säure), vertieft O₂ bei pH 7 mit 0,815 V', () => {
    close(dropVoltage('neutral', 7, false).U, 0.85, 1e-9);
    close(dropVoltage('acid', 1, false).U, 0.45, 1e-9);
    close(dropVoltage('neutral', 7, true).cathode, 0.815, 0.002);
    expect(dropVoltage('neutral', 7, true).anode).toBeLessThan(-0.45);
  });

  it('Gleichungen sind ausgeglichen und lassen sich lesen', () => {
    for (const r of [OXYGEN_CORROSION, ACID_CORROSION]) for (const eq of [r.anode, r.cathode, r.overall, ...r.follow]) expect(() => parseEquation(eq), eq).not.toThrow();
    expect(OXYGEN_CORROSION.overall).toBe('4 Fe + 3 O2 + 2 H2O -> 4 FeO(OH)');
  });
});

/* ------------------------------------------------------------------ */
/* Kontaktkorrosion                                                    */
/* ------------------------------------------------------------------ */

describe('Kontaktkorrosion', () => {
  it('Prüfwerte (E° nach IQB): Fe/Cu 0,79 V, Fe/Zn 0,31 V, Fe/Sn 0,31 V, Fe/Mg 1,92 V, Al/Cu 2,00 V', () => {
    const cases: [string, string, string, number][] = [
      ['fe', 'cu', 'fe', 0.79],
      ['fe', 'zn', 'zn', 0.31],
      ['fe', 'sn', 'fe', 0.31],
      ['fe', 'mg', 'mg', 1.92],
      ['al', 'cu', 'al', 2.0],
    ];
    for (const [a, b, anode, U] of cases) {
      const st = contactState(a, b);
      expect(st.anode.id, `${a}/${b}`).toBe(anode);
      close(st.voltage, U, 0.006);
      // Reihenfolge der Streifen ändert nichts
      expect(contactState(b, a).anode.id).toBe(anode);
    }
  });

  it('gleiches Metall: keine Spannung, kein Strom', () => {
    const st = contactState('fe', 'fe');
    expect(st.same).toBe(true);
    expect(st.current).toBe(0);
  });

  it('Strom und gelöste Masse (Modell): Fe/Cu 7,9 mA, 8,23 mg Eisen pro Stunde', () => {
    const st = contactState('fe', 'cu');
    close(st.current * 1000, 7.9, 0.01);
    close(st.mgPerHour, 8.23, 0.01);
    expect(contactState('al', 'cu').passiveAnode).toBe(true);
    expect(dissolveEquation('al')).toBe('Al → Al³⁺ + 3 e⁻');
    expect(dissolveEquation('fe')).toBe('Fe → Fe²⁺ + 2 e⁻');
  });
});

/* ------------------------------------------------------------------ */
/* Schutzverfahren                                                     */
/* ------------------------------------------------------------------ */

describe('Schutzverfahren', () => {
  it('ungeschützt: 2 mm Stahl halten an der Küste gut 30 Jahre, im Meerwasser knapp 17', () => {
    close(yearsToFailure('none', 'coast'), PLATE.steel / 65, 0.01);
    close(yearsToFailure('none', 'seawater'), PLATE.steel / 120, 0.01);
  });

  it('verzinnt mit Kratzer rostet schneller als ungeschützt, verzinkt hält länger', () => {
    for (const site of ['coast', 'seawater'] as const) {
      expect(yearsToFailure('tin', site)).toBeLessThan(yearsToFailure('none', site));
      expect(yearsToFailure('zinc', site)).toBeGreaterThan(yearsToFailure('none', site));
      expect(yearsToFailure('paint', site)).toBeGreaterThan(yearsToFailure('paintx', site));
    }
    close(yearsToFailure('tin', 'coast'), 2000 / 195, 0.01);
    close(yearsToFailure('zinc', 'coast'), 85 / 3.9 + 2000 / 65, 0.02);
  });

  it('verzinkt: Solange Zink da ist, bleibt der Stahl blank', () => {
    const st = protectionAt('zinc', 'coast', 10);
    expect(st.steel).toBe(PLATE.steel);
    expect(st.layer).toBeGreaterThan(0);
    expect(st.rusting).toBe(false);
  });

  it('Opferanode: 0,1 A für 1 m², 10 kg Zink halten knapp 9 Jahre; an der Luft wirkungslos', () => {
    const st = protectionAt('anode', 'seawater', 1);
    close(st.current, 0.1, 1e-9);
    close(st.layer, 10 - (0.1 * 8766) / 780, 0.001);
    expect(protectionAt('anode', 'seawater', 8).steel).toBe(PLATE.steel);
    expect(protectionAt('anode', 'seawater', 10).steel).toBeLessThan(PLATE.steel);
    expect(protectionAt('anode', 'coast', 5).invalid).toBe(true);
    expect(protection('anode').needsWater).toBe(true);
  });

  it('Fremdstrom schützt dauerhaft und braucht Energie; Edelstahl rostet kaum', () => {
    expect(yearsToFailure('current', 'seawater')).toBe(Infinity);
    expect(protectionAt('current', 'seawater', 30).energyPerYear).toBeGreaterThan(1);
    expect(yearsToFailure('steel', 'coast')).toBe(Infinity);
    expect(protectionAt('steel', 'seawater', 30).steel).toBeGreaterThan(1900);
  });

  it('jedes Verfahren hat Name, Erklärung und ein Beispielbild aus der Bilderliste (oder keins)', () => {
    const images = Object.keys(def.images ?? {});
    for (const id of PROTECTION_IDS) {
      expect(protection(id).name.de.length).toBeGreaterThan(2);
      const key = EXAMPLE_IMAGE[id];
      if (key) expect(images).toContain(key);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Opferanode und Abtrag                                               */
/* ------------------------------------------------------------------ */

describe('Opferanode und Abtrag', () => {
  it('Abtrag bei 1 µA/cm²: Fe 11,6, Zn 15,0, Mg 22,9, Al 10,9 µm pro Jahr', () => {
    const r = Object.fromEntries(ratesAt(1).map((x) => [x.id, x.rate]));
    close(r.fe!, 11.6, 0.05);
    close(r.zn!, 15.0, 0.05);
    close(r.mg!, 22.9, 0.05);
    close(r.al!, 10.9, 0.05);
    close(ratesAt(10).find((x) => x.id === 'fe')!.rate, 116, 0.5);
  });

  it('Schiff 500 m², 20 mA/m², Zink: 10 A und 112 kg pro Jahr (theoretisch 107 kg)', () => {
    const c = anodeCalc('ship', 500, true, 'zn', 1);
    close(c.current, 10, 1e-9);
    close(c.practical, 112.4, 0.1);
    close(c.theoretical, 106.9, 0.2);
    close(c.capTheo, 820, 1);
    expect(blockCount('ship', c.practical)).toBe(6);
  });

  it('ohne Beschichtung braucht man fünfmal so viel Strom; Magnesium und Aluminium wiegen weniger', () => {
    expect(anodeCalc('ship', 500, false, 'zn', 1).current).toBe(50);
    const zn = anodeCalc('pipe', 2000, true, 'zn', 10).practical;
    expect(anodeCalc('pipe', 2000, true, 'al', 10).practical).toBeLessThan(zn);
    expect(anodeCalc('pipe', 2000, true, 'mg', 10).practical).toBeLessThan(zn);
  });

  it('Rechenweg nennt Strom, Ladung und Masse', () => {
    const c = anodeCalc('ship', 500, true, 'zn', 1);
    const lines = calcLines({ lang: 'de', area: 500, years: 1, metal: 'zn', calc: c, fmt }).join('\n');
    expect(lines).toContain('= 10,00 A');
    expect(lines).toContain('87660 Ah');
    expect(lines).toContain('112 kg');
  });
});

/* ------------------------------------------------------------------ */
/* Zeichnen                                                            */
/* ------------------------------------------------------------------ */

describe('Zeichnen', () => {
  it('Rostversuch: sechs Gläser zum Antippen, Rostgrad nur ohne Verbergen', () => {
    const r = recorder();
    const layout = drawTubeScene(r.g, { box, theme, lang: 'de', days: 10, selected: 'tap', time: 1, hide: false, rack: null, nail: null, bench: null });
    expect(layout.tubes.map((t) => t.id)).toEqual(TUBES.map((t) => t.id));
    expect(r.texts).toContain('+++');
    const h = recorder();
    drawTubeScene(h.g, { box, theme, lang: 'de', days: 10, selected: null, time: 1, hide: true, rack: null, nail: null, bench: null });
    expect(h.texts).not.toContain('+++');
    const tbl = recorder();
    drawConditionTable(tbl.g, { box, theme, lang: 'en', days: 10, selected: 'salt', hide: true });
    expect(tbl.texts).toContain('?');
    expect(tbl.texts).toContain('Fe + Cu');
  });

  it('Eisenwolle: Steighöhe sichtbar oder verborgen', () => {
    const r = recorder();
    drawWoolTube(r.g, { box, theme, lang: 'de', days: 14, hide: false, fmt });
    expect(r.all()).toContain('Wasser gestiegen: 21 %');
    const h = recorder();
    drawWoolTube(h.g, { box, theme, lang: 'en', days: 14, hide: true, fmt });
    expect(h.all()).toContain('water risen: ?');
  });

  it('Tropfen: Teilchen, Rollen und Legende', () => {
    const r = recorder();
    drawDropScene(r.g, { box, theme, lang: 'de', env: 'neutral', s: 0.5, cycles: 2, indicator: true, roles: true, ox: true, sheet: null });
    const all = r.joined();
    expect(all).toContain('Anode: Oxidation');
    expect(all).toContain('Kathode: Reduktion');
    expect(all).toContain('+II');
    const l = recorder();
    drawParticleLegend(l.g, theme, legendKinds('salt'), { x: 0, y: 0, w: 400, h: 60 });
    expect(legendKinds('salt')).toContain('cl');
    expect(legendKinds('acid')).toContain('h2');
    expect(Object.keys(PARTICLE_LABEL)).toHaveLength(12);
  });

  it('Kontakt: Strommesser, Rollen und Reihe der Metalle', () => {
    const st = contactState('fe', 'cu');
    const r = recorder();
    drawContactScene(r.g, { box, theme, lang: 'de', left: 'fe', right: 'cu', state: st, time: 1, wear: 0.3, roles: true, hide: false, meter: null, fmt });
    expect(r.all()).toContain('Anode (−)');
    expect(r.all()).toContain('Kathode (+)');
    const same = recorder();
    drawContactScene(same.g, { box, theme, lang: 'de', left: 'zn', right: 'zn', state: contactState('zn', 'zn'), time: 1, wear: 0, roles: true, hide: false, meter: null, fmt });
    expect(same.all()).toContain('gleiches Metall: keine Spannung');
    const lad = recorder();
    const hits = drawSeriesLadder(lad.g, { box, theme, lang: 'de', left: 'fe', right: 'cu', state: st, hide: false, fmt });
    expect(hits).toHaveLength(CORROSION_METALS.length);
    expect(lad.all()).toContain('0,79 V');
    const hid = recorder();
    drawSeriesLadder(hid.g, { box, theme, lang: 'de', left: 'fe', right: 'cu', state: st, hide: true, fmt });
    expect(hid.all()).not.toContain('0,79 V');
  });

  it('Schutz: Durchrosten, Rollen am Kratzer und Hinweis an der Luft', () => {
    const base = { box, theme, lang: 'de' as const, time: 1, roles: true, hide: false, sheet: null, supply: null, anode: null, fmt };
    const r = recorder();
    drawProtectionScene(r.g, { ...base, id: 'tin', site: 'coast', years: 15, state: protectionAt('tin', 'coast', 15) });
    expect(r.all()).toContain('durchgerostet!');
    const z = recorder();
    drawProtectionScene(z.g, { ...base, id: 'zinc', site: 'coast', years: 5, state: protectionAt('zinc', 'coast', 5) });
    expect(z.all()).toContain('Zink: Anode');
    expect(z.all()).toContain('Stahl übrig: 2,00 mm');
    const a = recorder();
    drawProtectionScene(a.g, { ...base, id: 'anode', site: 'coast', years: 5, state: protectionAt('anode', 'coast', 5) });
    expect(a.all()).toContain('Elektrolyten');
    const c = recorder();
    drawExampleCard(c.g, { box, theme, lang: 'en', id: 'tin', img: null, extra: ['x'] });
    expect(c.all()).toContain('tin-plated, scratch');
    expect(c.all()).toContain('more noble');
    const q = recorder();
    drawExampleCard(q.g, { box, theme, lang: 'en', id: 'tin', img: null, extra: [], hideHow: true });
    expect(q.all()).not.toContain('more noble');
  });

  it('Opferanode: Blöcke, Balken und verborgene Massen', () => {
    const c = anodeCalc('ship', 500, true, 'zn', 5);
    const r = recorder();
    drawAnodeScene(r.g, { box, theme, lang: 'de', obj: 'ship', metal: 'zn', calc: c, years: 5, used: 0.5, img: null, hide: false, fmt });
    expect(r.all()).toContain('29 Blöcke Zink');
    const b = recorder();
    const hits = drawMetalBars(b.g, { box, theme, lang: 'de', obj: 'ship', area: 500, coated: true, years: 5, metal: 'zn', hide: true, fmt });
    expect(hits.map((h) => h.id)).toEqual(['zn', 'al', 'mg']);
    expect(b.all()).not.toContain(' kg');
  });

  it('Stofffarben sind gültige Hex-Werte', () => {
    for (const [k, v] of Object.entries(SUBSTANCE_COLORS)) expect(v, k).toMatch(/^#[0-9a-f]{6}$/);
  });
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);
  const choiceKeys = ['mode', 'lvl', 'tube', 'drop', 'm1', 'm2', 'prot', 'site', 'obj', 'am', 'speed'];
  const boolKeys = ['wool', 'ind', 'coat', 'roles', 'ox', 'num'];

  it('fünf Ansichten, 14 Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['versuch', 'tropfen', 'kontakt', 'schutz', 'anode']);
    expect(def.presets!.length).toBe(14);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Werte der Beispiele sind erlaubt', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of choiceKeys) if (typeof v[k] === 'string') expect(opts(k), `${p.id}.${k}`).toContain(v[k]);
      for (const k of boolKeys) if (k in v) expect(typeof v[k], `${p.id}.${k}`).toBe('boolean');
    }
  });

  it('zwölf Bilder, alle mit .webp', () => {
    const images = Object.values(def.images ?? {});
    expect(images).toHaveLength(12);
    for (const f of images) expect(f).toMatch(/\.webp$/);
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/korrosion.md`, 'utf8');

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und gültige Werte und sind gleich', () => {
    const links = (lang: string) => [...read(lang).matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    const de = links('de');
    expect(de.length).toBeGreaterThanOrEqual(24);
    expect(links('en')).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const [k, val] = part.split('=') as [string, string];
        if (k === '_hide') continue;
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
        if (choiceKeys.includes(k)) expect(opts(k), `${q}: ${k}`).toContain(val);
        if (boolKeys.includes(k)) expect(['0', '1'], `${q}: ${k}`).toContain(val);
      }
    }
  });

  it('zwölf Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = read('de');
    const en = read('en');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(12);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(12);
    expect(de.match(/\(Grundniveau\)/g)!.length).toBe(6);
    expect(de.match(/\(erhöhtes Niveau\)/g)!.length).toBe(6);
    expect(en.match(/\(basic level\)/g)!.length).toBe(6);
    expect(en.match(/\(higher level\)/g)!.length).toBe(6);
  });

  it('Lernmaterial nennt die Prüfwerte aus dem Steckbrief', () => {
    const de = read('de');
    for (const v of ['0,85 V', '0,815 V', '0,79 V', '0,31 V', '2,00 V', '11,6 µm', '116 µm', '112 kg', '1,59 g', '329 mL', '21 %']) expect(de, v).toContain(v);
    const en = read('en');
    for (const v of ['0.85 V', '0.79 V', '11.6 µm', '112 kg', '329 mL']) expect(en, v).toContain(v);
  });
});
