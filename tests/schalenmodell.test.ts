import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { elementByZ, successiveIonization } from '../src/sim-core/chem';
import {
  addElectron,
  allEightShells,
  chargeSup,
  checkShells,
  groundShells,
  ionFormula,
  ionInfo,
  ionName,
  isNobleGasShell,
  jumpIndex,
  lewisDots,
  lewisPairs,
  logFraction,
  mFirstShells,
  MISTAKE_TEXT,
  nextShell,
  nobleGasWithElectrons,
  numText,
  occupiedShells,
  outerElectrons,
  periodAndGroup,
  quizTask,
  QUIZ_TEMPLATE_COUNT,
  removable,
  removeElectron,
  roman,
  schematicEnergy,
  shellOfNext,
  shellsAfterRemoval,
  shellText,
  signed,
  SUBSTANCE_COLORS,
  toEv,
  trendDips,
  trendPoints,
  typicalCharge,
  valenceFromIonization,
} from '../src/simulations/chemie/schalenmodell/model';
import { electronAngles, shellAt, shellRadii } from '../src/simulations/chemie/schalenmodell/atom';
import { drawShellScene, ladderLevel } from '../src/simulations/chemie/schalenmodell/shells';
import { drawIonizeScene } from '../src/simulations/chemie/schalenmodell/ionize';
import { drawTrendScene, trendPointAt } from '../src/simulations/chemie/schalenmodell/trend';
import { compareNoble, drawIonScene } from '../src/simulations/chemie/schalenmodell/ions';
import { answerAt, drawQuizScene } from '../src/simulations/chemie/schalenmodell/quiz';
import type { Theme } from '../src/simulations/chemie/schalenmodell/util';
import def from '../src/simulations/chemie/schalenmodell/index';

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
  return { g, texts, all: () => texts.join('\n').replace(/ /g, ' '), joined: () => texts.join('').replace(/[  ]/g, ' ') };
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
const flat = (s: string) => s.replace(/\s/g, '');

/* ------------------------------------------------------------------ */
/* Schalen                                                             */
/* ------------------------------------------------------------------ */

