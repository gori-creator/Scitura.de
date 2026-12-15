import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { metalData, resistivityAt } from '../src/sim-core/chem';
import {
  alloySites,
  blockersOnPlane,
  celsiusText,
  CHART_ADV,
  CHART_BASIC,
  chargeBalance,
  chargeSup,
  chartMetal,
  chartMetals,
  coreNeighbours,
  corePositions,
  driftSpeed,
  electronAt,
  erfc,
  hash01,
  HEAVY_LIMIT,
  heatAt,
  heatTime,
  ionText,
  lampBrightness,
  latticeText,
  likeChargesAfterShift,
  METAL_FACTS,
  MISTAKE_TEXT,
  MODEL_METALS,
  modelMetal,
  num,
  pieceSize,
  PROPERTIES,
  propertyText,
  quizTask,
  QUIZ_TEMPLATE_COUNT,
  saltCharge,
  signed,
  SLAB_COLS,
  SLIP_ROW,
  slipDistance,
  SUBSTANCE_COLORS,
  wireState,
  WIRE_METAL_IDS,
} from '../src/simulations/chemie/metallbindung/model';
import { drawModelScene, placeCores, ringElectron } from '../src/simulations/chemie/metallbindung/modell';
import { drawWireScene, heatPartner } from '../src/simulations/chemie/metallbindung/leitung';
import { drawDeformScene, hitPhases } from '../src/simulations/chemie/metallbindung/verformung';
import { drawPropertyScene } from '../src/simulations/chemie/metallbindung/eigenschaften';
import { answerAt, drawQuizScene } from '../src/simulations/chemie/metallbindung/quiz';
import type { Theme } from '../src/simulations/chemie/metallbindung/util';
import def from '../src/simulations/chemie/metallbindung/index';

/* ------------------------------------------------------------------ */
/* Zeichenfläche zum Mitschreiben: sammelt alle Texte                  */
/* ------------------------------------------------------------------ */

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
  return { g, texts, all: () => texts.join('\n').replace(/[  ]/g, ' '), joined: () => texts.join('').replace(/[  ]/g, ' ') };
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
const box = { x: 0, y: 0, w: 960, h: 600 };
const narrowBox = { x: 0, y: 0, w: 390, h: 780 };

/* ------------------------------------------------------------------ */
/* Modell                                                              */
/* ------------------------------------------------------------------ */

