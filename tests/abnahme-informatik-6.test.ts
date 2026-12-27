/**
 * Fachliche Endabnahme Informatik, Teil 6: je ein Test zu den behobenen Befunden
 * (handlungsreisender, struktogramm, objekte-klassen, er-modell, normalisierung).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fill } from '../src/sim-core/info';
import * as er from '../src/simulations/informatik/er-modell/tasks';
import { STRINGS as ER } from '../src/simulations/informatik/er-modell/strings';
import { tablesMessage, tablesView } from '../src/simulations/informatik/er-modell/scene-tables';
import { STRINGS as TSP } from '../src/simulations/informatik/handlungsreisender/strings';
import { allMessage, allView } from '../src/simulations/informatik/handlungsreisender/scene-all';
import { cityMap } from '../src/simulations/informatik/handlungsreisender/tour';
import { makeTask as tspTask } from '../src/simulations/informatik/handlungsreisender/tasks';
import * as nf from '../src/simulations/informatik/normalisierung/tasks';
import { STRINGS as NF } from '../src/simulations/informatik/normalisierung/strings';
import * as ok from '../src/simulations/informatik/objekte-klassen/tasks';
import { STRINGS as OK } from '../src/simulations/informatik/objekte-klassen/strings';
import { say } from '../src/simulations/informatik/objekte-klassen/words';
import { JOBS } from '../src/simulations/informatik/struktogramm/build';
import { buildMessage, buildView } from '../src/simulations/informatik/struktogramm/scene-build';
import { STRINGS as ST } from '../src/simulations/informatik/struktogramm/strings';
import { makeTask as stTask } from '../src/simulations/informatik/struktogramm/tasks';

const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');
const md = (lang: string, id: string) => read(`content/simulations/${lang}/${id}.md`);
const sim = (id: string, file: string) => read(`simulations/informatik/${id}/${file}`);
const tv = (strings: { de: object; en: object }, lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((strings[lang] as Record<string, string>)[key]!, vars),
  fmt: { num: (x: number) => String(x) } as never,
});

describe('verdeckte Aufgaben: gesperrtes Weitergehen wird gemeldet', () => {
  const scenes = {
    handlungsreisender: ['all', 'near', 'pack'],
    struktogramm: ['run'],
    'objekte-klassen': ['refs', 'family'],
    'er-modell': ['tables'],
    normalisierung: ['split', 'join'],
  };
  it('jede Ansicht mit Schritten sagt, warum nichts passiert', () => {
    for (const [id, list] of Object.entries(scenes)) {
      const index = sim(id, 'index.ts');
      expect(index, id).toMatch(/if \(veiled\(\)\) \{\s*blocked = true;\s*return false;/);
      expect(index, id).toMatch(/if \(veiled\(\)\) \{\s*halt\(\);\s*blocked = true;\s*ctx\.announce\(message\(\)\);/);
      expect(index, id).toMatch(/hiddenChange\(\) \{\s*blocked = false;/);
      for (const name of list) expect(sim(id, `scene-${name}.ts`), `${id} ${name}`).toMatch(/if \(s\.hidden && s\.blocked\) return \{ text: (v\.)?tr\('locked'\)/);
    }
    for (const s of [TSP, ST, OK, ER, NF]) {
      expect(s.de.locked).toContain('Aufdecken');
      expect(s.en.locked).toContain('Reveal');
    }
  });
  it('die Meldung erscheint nur verdeckt', () => {
    const v = tv(ER, 'de');
    const s = tablesView('schule', '', 0, 'schema');
    expect(tablesMessage(v, { ...s, hidden: true }).text).toBe(ER.de.hiddenMsg);
    expect(tablesMessage(v, { ...s, hidden: true, blocked: true }).text).toBe(ER.de.locked);
    expect(tablesMessage(v, { ...s, hidden: false, blocked: true }).text).toBe(ER.de.sStart);
  });
  it('Beziehungen: Regeln und Erklärung fehlen, solange sie die Lösung verraten', () => {
    const s = sim('objekte-klassen', 'scene-links.ts');
    expect(s).toMatch(/if \(!s\.hidden\) \{\s*rule\(rel\.a/);
    expect(s).toContain("if (!s.hidden) heading(v, v.tr('lRules')");
    expect(s).toContain('if (!s.hidden) y += paragraph(v, rel.about');
  });
});

describe('Eingaben beim Üben', () => {
  it('Kommazahlen sind ungültig, Tausender je Sprache', () => {
    for (const m of [ok, er, nf]) {
      const task = { ...m.makeTask(1), options: null, answer: 10 } as never;
      for (const bad of ['1.0', '1,0', '1 0', '-10', '10,0', '']) for (const l of ['de', 'en'] as const) expect(m.checkTask(task, bad, l), bad).toBe('invalid');
      expect(m.checkTask(task, ' 10 ', 'de')).toBe('ok');
      const big = { ...m.makeTask(1), options: null, answer: 1000 } as never;
      for (const good of ['1000', '1 000', '1.000']) expect(m.checkTask(big, good, 'de'), good).toBe('ok');
      expect(m.checkTask(big, '1,000', 'en')).toBe('ok');
      expect(m.checkTask(big, '1,000', 'de')).toBe('invalid');
    }
  });
});

describe('handlungsreisender', () => {
  it('Geteiltzeichen und Prozent passen zur Sprache', () => {
    const s = { ...allView(cityMap(1, 5), 0), hidden: false };
    expect(allMessage(tv(TSP, 'de'), s).text).toContain('(5 − 1)! : 2');
    expect(allMessage(tv(TSP, 'en'), s).text).toContain('(5 − 1)! ÷ 2');
    expect(Object.values(TSP.en).join()).not.toContain(' %');
    expect(md('en', 'handlungsreisender')).not.toMatch(/\d %/);
    for (let n = 1; n <= 240; n++) expect(tspTask(n).solution.en).not.toContain(' %');
  });
  it('Einzahl bei einem Punkt', () => {
    expect(fill(TSP.de.gItem, { x: 'Buch', w: 1, p: 1 })).toBe('Buch, 1 kg, 1 Punkt');
    expect(fill(TSP.en.gItem, { x: 'Book', w: 1, p: 1 })).toBe('Book, 1 kg, 1 point');
  });
});

describe('struktogramm', () => {
  it('negative Zahlen haben überall ein Minuszeichen', () => {
    for (let n = 1; n <= 300; n++) for (const l of ['de', 'en'] as const) expect(stTask(n).solution[l], `Aufgabe ${n}`).not.toMatch(/ -\d/);
    // Auftrag 6 mit „m = 0“ scheitert zuerst; hier genügt irgendeine Teillösung mit negativer Eingabe
    const no = JOBS.findIndex((j) => j.tests.some((t) => t.some((x) => x < 0))) + 1;
    const job = JOBS[no - 1]!;
    const view = buildView(no, job, job.solution, 0, true);
    const last = view.results!.at(-1)!;
    const results = [{ ...last, ok: false, got: ['0'] }];
    expect(buildMessage(tv(ST, 'de'), { ...view, results }).text).toContain('−5, −2, −9');
  });
  it('Fehlersuche: Die falsche Antwort „n >= 0“ behebt den Fehler wirklich nicht', () => {
    const all = Array.from({ length: 300 }, (_, i) => JSON.stringify(stTask(i + 1).options)).join();
    expect(all).toContain('n > 0 müsste n >= 0 heißen.');
    expect(all).not.toContain('n > 0 müsste n < 0 heißen.');
  });
});

describe('Sprache', () => {
  it('britisches Englisch und „grades“', () => {
    expect(say('öffne_kofferraum', 'en')).toBe('open_boot');
    const all = Array.from({ length: 300 }, (_, i) => ok.makeTask(i + 1).question.en).join();
    expect(all).not.toContain('old color');
    for (const id of ['struktogramm', 'objekte-klassen']) expect(md('en', id)).not.toMatch(/school years|(lower|higher|upper|middle) years/i);
  });
  it('er-modell: „auch niemand“ bei 1 : 1', () => {
    const all = Array.from({ length: 600 }, (_, i) => er.makeTask(i + 1).solution.de).join();
    expect(all).not.toContain('Partner, rechts niemand: 1\u00a0:\u00a01');
  });
});
