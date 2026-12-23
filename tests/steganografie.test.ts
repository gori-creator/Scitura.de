/** Tests zur Simulation „Steganografie“: Verstecken und Auslesen müssen genau zusammenpassen. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { FILLS, filled, fillText, FOUND, foundPixels, LETTERS, LONG } from '../src/simulations/informatik/steganografie/data';
import {
  bitPlane,
  bits,
  caesar,
  capacity,
  charBits,
  cleanText,
  compress,
  decode,
  difference,
  embed,
  EVENTS,
  extract,
  IMAGE_IDS,
  LAST,
  letterAt,
  lowBits,
  MAX_K,
  MAX_TEXT,
  messageBits,
  outcome,
  picture,
  PIXELS,
  pixelsFor,
  readLines,
  setLow,
  smoothness,
  VALUES,
  WAYS,
} from '../src/simulations/informatik/steganografie/model';
import { PRESETS } from '../src/simulations/informatik/steganografie/presets';
import { compareMessage, compareState } from '../src/simulations/informatik/steganografie/scene-compare';
import { changedIn, charAt, hideMessage, hideState, pixelAt, roundTrip } from '../src/simulations/informatik/steganografie/scene-hide';
import { planeMessage, planeState, topSmooth } from '../src/simulations/informatik/steganografie/scene-plane';
import { readMessage, readState } from '../src/simulations/informatik/steganografie/scene-read';
import { readNow, textMessage, textState } from '../src/simulations/informatik/steganografie/scene-text';
import { STRINGS } from '../src/simulations/informatik/steganografie/strings';
import { BASIC, checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/steganografie/tasks';

const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (k: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[k]!, vars) });
const v = tv('de');
const LANGS = ['de', 'en'] as const;

describe('Bilder', () => {
  it('haben überall gültige Farbwerte und bleiben gleich', () => {
    for (const id of IMAGE_IDS) {
      const p = picture(id);
      expect(p).toHaveLength(VALUES);
      expect(p.every((x) => Number.isInteger(x) && x >= 0 && x <= 255)).toBe(true);
      expect(picture(id)).toBe(p);
    }
  });
});

describe('Zeichen und Bits', () => {
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(charBits('H')).toBe('01001000');
    expect(bits(173)).toBe('10101101');
    expect(setLow(173, '0')).toBe(172);
    expect(setLow(172, '1')).toBe(173);
    expect(setLow(173, '')).toBe(173);
    expect(capacity(VALUES, 1)).toBe(576);
    expect(pixelsFor(5, 1)).toBe(16);
  });
  it('lässt nur Zeichen zu, die in acht Bits passen', () => {
    expect(cleanText('Grüße!')).toBe('Grüße!');
    expect(cleanText('a€😀b\n')).toBe('a??b?');
    expect(cleanText('x'.repeat(99))).toHaveLength(MAX_TEXT);
    expect(cleanText(null)).toBe('');
  });
});

describe('Verstecken und Auslesen', () => {
  it('ergibt für jedes Bild und jede Bitzahl wieder dieselbe Nachricht', () => {
    for (const id of IMAGE_IDS)
      for (let k = 1; k <= MAX_K; k++)
        for (const s of ['', 'A', 'Hallo Mia', 'Grüße, ß & Ÿ'.replace('Ÿ', 'ÿ'), 'x'.repeat(MAX_TEXT)]) {
          const out = embed(picture(id), messageBits(s), k);
          expect(extract(out, k), `${id} ${k} ${s}`).toBe(s);
          const used = Math.ceil(messageBits(s).length / k);
          const d = difference(picture(id), out, used);
          expect(d.max).toBeLessThanOrEqual(2 ** k - 1);
          // Hinter der Nachricht bleibt alles gleich
          expect(out.slice(used)).toEqual(picture(id).slice(used));
        }
  });
  it('lässt fehlende Bits des letzten Farbwerts stehen', () => {
    expect(embed([0b10110111, 9], '10', 3)).toEqual([0b10110101, 9]);
  });
  it('ändert bei einer langen Nachricht etwa die Hälfte der Farbwerte', () => {
    const d = difference(picture('wiese'), filled('wiese', 'lang'), LONG * 8);
    expect(d.changed / d.used).toBeGreaterThan(0.4);
    expect(d.changed / d.used).toBeLessThan(0.6);
    expect(d.max).toBe(1);
  });
  it('findet ohne Endezeichen kein Ende', () => {
    expect(decode(charBits('A'))).toBeNull();
    expect(decode('')).toBeNull();
    expect(decode(messageBits('Ok'))).toBe('Ok');
  });
  it('verliert die Nachricht beim neuen Komprimieren', () => {
    for (const id of IMAGE_IDS) {
      const out = compress(embed(picture(id), messageBits('TREFFEN UM 5'), 1));
      expect(out.every((x) => x % 4 === 0 && x <= 255)).toBe(true);
      expect(extract(out, 1)).toBe('');
    }
  });
});

describe('Ansicht Verstecken', () => {
  it('meldet je Pixel die richtige Zahl geänderter Werte', () => {
    for (let px = 0; px < 40; px++) {
      const s = { ...hideState('Hallo Mia', 'strand', 1, px), hidden: false };
      const text = hideMessage(v, s).text;
      if (px >= s.used) expect(text).toContain('trägt keine Nachricht');
      else expect(text).toContain(['Nichts ändert sich', 'Ein Farbwert ändert sich', '2 Farbwerte', '3 Farbwerte'][changedIn(s)]!);
      expect(roundTrip(s)).toBe('Hallo Mia');
    }
  });
  it('ordnet Pixel dem richtigen Zeichen zu', () => {
    // Pixel 3 trägt Bits 7–9: das letzte von „H“ und die ersten zwei von „a“
    expect([0, 2, 3, 5].map((pixel) => charAt({ pixel, k: 1 }))).toEqual([0, 0, 1, 1]);
    expect(hideState('Hallo Mia', 'strand', 1, 0).used).toBe(27);
    expect(hideState('', 'strand', 1, 99999).pixel).toBe(PIXELS - 1);
  });
  it('warnt bei vielen Bits und verrät verdeckt nichts', () => {
    const s = hideState('Hallo', 'himmel', 6, 0);
    expect(hideMessage(v, { ...s, hidden: false })).toMatchObject({ tone: 'no' });
    expect(hideMessage(v, { ...s, hidden: false }).text).toContain('63');
    expect(hideMessage(v, { ...s, hidden: true }).text).toBe('Pixel 1: Welche Farbwerte entstehen? Setze die Bits ein, dann decke auf.');
  });
  it('findet das Pixel unter dem Finger, auch am Rand', () => {
    const r = { x: 10, y: 20, w: 480, h: 320 };
    expect(pixelAt(r, 10, 20)).toBe(0);
    expect(pixelAt(r, 25, 35)).toBe(49);
    expect(pixelAt(r, 490, 340)).toBe(PIXELS - 1);
    expect(pixelAt(r, -5, -5)).toBe(0);
  });
});

describe('Ansicht Auslesen', () => {
  it('liest alle gefundenen Bilder in beiden Sprachen', () => {
    for (const f of FOUND)
      for (const lang of LANGS) {
        const s = readState(f.id, 9999, lang);
        expect(s.text).toBe(f.message[lang]);
        expect(extract(foundPixels(f, lang), 1)).toBe(f.message[lang]);
        expect(s.total).toBeLessThanOrEqual(136);
        expect(lowBits(s.pixels, 1, s.total)).toBe(messageBits(f.message[lang]));
      }
  });
  it('erklärt Bit, Zeichen und Ende', () => {
    const msg = (id: string, n: number, hidden = false) => readMessage(v, { ...readState(id, n, 'de'), hidden }).text;
    expect(msg('a', 0)).toBe(STRINGS.de.rStart);
    expect(msg('a', 1)).toMatch(/^Pixel 1, Rot: \d+ endet auf 0\. Noch 7 bis zum Zeichen\.$/);
    expect(msg('a', 8)).toBe('01001000 = 72. Das ist der Code für „H“.');
    expect(msg('a', 999)).toContain('„HALLO“');
    expect(msg('d', 999)).toContain('verschlüsselt');
    expect(msg('a', 999, true)).not.toContain('HALLO');
  });
});

describe('Ansicht Bitebenen', () => {
  it('nimmt das richtige Bit des Grünwerts', () => {
    expect(bitPlane([0, 0b10000001, 0, 0, 0b01000000, 0], 1)).toEqual([1, 0]);
    expect(bitPlane([0, 0b10000001, 0, 0, 0b01000000, 0], 7)).toEqual([0, 1]);
    expect(bitPlane([0, 0b10000001, 0, 0, 0b01000000, 0], 8)).toEqual([1, 0]);
  });
  it('misst glatte und verrauschte Flächen', () => {
    expect(smoothness(new Array(PIXELS).fill(1))).toBe(1);
    // Die erste Bitebene ist glatter als die letzte
    expect(smoothness(planeState('wiese', 8, 'ohne').map)).toBeGreaterThan(smoothness(planeState('wiese', 1, 'ohne').map));
  });
  it('zeigt: Im glatten Himmel verrät sich die lange Nachricht, in der Wiese nicht', () => {
    const at = (im: 'himmel' | 'wiese', f: 'ohne' | 'lang') => topSmooth(planeState(im, 1, f));
    expect(at('himmel', 'ohne') - at('himmel', 'lang')).toBeGreaterThan(0.15);
    // In der Wiese ist der Unterschied viel kleiner
    expect(Math.abs(at('wiese', 'ohne') - at('wiese', 'lang')) * 2).toBeLessThan(at('himmel', 'ohne') - at('himmel', 'lang'));
    // Untere Hälfte bleibt unberührt
    expect(planeState('himmel', 1, 'lang').map.slice(PIXELS / 2)).toEqual(planeState('himmel', 1, 'ohne').map.slice(PIXELS / 2));
    expect(messageBits(fillText('lang'))).toHaveLength(VALUES / 2);
  });
  it('hat für jede Einstellung eine Meldung, verdeckt immer dieselbe', () => {
    const hidden = new Set<string>();
    for (const im of IMAGE_IDS)
      for (const f of FILLS)
        for (let n = 1; n <= 8; n++) {
          const s = planeState(im, n, f);
          expect(planeMessage(v, { ...s, hidden: false }).text.length).toBeGreaterThan(20);
          hidden.add(planeMessage(v, { ...s, hidden: true }).text);
        }
    expect(hidden.size).toBe(1);
    // Die kurze Nachricht bleibt in der ersten Zeile
    expect(pixelsFor(fillText('kurz').length, 1)).toBeLessThanOrEqual(48);
  });
});

describe('Vergleich', () => {
  const run = (w: (typeof WAYS)[number], e: (typeof EVENTS)[number]) => {
    const q = outcome('TREFFEN UM 5', w, e, picture('strand'));
    return [q.noticed, q.readable, q.received];
  };
  it('verschiebt mit Caesar hin und zurück', () => {
    expect(caesar('TREFFEN UM 5', 3)).toBe('WUHIIHQ XP 5');
    expect(caesar(caesar('XYZ', 3), -3)).toBe('XYZ');
  });
  it('ergibt für jede Kombination das Richtige', () => {
    const T = 'TREFFEN UM 5';
    for (const e of EVENTS) {
      expect(run('offen', e)).toEqual([true, true, T]);
      expect(run('krypt', e)).toEqual([true, false, T]);
    }
    expect(run('steg', 'blick')).toEqual([false, false, T]);
    expect(run('steg', 'sucht')).toEqual([true, true, T]);
    expect(run('steg', 'komprimiert')).toEqual([false, false, null]);
    expect(run('beides', 'blick')).toEqual([false, false, T]);
    expect(run('beides', 'sucht')).toEqual([true, false, T]);
    expect(run('beides', 'komprimiert')).toEqual([false, false, null]);
  });
  it('meldet passend', () => {
    const msg = (w: (typeof WAYS)[number], e: (typeof EVENTS)[number], hidden = false) => compareMessage(v, { ...compareState(w, e, 'de'), hidden }).text;
    expect(msg('steg', 'komprimiert')).toBe(STRINGS.de.cLost);
    expect(msg('steg', 'sucht')).toBe(STRINGS.de.cFoundPlain);
    expect(msg('beides', 'sucht')).toBe(STRINGS.de.cFoundSecret);
    expect(msg('steg', 'blick')).toBe(STRINGS.de.cUnnoticed);
    expect(msg('offen', 'blick', true)).toBe(STRINGS.de.cAsk);
  });
});

describe('Botschaft im Text', () => {
  it('steckt in jedem Brief nur mit der richtigen Regel', () => {
    for (const l of LETTERS)
      for (const lang of LANGS)
        for (let n = 1; n <= LAST; n++) {
          const word = readLines(l[lang], n);
          if (n === l.at) expect(word).toBe(l.word[lang]);
          else expect(word).not.toBe(l.word[lang]);
          const s = textState(l.id, n, false);
          expect(readNow({ lang }, s)).toBe(word);
          expect(textMessage(tv(lang), s).tone).toBe(n === l.at ? 'ok' : 'info');
        }
  });
  it('zählt nur Buchstaben', () => {
    expect(letterAt('5 Äpfel!', 1)).toEqual({ char: 'Ä', index: 2 });
    expect(letterAt('Ende.', LAST)).toEqual({ char: 'e', index: 3 });
    expect(letterAt('123', 1)).toBeNull();
    expect(textMessage(v, textState('x', 1, true)).text).toBe(STRINGS.de.tAsk);
  });
});

describe('Texte, Beispiele und Aufgaben', () => {
  it('hat alle Texte in beiden Sprachen und gültige Beispiele', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('sind lösbar, eindeutig und in beiden Sprachen vorhanden', () => {
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const s of [t.question, t.solution]) {
        expect(s.de.length).toBeGreaterThan(5);
        expect(s.de + s.en).not.toMatch(/undefined|NaN/);
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer) && t.answer >= 0, `Aufgabe ${n}: ${t.answer}`).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(makeTask(n)).toEqual(t);
    }
  });
  it('haben nachgerechnete Lösungen', () => {
    const at = (k: number, kind: number) => makeTask(k * TASK_COUNT + kind);
    const line = (l: unknown) => (l as { de: string }).de;
    for (let k = 0; k < 40; k++) {
      const note = at(k, 1);
      for (const lang of LANGS) expect(readLines(note.figure!.map((l) => (l as { de: string; en: string })[lang]).filter(Boolean), 1)).toBe(note.options![note.answer]![lang]);
      const ex = at(k, 7);
      const values = ex.figure!.flatMap((l) => line(l).trim().split(/\s+/).map(Number));
      expect(line(ex.options![ex.answer])).toBe(String.fromCharCode(parseInt(lowBits(values, 1, 8), 2)));
      const ch = at(k, 12);
      const cover = ch.figure!.slice(0, 2).flatMap((l) => line(l).split(/\s+/).map(Number));
      const want = line(ch.figure![2]).slice(5);
      expect(ch.answer).toBe(cover.filter((x, i) => String(x % 2) !== want[i]).length);
    }
  });
});