describe('Modell', () => {
  it('Hauptgruppenmetalle: Valenzelektronen = Hauptgruppe, Rumpf kleiner als Atom', () => {
    expect(MODEL_METALS.map((m) => m.id)).toEqual(['Li', 'Na', 'K', 'Mg', 'Ca', 'Al']);
    const v = Object.fromEntries(MODEL_METALS.map((m) => [m.id, m.valence]));
    expect(v).toEqual({ Li: 1, Na: 1, K: 1, Mg: 2, Ca: 2, Al: 3 });
    for (const m of MODEL_METALS) {
      expect(m.coreRadius, m.id).toBeLessThan(m.metallicRadius);
      expect(m.meltingPoint).toBeGreaterThan(0);
    }
    expect(modelMetal('Na').metallicRadius).toBe(186);
    expect(modelMetal('Na').coreRadius).toBe(102);
    expect(modelMetal('Xx').id).toBe('Na');
  });

  it('Ladungsbilanz: Rümpfe × Ladung = Elektronen, Summe 0', () => {
    const al = chargeBalance(modelMetal('Al'), 12);
    expect(al).toEqual({ cores: 12, coreCharge: 36, electrons: 36, total: 0 });
    const mg = chargeBalance(modelMetal('Mg'), 12);
    expect(mg.electrons).toBe(24);
    for (const m of MODEL_METALS) for (const n of [1, 12, 20, 24]) expect(chargeBalance(m, n).total).toBe(0);
  });

  it('Größen des Stücks und Lage der Rümpfe', () => {
    expect(pieceSize(1)).toEqual([4, 3]);
    expect(pieceSize(3)).toEqual([6, 4]);
    expect(pieceSize(99)).toEqual([6, 4]);
    expect(pieceSize(Number.NaN)).toEqual([5, 4]);
    const pos = corePositions(5, 4);
    expect(pos).toHaveLength(20);
    for (const p of pos) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(1);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(1);
    }
    // jede zweite Reihe versetzt
    expect(pos[5]!.x).toBeGreaterThan(pos[0]!.x);
  });

  it('Nachbarn in der Schicht: innen sechs (dichteste Packung in der Ebene)', () => {
    const inner = 1 * 5 + 2; // Reihe 1, Spalte 2
    expect(coreNeighbours(5, 4, inner)).toHaveLength(6);
    expect(coreNeighbours(5, 4, 0).length).toBeLessThan(6);
    expect(coreNeighbours(5, 4, 99)).toEqual([]);
  });

  it('Elektronen: deterministisch, im Feld, mit Drift wandern sie nach rechts', () => {
    expect(electronAt(3, 1.5)).toEqual(electronAt(3, 1.5));
    for (let i = 0; i < 40; i++)
      for (const t of [0, 0.7, 5, 33]) {
        const p = electronAt(i, t, i % 2 ? 0.05 : 0);
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(1);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeLessThanOrEqual(1);
      }
    // ohne Drift kein mittlerer Fortschritt, mit Drift Fortschritt
    const progress = (drift: number) => {
      let s = 0;
      for (let i = 0; i < 200; i++) {
        const a = electronAt(i, 0, drift).x;
        const b = electronAt(i, 0.5, drift).x;
        let d = b - a;
        if (d < -0.5) d += 1;
        s += d;
      }
      return s / 200;
    };
    expect(Math.abs(progress(0))).toBeLessThan(0.03);
    expect(progress(0.1)).toBeGreaterThan(0.03);
    expect(hash01(1, 2)).toBeGreaterThanOrEqual(0);
    expect(hash01(1, 2)).toBeLessThan(1);
  });

  it('Szene: Rümpfe antippbar, Ladungsbilanz, Anziehung, Ersatzbild', () => {
    const { cores, d } = placeCores(box, 5, 4);
    expect(cores).toHaveLength(20);
    expect(d).toBeGreaterThan(0);
    const ring = ringElectron({ x: 0, y: 0 }, 10, 0, 1, 0, 0);
    expect(Math.hypot(ring.x, ring.y)).toBeCloseTo(10, 6);
    const r = recorder();
    const hits = drawModelScene(r.g, { box, theme, lang: 'de', narrow: false, metal: modelMetal('Al'), size: 2, gas: 1, selected: 6, time: 1, hide: false, adv: true, photo: null });
    expect(hits.cores).toHaveLength(20);
    const all = r.all();
    expect(all).toContain('20 Atomrümpfe Al³⁺: +60');
    expect(all).toContain('60 Elektronen: −60');
    expect(all).toContain('Anziehung in alle Richtungen');
    expect(all).toContain('53,5 pm');
    expect(all).toContain('Metalle glänzen');
    const h = recorder();
    drawModelScene(h.g, { box: narrowBox, theme, lang: 'en', narrow: true, metal: modelMetal('Na'), size: 1, gas: 0, selected: -1, time: 0, hide: true, adv: false, photo: null });
    expect(h.all()).toContain('? electrons');
    expect(h.all()).toContain('valence electron');
  });
});

/* ------------------------------------------------------------------ */
/* Leitung                                                             */
/* ------------------------------------------------------------------ */

