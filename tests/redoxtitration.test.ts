import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, parseEquation } from '../src/sim-core/chem';
import {
  application,
  APPLICATIONS,
  CALC_STEP_TITLE,
  CALC_STEPS,
  CURVE_SYSTEMS,
  curveMarks,
  curveRegion,
  E_FE_PHOSPHORIC,
  electronsPerAnalyte,
  electronsPerTitrant,
  equivalenceVolume,
  evaluate,
  fadeTime,
  flaskColor,
  flaskState,
  indicatorError,
  LENS_ANALYTE,
  MISTAKE_TEXT,
  particleCounts,
  productFormulas,
  quizTask,
  redoxIndicator,
  REDOX_INDICATORS,
  sampleAmount,
  setupFor,
  slopeAt,
  splitReadings,
  SUBSTANCE_COLORS,
  system,
  systemEquation,
  SYSTEMS,
  TITRATED_VOLUME,
} from '../src/simulations/chemie/redoxtitration/model';
import { CURVE_MAX_V, drawCurveScene, nernstLines, titrantCouple } from '../src/simulations/chemie/redoxtitration/curve';
import { drawLabScene, labLayout, solutionColor } from '../src/simulations/chemie/redoxtitration/lab';
import { analyteIsReductant, drawParticleScene } from '../src/simulations/chemie/redoxtitration/particles';
import { calcLines, calcStepAt, drawCalcScene } from '../src/simulations/chemie/redoxtitration/calc';
import { answerAt, answerText, drawQuizScene } from '../src/simulations/chemie/redoxtitration/quiz';
import { fmtEquation, fmtFormula, type Theme } from '../src/simulations/chemie/redoxtitration/util';
import def from '../src/simulations/chemie/redoxtitration/index';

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

/* ------------------------------------------------------------------ */
/* Titrationen                                                         */
/* ------------------------------------------------------------------ */

describe('Titrationen', () => {
  it('sieben Titrationen mit eindeutigen IDs; Unbekanntes fällt auf Eisen/Permanganat zurück', () => {
    expect(SYSTEMS).toHaveLength(7);
    expect(new Set(SYSTEMS.map((s) => s.id)).size).toBe(7);
    expect(system('xyz').id).toBe('fe-mno4');
    expect(CURVE_SYSTEMS.map((s) => s.id)).toEqual(['fe-mno4', 'fe-ce', 'fe-cr']);
  });

  it('alle Gleichungen sind ausgeglichen, Verhältnis passt zur Gleichung', () => {
    for (const s of SYSTEMS) {
      expect(checkBalance(systemEquation(s)).balanced, s.id).toBe(true);
      const eq = s.equation;
      const lead = (f: string) => {
        const m = eq.match(new RegExp(`(?:^|\\s)(\\d*)\\s*${f.replace(/[\^+]/g, (c) => `\\${c}`)}(?=\\s|$)`));
        return m ? Number(m[1] || 1) : NaN;
      };
      expect([lead(s.analyte.formula), lead(s.titrant.formula)], s.id).toEqual(s.ratio);
    }
  });

  it('Äquivalenzvolumen 20 mL bei allen Titrationen (gleiche Bürettenfüllung)', () => {
    for (const s of SYSTEMS) expect(equivalenceVolume(s), s.id).toBeCloseTo(20, 9);
    expect(sampleAmount(system('fe-mno4'))).toBeCloseTo(2, 9);
    expect(sampleAmount(system('vitc-i2'))).toBeCloseTo(0.1, 9);
  });

  it('Elektronen je Teilchen: Fe²⁺ 1, MnO₄⁻ 5, Cr₂O₇²⁻ 6, Oxalsäure 2, I₂ 2', () => {
    expect(electronsPerTitrant(system('fe-mno4'))).toBe(5);
    expect(electronsPerTitrant(system('fe-ce'))).toBe(1);
    expect(electronsPerTitrant(system('fe-cr'))).toBe(6);
    expect(electronsPerTitrant(system('vitc-i2'))).toBe(2);
    expect(electronsPerTitrant(system('i2-s2o3'))).toBe(1);
    expect(electronsPerAnalyte(system('fe-mno4'))).toBe(1);
    expect(electronsPerAnalyte(system('ox-mno4'))).toBe(2);
    expect(electronsPerAnalyte(system('h2o2-mno4'))).toBe(2);
    expect(electronsPerAnalyte(system('i2-s2o3'))).toBe(2);
  });

  it('Rolle der Probe: nur bei der Iodometrie ist die Probe das Oxidationsmittel', () => {
    for (const s of SYSTEMS) expect(analyteIsReductant(s), s.id).toBe(s.id !== 'i2-s2o3');
    expect(productFormulas(system('fe-cr'))).toEqual({ analyte: 'Fe^3+', titrant: 'Cr^3+' });
  });

  it('Indikatoren: Ferroin 1,06 V (z = 1), Diphenylaminsulfonat 0,85 V (z = 2)', () => {
    expect(REDOX_INDICATORS.map((i) => i.id)).toEqual(['ferroin', 'dpa']);
    expect(redoxIndicator('ferroin').E0).toBeCloseTo(1.06, 9);
    expect(redoxIndicator('dpa').z).toBe(2);
  });
});

