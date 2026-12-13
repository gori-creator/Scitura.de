import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { elementByZ, isotopesOf } from '../src/sim-core/chem';
import {
  atomInfo,
  binIndex,
  BINS,
  BUILD_MAX,
  chargeSup,
  closestApproach,
  commonNeutrons,
  deflection,
  electronMassShare,
  electronSpots,
  exitAngle,
  expectedBins,
  foil,
  FOILS,
  fractionAbove,
  ISO_ELEMENTS,
  isoElement,
  isoMix,
  isotopeName,
  lengthText,
  MISTAKE_TEXT,
  mixMass,
  MODEL_BACK_GOLD,
  nuclearDensity,
  nucleusLayout,
  nucleusRadius,
  nucleusRadiusFm,
  nuclideText,
  quizTask,
  REAL_BACK_GOLD,
  sample100,
  sampleAlpha,
  scaledAtom,
  sci,
  signed,
  sizeCase,
  sizeRatio,
  SIZE_CASES,
  STATUS_TEXT,
  SUBSTANCE_COLORS,
  THOMSON_MAX,
  trajectory,
  visibleWidth,
} from '../src/simulations/chemie/atombau/model';
import { seededRandom } from '../src/sim-core';
import { apparatusGeometry, drawScatterScene, LENS_B } from '../src/simulations/chemie/atombau/scatter';
import { buildButtonAt, drawBuildScene } from '../src/simulations/chemie/atombau/build';
import { drawIsotopeScene, isoColor } from '../src/simulations/chemie/atombau/isotopes';
import { drawSizeScene, niceLength, PIN_HEAD } from '../src/simulations/chemie/atombau/size';
import { answerAt, drawQuizScene } from '../src/simulations/chemie/atombau/quiz';
import type { Theme } from '../src/simulations/chemie/atombau/util';
import def from '../src/simulations/chemie/atombau/index';

/* ------------------------------------------------------------------ */
/* Zeichenfläche zum Mitschreiben: sammelt alle Texte                  */
/* ------------------------------------------------------------------ */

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
  return { g, texts, all: () => texts.join('\n').replace(/ /g, ' '), joined: () => texts.join('').replace(/ /g, ' ') };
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
const deg = (r: number) => (r * 180) / Math.PI;

/* ------------------------------------------------------------------ */
/* Streuversuch                                                        */
/* ------------------------------------------------------------------ */