describe('Leitung', () => {
  it('Drahtmetalle haben alle einen Temperaturkoeffizienten', () => {
    for (const id of WIRE_METAL_IDS) expect(metalData(id)!.alpha, id).not.toBeNull();
  });

  it('Kupfer bei 20 °C ist der Bezug (100 %), Silber mehr, Eisen viel weniger', () => {
    const cu = wireState('Cu', 20);
    expect(cu.relCurrent).toBeCloseTo(1, 10);
    expect(cu.sigma).toBeCloseTo(59.5, 1);
    expect(cu.vibration).toBeCloseTo(1, 10);
    expect(wireState('Ag', 20).relCurrent).toBeGreaterThan(1);
    expect(wireState('Fe', 20).relCurrent).toBeCloseTo(16.8 / 96.1, 6);
    expect(wireState('Xx', 20).symbol).toBe('Cu');
  });

  it('heißer Draht: Widerstand, Stöße und Schwingung steigen, Strom sinkt', () => {
    const cold = wireState('Cu', -100);
    const room = wireState('Cu', 20);
    const hot = wireState('Cu', 400);
    expect(hot.rho).toBeGreaterThan(room.rho);
    expect(cold.rho).toBeLessThan(room.rho);
    expect(hot.relCurrent).toBeLessThan(room.relCurrent);
    expect(hot.collisionRate).toBeGreaterThan(room.collisionRate);
    expect(hot.vibration).toBeGreaterThan(1);
    expect(cold.vibration).toBeLessThan(1);
    // Prüfwert: 220 °C → ρ ≈ 30,4 nΩ·m, Strom ≈ 55 %
    const t = wireState('Cu', 220);
    expect(t.rho).toBeCloseTo(30.37, 1);
    expect(t.relCurrent).toBeCloseTo(0.553, 2);
    // Grenzen
    expect(wireState('Cu', 9999).celsius).toBe(500);
    expect(wireState('Cu', -9999).celsius).toBe(-100);
  });

  it('Drift und Lampe nur mit Spannung', () => {
    const st = wireState('Cu', 20);
    expect(driftSpeed(st, false)).toBe(0);
    expect(driftSpeed(st, true)).toBeGreaterThan(0);
    expect(lampBrightness(st, false)).toBe(0);
    expect(lampBrightness(st, true)).toBeGreaterThan(0.8);
    expect(lampBrightness(wireState('Fe', 20), true)).toBeLessThan(0.1);
    expect(lampBrightness(wireState('Ag', -100), true)).toBeLessThanOrEqual(1);
  });

  it('Fehlerfunktion und Wärmeausbreitung', () => {
    expect(erfc(0)).toBeCloseTo(1, 6);
    expect(erfc(1)).toBeCloseTo(0.157299, 5);
    expect(erfc(-1)).toBeCloseTo(1.842701, 5);
    expect(erfc(3)).toBeLessThan(1e-4);
    expect(heatAt('Cu', 0, 0)).toBe(1);
    expect(heatAt('Cu', 0.5, 0)).toBe(0);
    // Kupfer erwärmt die Mitte schneller als Eisen
    expect(heatAt('Cu', 0.5, 10)).toBeGreaterThan(heatAt('Fe', 0.5, 10));
    expect(heatTime('Cu', 0.5)).toBeLessThan(heatTime('Fe', 0.5));
    // Zeitverhältnis = Verhältnis der Wärmeleitfähigkeiten (Modell)
    expect(heatTime('Fe', 0.5) / heatTime('Cu', 0.5)).toBeCloseTo(401 / 80, 1);
    expect(heatAt('Cu', 0.5, heatTime('Cu', 0.5))).toBeCloseTo(0.5, 3);
    expect(heatPartner('Cu')).toBe('Fe');
    expect(heatPartner('Al')).toBe('Cu');
  });

  it('Szene: Stromkreis mit Schalter, Werte, Wärmeansicht', () => {
    const r = recorder();
    const hits = drawWireScene(r.g, { box, theme, lang: 'de', narrow: false, metal: 'Cu', celsius: 220, on: true, heat: false, heatTime: 0, time: 1, hide: false, adv: true, photo: null });
    expect(hits.switchBox).not.toBeNull();
    const all = r.all();
    expect(all).toContain('ρ = 30,4 nΩ·m');
    expect(all).toContain('55 % von Kupfer');
    expect(all).toContain('Rümpfe schwingen stärker');
    expect(all).toContain('Kupferkabel');
    const w = recorder();
    const wh = drawWireScene(w.g, { box: narrowBox, theme, lang: 'en', narrow: true, metal: 'Cu', celsius: 20, on: false, heat: true, heatTime: 12, time: 1, hide: false, adv: false, photo: null });
    expect(wh.switchBox).toBeNull();
    expect(w.all()).toContain('Iron (Fe)');
    expect(w.all()).toContain('401 W/(m·K)');
    expect(w.all()).toContain('model time 12 s');
  });
});

/* ------------------------------------------------------------------ */
/* Verformung                                                          */
/* ------------------------------------------------------------------ */