describe('Schalen', () => {
  it('Prüfwerte der Verteilung', () => {
    expect(shellText(groundShells(11))).toBe('2 · 8 · 1');
    expect(shellText(groundShells(17))).toBe('2 · 8 · 7');
    expect(shellText(groundShells(18))).toBe('2 · 8 · 8');
    expect(shellText(groundShells(19))).toBe('2 · 8 · 8 · 1');
    expect(shellText(groundShells(20))).toBe('2 · 8 · 8 · 2');
    expect(shellText(groundShells(1))).toBe('1');
    expect(groundShells(0)).toEqual([0, 0, 0, 0]);
  });

  it('Periode, Hauptgruppe, Valenzelektronen für H bis Ca', () => {
    expect(periodAndGroup(11)).toEqual({ period: 3, group: 1, valence: 1 });
    expect(periodAndGroup(17)).toEqual({ period: 3, group: 7, valence: 7 });
    expect(periodAndGroup(2)).toEqual({ period: 1, group: 8, valence: 2 });
    expect(periodAndGroup(10)).toEqual({ period: 2, group: 8, valence: 8 });
    expect(periodAndGroup(20)).toEqual({ period: 4, group: 2, valence: 2 });
    for (let z = 1; z <= 20; z++) {
      const s = groundShells(z);
      const pg = periodAndGroup(z);
      expect(occupiedShells(s), `Z=${z}`).toBe(pg.period);
      // Außenelektronen = Hauptgruppe (Helium: 2, Gruppe VIII)
      if (z !== 2) expect(outerElectrons(s) === 8 ? 8 : outerElectrons(s), `Z=${z}`).toBe(pg.group);
    }
  });

  it('Edelgaskonfiguration und Edelgas mit gleicher Elektronenzahl', () => {
    expect(isNobleGasShell([2, 0, 0, 0])).toBe(true);
    expect(isNobleGasShell([2, 8, 0, 0])).toBe(true);
    expect(isNobleGasShell([2, 8, 8, 0])).toBe(true);
    expect(isNobleGasShell([2, 8, 1, 0])).toBe(false);
    expect(isNobleGasShell([1, 0, 0, 0])).toBe(false);
    expect(nobleGasWithElectrons(10)!.symbol).toBe('Ne');
    expect(nobleGasWithElectrons(18)!.symbol).toBe('Ar');
    expect(nobleGasWithElectrons(11)).toBeNull();
  });

  it('Prüfung eigener Verteilungen: Grundzustand, überfüllt, angeregt, M-Regel, Ion', () => {
    expect(checkShells(11, [2, 8, 1, 0])).toMatchObject({ ground: true, overfull: [], excited: [], mRule: false, charge: 0 });
    expect(checkShells(11, [2, 8, 0, 1])).toMatchObject({ ground: false, excited: [2] });
    expect(checkShells(11, [3, 7, 1, 0]).overfull).toEqual([0]);
    expect(checkShells(20, [2, 8, 9, 0])).toMatchObject({ mRule: true, charge: 1 });
    expect(checkShells(11, [2, 8, 0, 0])).toMatchObject({ ground: true, charge: 1 });
    expect(checkShells(17, [2, 8, 8, 0])).toMatchObject({ ground: true, charge: -1 });
  });

  it('nächste Schale, Elektron dazu und weg', () => {
    expect(nextShell([2, 8, 0, 0])).toBe(2);
    expect(nextShell([2, 8, 8, 0])).toBe(3);
    expect(nextShell([1, 0, 0, 0])).toBe(0);
    expect(addElectron([2, 8, 0, 0], 2)).toEqual([2, 8, 1, 0]);
    expect(addElectron([4, 0, 0, 0], 0)).toEqual([4, 0, 0, 0]); // höchstens 2·n² + 2
    expect(removeElectron([2, 8, 1, 0], 2)).toEqual([2, 8, 0, 0]);
    expect(removeElectron([0, 0, 0, 0], 1)).toEqual([0, 0, 0, 0]);
  });

  it('Lewis-Punkte: erst einzeln, dann Paare; Helium ein Paar', () => {
    expect(lewisDots(1)).toEqual([1, 0, 0, 0]);
    expect(lewisDots(4)).toEqual([1, 1, 1, 1]);
    expect(lewisDots(5)).toEqual([2, 1, 1, 1]);
    expect(lewisDots(8)).toEqual([2, 2, 2, 2]);
    expect(lewisDots(2, true)).toEqual([2, 0, 0, 0]);
    expect(lewisPairs(5)).toEqual({ pairs: 1, single: 3 });
    expect(lewisPairs(7)).toEqual({ pairs: 3, single: 1 });
  });

  it('Elektronenplätze auf der Zeichnung und Energieleiter', () => {
    expect(electronAngles(2, 0)).toHaveLength(2);
    expect(electronAngles(8, 1)).toHaveLength(8);
    expect(electronAngles(10, 1)).toHaveLength(10);
    expect(electronAngles(0, 2)).toHaveLength(0);
    const { radii, nucleus } = shellRadii(200, 4);
    expect(radii).toHaveLength(4);
    expect(radii[3]).toBeCloseTo(200);
    for (let i = 1; i < 4; i++) expect(radii[i]!).toBeGreaterThan(radii[i - 1]!);
    expect(radii[0]!).toBeGreaterThan(nucleus);
    expect(shellAt({ radii, nucleus }, 0, 0, radii[2]!, 0)).toBe(2);
    expect(shellAt({ radii, nucleus }, 0, 0, 2, 2)).toBeNull();
    for (let i = 1; i < 4; i++) expect(ladderLevel(i)).toBeGreaterThan(ladderLevel(i - 1));
    // schematische Energie: innere Schale tiefer
    expect(schematicEnergy(11, groundShells(11), 0)).toBeLessThan(schematicEnergy(11, groundShells(11), 2));
  });

  it('Szene: Verteilung, Periode, Lewis, Knöpfe im freien Modus', () => {
    const r = recorder();
    const hits = drawShellScene(r.g, { box, theme, lang: 'de', narrow: false, z: 11, shells: groundShells(11), free: false, time: 0, hide: false, adv: false, arriving: null, flame: null });
    expect(flat(r.joined())).toContain(flat('Periode 3'));
    expect(flat(r.joined())).toContain('HauptgruppeI.');
    expect(r.all()).toContain('Lewis-Punkte');
    expect(hits.buttons).toHaveLength(0);
    expect(hits.atom).not.toBeNull();
    const f = recorder();
    const free = drawShellScene(f.g, { box, theme, lang: 'en', narrow: true, z: 11, shells: [2, 8, 0, 1], free: true, time: 0, hide: false, adv: true, arriving: null, flame: null });
    expect(free.buttons).toHaveLength(8);
    expect(flat(f.joined())).toContain('excitedstate');
    const h = recorder();
    drawShellScene(h.g, { box, theme, lang: 'de', narrow: false, z: 11, shells: groundShells(11), free: false, time: 0, hide: true, adv: false, arriving: null, flame: null });
    expect(flat(h.joined())).not.toContain('Periode3');
  });
});

