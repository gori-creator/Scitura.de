/**
 * Fachliche Endabnahme Informatik, Teil 2: je ein Test zu den behobenen Fehlern
 * (suchen, endliche-automaten, caesar, asymmetrische-verschluesselung,
 * internet-weg, routing). Gezeichnet wird auf eine Attrappe, die alle Texte sammelt.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { View as AsymView } from '../src/simulations/informatik/asymmetrische-verschluesselung/common';
import { drawMath, mathMessage } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-math';
import { drawSign, signMessage } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-sign';
import { STRINGS as ASYM } from '../src/simulations/informatik/asymmetrische-verschluesselung/strings';
import { makeTask as asymTask, TASK_COUNT as ASYM_COUNT } from '../src/simulations/informatik/asymmetrische-verschluesselung/tasks';
import { makeTask as caesarTask, TASK_COUNT as CAESAR_COUNT } from '../src/simulations/informatik/caesar/tasks';
import { languageById } from '../src/simulations/informatik/endliche-automaten/model';
import { STRINGS as DFA } from '../src/simulations/informatik/endliche-automaten/strings';
import { makeTask as dfaTask, TASK_COUNT as DFA_COUNT } from '../src/simulations/informatik/endliche-automaten/tasks';
import { drawAddr } from '../src/simulations/informatik/internet-weg/scene-addr';
import { drawNet } from '../src/simulations/informatik/internet-weg/scene-net';
import { urlMessage } from '../src/simulations/informatik/internet-weg/scene-url';
import { STRINGS as NET } from '../src/simulations/informatik/internet-weg/strings';
import { makeTask as netTask, TASK_COUNT as NET_COUNT } from '../src/simulations/informatik/internet-weg/tasks';
import { STRINGS as ROUTING } from '../src/simulations/informatik/routing/strings';
import { newGame, secretOf } from '../src/simulations/informatik/suchen/model';
import { drawGuess } from '../src/simulations/informatik/suchen/scene-guess';
import { STRINGS as SEARCH } from '../src/simulations/informatik/suchen/strings';

type Strings = { de: Record<string, string>; en: Record<string, string> };

/** Zeichenfläche als Attrappe: jeder Aufruf geht durch, `fillText` wird gesammelt. */
function canvas(strings: unknown) {
  const texts: string[] = [];
  const any: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any });
  const g = new Proxy({} as Record<string | symbol, unknown>, {
    get: (t, k) => {
      if (k === 'fillText') return (s: string) => texts.push(String(s));
      if (k === 'measureText') return (s: string) => ({ width: String(s).length * 6 });
      return k in t ? t[k] : any;
    },
    set: (t, k, val) => ((t[k] = val), true),
  });
  const de = (strings as Strings).de;
  const view = {
    g,
    th: { text: '#111111', muted: '#666666', bg: '#ffffff', surface: '#ffffff', grid: '#dddddd', font: 'sans-serif', dark: false, series: Array.from({ length: 8 }, () => '#336699') },
    lang: 'de',
    fmt: { num: (x: number) => String(x) },
    tr: (key: string, vars: Record<string, string | number> = {}) => (de[key] ?? key).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
    hit: () => {},
    still: true,
    compact: false,
    image: () => null,
  } as unknown as AsymView;
  return { view, texts };
}
const RECT = { x: 0, y: 0, w: 760, h: 600 };
const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');

describe('suchen', () => {
  it('Aufgabe 3: Der Link hat eine Zahl über 40, passend zu „zu klein“', () => {
    for (const l of ['de', 'en']) expect(read(`content/simulations/${l}/suchen.md`)).toContain('rn=100&sd=1&_hide=1');
    expect(secretOf(100, 1)).toBeGreaterThan(40);
  });
  it('verdeckt die Höchstzahl in der Seitenspalte', () => {
    for (const hidden of [true, false]) {
      const { view, texts } = canvas(SEARCH);
      drawGuess(view, RECT, { role: 'comp', game: newGame(1000), tip: 500, line: { x: 0, w: 1 }, hidden });
      expect(texts[texts.indexOf('Halbieren: höchstens') + 1]).toBe(hidden ? '?' : '10');
    }
  });
});

describe('endliche-automaten', () => {
  it('Zählangaben ohne falsche Einzahl', () => {
    for (const l of ['de', 'en'] as const) {
      expect((DFA as Strings)[l].bFree).toContain(': {n}.');
      expect((DFA as Strings)[l].bFreeGap).toContain(': {k}');
    }
  });
  it('Lampe: nicht immer gleich viele Tastendrücke', () => {
    const lengths = new Set<number>();
    for (let r = 0; r < 24; r++) {
      const t = dfaTask(r * DFA_COUNT + 1);
      if (t.everyday?.id === 'licht') lengths.add(t.question.de.split('geschieht: ')[1]!.split('. In welchem')[0]!.split(', ').length);
    }
    expect([...lengths].sort()).toEqual([4, 5]);
  });
  it('Zustandsnamen ohne Abkürzung mit Doppelpunkt am Satzende', () => {
    for (const m of languageById('geru')!.memory) expect(m.de).not.toContain('.');
  });
});