describe('Verformung', () => {
  it('Salz: nach einer Verschiebung nur gleichnamige Paare', () => {
    expect(likeChargesAfterShift(0)).toBe(0);
    expect(likeChargesAfterShift(1)).toBe(SLAB_COLS - 1);
    expect(likeChargesAfterShift(2)).toBe(0);
    expect(saltCharge(0, 0)).toBe(1);
    expect(saltCharge(1, 0)).toBe(-1);
    expect(saltCharge(0, 1)).toBe(-1);
  });

  it('Legierung: Fremdatome an der Gleitebene bremsen', () => {
    expect(alloySites(0)).toEqual([]);
    expect(alloySites(10)).toHaveLength(4);
    expect(alloySites(20)).toHaveLength(8);
    expect(alloySites(10)).toEqual(alloySites(10));
    expect(blockersOnPlane(alloySites(10))).toBeGreaterThanOrEqual(2);
    expect(blockersOnPlane([0, SLIP_ROW * SLAB_COLS, 4 * SLAB_COLS])).toBe(1);
    expect(slipDistance(0)).toBe(1);
    expect(slipDistance(1)).toBe(0.5);
    expect(slipDistance(3)).toBeLessThan(slipDistance(1));
    expect(slipDistance(100)).toBe(0.15);
    // mehr Fremdatome → weniger Gleiten
    expect(slipDistance(blockersOnPlane(alloySites(20)))).toBeLessThanOrEqual(slipDistance(blockersOnPlane(alloySites(5))));
  });

  it('Phasen des Schlags', () => {
    expect(hitPhases(0)).toEqual({ swing: 0, slide: 0, split: 0 });
    expect(hitPhases(1)).toEqual({ swing: 1, slide: 1, split: 1 });
    const mid = hitPhases(0.5);
    expect(mid.swing).toBe(1);
    expect(mid.slide).toBeGreaterThan(0);
    expect(mid.slide).toBeLessThan(1);
    expect(mid.split).toBe(0);
  });

  it('Szene: Metall und Salz, Bruch, Legierung', () => {
    const r = recorder();
    const hits = drawDeformScene(r.g, { box, theme, lang: 'de', narrow: false, hit: 1, compare: true, alloy: 0, time: 0, hide: false, adv: false, photo: null });
    expect(hits.panels).toHaveLength(2);
    const all = r.all();
    expect(all).toContain('verformt – das Metall hält zusammen');
    expect(all).toContain(`${SLAB_COLS - 1} gleichnamige Paare übereinander → Bruch`);
    expect(all).toContain('Salze sind spröde');
    expect(all).toContain('Schmieden');
    const a = recorder();
    const ah = drawDeformScene(a.g, { box: narrowBox, theme, lang: 'en', narrow: true, hit: 1, compare: false, alloy: 10, time: 0, hide: false, adv: true, photo: null });
    expect(ah.panels).toHaveLength(1);
    expect(a.all()).toContain('Alloy (10 % foreign atoms)');
    expect(a.all()).toContain('model, qualitative');
    // Einstieg: Legierungsregler wirkt nicht
    const b = recorder();
    drawDeformScene(b.g, { box, theme, lang: 'en', narrow: false, hit: 0, compare: true, alloy: 10, time: 0, hide: false, adv: false, photo: null });
    expect(b.all()).toContain('Metal: layers slide');
  });
});

/* ------------------------------------------------------------------ */
/* Eigenschaften                                                       */
/* ------------------------------------------------------------------ */