/* ------------------------------------------------------------------ */
/* Ionisierung                                                         */
/* ------------------------------------------------------------------ */

describe('Ionisierung', () => {
  it('Prüfwerte Na, Mg, Al', () => {
    expect(successiveIonization(11).slice(0, 2).map(Math.round)).toEqual([496, 4562]);
    expect(successiveIonization(12).slice(0, 3).map(Math.round)).toEqual([738, 1451, 7733]);
    expect(successiveIonization(13).slice(0, 4).map(Math.round)).toEqual([578, 1817, 2745, 11577]);
    expect(jumpIndex(11)).toBe(1);
    expect(jumpIndex(12)).toBe(2);
    expect(jumpIndex(13)).toBe(3);
  });

  it('Sprung = Außenelektronen für Li bis Ca', () => {
    for (let z = 3; z <= 20; z++) {
      const outer = outerElectrons(groundShells(z));
      expect(jumpIndex(z), `Z=${z}`).toBe(outer);
      expect(valenceFromIonization(successiveIonization(z)), `Z=${z}`).toBe(outer);
    }
  });

  it('Elektronen gehen von außen nach innen', () => {
    expect(shellsAfterRemoval(12, 2)).toEqual([2, 8, 0, 0]);
    expect(shellOfNext(12, 0)).toBe(2);
    expect(shellOfNext(12, 2)).toBe(1);
    expect(shellOfNext(12, 10)).toBe(0);
    expect(removable(11)).toBe(11);
    expect(removable(20)).toBe(3);
  });

  it('Achse und Einheiten', () => {
    expect(logFraction(100)).toBe(0);
    expect(logFraction(1e6)).toBe(1);
    expect(logFraction(1e4)).toBeCloseTo(0.5);
    expect(toEv(1312)).toBeCloseTo(13.6, 1);
  });

  it('Szene: Balken, Sprung, verdeckt', () => {
    const r = recorder();
    drawIonizeScene(r.g, { box, theme, lang: 'de', narrow: false, z: 12, removed: 3, leaving: null, time: 0, hide: false, adv: true, lamp: null });
    expect(r.all()).toContain('Mg³⁺');
    expect(r.all()).toContain('Sprung ×5,3');
    expect(r.all()).toContain('7733');
    const h = recorder();
    drawIonizeScene(h.g, { box, theme, lang: 'en', narrow: true, z: 12, removed: 1, leaving: null, time: 0, hide: true, adv: false, lamp: null });
    expect(h.all()).not.toContain('jump ×');
    expect(h.all()).not.toContain('7733');
    expect(h.all()).toContain('738');
    const n = recorder();
    drawIonizeScene(n.g, { box, theme, lang: 'de', narrow: false, z: 11, removed: 0, leaving: 0.5, time: 0, hide: false, adv: false, lamp: null });
    expect(n.all()).toContain('Natriumdampflampe');
  });
});

/* ------------------------------------------------------------------ */
/* Trend                                                               */
/* ------------------------------------------------------------------ */

