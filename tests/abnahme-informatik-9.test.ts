/**
 * Fachliche Endabnahme Informatik, Teil 9: je ein Test zu den behobenen Befunden
 * (zeichencodierung, datenmengen, pruefziffern, paritaet-hamming, lauflaengencodierung).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fill } from '../src/sim-core/info';
import { timeMessage, timeView } from '../src/simulations/informatik/datenmengen/scene-time';
import { STRINGS as SIZE } from '../src/simulations/informatik/datenmengen/strings';
import { checkTask as checkData, makeTask as dataTask, readNumber } from '../src/simulations/informatik/datenmengen/tasks';
import { STRINGS as RLE } from '../src/simulations/informatik/lauflaengencodierung/strings';
import { checkTask as rleCheck, makeTask as rleTask } from '../src/simulations/informatik/lauflaengencodierung/tasks';
import { readSpots } from '../src/simulations/informatik/paritaet-hamming/parity';
import { gridMessage, gridView } from '../src/simulations/informatik/paritaet-hamming/scene-grid';
import { STRINGS as PARITY } from '../src/simulations/informatik/paritaet-hamming/strings';
import { makeTask as parityTask } from '../src/simulations/informatik/paritaet-hamming/tasks';
import { STRINGS as CODE } from '../src/simulations/informatik/zeichencodierung/strings';
import { makeTask as codeTask } from '../src/simulations/informatik/zeichencodierung/tasks';

const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');
const sim = (id: string, file: string) => read(`simulations/informatik/${id}/${file}`);
const tv = (S: { de: Record<string, string> }) => ({ tr: (k: string, vars = {}) => fill(S.de[k]!, vars), lang: 'de' as const, fmt: { num: String } as never });

describe('zeichencodierung', () => {
  const all = Array.from({ length: 300 }, (_, i) => codeTask(i + 1));
  it('englische Angaben haben englische Anführungszeichen', () => {
    for (const t of all) for (const f of t.figure ?? []) expect(typeof f === 'string' ? f : f.en, `Aufgabe ${t.n}`).not.toContain('„');
  });
  it('Zeichen zählen: zwei bis vier, höchstens vier Zeilen', () => {
    const list = all.filter((t) => t.kind === 8);
    expect(new Set(list.map((t) => t.answer))).toEqual(new Set([2, 3, 4]));
    for (const t of list) expect(t.figure!.length).toBeLessThanOrEqual(4);
  });
  it('keine Frage kommt doppelt vor, Einzahl passt', () => {
    const facts = all.filter((t) => t.kind === 6).slice(0, 10);
    expect(new Set(facts.map((t) => JSON.stringify([...t.options!].map((o) => (typeof o === 'string' ? o : o.de)).sort()))).size).toBe(10);
    expect(JSON.stringify(all)).not.toMatch(/ 1 (Stellen|places) /);
    expect(fill(CODE.de.wLost, { k: 2, w: 'Latin-1' })).toContain('die Zeichen sind verloren.');
    expect(fill(CODE.en.wLost, { k: 1, w: 'Latin-1' })).toContain('the character is lost.');
  });
});

describe('datenmengen', () => {
  it('verdeckt sagt die Meldung, warum die Übertragung nicht läuft', () => {
    const s = { ...timeView('album', 'b', 0, -1), hidden: true };
    expect(timeMessage(tv(SIZE), { ...s, blocked: true }).text).toBe(SIZE.de.dLocked);
    expect(timeMessage(tv(SIZE), s).text).toBe(SIZE.de.hiddenMsg);
    expect(SIZE.en.dLocked).toContain('Reveal');
    expect(sim('datenmengen', 'index.ts')).toContain('if (veiled()) blocked = true;');
  });
  it('nimmt alle gefragten Einheiten an', () => {
    for (const s of ['2 TB', '2 KiB', '2 MiB', '2 GiB', '2 Sekunden', '2 seconds', '2 bytes', '2 s', '2']) expect(readNumber(s), s).toBe(2);
    expect(readNumber('2 Hunde')).toBeNull();
  });
  it('eine andere Einheit als die gefragte ist falsch', () => {
    const task = Array.from({ length: 200 }, (_, i) => dataTask(i + 1)).find((t) => /How many kB are/.test(t.question.en))!;
    expect(checkData(task, `${task.answer} kB`)).toBe('ok');
    expect(checkData(task, `${task.answer} MB`)).toBe('wrong');
    expect(checkData(task, String(task.answer))).toBe('ok');
  });
});

describe('pruefziffern', () => {
  it('verdeckt bleibt die letzte Ziffer auch beim Wechsel der Stelle ein Fragezeichen', () => {
    const src = sim('pruefziffern', 'scene-bars.ts');
    expect(src).toContain('s.hidden && (i === s.index || i === 12)');
    expect(src.match(/covered\(i\) \? '\?'/g)).toHaveLength(2);
  });
});

describe('paritaet-hamming', () => {
  const say = (spots: string) => gridMessage(tv(PARITY), { ...gridView(5, '', readSpots(spots, 36)), hidden: false }).text;
  it('fünf Fehler: Eine wirklich falsche Stelle macht das Reparieren nicht schlimmer', () => {
    // Rechteck h, j, t, v und dazu a: Die Spur zeigt richtig auf a
    expect(say('ahjtv')).toContain('Nur halb gefunden');
    expect(say('hjt')).toContain('macht es schlimmer');
    expect(say('h')).toContain('Gefunden');
  });
  it('verdeckt verrät „Reparieren“ die Stelle nicht', () => {
    expect(sim('paritaet-hamming', 'index.ts')).toMatch(/function runRepair\(\): void \{[^}]*if \(veiled\(\)\) return;/);
  });
});

describe('lauflaengencodierung', () => {
  it('verdeckt verrät „Ergebnis entpacken“ den gepackten Text nicht', () => {
    expect(sim('lauflaengencodierung', 'index.ts')).toContain("else if (!veiled()) ctx.set({ td: 'entpacken'");
  });
  it('ein einziger Lauf steht in der Einzahl', () => {
    const vars = { r: 1, b: 9, t: 9, a: 256, p: 4 };
    expect(fill(RLE.de.mGood, vars)).toBe('1 Lauf zu 9 Bits, das sind 9 Bits statt 256. Übrig bleiben 4 %.');
    expect(fill(RLE.en.mGood, vars)).toBe('1 run of 9 bits, that is 9 bits instead of 256. 4% remain.');
    expect(fill(RLE.en.resMotive, vars)).toBe('1 run, 4% remain');
    expect(fill(RLE.en.tLonger, { a: 1, b: 2, d: 1 })).toContain('1 character becomes 2');
  });
  it('Prozent- und Bitzeichen hinter der Zahl sind erlaubt', () => {
    const [p, b] = [rleTask(5), rleTask(7)];
    expect(rleCheck(p, `${p.answer} %`)).toBe('ok');
    expect(rleCheck(p, `${p.answer + 1}%`)).toBe('wrong');
    expect(rleCheck(b, `${b.answer} Bits`)).toBe('ok');
  });
});

describe('Englisch', () => {
  it('schreibt Prozent ohne Leerzeichen und teilt mit ÷', () => {
    for (const id of ['paritaet-hamming', 'lauflaengencodierung']) {
      const text = read(`content/simulations/en/${id}.md`).replace(/```[\s\S]*?```/g, '');
      expect(text, id).not.toMatch(/\d %|\d : \d/);
    }
    expect(JSON.stringify([RLE.en, PARITY.en])).not.toContain(' %');
    for (const make of [rleTask, parityTask])
      for (let n = 1; n <= 300; n++) {
        const s = make(n).solution;
        expect(typeof s === 'string' ? s : s.en, `Aufgabe ${n}`).not.toMatch(/\d %|\d : \d/);
      }
  });
});
