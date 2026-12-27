/**
 * Fachliche Endabnahme Informatik, Teil 12: Tests zu den behobenen Befunden
 * (schichtenmodell, netzwerk-adressen, transposition, haeufigkeitsanalyse, vigenere).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import * as FREQ from '../src/simulations/informatik/haeufigkeitsanalyse/model';
import { countMessage } from '../src/simulations/informatik/haeufigkeitsanalyse/scene-count';
import { STRINGS as HAEUFIG } from '../src/simulations/informatik/haeufigkeitsanalyse/strings';
import * as HT from '../src/simulations/informatik/haeufigkeitsanalyse/tasks';
import { STRINGS as NETZ } from '../src/simulations/informatik/netzwerk-adressen/strings';
import * as NT from '../src/simulations/informatik/netzwerk-adressen/tasks';
import { STRINGS as SCHICHT } from '../src/simulations/informatik/schichtenmodell/strings';
import * as ST from '../src/simulations/informatik/schichtenmodell/tasks';
import { STRINGS as TRANS } from '../src/simulations/informatik/transposition/strings';
import * as TT from '../src/simulations/informatik/transposition/tasks';
import { encrypt, message, period } from '../src/simulations/informatik/vigenere/model';
import { plainLetters, sampleAt, SAMPLE_COUNT } from '../src/simulations/informatik/vigenere/samples';
import { analyse, kasiskiMessage, type KasiskiState } from '../src/simulations/informatik/vigenere/scene-kasiski';
import { keyWarning, textMessage, type TextState } from '../src/simulations/informatik/vigenere/scene-text';
import { STRINGS as VIG } from '../src/simulations/informatik/vigenere/strings';
import * as VT from '../src/simulations/informatik/vigenere/tasks';

const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');
const md = (lang: string, id: string) => read(`content/simulations/${lang}/${id}.md`);
const sim = (id: string, file: string) => read(`simulations/informatik/${id}/${file}`);

type Strings = { de: Record<string, string>; en: Record<string, string> };
const ALL: Record<string, Strings> = { schichtenmodell: SCHICHT, 'netzwerk-adressen': NETZ, transposition: TRANS, haeufigkeitsanalyse: HAEUFIG, vigenere: VIG } as unknown as Record<string, Strings>;
const LANGS = ['de', 'en'] as const;
const viewOf = (id: string, lang: 'de' | 'en') => ({
  lang,
  tr: (k: string, vars: Record<string, string | number> = {}) => {
    expect(ALL[id]![lang]![k], k).toBeDefined();
    return fill(ALL[id]![lang]![k]!, vars);
  },
  fmt: { num: (x: number, d = 2) => formatNumber(Number(x.toFixed(d)), lang), fixed: (x: number, d: number) => x.toFixed(d) },
});

describe('alle fünf: verdeckt geht es nicht weiter', () => {
  it.each(Object.keys(ALL))('%s sperrt „Weiter“ und Abspielen und meldet das', (id) => {
    expect(ALL[id]!.de.locked).toContain('Aufdecken');
    expect(ALL[id]!.en.locked).toContain('Reveal');
    const src = sim(id, 'index.ts');
    expect(src).toMatch(/veiled\(\)[^\n]*\{\s*blocked = true;/);
    // Nach „Aufdecken“ und „Zurücksetzen“ ist die Sperre weg
    expect(src).toMatch(/hiddenChange\(\) \{\s*blocked = false;/);
    expect(src).toMatch(/resetTime\(\) \{[^}]*blocked = false;/);
  });
  it.each(Object.keys(ALL))('%s sagt eine ungültige Eingabe an', (id) => {
    expect(sim(id, 'index.ts')).toContain("qInvalid'");
  });
});

describe('alle fünf: Aufgaben 1 bis 300', () => {
  const SETS = { ST, NT, TT, HT, VT } as unknown as Record<string, { makeTask(n: number): { question: FREQ.Txt; solution: FREQ.Txt; options: FREQ.Txt[] | null; answer: number }; checkTask(t: unknown, s: string): string }>;
  it.each(Object.keys(SETS))('%s: Musterlösung wird angenommen, Antworten sind verschieden, Englisch ohne deutsche Schreibweise', (name) => {
    const { makeTask, checkTask } = SETS[name]!;
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n);
      const answers = t.options ? [String(t.answer + 1)] : [String(t.answer), String(t.answer).replace('.', ','), ` ${t.answer} `, formatNumber(t.answer, 'de'), t.answer.toLocaleString('de-DE'), t.answer.toLocaleString('en-US')];
      for (const a of answers) expect(checkTask(t, a), `${n}: ${a}`).toBe('ok');
      for (const l of LANGS) if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `${n}`).toBe(t.options.length);
      expect(`${t.question.en} ${t.solution.en}`, `${n}`).not.toMatch(/[äöüß„]| %|\d : \d|(^|[^\d,.])1 (times|letters|rows|columns)\b/);
    }
  });
});

describe('schichtenmodell und netzwerk-adressen', () => {
  it('Einzahl bei einem verlorenen Paket', () => {
    expect(fill(ALL.schichtenmodell!.de.lostList!, { k: 1, l: '3' })).toBe('Paket 3');
    expect(fill(ALL.schichtenmodell!.en.lostList!, { k: 2, l: '3, 5' })).toBe('packets 3, 5');
  });
  it('Aufgaben fragen nicht nach Netz- oder Broadcast-Adressen von Geräten', () => {
    const num = (ip: string) => ip.split('.').reduce((s, x) => s * 256 + Number(x), 0);
    for (let n = 1; n <= 999; n++) {
      const t = NT.makeTask(n);
      const ips = t.question.de.match(/\d+\.\d+\.\d+\.\d+/g) ?? [];
      const p = t.kind === 11 ? t.answer : Number(/\/(\d+)/.exec(t.question.de)?.[1]);
      if (![7, 8, 10, 11].includes(t.kind)) continue;
      for (const ip of ips) {
        const host = num(ip) % 2 ** (32 - p);
        expect(host, `${n}: ${ip}/${p}`).toBeGreaterThan(0);
        expect(host, `${n}: ${ip}/${p}`).toBeLessThan(2 ** (32 - p) - 1);
      }
    }
  });
});

describe('transposition', () => {
  it('Hinweis zu längeren Spalten nur bei unvollständiger letzter Zeile', () => {
    expect(TRANS.de.kOrder).toContain('nicht voll');
    expect(TRANS.de.kOrderEven).toContain('gleich lang');
    expect(sim('transposition', 'scene-grid.ts')).toContain("s.walk.n % s.a.cols ? 'kOrder' : 'kOrderEven'");
  });
  it('Einzahl und Mehrzahl', () => {
    expect(fill(TRANS.de.kRows!, { n: 1, m: 2, a: '1', b: '2, 3' })).toBe('Vorne sichtbar: Zeile 1. Hinten: Zeilen 2, 3.');
    expect(fill(TRANS.en.vStageCaesar!, { k: 1 })).toContain('1 letter');
  });
  it('englischer Beispieltext hat 12 Buchstaben wie im Text beschrieben', () => {
    expect(/v2=4\)/.test(md('en', 'transposition'))).toBe(true);
    for (const [, t] of md('en', 'transposition').matchAll(/mode=doppelt&t=(\w+)/g)) expect(t).toHaveLength(12);
  });
});

describe('haeufigkeitsanalyse', () => {
  it('verdeckt: gesperrte Meldung, keine Sortierung nach Häufigkeit, leeres zweites Diagramm', () => {
    const v = viewOf('haeufigkeitsanalyse', 'de') as unknown as Parameters<typeof countMessage>[0];
    const s = { text: FREQ.sample('de', 1), pos: 0, hidden: true } as unknown as Parameters<typeof countMessage>[1];
    expect(countMessage(v, s).text).toBe(HAEUFIG.de.nHidden);
    expect(countMessage(v, { ...s, blocked: true }).text).toBe(HAEUFIG.de.locked);
    expect(sim('haeufigkeitsanalyse', 'scene-count.ts')).toContain('s.sort && !s.hidden');
    expect(sim('haeufigkeitsanalyse', 'scene-counter.ts')).toContain('s.hidden ? [] : res.shares');
  });
  it('Art 8 bietet mindestens drei Antworten, Arten 2 und 7 haben genau einen Sieger', () => {
    for (let n = 1; n <= 999; n++) {
      const t = HT.makeTask(n);
      if (t.kind === 8) expect(t.options!.length, `${n}`).toBeGreaterThanOrEqual(3);
      for (const l of LANGS) {
        const list = t.kind === 2 ? FREQ.letterList(t.show![l]) : t.kind === 7 ? FREQ.pairList(t.show![l]) : null;
        if (list) expect(list[0]!.n, `${n}`).toBeGreaterThan(list[1]!.n);
      }
    }
  });
  it('nimmt eine Prozentangabe mit Zeichen an', () => {
    const t = HT.makeTask(3);
    expect(HT.checkTask(t, `${t.answer} %`)).toBe('ok');
  });
  it('Zahlen im Lernmaterial stimmen', () => {
    expect(Math.round(FREQ.hitRate('de', 20, 3))).toBe(69);
    expect(FREQ.hitRate('de', 320, 3)).toBeGreaterThan(95);
    for (const l of LANGS) expect(FREQ.caesarRiddle(3, l).key).toBe(2);
    expect(FREQ.codeShares('de')[4]).toBe(17);
    expect(md('en', 'haeufigkeitsanalyse')).not.toMatch(/\d %/);
  });
});

describe('vigenere', () => {
  const state = (key: string, over: Partial<TextState> = {}): TextState => ({ msg: message('HALLO', 'de'), key, dir: 'ver', pos: 0, same: false, hidden: true, ...over });
  it('verdeckt keine Warnung zum Schlüssel, aufgedeckt schon', () => {
    const v = viewOf('vigenere', 'de');
    for (const k of ['AAA', 'ROTROT']) {
      expect(keyWarning(v, state(k))).toBeNull();
      expect(keyWarning(v, state(k, { hidden: false }))).not.toBeNull();
    }
    expect(textMessage(v, state('ROT', { blocked: true }))).toBe(VIG.de.locked);
    expect(textMessage(v, state('ROT', { blocked: true, hidden: false }))).not.toBe(VIG.de.locked);
  });
  it('Kasiski: verdeckt keine Teiler ab Schritt 2, aufgedeckt keine leere „0 andere“', () => {
    for (const lang of LANGS) {
      const v = viewOf('vigenere', lang) as unknown as Parameters<typeof kasiskiMessage>[0];
      for (let n = 1; n <= SAMPLE_COUNT; n++) {
        const s = sampleAt(n, lang);
        const a = analyse({ cipher: encrypt(plainLetters(s.text), s.key), truth: period(s.key), lang });
        const st = (step: number, hidden: boolean): KasiskiState => ({ a, step, length: 0, sel: 0, col: 1, shift: -1, hidden });
        for (const step of [2, 3, 4, 5]) expect(kasiskiMessage(v, st(step, true)).text).toBe(VIG[lang].guess);
        for (const step of [1, 2, 3, 4, 5]) expect(kasiskiMessage(v, st(step, false)).text).not.toMatch(/\{|\}|\b0 (andere|others)/);
      }
    }
  });
  it('Richtung „Entschlüsseln“ nennt das Subtrahieren', () => {
    expect(VIG.de.tHowDiff).toContain('minus');
    expect(VIG.de.qDiffHidden).toContain('subtrahieren');
  });
  it('Der Link zu Aufgabe 8 zeigt die Lösung N nicht', () => {
    for (const l of LANGS) expect(md(l, 'vigenere')).not.toContain('sb=N');
  });
  it('Häufigkeitstext passt in Einzahl und Mehrzahl', () => {
    expect(fill(VIG.en.fMsg!, { p: 'E', c: 'H', n: 1, k: 1, list: 'H' })).toContain('(1 time in the text) becomes 1 letter: H');
    expect(fill(VIG.de.k3rest!, { z: 1 })).toBe('1 anderer ist vermutlich Zufall.');
  });
});