describe('Trend', () => {
  it('Prüfwerte der ersten Ionisierungsenergie', () => {
    const pts = trendPoints(20);
    const ie = (z: number) => Math.round(pts[z - 1]!.ie);
    expect([ie(2), ie(3), ie(10), ie(11)]).toEqual([2372, 520, 2081, 496]);
    // Maxima bei Edelgasen, Minima bei Alkalimetallen
    for (const [a, b] of [
      [3, 10],
      [11, 18],
    ] as const) {
      const period = pts.slice(a - 1, b);
      const max = period.reduce((m, p) => (p.ie > m.ie ? p : m));
      const min = period.reduce((m, p) => (p.ie < m.ie ? p : m));
      expect(max.kind).toBe('noble');
      expect(min.kind).toBe('alkali');
    }
  });

  it('Knicks nur bei B, O, Al, S (vertieft bis Kr zusätzlich Ga, Se)', () => {
    expect(trendDips(20)).toEqual([5, 8, 13, 16]);
    expect(trendDips(36)).toEqual([5, 8, 13, 16, 31, 34]);
  });

  it('Szene und Antippen', () => {
    const r = recorder();
    const hits = drawTrendScene(r.g, { box, theme, lang: 'de', narrow: false, zMax: 20, selected: 10, radius: false, time: 0, hide: false, adv: false, neon: null });
    expect(hits.points).toHaveLength(20);
    expect(r.all()).toContain('Edelgas');
    expect(flat(r.joined())).toContain('2081kJ/mol');
    const p = hits.points[10]!;
    expect(trendPointAt(hits, p.x + 2, p.y - 2)).toBe(11);
    expect(trendPointAt(hits, -100, -100)).toBeNull();
    const a = recorder();
    const adv = drawTrendScene(a.g, { box: narrowBox, theme, lang: 'en', narrow: true, zMax: 36, selected: 19, radius: true, time: 0, hide: true, adv: true, neon: null });
    expect(adv.points).toHaveLength(36);
    expect(a.all()).toContain('pm');
    expect(flat(a.joined())).not.toContain('419kJ/mol');
  });
});

/* ------------------------------------------------------------------ */
/* Ionen                                                               */
/* ------------------------------------------------------------------ */

describe('Ionen', () => {
  it('typische Ladungen nach Hauptgruppe', () => {
    expect([11, 12, 13, 7, 8, 9, 17, 19, 20].map((z) => typicalCharge(z))).toEqual([1, 2, 3, -3, -2, -1, -1, 1, 2]);
    expect(typicalCharge(6)).toBeNull();
    expect(typicalCharge(14)).toBeNull();
    expect(typicalCharge(10)).toBeNull();
    expect(typicalCharge(1)).toBe(1);
  });

  it('Ion hat Edelgasverteilung; Namen und Formeln', () => {
    for (const z of [3, 4, 7, 8, 9, 11, 12, 13, 15, 16, 17, 19, 20]) {
      const i = ionInfo(z, typicalCharge(z)!);
      expect(isNobleGasShell(i.shells), `Z=${z}`).toBe(true);
      expect(i.noble, `Z=${z}`).not.toBeNull();
    }
    expect(ionFormula(8, -2)).toBe('O²⁻');
    expect(ionFormula(13, 3)).toBe('Al³⁺');
    expect(ionName(17, -1, 'de')).toBe('Chlorid-Ion');
    expect(ionName(11, 1, 'de')).toBe('Natrium-Ion');
    expect(ionName(8, -2, 'en')).toBe('oxide ion');
    expect(ionName(11, 0, 'en')).toBe('Sodium atom');
    expect(chargeSup(-2)).toBe('²⁻');
    expect(signed(-3)).toBe('−3');
  });

  it('Energie: Summe der Ionisierungsenergien, Elektronenaffinität', () => {
    expect(Math.round(ionInfo(12, 2).cost!)).toBe(2188);
    expect(Math.round(ionInfo(13, 3).cost!)).toBe(5139);
    expect(Math.round(ionInfo(11, 1).cost!)).toBe(496);
    expect(Math.round(ionInfo(17, -1).affinity!)).toBe(349);
    expect(ionInfo(17, 0).affinity).toBeNull();
    expect(compareNoble(11)).toBe(10);
    expect(compareNoble(17)).toBe(18);
  });

  it('Szene: Atom, Ion, Edelgas, Knöpfe', () => {
    const r = recorder();
    const hits = drawIonScene(r.g, { box, theme, lang: 'de', narrow: false, info: ionInfo(17, -1), moving: null, time: 0, hide: false, adv: true });
    expect(hits.buttons.map((b) => b.id)).toEqual(['give', 'take']);
    expect(r.all()).toContain('Edelgas Argon');
    expect(r.all()).toContain('Chlorid-Ion');
    expect(flat(r.joined())).toContain('349kJ/mol');
    const n = recorder();
    drawIonScene(n.g, { box: narrowBox, theme, lang: 'en', narrow: true, info: ionInfo(6, 0), moving: { dir: 1, f: 0.5 }, time: 0, hide: false, adv: false });
    expect(flat(n.joined())).toContain('covalentbonds');
  });
});

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