/* ------------------------------------------------------------------ */
/* Kolben: Stoffmengen und Farbe                                       */
/* ------------------------------------------------------------------ */

describe('Kolben', () => {
  it('Stoffmengen vor, am und nach dem Äquivalenzpunkt', () => {
    const s = system('fe-mno4');
    const a = flaskState(s, 10);
    expect(a.analyteLeft).toBeCloseTo(1, 9);
    expect(a.titrantDone).toBeCloseTo(0.2, 9);
    expect(a.titrantExcess).toBeCloseTo(0, 9);
    expect(a.degree).toBeCloseTo(0.5, 9);
    expect(a.volume).toBeCloseTo(30, 9);
    const b = flaskState(s, 25);
    expect(b.analyteLeft).toBeCloseTo(0, 9);
    expect(b.titrantExcess).toBeCloseTo(0.1, 9);
  });

  it('Potenzial nur bei den Eisen-Titrationen', () => {
    for (const s of SYSTEMS) expect(flaskState(s, 10).E === null, s.id).toBe(!s.pairs);
    expect(flaskState(system('fe-mno4'), 10).E!).toBeCloseTo(0.77, 2);
  });

  it('Permanganat: erst nach dem Äquivalenzpunkt bleibend rosa, deutlich später violett', () => {
    const s = system('fe-mno4');
    const at = (v: number) => flaskColor(s, flaskState(s, v));
    expect(at(19.9).endpoint).toBe(false);
    expect(at(20).endpoint).toBe(false);
    expect(at(20.05).endpoint).toBe(true);
    expect(at(20.05).text.de).toContain('rosa');
    expect(at(24).text.de).toContain('übertitriert');
  });

  it('Ferroin schlägt bei Cer genau am Äquivalenzpunkt um, Iod-Stärke beim ersten Überschuss', () => {
    const ce = system('fe-ce');
    expect(flaskColor(ce, flaskState(ce, 19.8)).endpoint).toBe(false);
    expect(flaskColor(ce, flaskState(ce, 20.05)).endpoint).toBe(true);
    const vc = system('vitc-i2');
    expect(flaskColor(vc, flaskState(vc, 19.95)).endpoint).toBe(false);
    expect(flaskColor(vc, flaskState(vc, 20.1)).text.de).toContain('tiefblau');
  });

  it('Iodometrie: Stärke erst kurz vor dem Ende, Endpunkt wenn Blau verschwindet', () => {
    const s = system('i2-s2o3');
    expect(flaskColor(s, flaskState(s, 10)).text.de).toContain('gelbbraun');
    expect(flaskColor(s, flaskState(s, 19.8)).text.de).toContain('tiefblau');
    const end = flaskColor(s, flaskState(s, 20.05));
    expect(end.endpoint).toBe(true);
    expect(end.text.de).toContain('farblos');
  });

  it('Dichromat mit Diphenylaminsulfonat schlägt ohne Phosphorsäure zu früh um', () => {
    const s = system('fe-cr');
    expect(flaskColor(s, flaskState(s, 19.5)).endpoint).toBe(true);
    expect(flaskColor(s, flaskState(s, 18)).endpoint).toBe(false);
  });

  it('Oxalsäure: kalt sehr langsam, warm und mit Mn²⁺ schnell (Autokatalyse)', () => {
    const s = system('ox-mno4');
    const cold = fadeTime(s, flaskState(s, 0.05), false);
    const warmStart = fadeTime(s, flaskState(s, 0.05), true);
    const warmLater = fadeTime(s, flaskState(s, 10), true);
    expect(cold).toBeGreaterThan(warmStart);
    expect(warmStart).toBeGreaterThan(warmLater);
    // Eisen entfärbt die Tropfen sofort
    const fe = system('fe-mno4');
    expect(fadeTime(fe, flaskState(fe, 5), true)).toBeLessThan(warmLater + 1e-9);
  });

  it('Lösungsfarbe ist ein Farbwert und ändert sich mit dem Tropfen', () => {
    const s = system('fe-mno4');
    const c = flaskColor(s, flaskState(s, 5));
    const a = solutionColor(theme, c, 0, s.colors.titrant);
    const b = solutionColor(theme, c, 1, s.colors.titrant);
    expect(a).toMatch(/^#|^rgb/);
    expect(a).not.toBe(b);
  });
});

/* ------------------------------------------------------------------ */
/* Kurve                                                               */
/* ------------------------------------------------------------------ */

describe('Kurve', () => {
  it('Prüfwerte: Halbäquivalenz 0,77 V, Äquivalenzpunkte 1,387 / 1,105 / 1,262 V', () => {
    const m = (id: string) => curveMarks(system(id));
    expect(m('fe-mno4').half.E).toBeCloseTo(0.77, 2);
    expect(m('fe-mno4').eq.E).toBeCloseTo(1.3867, 3);
    expect(m('fe-mno4').eq.school).toBeCloseTo(1.3867, 3);
    expect(m('fe-ce').eq.E).toBeCloseTo(1.105, 3);
    expect(m('fe-cr').eq.E).toBeCloseTo(1.2625, 3);
    expect(m('fe-cr').eq.school).toBeCloseTo(1.25, 3);
    expect(m('fe-ce').double.E).toBeCloseTo(1.44, 3);
    expect(m('fe-mno4').double.E).toBeCloseTo(1.51, 3);
  });

  it('pH verschiebt den Äquivalenzpunkt bei Permanganat (pH 1: 1,308 V)', () => {
    const s = system('fe-mno4');
    expect(curveMarks(s, { pH: 1 }).eq.school).toBeCloseTo(1.3078, 3);
    expect(curveMarks(s, { pH: 1 }).eq.E).toBeLessThan(curveMarks(s).eq.E);
  });

  it('Phosphorsäure senkt E°(Fe³⁺/Fe²⁺) auf 0,44 V', () => {
    const s = system('fe-cr');
    expect(setupFor(s, { phosphoric: true })!.analyte.E0).toBeCloseTo(E_FE_PHOSPHORIC, 9);
    expect(setupFor(system('vitc-i2'))).toBeNull();
  });

  it('Indikatorfehler: Diphenylaminsulfonat −4,26 %, mit Phosphorsäure ≈ 0, Ferroin ≈ 0', () => {
    const s = system('fe-cr');
    const dpa = indicatorError(s, redoxIndicator('dpa'))!;
    expect(dpa.v).toBeCloseTo(19.148, 2);
    expect(dpa.error).toBeCloseTo(-4.26, 1);
    expect(Math.abs(indicatorError(s, redoxIndicator('dpa'), { phosphoric: true })!.error)).toBeLessThan(0.01);
    expect(Math.abs(indicatorError(system('fe-ce'), redoxIndicator('ferroin'))!.error)).toBeLessThan(0.01);
    expect(indicatorError(system('vitc-i2'), redoxIndicator('ferroin'))).toBeNull();
  });

  it('Bereiche und Steigung: am Äquivalenzpunkt am steilsten', () => {
    const s = system('fe-mno4');
    expect(curveRegion(s, 0)).toBe('start');
    expect(curveRegion(s, 10)).toBe('buffer');
    expect(curveRegion(s, 20)).toBe('equivalence');
    expect(curveRegion(s, 30)).toBe('excess');
    expect(slopeAt(s, 20)).toBeGreaterThan(50 * slopeAt(s, 10));
    expect(slopeAt(s, 20)).toBeGreaterThan(50 * slopeAt(s, 30));
  });

  it('Kurve steigt monoton', () => {
    for (const s of CURVE_SYSTEMS) {
      let last = -Infinity;
      for (let v = 0.5; v <= CURVE_MAX_V; v += 0.5) {
        const E = flaskState(s, v).E!;
        expect(E, `${s.id} ${v}`).toBeGreaterThanOrEqual(last - 1e-9);
        last = E;
      }
    }
  });

  it('Nernst-Zeilen: Probe vor, Maßlösung nach dem Äquivalenzpunkt', () => {
    const s = system('fe-mno4');
    const before = nernstLines(s, 10, { pH: 0, phosphoric: false }, 'de')
      .map((l) => l.text)
      .join(' ');
    expect(before).toContain('Fe³⁺');
    const after = nernstLines(s, 30, { pH: 0, phosphoric: false }, 'de')
      .map((l) => l.text)
      .join(' ');
    expect(after).toContain('MnO₄⁻');
    expect(titrantCouple(system('fe-ce'))).toContain('Ce');
  });
});

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

describe('Teilchen', () => {
  it('30 Probenteilchen; Verhältnis 5 : 1 bleibt ganzzahlig', () => {
    const s = system('fe-mno4');
    expect(particleCounts(s, 0)).toEqual({ analyteLeft: LENS_ANALYTE, analyteDone: 0, titrantExcess: 0, titrantDone: 0, electrons: 0 });
    const half = particleCounts(s, 10);
    expect(half).toEqual({ analyteLeft: 15, analyteDone: 15, titrantExcess: 0, titrantDone: 3, electrons: 15 });
    const over = particleCounts(s, 24);
    expect(over.analyteLeft).toBe(0);
    expect(over.titrantDone).toBe(6);
    expect(over.titrantExcess).toBe(1);
  });

  it('Elektronenbilanz: abgegeben = aufgenommen', () => {
    for (const s of SYSTEMS)
      for (const v of [4, 10, 16, 20, 24]) {
        const c = particleCounts(s, v);
        expect(c.analyteDone * electronsPerAnalyte(s), `${s.id} ${v}`).toBe(c.titrantDone * electronsPerTitrant(s));
        expect(c.electrons).toBe(c.analyteDone * electronsPerAnalyte(s));
      }
  });
});

/* ------------------------------------------------------------------ */
/* Anwendungen und Auswertung                                          */
/* ------------------------------------------------------------------ */

describe('Auswertung', () => {
  it('sechs Anwendungen, alle Gleichungen ausgeglichen', () => {
    expect(APPLICATIONS.map((a) => a.id)).toEqual(['eisen', 'vitc', 'h2o2', 'oxal', 'bleiche', 'winkler']);
    for (const a of APPLICATIONS) for (const q of a.equations) expect(checkBalance(parseEquation(q)).balanced, `${a.id}: ${q}`).toBe(true);
    expect(application('xyz').id).toBe('eisen');
    expect(Object.keys(TITRATED_VOLUME).sort()).toEqual(APPLICATIONS.map((a) => a.id).sort());
  });

  it('Ausreißer über 0,2 mL wird verworfen', () => {
    expect(splitReadings([8.97, 8.93, 9.4])).toEqual({ used: [8.97, 8.93], outlier: 9.4 });
    expect(splitReadings([10.2, 10.22, 10.24]).outlier).toBeNull();
  });

  it('Prüfwerte der Anwendungen', () => {
    const v = (id: string) => evaluate(application(id));
    expect(v('eisen').mean).toBeCloseTo(8.95, 9);
    expect(v('eisen').value).toBeCloseTo(99.96, 2);
    expect(v('vitc').value).toBeCloseTo(45.0, 2);
    expect(v('h2o2').value).toBeCloseTo(3.0, 3);
    expect(v('oxal').value).toBeCloseTo(0.01971, 5);
    expect(v('oxal').deviation).toBeCloseTo(-1.46, 2);
    expect(v('bleiche').value).toBeCloseTo(0.7, 6);
    expect(v('winkler').value).toBeCloseTo(8.0, 6);
  });

  it('Winkler: 1 O₂ entspricht 4 Thiosulfat', () => {
    const e = evaluate(application('winkler'));
    expect(e.nTarget * 4).toBeCloseTo(e.nTitrant, 9);
  });

  it('Rechenschritte: sechs Titel, jeder Schritt hat Zeilen', () => {
    expect(CALC_STEP_TITLE).toHaveLength(CALC_STEPS);
    for (const a of APPLICATIONS)
      for (let i = 1; i <= CALC_STEPS; i++) {
        expect(calcLines(a, i, 'de').length, `${a.id} ${i}`).toBeGreaterThan(0);
        expect(calcLines(a, i, 'en').length, `${a.id} ${i}`).toBeGreaterThan(0);
      }
    expect(
      calcLines(application('eisen'), 1, 'de')
        .map((l) => l.text)
        .join(' '),
    ).toContain('9,4');
  });
});

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

describe('Übung', () => {
  it('feste Aufgabe je Nummer, genau eine richtige Antwort, Antworten verschieden', () => {
    for (const level of ['basic', 'adv'] as const)
      for (let n = 1; n <= 40; n++) {
        const q = quizTask(n, level);
        expect(quizTask(n, level)).toEqual(q);
        expect(q.options.filter((o) => o.kind === 'right')).toHaveLength(1);
        expect(q.options.find((o) => o.kind === 'right')!.value).toBe(q.answer);
        const shown = q.options.map((o) => answerText(o.value, q.digits, q.unit, 'de'));
        expect(new Set(shown).size, `${level} ${n}: ${shown.join(' | ')}`).toBe(shown.length);
        expect(q.answer).toBeGreaterThan(0);
      }
  });

  it('Einstieg nur Grundaufgaben, Vertieft auch schwere', () => {
    for (let n = 1; n <= 12; n++) expect(quizTask(n, 'basic').level).toBe('basic');
    expect(new Set(Array.from({ length: 12 }, (_, i) => quizTask(i + 1, 'adv').level))).toEqual(new Set(['basic', 'adv']));
  });

  it('Aufgabe 1: Masse Eisen aus Permanganat-Verbrauch', () => {
    const q = quizTask(1, 'basic');
    const m = q.text.de.match(/([\d,]+) mL/)!;
    const v = Number(m[1]!.replace(',', '.'));
    expect(q.answer).toBeCloseTo(v * 0.02 * 5 * 55.85, 1);
  });

  it('jede Fehlerart hat eine Rückmeldung', () => {
    for (const k of Object.keys(MISTAKE_TEXT)) expect(MISTAKE_TEXT[k as keyof typeof MISTAKE_TEXT].de.length).toBeGreaterThan(5);
  });
});

/* ------------------------------------------------------------------ */
/* Szenen                                                              */
/* ------------------------------------------------------------------ */

describe('Szenen', () => {
  const lab = (id: string, v: number, extra: Partial<Parameters<typeof drawLabScene>[1]> = {}, b = box, lang: 'de' | 'en' = 'de') => {
    const r = recorder();
    const s = system(id);
    const st = flaskState(s, v);
    const L = drawLabScene(r.g, {
      box: b,
      theme,
      lang,
      narrow: b === narrowBox,
      system: s,
      state: st,
      color: flaskColor(s, st),
      flash: 0,
      drops: [],
      stir: 0,
      time: 0,
      warm: true,
      points: [],
      hide: false,
      adv: false,
      bench: null,
      sample: null,
      ...extra,
    });
    return { r, L };
  };

  it('Versuch: Gleichung, Farbe, Spannung und Äquivalenzpunkt', () => {
    const { r } = lab('fe-mno4', 20.05);
    const all = r.all();
    expect(all).toContain('5 Fe²⁺ + MnO₄⁻ + 8 H⁺ → 5 Fe³⁺ + Mn²⁺ + 4 H₂O');
    expect(all).toContain('bleibend rosa');
    expect(all).toContain('Äquivalenzpunkt bei 20 mL');
    expect(all).toMatch(/E = \d+ mV/);
  });

  it('Versuch: Lösung verdeckt den Äquivalenzpunkt; Vitamin C ohne Spannungsmesser', () => {
    expect(lab('fe-mno4', 10, { hide: true }).r.all()).not.toContain('Äquivalenzpunkt');
    const vc = lab('vitc-i2', 10).r.all();
    expect(vc).not.toContain('mV');
    expect(vc).toContain('So läuft es ab');
  });

  it('Versuch: Oxalsäure kalt mit Hinweis, Vertieft mit Stoffmengen', () => {
    const all = lab('ox-mno4', 2, { warm: false, adv: true }).r.all();
    expect(all).toContain('Kalt');
    expect(all).toContain('übrig');
  });

  it('Versuch schmal und englisch', () => {
    const { r, L } = lab('fe-ce', 12, {}, narrowBox, 'en');
    expect(r.all()).toContain('Observation');
    expect(L.side.y).toBeGreaterThan(L.lab.y + L.lab.h - 1);
    const L2 = labLayout(box, false);
    expect(L2.side.x).toBeGreaterThan(L2.lab.x + L2.lab.w - 1);
  });

  it('Kurve: Kennpunkte, Indikatoren und Antippen', () => {
    const r = recorder();
    const hits = drawCurveScene(r.g, {
      box,
      theme,
      lang: 'de',
      narrow: false,
      system: system('fe-cr'),
      v: 19,
      compare: true,
      deriv: true,
      pH: 0,
      phosphoric: false,
      hide: false,
      adv: true,
      img: null,
    });
    const all = r.all();
    expect(all).toContain('Kennpunkte');
    expect(all).toContain('Diphenylaminsulfonat');
    expect(all).toContain('dE/dV');
    expect(hits.chart.vAt(hits.chart.X(15))).toBeCloseTo(15, 6);
  });

  it('Kurve: Lösungen verdeckt', () => {
    const r = recorder();
    drawCurveScene(r.g, {
      box: narrowBox,
      theme,
      lang: 'en',
      narrow: true,
      system: system('fe-mno4'),
      v: 5,
      compare: false,
      deriv: false,
      pH: 0,
      phosphoric: false,
      hide: true,
      adv: false,
      img: null,
    });
    expect(r.all()).not.toContain('1.387');
  });

  it('Teilchen: Lupe, Zähler und Teilgleichungen', () => {
    const r = recorder();
    drawParticleScene(r.g, { box, theme, lang: 'de', narrow: false, system: system('fe-mno4'), v: 10, time: 1, hide: false, adv: false });
    const all = r.all();
    expect(all).toContain('Teilgleichungen');
    expect(r.joined()).toContain('MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O');
  });

  it('Rechnung: Schritte antippen, Ergebnis verdeckt', () => {
    const r = recorder();
    const hits = drawCalcScene(r.g, { box, theme, lang: 'de', narrow: false, app: application('eisen'), step: 6, hide: false, img: null, time: 0 });
    expect(hits.steps).toHaveLength(CALC_STEPS);
    const b = hits.steps[2]!.box;
    expect(calcStepAt(hits, b.x + b.w / 2, b.y + b.h / 2)).toBe(3);
    expect(calcStepAt(hits, -50, -50)).toBeNull();
    expect(r.all()).toContain('Abweichung');
    const h = recorder();
    drawCalcScene(h.g, { box: narrowBox, theme, lang: 'de', narrow: true, app: application('winkler'), step: 6, hide: true, img: null, time: 0 });
    expect(h.all()).toContain('Ergebnis verdeckt');
  });

  it('Übung: vier Knöpfe, Rückmeldung nach der Antwort', () => {
    const task = quizTask(3, 'basic');
    const r = recorder();
    const hits = drawQuizScene(r.g, { box, theme, lang: 'de', narrow: false, task, given: null, right: 0, total: 0, streak: 0, since: 0 });
    expect(hits.buttons).toHaveLength(task.options.length);
    const b = hits.buttons[1]!.box;
    expect(answerAt(hits, b.x + 5, b.y + 5)).toBe(hits.buttons[1]!.index);
    const right = task.options.findIndex((o) => o.kind === 'right');
    const r2 = recorder();
    drawQuizScene(r2.g, { box, theme, lang: 'de', narrow: false, task, given: right, right: 1, total: 1, streak: 1, since: 0.5 });
    expect(r2.all()).toContain('Richtig!');
    const wrong = task.options.findIndex((o) => o.kind !== 'right');
    const r3 = recorder();
    drawQuizScene(r3.g, { box: narrowBox, theme, lang: 'en', narrow: true, task, given: wrong, right: 0, total: 1, streak: 0, since: 0.5 });
    expect(r3.all()).toContain('Not quite.');
  });

  it('Formeln und Gleichungen in Unicode', () => {
    expect(fmtFormula('MnO4-')).toBe('MnO₄⁻');
    expect(fmtFormula('Cr2O7^2-')).toBe('Cr₂O₇²⁻');
    expect(fmtEquation('I2 + 2 S2O3^2- -> 2 I- + S4O6^2-')).toBe('I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻');
  });
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);
  const choiceKeys = ['mode', 'lvl', 'sys', 'ks', 'app'];
  const boolKeys = ['warm', 'cmp', 'dv', 'phos', 'num'];

  it('fünf Ansichten, 14 Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['versuch', 'kurve', 'teilchen', 'rechnung', 'uebung']);
    expect(def.presets!.length).toBe(14);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Menüs passen zu den Daten', () => {
    expect(opts('sys')).toEqual(SYSTEMS.map((s) => s.id));
    expect(opts('ks')).toEqual(CURVE_SYSTEMS.map((s) => s.id));
    expect(opts('app')).toEqual(APPLICATIONS.map((a) => a.id));
  });

  it('Werte der Beispiele sind erlaubt', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of choiceKeys) if (typeof v[k] === 'string') expect(opts(k), `${p.id}.${k}`).toContain(v[k]);
      for (const k of boolKeys) if (k in v) expect(typeof v[k], `${p.id}.${k}`).toBe('boolean');
    }
  });

  it('zwölf Bilder, alle mit .webp, und jedes wird benutzt', () => {
    const images = def.images ?? {};
    expect(Object.values(images)).toHaveLength(12);
    for (const f of Object.values(images)) expect(f).toMatch(/\.webp$/);
    const used = new Set(['bench', 'ferroin', 'endpoint', 'starch', 'stirrer', 'stand', ...SYSTEMS.map((s) => s.image), ...APPLICATIONS.map((a) => a.image)].filter(Boolean));
    for (const k of Object.keys(images)) expect(used.has(k), k).toBe(true);
    for (const k of used) expect(Object.keys(images), String(k)).toContain(k);
    const src = readFileSync('src/simulations/chemie/redoxtitration/index.ts', 'utf8') + readFileSync('src/simulations/chemie/redoxtitration/curve.ts', 'utf8');
    expect(src).toContain("img('bench')");
    expect(src).toContain('img(s.image)');
  });

  it('Stoff-Farben sind Hex-Werte', () => {
    for (const [k, c] of Object.entries(SUBSTANCE_COLORS)) expect(c, k).toMatch(/^#[0-9a-f]{6}$/i);
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/redoxtitration.md`, 'utf8');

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

  it('Lernmaterial nennt die Prüfwerte', () => {
    const de = read('de');
    for (const v of ['5 Fe²⁺ + MnO₄⁻ + 8 H⁺ → 5 Fe³⁺ + Mn²⁺ + 4 H₂O', '1,387 V', '1,105 V', '0,77 V', '99,96 mg', '8,0 mg/L']) expect(de, v).toContain(v);
    const en = read('en');
    for (const v of ['5 Fe²⁺ + MnO₄⁻ + 8 H⁺ → 5 Fe³⁺ + Mn²⁺ + 4 H₂O', '1.387 V', '1.105 V', '99.96 mg']) expect(en, v).toContain(v);
  });
});