describe('Eigenschaften', () => {
  it('Diagramm: Einstieg 8, vertieft 12 Metalle, absteigend sortiert', () => {
    expect(chartMetals('basic', 'el')).toHaveLength(CHART_BASIC.length);
    expect(chartMetals('adv', 'el')).toHaveLength(CHART_ADV.length);
    for (const p of PROPERTIES) {
      const list = chartMetals('adv', p);
      for (let i = 1; i < list.length; i++) expect(list[i]![p]).toBeLessThanOrEqual(list[i - 1]![p]);
    }
    expect(chartMetals('basic', 'el')[0]!.symbol).toBe('Ag');
    expect(chartMetals('basic', 'mp')[0]!.symbol).toBe('W');
    expect(chartMetals('adv', 'mp').at(-1)!.symbol).toBe('K');
    expect(chartMetals('basic', 'rho')[0]!.symbol).toBe('Au');
  });

  it('Leicht- und Schwermetalle, Valenzelektronen nur bei Hauptgruppen', () => {
    expect(HEAVY_LIMIT).toBe(5);
    for (const s of ['Na', 'K', 'Mg', 'Ca', 'Al']) expect(chartMetal(s).heavy, s).toBe(false);
    for (const s of ['Fe', 'Cu', 'Pb', 'Au', 'W', 'Ag', 'Zn']) expect(chartMetal(s).heavy, s).toBe(true);
    expect(chartMetal('Mg').valence).toBe(2);
    expect(chartMetal('Fe').valence).toBeNull();
    expect(chartMetal('Pb').valence).toBeNull();
  });

  it('Werte als Text mit Einheit und Dezimalkomma', () => {
    expect(propertyText(chartMetal('Cu'), 'el', 'de')).toBe('59,5 MS/m');
    expect(propertyText(chartMetal('Fe'), 'el', 'en')).toBe('10.4 MS/m');
    expect(propertyText(chartMetal('Pb'), 'el', 'de')).toBe('4,8 MS/m');
    expect(propertyText(chartMetal('Na'), 'rho', 'de')).toBe('0,97 g/cm³');
    expect(propertyText(chartMetal('W'), 'rho', 'en')).toBe('19.3 g/cm³');
    expect(propertyText(chartMetal('W'), 'mp', 'de').replace(/ /g, ' ')).toBe('3422 °C');
    expect(propertyText(chartMetal('K'), 'mp', 'de')).toBe('64 °C');
    expect(propertyText(chartMetal('Ag'), 'wl', 'de')).toBe('429 W/(m·K)');
    expect(celsiusText(-100, 'de')).toBe('−100 °C');
  });

  it('jedes Metall im Diagramm hat einen Steckbrief', () => {
    for (const s of CHART_ADV) {
      expect(METAL_FACTS[s], s).toBeDefined();
      expect(METAL_FACTS[s]!.de.length).toBeGreaterThan(20);
      expect(METAL_FACTS[s]!.en.length).toBeGreaterThan(20);
    }
    expect(latticeText(metalData('Cu')!, 'de')).toBe('kubisch dichteste Packung, 12 Nachbarn');
    expect(latticeText(metalData('Fe')!, 'en')).toBe('body-centred cubic, 8 neighbours');
  });

  it('Szene: Reiter und Balken antippbar, Trend vertieft', () => {
    const r = recorder();
    const hits = drawPropertyScene(r.g, { box, theme, lang: 'de', narrow: false, property: 'rho', metal: 'Al', hide: false, adv: false });
    expect(hits.tabs).toHaveLength(4);
    expect(hits.bars).toHaveLength(8);
    expect(r.all()).toContain('← leicht | schwer → (5 g/cm³)');
    expect(r.all()).toContain('Aluminium (Al)');
    expect(r.all()).toContain('Warum?');
    const a = recorder();
    const ah = drawPropertyScene(a.g, { box: narrowBox, theme, lang: 'en', narrow: true, property: 'mp', metal: 'Na', hide: true, adv: true });
    expect(ah.bars).toHaveLength(12);
    expect(a.all()).toContain('Melting point and valence electrons');
    expect(a.all()).toContain('period 3');
    expect(a.all()).toContain('?');
  });
});

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