describe('Übung', () => {
  it('jede Aufgabe hat genau eine richtige und vier verschiedene Antworten', () => {
    for (const level of ['basic', 'adv'] as const)
      for (let n = 1; n <= 60; n++) {
        const q = quizTask(n, level);
        expect(q.options, `${level} ${n}`).toHaveLength(4);
        expect(
          q.options.filter((o) => o.kind === 'right'),
          `${level} ${n}`,
        ).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label.de)).size, `${level} ${n}`).toBe(4);
        expect(new Set(q.options.map((o) => o.label.en)).size, `${level} ${n}`).toBe(4);
        for (const o of q.options) expect(MISTAKE_TEXT[o.kind]).toBeDefined();
      }
  });

  it('gleiche Nummer, gleiche Aufgabe; Einstieg nur Grundaufgaben', () => {
    expect(quizTask(7, 'adv')).toEqual(quizTask(7, 'adv'));
    for (let n = 1; n <= 20; n++) expect(quizTask(n, 'basic').level).toBe('basic');
    expect(QUIZ_TEMPLATE_COUNT).toEqual({ basic: 5, all: 10 });
  });

  it('Trendaufgaben begründen passend: Knick beim kleineren Wert, Gruppe über die Schalen', () => {
    let dips = 0;
    let groups = 0;
    for (let n = 1; n <= 400; n++) {
      const q = quizTask(n, 'adv');
      if (!q.text.de.startsWith('Welches Atom hat die größere')) continue;
      if (q.text.de.includes('Stickstoff oder Sauerstoff')) {
        dips++;
        expect(q.solution.de).toContain('Sauerstoff: etwas kleiner');
      }
      if (q.text.de.includes('Fluor oder Chlor')) {
        groups++;
        expect(q.solution.de).toContain('derselben Gruppe');
        expect(q.solution.de).toContain('Bei Chlor sitzt das Außenelektron');
      }
    }
    expect(dips).toBeGreaterThan(0);
    expect(groups).toBeGreaterThan(0);
  });

  it('typische Fehler werden richtig gebildet', () => {
    expect(shellText(allEightShells(11))).toBe('8 · 3');
    expect(shellText(mFirstShells(19))).toBe('2 · 8 · 9');
    expect(roman(7)).toBe('VII');
    expect(numText(14848.7, 'de').replace(/\u202f/g, ' ')).toBe('14 849');
    expect(numText(1757.1, 'en')).toBe('1757');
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
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);
  const choiceKeys = ['mode', 'lvl', 'z'];
  const boolKeys = ['fr', 'ext', 'rad', 'num'];

  it('fünf Ansichten, zwölf Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['schalen', 'ionisierung', 'trend', 'ionen', 'uebung']);
    expect(def.presets!.length).toBe(12);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
    expect(opts('z')).toEqual(Array.from({ length: 20 }, (_, i) => String(i + 1)));
  });

  it('Werte der Beispiele sind erlaubt', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of choiceKeys) if (typeof v[k] === 'string') expect(opts(k), `${p.id}.${k}`).toContain(v[k]);
      for (const k of boolKeys) if (k in v) expect(typeof v[k], `${p.id}.${k}`).toBe('boolean');
    }
  });

  it('drei Bilder, alle .webp, und jedes wird benutzt', () => {
    const images = def.images ?? {};
    expect(Object.keys(images).sort()).toEqual(['flame', 'lamp', 'neon']);
    for (const f of Object.values(images)) expect(f).toMatch(/\.webp$/);
    const src = readFileSync('src/simulations/chemie/schalenmodell/index.ts', 'utf8');
    for (const k of Object.keys(images)) expect(src).toContain(`img('${k}')`);
  });

  it('Stoff-Farben sind Hex-Werte', () => {
    for (const [k, c] of Object.entries(SUBSTANCE_COLORS)) expect(c, k).toMatch(/^#[0-9a-f]{6}$/i);
    expect(elementByZ(11)!.symbol).toBe('Na');
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/schalenmodell.md`, 'utf8');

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
    for (const v of ['2 · 8 · 1', '2 · 8 · 8 · 1', '2 · 8 · 8 · 2', '496', '4562', '7733', '1402', '1314', '2081', '+147 kJ/mol', '9,2']) expect(de, v).toContain(v);
    const en = read('en');
    for (const v of ['2 · 8 · 1', '496', '4562', '7733', '+147 kJ/mol', '9.2', '10,543']) expect(en, v).toContain(v);
  });
});
