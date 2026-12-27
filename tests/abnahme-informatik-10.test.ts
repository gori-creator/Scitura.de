/**
 * Fachliche Endabnahme Informatik, Teil 10: je ein Test zu den behobenen Befunden
 * (huffman, vektorgrafik, abtasten, dateisystem, computer-aufbau).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { gapText } from '../src/simulations/informatik/abtasten/scene-quant';
import { withUnit } from '../src/simulations/informatik/abtasten/scene-sample';
import { STRINGS as SAMPLE } from '../src/simulations/informatik/abtasten/strings';
import * as sampleTasks from '../src/simulations/informatik/abtasten/tasks';
import { STRINGS as PC } from '../src/simulations/informatik/computer-aufbau/strings';
import * as pcTasks from '../src/simulations/informatik/computer-aufbau/tasks';
import { moveMessage, moveView } from '../src/simulations/informatik/dateisystem/scene-move';
import { STRINGS as FILES } from '../src/simulations/informatik/dateisystem/strings';
import * as fileTasks from '../src/simulations/informatik/dateisystem/tasks';
import { countSymbols } from '../src/simulations/informatik/huffman/huffman';
import { buildMessage } from '../src/simulations/informatik/huffman/scene-build';
import { STRINGS as HUFF } from '../src/simulations/informatik/huffman/strings';
import * as huffTasks from '../src/simulations/informatik/huffman/tasks';
import { FACTORS, nextCentre, windowAt } from '../src/simulations/informatik/vektorgrafik/scene-zoom';
import { STRINGS as VECTOR } from '../src/simulations/informatik/vektorgrafik/strings';
import * as vectorTasks from '../src/simulations/informatik/vektorgrafik/tasks';

const IDS = ['huffman', 'vektorgrafik', 'abtasten', 'dateisystem', 'computer-aufbau'] as const;
const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');
const md = (lang: string, id: string) => read(`content/simulations/${lang}/${id}.md`);
const sim = (id: string, file: string) => read(`simulations/informatik/${id}/${file}`);
const TASKS = { huffman: huffTasks, vektorgrafik: vectorTasks, abtasten: sampleTasks, dateisystem: fileTasks, 'computer-aufbau': pcTasks };
type Txt = string | { de: string; en: string };
const say = (t: Txt, l: 'de' | 'en') => (typeof t === 'string' ? t : t[l]);

describe('gemeinsam', () => {
  it('englische Texte: Prozent ohne Abstand, ÷ statt Doppelpunkt, britisch', () => {
    for (const s of [HUFF, VECTOR, SAMPLE, FILES, PC]) {
      const all = Object.values(s.en).join('\n');
      expect(all).not.toMatch(/\} %|\bgray\b|\b[Aa]nalog\b/);
    }
    for (const id of IDS) {
      expect(md('en', id), id).not.toMatch(/\d %|\d : \d|\byears? \d|\b[Aa]nalog\b/);
      for (let n = 1; n <= 300; n++) {
        const t = TASKS[id].makeTask(n);
        const en = [t.question, t.solution, ...(t.figure ?? []), ...(t.options ?? [])].map((x) => say(x, 'en')).join(' ');
        expect(en, `${id} ${n}`).not.toMatch(/\d %|\d : \d|\b[Aa]nalog\b|bild\.jpg|ssd/);
      }
    }
  });
  it('Aufgaben 1 bis 300: Antworten sind verschieden, die Musterlösung wird angenommen', () => {
    for (const id of IDS)
      for (let n = 1; n <= 300; n++) {
        const t = TASKS[id].makeTask(n);
        for (const l of ['de', 'en'] as const) if (t.options) expect(new Set(t.options.map((o) => say(o, l))).size, `${id} ${n}`).toBe(t.options.length);
        expect(TASKS[id].checkTask(t as never, String(t.options ? t.answer + 1 : t.answer)), `${id} ${n}`).toBe('ok');
      }
  });
});

describe('huffman', () => {
  it('verdeckt sperrt das Weitergehen und meldet das', () => {
    expect(sim('huffman', 'index.ts')).toMatch(/blocked = veiled\(\);\s*if \(blocked\) return;/);
    expect(HUFF.de.locked).toContain('Aufdecken');
    expect(HUFF.en.locked).toContain('Reveal');
  });
  it('zwei verschiedene Zeichen: Der Grund ist nicht die gleiche Verteilung', () => {
    const tv = { tr: (k: string, v = {}) => fill((HUFF.de as Record<string, string>)[k]!, v), lang: 'de', fmt: { num: String } };
    const counts = countSymbols('AAAAAB');
    expect(buildMessage(tv as never, { error: null, hidden: false, counts, code: new Map(), bits: 6, fixed: 6, mean: 1 } as never).text).toContain('Zwei verschiedene Zeichen brauchen immer 1 Bit');
  });
  it('Einzahl passt', () => {
    expect(fill(HUFF.de.perSymbol, { b: '1' })).toBe('1 Bit');
    expect(fill(HUFF.en.perSymbol, { b: '1' })).toBe('1 bit');
    expect(fill(HUFF.de.resWays, { b: 1, w: '1' })).toBe('1 Bit, 1 möglicher Text');
    expect(fill(HUFF.de.resWays, { b: 5, w: '3' })).toBe('5 Bits, 3 mögliche Texte');
  });
});

describe('vektorgrafik', () => {
  it('die Tastatur schiebt den Ausschnitt durch das ganze Bild und beginnt dann von vorn', () => {
    for (const f of FACTORS) {
      const seen: string[] = [];
      let c = 'gc';
      while (!seen.includes(c) && seen.length < 400) {
        seen.push(c);
        const [x, y] = [...c].map((d) => parseInt(d, 36)) as [number, number];
        const w = windowAt(x, y, f);
        expect(w.x >= 0 && w.y >= 0 && w.x + w.w <= 32 && w.y + w.h <= 24).toBe(true);
        c = nextCentre(w);
        expect(c).toMatch(/^[0-9a-w]{2}$/);
      }
      expect(seen.length, `Faktor ${f}`).toBeLessThan(400);
      if (f > 1) expect(seen.length).toBeGreaterThanOrEqual(f);
    }
  });
  it('Tastaturziele laufen nicht in das Zerlegen der Tippstelle', () => {
    const code = sim('vektorgrafik', 'index.ts');
    expect(code.indexOf("id === 'pixel'")).toBeGreaterThan(0);
    expect(code.indexOf("id === 'pixel'")).toBeLessThan(code.indexOf("id.startsWith('p')"));
    expect(code.indexOf("id === 'zoomA'")).toBeLessThan(code.indexOf("id.startsWith('z')"));
  });
  it('Art 8 wechselt genug, das Ergebnis ist ganz, 25 % zählt auch', () => {
    const seen = new Set<string>();
    for (let n = 8; n <= 300; n += vectorTasks.TASK_COUNT) {
      const t = vectorTasks.makeTask(n);
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(vectorTasks.checkTask(t, `${t.answer} %`)).toBe('ok');
      seen.add(t.question.de);
    }
    expect(seen.size).toBeGreaterThan(12);
  });
});

describe('abtasten', () => {
  const tv = (lang: 'de' | 'en') => ({ lang, tr: (k: string) => k, fmt: { num: (x: number, d = 2) => formatNumber(x, lang, { maximumFractionDigits: d } as never) } }) as never;
  it('Einheiten: Prozent im Englischen ohne Abstand, andere mit', () => {
    expect(withUnit(tv('en'), 'ton', 1)).toMatch(/\d%$/);
    expect(withUnit(tv('de'), 'ton', 1)).toMatch(/\d %$/);
    expect(withUnit(tv('en'), 'temp', 1)).toMatch(/\d °C$/);
    expect(gapText(tv('en'), 'ton', 28.57)).toMatch(/\d%$/);
  });
  it('kein deutsches „Bit“ am englischen Regler, Kartenwechsel wird gemeldet', () => {
    expect(sim('abtasten', 'index.ts')).not.toContain("unit: 'Bit'");
    expect(sim('abtasten', 'index.ts')).toMatch(/ctx\.set\(\{ di: Number\(id\.slice\(1\)\) \}\);\s*ctx\.announce\(message\(\)\)/);
  });
});

describe('dateisystem', () => {
  const tv = { tr: (k: string, v = {}) => fill((FILES.de as Record<string, string>)[k]!, v), lang: 'de' } as never;
  it('Umweg und falsche Pfadart: Das Ergebnis widerspricht der Meldung nicht', () => {
    expect(sim('dateisystem', 'index.ts')).toContain("state === 'long' ? 'resLong' : 'resOpen'");
    expect(fill(FILES.de.resLong, { n: 2 })).toBe('Am Ziel. Der kürzeste Pfad hat aber nur 2 Teile.');
    expect(fill(FILES.de.resKind, { k: 1 })).toContain('relativ');
    expect(fill(FILES.en.resKind, { k: 0 })).toContain('absolute');
  });
  it('kopiertes Dokument: Nur der Verweis der Kopie ist kaputt', () => {
    expect(moveMessage(tv, { ...moveView('v', 'm', true, true, 'de'), hidden: false }).text).toContain('Im Original stimmt er noch');
    expect(moveMessage(tv, { ...moveView('v', 'm', false, true, 'de'), hidden: false }).text).toContain('findet „hund.jpg“ nicht mehr');
  });
  it('Einzahl passt', () => {
    expect(fill(FILES.en.pUp, { u: 1, o: 'music' })).toContain('1 step with .. leads');
    expect(fill(FILES.en.pUp, { u: 2, o: 'music' })).toContain('2 steps with .. lead ');
  });
});

describe('computer-aufbau', () => {
  it('verdeckt ohne Bildtext, der die Rolle verrät', () => {
    expect(sim('computer-aufbau', 'scene-parts.ts')).toContain('wide && !s.hidden ? tr(`pic_');
  });
  it('Einzahl passt', () => {
    expect(fill(PC.de.pSwap, { n: 1 })).toContain('Es fehlt 1 GB');
    expect(fill(PC.de.pFits, { n: 1 })).toContain('1 GB ist noch frei');
    expect(fill(PC.en.pFits, { n: 1 })).toContain('1 GB is still free');
    expect(fill(PC.en.in_kasse, { x: 1 })).toBe('You buy 1 roll.');
  });
  it('Zahl mit Einheit wird angenommen, Text allein nicht', () => {
    const t = pcTasks.makeTask(7);
    expect(pcTasks.checkTask(t, `${t.answer} s`)).toBe('ok');
    expect(pcTasks.checkTask(t, 'GB')).toBe('invalid');
    const f = fileTasks.makeTask(1);
    expect(fileTasks.checkTask(f, `${f.answer} Dateien`)).toBe('ok');
  });
});