describe('Übung', () => {
  it('jede Aufgabe hat genau eine richtige und vier verschiedene Antworten', () => {
    for (const level of ['basic', 'adv'] as const)
      for (let n = 1; n <= 80; n++) {
        const q = quizTask(n, level);
        expect(q.options, `${level} ${n}`).toHaveLength(4);
        expect(
          q.options.filter((o) => o.kind === 'right'),
          `${level} ${n}`,
        ).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label.de)).size, `${level} ${n}: ${q.options.map((o) => o.label.de).join(' | ')}`).toBe(4);
        expect(new Set(q.options.map((o) => o.label.en)).size, `${level} ${n}: ${q.options.map((o) => o.label.en).join(' | ')}`).toBe(4);
        for (const o of q.options) expect(MISTAKE_TEXT[o.kind]).toBeDefined();
        expect(q.text.de).not.toMatch(/\d\.\d/);
      }
  });

  it('gleiche Nummer, gleiche Aufgabe; Einstieg nur Grundaufgaben', () => {
    expect(quizTask(7, 'adv')).toEqual(quizTask(7, 'adv'));
    for (let n = 1; n <= 20; n++) expect(quizTask(n, 'basic').level).toBe('basic');
    expect(QUIZ_TEMPLATE_COUNT).toEqual({ basic: 6, all: 11 });
  });

  it('Rechenaufgabe Widerstand: richtige Antwort passt zum Kern', () => {
    let found = 0;
    for (let n = 1; n <= 60; n++) {
      const q = quizTask(n, 'adv');
      const m = q.text.de.match(/Ein (\S+)draht .* auf (\d+) °C/);
      if (!m) continue;
      const sym = { Kupfer: 'Cu', Aluminium: 'Al', Eisen: 'Fe', Wolfram: 'W' }[m[1]!]!;
      const right = q.options.find((o) => o.kind === 'right')!;
      expect(right.label.de).toBe(`${num(resistivityAt(sym, Number(m[2])), 'de', 1, true)} nΩ·m`);
      found += 1;
    }
    expect(found).toBeGreaterThan(0);
  });

  it('Szene: vier Knöpfe, Rückmeldung nach der Antwort', () => {
    const task = quizTask(1, 'basic');
    const r = recorder();
    const hits = drawQuizScene(r.g, { box, theme, lang: 'en', narrow: false, task, given: null, right: 0, total: 0, streak: 0, since: 0 });
    expect(hits.buttons).toHaveLength(4);
    const b = hits.buttons[2]!;
    expect(answerAt(hits, b.box.x + 5, b.box.y + 5)).toBe(2);
    const wrong = task.options.findIndex((o) => o.kind !== 'right');
    const w = recorder();
    drawQuizScene(w.g, { box, theme, lang: 'en', narrow: false, task, given: wrong, right: 0, total: 1, streak: 0, since: 0 });
    expect(w.all()).toContain('Not quite');
  });

  it('Schreibweise', () => {
    expect(chargeSup(3)).toBe('³⁺');
    expect(ionText('Al', 3)).toBe('Al³⁺');
    expect(signed(-60)).toBe('−60');
  });
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);
  const choiceKeys = ['mode', 'lvl', 'm', 'lm', 'pr', 'em'];
  const boolKeys = ['e', 'w', 'on', 'cmp', 'hit', 'num'];

  it('fünf Ansichten, mindestens zwölf Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['modell', 'leitung', 'verformung', 'eigenschaften', 'uebung']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(12);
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

  it('Szenenbilder plus Metall-Kennbilder, alle .webp, und jedes wird benutzt', () => {
    const images = def.images ?? {};
    const metalKeys = ['Ag', 'Al', 'Au', 'Ca', 'Cu', 'Fe', 'K', 'Mg', 'Na', 'Pb', 'W', 'Zn'];
    expect(Object.keys(images).sort()).toEqual(['brass', 'forge', 'metals', ...metalKeys, 'rods', 'wire'].sort());
    for (const f of Object.values(images)) expect(f).toMatch(/\.webp$/);
    const src = readFileSync('src/simulations/chemie/metallbindung/index.ts', 'utf8');
    for (const k of ['forge', 'metals', 'wire', 'rods', 'brass']) expect(src).toContain(`'${k}'`);
    expect(src).toContain('img(chartSymbol())');
  });

  it('Stoff-Farben sind Hex-Werte', () => {
    for (const [k, c] of Object.entries(SUBSTANCE_COLORS)) expect(c, k).toMatch(/^#[0-9a-f]{6}$/i);
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/metallbindung.md`, 'utf8');

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und gültige Werte und sind gleich', () => {
    const links = (lang: string) => [...read(lang).matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    const de = links('de');
    expect(de.length).toBeGreaterThanOrEqual(20);
    expect(links('en')).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const [k, val] = part.split('=') as [string, string];
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
        if (choiceKeys.includes(k)) expect(opts(k), `${q}: ${k}`).toContain(val);
        if (boolKeys.includes(k)) expect(['0', '1'], `${q}: ${k}`).toContain(val);
      }
    }
  });

  it('zehn Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = read('de');
    const en = read('en');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(10);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(10);
    expect(de.match(/\(Grundniveau\)/g)!.length).toBe(5);
    expect(de.match(/\(erhöhtes Niveau\)/g)!.length).toBe(5);
    expect(en.match(/\(basic level\)/g)!.length).toBe(5);
    expect(en.match(/\(higher level\)/g)!.length).toBe(5);
  });

  it('Lernmaterial nennt die Prüfwerte', () => {
    const de = read('de');
    for (const v of ['16,8 nΩ·m', '59,5', '96,1', '22,2 nΩ·m', '30,4 nΩ·m', '401 W/(m·K)', '186 pm', '102 pm', '5 g/cm³', '+60', '−60']) expect(de, v).toContain(v);
    const en = read('en');
    for (const v of ['16.8 nΩ·m', '59.5', '96.1', '22.2 nΩ·m', '30.4 nΩ·m', '401 W/(m·K)', '186 pm', '102 pm', '5 g/cm³', '+60', '−60']) expect(en, v).toContain(v);
  });
});