describe('caesar', () => {
  it('beide Schlüssel beim doppelten Verschlüsseln liegen bei höchstens 25', () => {
    for (let r = 0; r < 100; r++) {
      const q = caesarTask(r * CAESAR_COUNT + 8).question.de;
      const keys = [...q.matchAll(/Schlüssel (\d+)/g)].map((m) => Number(m[1]));
      expect(Math.max(...keys), q).toBeLessThanOrEqual(25);
    }
  });
});

describe('asymmetrische-verschluesselung', () => {
  const clock = (hidden: boolean, pair: string, m: number, way: 'ver' | 'sig', step: number) => {
    const { view, texts } = canvas(ASYM);
    drawMath(view, RECT, { pair, m, way, step, hidden });
    return texts.join('|');
  };
  it('Uhr verrät im letzten Schritt der ersten Hälfte nichts', () => {
    expect(clock(false, '55', 7, 'ver', 4)).toContain('343 = 6 · 55 + 13');
    const veiled = clock(true, '55', 7, 'ver', 4);
    expect(veiled).toContain('343 mod 55 = ?');
    expect(veiled).not.toContain('+ 13');
  });
  it('zweite Hälfte zeigt verdeckt nichts vom Zwischenergebnis', () => {
    // Aufgabe 8: 26^7 mod 33 = 5 ist gefragt, Schritte 9 bis 11 gehören zur zweiten Hälfte
    expect(clock(false, '33', 26, 'sig', 11)).toContain('5 = 125');
    for (const step of [9, 10, 11]) {
      const veiled = clock(true, '33', 26, 'sig', step);
      expect(veiled).toContain('? mod 33 = ?');
      expect(veiled).toContain('? · ? = ? → ?');
      expect(veiled).not.toMatch(/· 5 =|\|5\^|\|5\|\^/);
      const { view } = canvas(ASYM);
      const msg = mathMessage(view, { pair: '33', m: 26, way: 'sig', step, hidden: true }).text;
      expect(msg.replace('33', '')).not.toMatch(/\d/);
    }
  });
  it('Signatur: Prüfzahl und geöffnete Signatur bleiben ab Schritt 5 verdeckt', () => {
    for (const step of [5, 6]) {
      const { view, texts } = canvas(ASYM);
      const s = { note: 1, attack: 'text' as const, step, hidden: true };
      drawSign(view, RECT, s);
      expect(texts).not.toContain('31');
      expect(texts.join('|')).not.toContain('= 26');
      expect(signMessage(view, s).text).toBe((ASYM as Strings).de.guess);
    }
  });
  it('Schlüsselzahl-Aufgabe: neun verschiedene Personenzahlen', () => {
    expect(new Set(Array.from({ length: 9 }, (_, r) => asymTask(r * ASYM_COUNT + 4).answer)).size).toBe(9);
  });
  it('Genitiv einheitlich „Alice’“', () => {
    const all = JSON.stringify(ASYM) + read('content/simulations/de/asymmetrische-verschluesselung.md');
    expect(all).not.toMatch(/\bAlices\b/);
  });
});

describe('internet-weg', () => {
  it('Absender beim Server bleibt in Schritt 4 verdeckt', () => {
    for (const hidden of [true, false]) {
      const { view, texts } = canvas(NET);
      drawAddr(view, RECT, { device: 0, service: 'web', step: 4, move: null, hidden });
      expect(texts.includes('198.51.100.7:40001')).toBe(!hidden);
    }
  });
  it('Netz: Antippen erklärt das Gerät verdeckt nicht', () => {
    const words = (hidden: boolean) => {
      const { view, texts } = canvas(NET);
      drawNet(view, RECT, { target: 'b', off: new Set(), picked: 'r5', hidden });
      return texts.length;
    };
    expect(words(true)).toBeLessThan(words(false));
    expect(read('simulations/informatik/internet-weg/scene-net.ts')).toContain('if (!s.hidden) y += paragraph(v, n.job[v.lang]');
  });
  it('Adresse: Antippen erklärt verdeckt keinen Teil', () => {
    const { view } = canvas(NET);
    expect(urlMessage(view, { url: 'https://www.zoo.example/a?b=1', part: 'host', hidden: true }).text).toBe((NET as Strings).de.guess);
  });
  it('Aufgaben 6 und 12 wechseln', () => {
    const q = (n: number) => netTask(n).question.de;
    expect(new Set([0, 1, 2].map((r) => q(r * NET_COUNT + NET_COUNT).split('198.51.100.7:')[1])).size).toBe(3);
    expect(q(6)).toContain('zum ersten Mal');
    const second = netTask(NET_COUNT + 6);
    expect(second.question.de).toContain('noch gespeichert');
    expect(second.options![second.answer]!.de).toContain('direkt den Webserver');
  });
});

describe('routing', () => {
  it('Schlussmeldung behauptet nicht, jeder Router kenne die Wege', () => {
    expect((ROUTING as Strings).de.bEnd).toContain('nächste Station');
    expect((ROUTING as Strings).de.bEnd).not.toContain('Jeder kennt die schnellsten Wege');
  });
  it('Englisch heißt das Ziel durchgehend „destination“', () => {
    expect(JSON.stringify((ROUTING as Strings).en)).not.toMatch(/\bgoals?\b|drops the target/i);
  });
});