describe('Streuversuch', () => {
  it('Rutherford-Formel: zentral zurück, weit weg geradeaus', () => {
    const D = closestApproach(foil('gold'));
    expect(deg(deflection(0, D))).toBe(180);
    // b = D/2: tan(θ/2) = 1, also 90°
    expect(deg(deflection(D / 2, D))).toBeCloseTo(90, 6);
    expect(deg(deflection(1, D))).toBeLessThan(5);
    // je größer b, desto kleiner der Winkel
    expect(deflection(0.1, D)).toBeGreaterThan(deflection(0.2, D));
  });

  it('Anteil über 90° ist im Modell 1/1000 bei Gold; echter Wert 1/8000', () => {
    expect(fractionAbove(Math.PI / 2, closestApproach(foil('gold')))).toBeCloseTo(MODEL_BACK_GOLD, 10);
    expect(REAL_BACK_GOLD).toBe(1 / 8000);
    expect(MODEL_BACK_GOLD / REAL_BACK_GOLD).toBeCloseTo(8, 6);
    // Aluminium: D wächst mit Z, Anteil mit Z²
    const al = fractionAbove(Math.PI / 2, closestApproach(foil('al')));
    expect(al / MODEL_BACK_GOLD).toBeCloseTo((13 / 79) ** 2, 8);
    expect(fractionAbove(0, 1)).toBe(1);
  });

  it('erwartete Anteile summieren sich zu 1; Thomson nur kleine Winkel', () => {
    for (const f of FOILS) {
      const r = expectedBins('rutherford', f);
      expect(r.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
      expect(r[0]!).toBeGreaterThan(0.8);
      for (const x of r) expect(x).toBeGreaterThanOrEqual(0);
    }
    expect(expectedBins('thomson', foil('gold'))).toEqual([1, 0, 0, 0, 0]);
    expect(BINS[BINS.length - 1]).toEqual([90, 180]);
  });

  it('Winkelbereiche des Zählers', () => {
    expect(binIndex(0)).toBe(0);
    expect(binIndex((9.9 * Math.PI) / 180)).toBe(0);
    expect(binIndex((10 * Math.PI) / 180)).toBe(1);
    expect(binIndex((45 * Math.PI) / 180)).toBe(2);
    expect(binIndex((89 * Math.PI) / 180)).toBe(3);
    expect(binIndex((135 * Math.PI) / 180)).toBe(4);
    expect(binIndex(Math.PI)).toBe(4);
  });

  it('Stichprobe: Rutherford trifft die erwarteten Anteile, Thomson bleibt unter 1,5°', () => {
    const rnd = seededRandom(42);
    const N = 200000;
    const counts = BINS.map(() => 0);
    let thomsonMax = 0;
    for (let i = 0; i < N; i++) counts[binIndex(sampleAlpha('rutherford', foil('gold'), rnd).theta)]! += 1;
    for (let i = 0; i < 5000; i++) thomsonMax = Math.max(thomsonMax, sampleAlpha('thomson', foil('gold'), rnd).theta);
    const exp = expectedBins('rutherford', foil('gold'));
    counts.forEach((c, i) => expect(Math.abs(c / N - exp[i]!), `Bereich ${i}`).toBeLessThan(0.004));
    expect(counts[4]! / N).toBeGreaterThan(0.0006);
    expect(counts[4]! / N).toBeLessThan(0.0014);
    expect(thomsonMax).toBeLessThanOrEqual(THOMSON_MAX + 1e-12);
    expect(deg(THOMSON_MAX)).toBeCloseTo(1.5, 10);
  });

  it('numerische Bahn passt zur Rutherford-Formel', () => {
    for (const b of [0.05, 0.25, 0.5, 1, 2]) {
      const pts = trajectory(b, 1, 60, 20000);
      expect(Math.abs(deg(exitAngle(pts)) - deg(deflection(b, 1))), `b = ${b}`).toBeLessThan(2);
    }
    // Zentralstoß: das Teilchen kehrt um und kommt dem Kern bis etwa D nahe
    const pts = trajectory(0.0001, 1, 10, 20000);
    const rmin = Math.min(...pts.map((p) => Math.hypot(p.x, p.y)));
    expect(rmin).toBeGreaterThan(0.9);
    expect(rmin).toBeLessThan(1.1);
    expect(LENS_B.length).toBe(6);
  });

  it('Szene: Zähler, Rückstreuung, Lupe und Hinweis', () => {
    const r = recorder();
    const counts = [870, 100, 20, 9, 1];
    drawScatterScene(r.g, {
      box,
      theme,
      lang: 'de',
      narrow: false,
      model: 'rutherford',
      foil: foil('gold'),
      counts,
      flying: [],
      hits: [{ theta: 2, side: 1, age: 0 }],
      time: 1,
      hide: false,
      adv: true,
      playing: false,
      foilImg: null,
    });
    const t = r.all();
    expect(t).toContain('Zähler: 1000 α-Teilchen');
    expect(t).toContain('Über 90° zurück: 1 von 1000 (1 : 1000)');
    expect(r.joined().replace(/\s/g, '')).toContain('1:8000(Gold)');
    expect(t).toContain('Kern (+)');
    expect(t).toContain('tan(θ/2) = D / (2b)');
    const e = recorder();
    drawScatterScene(e.g, {
      box: narrowBox,
      theme,
      lang: 'en',
      narrow: true,
      model: 'thomson',
      foil: foil('al'),
      counts: [0, 0, 0, 0, 0],
      flying: [],
      hits: [],
      time: 0,
      hide: true,
      adv: false,
      playing: false,
      foilImg: null,
    });
    const te = e.all();
    expect(te).toContain('Scattering experiment');
    expect(te).toContain('Play or “100 α particles”');
    expect(te).not.toContain('Dashed');
    const geo = apparatusGeometry({ x: 0, y: 0, w: 576, h: 580 });
    expect(geo.R).toBeGreaterThan(100);
    expect(geo.srcX).toBeLessThan(geo.cx - geo.R);
  });
});

/* ------------------------------------------------------------------ */
/* Atom bauen                                                          */
/* ------------------------------------------------------------------ */

describe('Atom bauen', () => {
  it('Prüfwerte: Na, Cl⁻, Mg²⁺', () => {
    const na = atomInfo(11, 12, 11);
    expect([na.element!.symbol, na.a, na.charge, na.kind, na.status]).toEqual(['Na', 23, 0, 'atom', 'stable']);
    const cl = atomInfo(17, 18, 18);
    expect([cl.element!.symbol, cl.a, cl.charge, cl.kind, cl.commonIon]).toEqual(['Cl', 35, -1, 'anion', true]);
    const mg = atomInfo(12, 12, 10);
    expect([mg.charge, mg.kind, mg.commonIon]).toEqual([2, 'cation', true]);
    // Natrium mit zwei fehlenden Elektronen ist kein übliches Ion
    expect(atomInfo(11, 12, 9).commonIon).toBe(false);
  });

  it('Masse in u und Kernstatus', () => {
    const c = atomInfo(6, 6, 6);
    expect(c.mass).toBeCloseTo(12.099, 3);
    expect(atomInfo(6, 8, 6).status).toBe('radioactive');
    expect(atomInfo(6, 20, 6).status).toBe('unknown');
    expect(atomInfo(0, 1, 0).kind).toBe('none');
    expect(atomInfo(0, 1, 0).element).toBeNull();
    expect(STATUS_TEXT.unknown.de).toContain('nicht vor');
  });

  it('Neutronen wie in der Natur: häufigstes Isotop', () => {
    expect(commonNeutrons(6)).toBe(6);
    expect(commonNeutrons(17)).toBe(18);
    expect(commonNeutrons(11)).toBe(12);
    expect(commonNeutrons(1)).toBe(0);
    for (let z = 1; z <= BUILD_MAX.p; z++) expect(commonNeutrons(z)).toBeLessThanOrEqual(BUILD_MAX.n);
  });

  it('Kern dicht gepackt, Protonen und Neutronen gemischt', () => {
    const lay = nucleusLayout(11, 12);
    expect(lay).toHaveLength(23);
    expect(lay.filter((q) => q.kind === 'p')).toHaveLength(11);
    const first12 = lay.slice(0, 12).filter((q) => q.kind === 'p').length;
    expect(first12).toBeGreaterThanOrEqual(5);
    expect(first12).toBeLessThanOrEqual(7);
    const rMax = Math.max(...lay.map((q) => Math.hypot(q.x, q.y)));
    expect(rMax + 1).toBeLessThanOrEqual(nucleusRadius(23) + 1e-9);
    expect(nucleusLayout(1, 0)[0]).toEqual({ x: 0, y: 0, kind: 'p' });
    expect(electronSpots(5)).toEqual(electronSpots(5));
    expect(electronSpots(8)).toHaveLength(8);
  });

  it('Schreibweise mit Hoch- und Tiefzahlen', () => {
    expect(nuclideText(23, 11, 'Na', 1)).toBe('²³₁₁Na⁺');
    expect(nuclideText(35, 17, 'Cl', -1, false)).toBe('³⁵Cl⁻');
    expect(nuclideText(24, 12, 'Mg', 2)).toBe('²⁴₁₂Mg²⁺');
    expect(chargeSup(-2)).toBe('²⁻');
    expect(chargeSup(0)).toBe('');
    expect([signed(2), signed(-1), signed(0)]).toEqual(['+2', '−1', '0']);
  });

  it('Szene: Knöpfe, Steckbrief, Ion', () => {
    const r = recorder();
    const hits = drawBuildScene(r.g, { box, theme, lang: 'de', narrow: false, info: atomInfo(11, 12, 10), time: 0, hide: false, adv: true });
    const t = r.all();
    expect(t).toContain('Natrium (Na)');
    expect(t).toContain('Massenzahl A = 11 + 12 = 23');
    expect(r.joined()).toContain('positives Ion (Kation)');
    expect(t).toContain('Natrium bildet dieses Ion in Verbindungen.');
    expect(t).toContain('1,00728 u');
    expect(hits.buttons.map((b) => b.id).sort()).toEqual(['inc:e:-1', 'inc:e:1', 'inc:n:-1', 'inc:n:1', 'inc:p:-1', 'inc:p:1']);
    const plus = hits.buttons.find((b) => b.id === 'inc:p:1')!.box;
    expect(buildButtonAt(hits, plus.x + 2, plus.y + 2)).toBe('inc:p:1');
    expect(buildButtonAt(hits, -5, -5)).toBeNull();
    // leer: kein Minus-Knopf
    const e = recorder();
    const h0 = drawBuildScene(e.g, { box: narrowBox, theme, lang: 'en', narrow: true, info: atomInfo(0, 0, 0), time: 0, hide: true, adv: false });
    expect(h0.buttons.map((b) => b.id).sort()).toEqual(['inc:e:1', 'inc:n:1', 'inc:p:1']);
    expect(e.all()).toContain('No element yet');
  });
});

/* ------------------------------------------------------------------ */
/* Isotope                                                             */
/* ------------------------------------------------------------------ */

describe('Isotope', () => {
  it('Prüfwerte der mittleren Atommasse', () => {
    expect(mixMass(17, isoMix(17))).toBeCloseTo(35.45, 2);
    expect(mixMass(29, isoMix(29))).toBeCloseTo(63.55, 2);
    expect(mixMass(12, isoMix(12))).toBeCloseTo(24.31, 2);
  });

  it('Bor: Häufigkeit aus der mittleren Atommasse (≈ 19,9 % ¹⁰B)', () => {
    const [b10, b11] = isotopesOf(5);
    const x = (b11!.mass - 10.81) / (b11!.mass - b10!.mass);
    expect(x * 100).toBeCloseTo(19.9, 0);
  });

  it('eigene Mischung: Rest im natürlichen Verhältnis, Summe 100 %', () => {
    const m = isoMix(12, 50);
    expect(m[0]).toBe(50);
    expect(m.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 8);
    const nat = isoMix(12);
    expect(m[1]! / m[2]!).toBeCloseTo(nat[1]! / nat[2]!, 8);
    expect(isoMix(17, 100)).toEqual([100, 0]);
    expect(mixMass(17, isoMix(17, 100))).toBeCloseTo(isotopesOf(17)[0]!.mass, 8);
  });

  it('Stichprobe von 100 Atomen', () => {
    expect(sample100(isoMix(17))).toEqual([76, 24]);
    expect(sample100(isoMix(29))).toEqual([69, 31]);
    expect(sample100(isoMix(92)).reduce((a, b) => a + b, 0)).toBe(100);
    expect(sample100(isoMix(92)).at(-1)).toBe(99);
    for (const e of ISO_ELEMENTS)
      expect(
        sample100(isoMix(e.z)).reduce((a, b) => a + b, 0),
        String(e.z),
      ).toBe(100);
  });

  it('Elemente der Ansicht und Namen der Isotope', () => {
    expect(ISO_ELEMENTS.map((e) => elementByZ(e.z)!.symbol)).toEqual(['H', 'Li', 'B', 'C', 'N', 'O', 'Ne', 'Mg', 'Cl', 'K', 'Fe', 'Cu', 'Br', 'U']);
    expect(isoElement(999).z).toBe(17);
    expect(isotopeName(1, 2, 'de')).toBe('Deuterium');
    expect(isotopeName(1, 3, 'en')).toBe('tritium');
    expect(isotopeName(17, 37, 'de')).toBe('Chlor-37');
    expect(isoColor(theme, 0)).not.toBe(isoColor(theme, 1));
  });

  it('Szene: Spektrum, Rechnung, verdeckt', () => {
    const r = recorder();
    drawIsotopeScene(r.g, { box, theme, lang: 'de', narrow: false, z: 17, mix: isoMix(17), custom: false, hide: false, adv: true, time: 0, photo: null, photoLabel: '' });
    const t = r.all();
    expect(t).toContain('100 Atome Chlor');
    expect(t).toContain('m̄ = 35,453 u');
    expect(t).toContain('Chlor-35: 17 p, 18 n');
    expect(t).toContain('(m₂ − m̄)');
    const h = recorder();
    drawIsotopeScene(h.g, { box: narrowBox, theme, lang: 'en', narrow: true, z: 1, mix: isoMix(1), custom: false, hide: true, adv: false, time: 0, photo: null, photoLabel: '' });
    expect(h.all()).toContain('= ?');
    expect(h.all()).toContain('deuterium');
    expect(h.all()).not.toContain('Periodic table');
  });
});

/* ------------------------------------------------------------------ */
/* Größen                                                              */
/* ------------------------------------------------------------------ */

describe('Größen', () => {
  it('Prüfwerte: Gold 7,0 fm und 1 : 20 600, Wasserstoff 1 : 63 000', () => {
    expect(nucleusRadiusFm(197)).toBeCloseTo(6.98, 2);
    expect(Math.round(sizeRatio(sizeCase('au')) / 100) * 100).toBe(20600);
    expect(Math.round(sizeRatio(sizeCase('h')) / 1000) * 1000).toBe(63000);
    expect(sizeCase('xyz').id).toBe('au');
    expect(SIZE_CASES.map((c) => c.id)).toEqual(['h', 'c', 'au']);
  });

  it('Massen und Dichte', () => {
    expect(electronMassShare(6, 6) * 100).toBeCloseTo(0.027, 3);
    expect(nuclearDensity()).toBeGreaterThan(2.2e17);
    expect(nuclearDensity()).toBeLessThan(2.4e17);
  });

  it('Zoom, Maßstab und Längen', () => {
    expect(visibleWidth(0)).toBeCloseTo(4e-10, 20);
    expect(visibleWidth(1)).toBeCloseTo(4e-14, 24);
    expect(visibleWidth(2)).toBe(visibleWidth(1));
    expect(niceLength(1e-10)).toBeCloseTo(1e-10, 20);
    expect(niceLength(3.3e-12)).toBeCloseTo(2e-12, 22);
    expect(lengthText(41.2, 'de')).toBe('41,2 m');
    expect(lengthText(1.44e-10, 'en')).toBe('144 pm');
    expect(lengthText(7e-15, 'de')).toBe('7,00 fm');
    expect(scaledAtom(sizeCase('au'), PIN_HEAD)).toBeCloseTo(41.2, 0);
    expect(sci(2.3e17, 'de')).toBe('2,3 · 10¹⁷');
    expect(sci(1.5e-3, 'en')).toBe('1.5 · 10⁻³');
  });

  it('Szene: Kern zu klein, dann sichtbar; Dichte nur vertieft', () => {
    const r = recorder();
    drawSizeScene(r.g, { box, theme, lang: 'de', narrow: false, sc: sizeCase('au'), zoom: 0, time: 0, hide: false, adv: true, stadium: null, pin: null });
    const t = r.all();
    expect(t).toContain('Kern: hier, aber zu klein zum Sehen');
    expect(t).toContain('Kern 2 mm → Atom 41,2 m');
    expect(t).toContain('1836-mal');
    expect(t).toContain('Kernmaterie');
    const z = recorder();
    drawSizeScene(z.g, { box: narrowBox, theme, lang: 'en', narrow: true, sc: sizeCase('h'), zoom: 1, time: 0, hide: true, adv: false, stadium: null, pin: null });
    const tz = z.all();
    expect(tz).toContain('nucleus: radius 0.84 fm');
    expect(tz).toContain('atom ?');
    expect(tz).not.toContain('Nuclear matter');
  });
});

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

describe('Übung', () => {
  it('jede Aufgabe hat genau eine richtige Antwort und vier verschiedene Antworten', () => {
    for (const level of ['basic', 'adv'] as const)
      for (let n = 1; n <= 80; n++) {
        const q = quizTask(n, level);
        expect(
          q.options.filter((o) => o.kind === 'right'),
          `${level} ${n}`,
        ).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label.de)).size, `${level} ${n}: ${q.options.map((o) => o.label.de).join(' | ')}`).toBe(4);
        expect(q.text.de.length).toBeGreaterThan(10);
        expect(q.solution.en.length).toBeGreaterThan(10);
        for (const o of q.options) expect(MISTAKE_TEXT[o.kind]).toBeDefined();
      }
  });

  it('gleiche Nummer, gleiche Aufgabe; Einstieg nur Grundaufgaben', () => {
    expect(quizTask(7, 'adv')).toEqual(quizTask(7, 'adv'));
    for (let n = 1; n <= 20; n++) expect(quizTask(n, 'basic').level).toBe('basic');
    const levels = new Set(Array.from({ length: 8 }, (_, i) => quizTask(i + 1, 'adv').level));
    expect([...levels].sort()).toEqual(['adv', 'basic']);
  });

  it('Rechenaufgaben: richtige Antwort stimmt', () => {
    // Aufgabe 1 (Einstieg): p, n, e aus der Schreibweise
    const q = quizTask(1, 'basic');
    const right = q.options.find((o) => o.kind === 'right')!.label.de;
    const m = /(\d+) p, (\d+) n, (\d+) e⁻/.exec(right)!;
    const [p, n, e] = [Number(m[1]), Number(m[2]), Number(m[3])];
    expect(q.text.de).toContain(elementByZ(p)!.symbol);
    expect(isotopesOf(p).some((i) => i.a === p + n)).toBe(true);
    expect(Math.abs(p - e)).toBeLessThanOrEqual(3);
    // mittlere Atommasse (Vorlage 5)
    const qm = quizTask(5, 'adv');
    const val = Number(qm.options.find((o) => o.kind === 'right')!.label.en.replace(' u', ''));
    expect(qm.text.en).toContain('average atomic mass');
    expect([35.45, 63.55, 79.9, 10.81, 6.94].some((x) => Math.abs(x - val) < 0.02)).toBe(true);
  });

  it('Szene: vier Knöpfe, Rückmeldung nach der Antwort', () => {
    const task = quizTask(3, 'basic');
    const r = recorder();
    const hits = drawQuizScene(r.g, { box, theme, lang: 'de', narrow: false, task, given: null, right: 0, total: 0, streak: 0, since: 0 });
    expect(hits.buttons).toHaveLength(4);
    const b = hits.buttons[2]!.box;
    expect(answerAt(hits, b.x + 3, b.y + 3)).toBe(2);
    expect(r.all()).toContain('Tippe die richtige Antwort an.');
    const wrong = task.options.findIndex((o) => o.kind !== 'right');
    const w = recorder();
    drawQuizScene(w.g, { box: narrowBox, theme, lang: 'en', narrow: true, task, given: wrong, right: 0, total: 1, streak: 0, since: 0 });
    expect(w.all()).toContain('Not quite.');
    expect(w.all()).toContain(MISTAKE_TEXT[task.options[wrong]!.kind].en.split(' ')[0]!);
  });
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);
  const choiceKeys = ['mode', 'lvl', 'mdl', 'fol', 'el', 'sz'];
  const boolKeys = ['own', 'num'];

  it('fünf Ansichten, zwölf Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['streuung', 'bauen', 'isotope', 'groesse', 'uebung']);
    expect(def.presets!.length).toBe(12);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Menüs passen zu den Daten', () => {
    expect(opts('fol')).toEqual(FOILS.map((f) => f.id));
    expect(opts('el')).toEqual(ISO_ELEMENTS.map((e) => String(e.z)));
    expect(opts('sz')).toEqual(SIZE_CASES.map((c) => c.id));
  });

  it('Werte der Beispiele sind erlaubt', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of choiceKeys) if (typeof v[k] === 'string') expect(opts(k), `${p.id}.${k}`).toContain(v[k]);
      for (const k of boolKeys) if (k in v) expect(typeof v[k], `${p.id}.${k}`).toBe('boolean');
      for (const k of ['p', 'n', 'e'] as const) if (k in v) expect(v[k] as number).toBeLessThanOrEqual(BUILD_MAX[k]);
    }
  });

  it('fünfzehn Bilder, alle .webp, und jedes wird benutzt', () => {
    const images = def.images ?? {};
    expect(Object.values(images)).toHaveLength(15);
    for (const f of Object.values(images)) expect(f).toMatch(/\.webp$/);
    const used = new Set(['stadium', 'pin', 'foil', ...ISO_ELEMENTS.map((e) => e.image).filter(Boolean)]);
    expect(new Set(Object.keys(images))).toEqual(used);
    const src = readFileSync('src/simulations/chemie/atombau/index.ts', 'utf8');
    for (const k of ['stadium', 'pin', 'foil']) expect(src).toContain(`img('${k}')`);
    expect(src).toContain('img(e.image)');
  });

  it('Stoff-Farben sind Hex-Werte', () => {
    for (const [k, c] of Object.entries(SUBSTANCE_COLORS)) expect(c, k).toMatch(/^#[0-9a-f]{6}$/i);
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/atombau.md`, 'utf8');

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und gültige Werte und sind gleich', () => {
    const links = (lang: string) => [...read(lang).matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    const de = links('de');
    expect(de.length).toBeGreaterThanOrEqual(20);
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
    for (const v of ['35,45 u', '63,55 u', '24,31 u', '19,9 %', '7,0 fm', '20 600', '63 000', '1836', '0,027 %', '2,3 · 10¹⁷', '1 : 8000']) expect(de, v).toContain(v);
    const en = read('en');
    for (const v of ['35.45 u', '63.55 u', '19.9 %', '7.0 fm', '20,600', '1836', '0.027 %']) expect(en, v).toContain(v);
  });
});
