/**
 * Tests der Simulation „XOR und One-Time-Pad“ (src/simulations/informatik/one-time-pad):
 * XOR gegen eine Referenz, Ver- und Entschlüsseln, Schlüssel zu Geheimtext und
 * Klartext, c₁ ⊕ c₂ = p₁ ⊕ p₂, Bitkippen, Crib, Bilder, Aufgaben, Beispiele,
 * Texte, Bilderliste und kaputte Links.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize, type ParamDef } from '../src/sim-core';
import sim from '../src/simulations/informatik/one-time-pad';
import {
  agreement,
  bitText,
  bitsToByte,
  byteBits,
  bytesOf,
  CANDIDATES,
  CAND_LENGTH,
  charOf,
  clampPos,
  cleanCrib,
  cribAt,
  cribTexts,
  flipBit,
  grouped,
  keyBytes,
  keyCount,
  keyFor,
  lastPos,
  looksLikeText,
  motif,
  MOTIFS,
  noise,
  pad,
  parseByte,
  PIC_H,
  PIC_W,
  pictures,
  readablePositions,
  reuse,
  SAMPLE_CRIB,
  SAMPLE_PAIR,
  secretCipher,
  textOf,
  toAscii,
  xorBit,
  xorBytes,
  xorPixels,
} from '../src/simulations/informatik/one-time-pad/model';
import { addRows, xorMessage } from '../src/simulations/informatik/one-time-pad/scene-xor';
import { bytesText, candidates, chosen, ownCandidate, VOLUMES, type SafeState } from '../src/simulations/informatik/one-time-pad/scene-safe';
import { padMessage } from '../src/simulations/informatik/one-time-pad/scene-pad';
import { cribMessage, cribResult, type CribState } from '../src/simulations/informatik/one-time-pad/scene-crib';
import { STRINGS } from '../src/simulations/informatik/one-time-pad/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/one-time-pad/tasks';
import { IMAGES } from '../src/simulations/informatik/one-time-pad/tiles';
import { fill } from '../src/sim-core/info';

const tr = (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS.de[key as keyof typeof STRINGS.de], vars);

describe('XOR', () => {
  it('stimmt für alle vier Fälle mit der Wertetafel überein', () => {
    expect([xorBit(0, 0), xorBit(0, 1), xorBit(1, 0), xorBit(1, 1)]).toEqual([0, 1, 1, 0]);
  });
  it('stimmt für alle Byte-Paare mit einer unabhängigen bitweisen Referenz überein', () => {
    const ref = (a: number, b: number) => bitsToByte(byteBits(a).map((x, i) => (x + byteBits(b)[i]!) % 2));
    for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) expect(xorBytes([a], [b])[0]).toBe(ref(a, b));
  });
  it('Zweimal XOR mit demselben Schlüssel gibt den Klartext zurück', () => {
    for (let p = 0; p < 256; p++) for (let k = 0; k < 256; k += 7) expect(xorBytes(xorBytes([p], [k]), [k])[0]).toBe(p);
  });
  it('Prüfwerte von Hand', () => {
    expect(xorBytes([0b01000001], [0b00100111])[0]).toBe(102);
    expect(charOf(102)).toBe('f');
    expect(bitText(65)).toBe('0100 0001');
    expect(byteBits(128)).toEqual([1, 0, 0, 0, 0, 0, 0, 0]);
  });
  it('XOR ist nicht Addition: Übertrag und Summe', () => {
    const r = addRows(0b01101101, 0b01001011);
    expect(r.total).toBe(109 + 75);
    expect(bitsToByte(r.sum)).toBe((109 + 75) % 256);
    expect(bitsToByte(r.sum)).not.toBe(109 ^ 75);
    for (let a = 0; a < 256; a += 5) for (let b = 0; b < 256; b += 11) expect(bitsToByte(addRows(a, b).sum)).toBe((a + b) % 256);
  });
  it('Meldungen nennen gleiche und verschiedene Bits', () => {
    const base = { a: 0b01000001, b: 0b00100111, step: 3, add: false, hidden: false };
    expect(xorMessage({ tr }, { ...base, sel: 7 })).toContain('gleich');
    expect(xorMessage({ tr }, { ...base, sel: 6 })).toContain('verschieden');
    expect(xorMessage({ tr }, { ...base, sel: 0, hidden: true })).toContain('verdeckt');
  });
  it('liest Bits aus Links und fängt Unsinn ab', () => {
    expect(parseByte('0100 0001', 9)).toBe(65);
    expect(parseByte('1', 9)).toBe(1);
    for (const bad of ['', '2', '111111111', '-1', 'abc', '1e3']) expect(parseByte(bad, 9)).toBe(9);
  });
});

describe('Text und Schlüssel', () => {
  it('macht aus Eingaben druckbares ASCII', () => {
    expect(toAscii('Grüße', 20)).toBe('Gruesse');
    expect(toAscii('5 €', 20)).toBe('5 EUR');
    expect(toAscii('A\nB\u0001😀C', 20)).toBe('ABC');
    expect(toAscii('ABCDEFGHIJKLMNOP', 12)).toHaveLength(12);
  });
  it('Schlüssel sind reproduzierbar, je Startwert verschieden und Bytes', () => {
    expect(keyBytes(20, 7)).toEqual(keyBytes(20, 7));
    expect(keyBytes(20, 7)).not.toEqual(keyBytes(20, 8));
    expect(keyBytes(20, 7, 1)).not.toEqual(keyBytes(20, 7, 2));
    for (const b of keyBytes(500, 3)) expect(b >= 0 && b < 256 && Number.isInteger(b)).toBe(true);
    expect(keyBytes(4, Number.NaN)).toEqual(keyBytes(4, 1));
    expect(keyBytes(4, 5000)).toEqual(keyBytes(4, 999));
  });
  it('Schlüsselbits sind grob gleichverteilt', () => {
    const ones = keyBytes(2000, 7).reduce((s, b) => s + byteBits(b).filter(Boolean).length, 0);
    expect(ones / 16000).toBeGreaterThan(0.47);
    expect(ones / 16000).toBeLessThan(0.53);
  });
  it('Entschlüsseln nach Verschlüsseln gibt immer den Klartext', () => {
    for (const t of ['A', 'TREFF UM 8', 'Hallo, Welt!', 'x~{}|']) for (const seed of [1, 7, 12, 999]) expect(textOf(pad(t, seed).decrypted)).toBe(textOf(bytesOf(t)));
  });
  it('Der Schlüssel ist so lang wie die Nachricht', () => {
    const p = pad('TREFF UM 8', 7);
    expect(p.key).toHaveLength(p.plain.length);
    expect(p.cipher).toHaveLength(p.plain.length);
  });
});

describe('Bitkippen', () => {
  it('kippt im Klartext genau dasselbe Bit', () => {
    const t = 'ZAHL 100';
    for (let bit = 1; bit <= t.length * 8; bit++) {
      const p = pad(t, 5, bit);
      const diff = p.decrypted.map((b, i) => b ^ p.plain[i]!);
      const changed = diff.flatMap((d, i) => byteBits(d).flatMap((v, k) => (v ? [i * 8 + k + 1] : [])));
      expect(changed).toEqual([bit]);
    }
  });
  it('macht im Beispiel aus EUR 100 eine EUR 900 ohne Schlüssel', () => {
    const p = pad('EUR 100', 12, 37);
    expect(textOf(p.decrypted)).toBe(textOf(bytesOf('EUR 900')));
    expect(padMessage({ tr }, { p, seed: 12, dir: 'ent', sel: 4, pos: 7, hidden: false })).toContain('„1“ wurde „9“');
  });
  it('lässt 0 und ungültige Nummern unverändert', () => {
    const bytes = [1, 2, 3];
    for (const i of [0, -1, 25, Number.NaN]) expect(flipBit(bytes, i)).toEqual(bytes);
    expect(pad('AB', 3, 99).flipped).toBe(0);
  });
});

describe('Jede Nachricht passt', () => {
  it('alle Beispielnachrichten haben genau 10 Zeichen und sind druckbar', () => {
    for (const lang of ['de', 'en'] as const) {
      for (const m of CANDIDATES[lang]) {
        expect(m, m).toHaveLength(CAND_LENGTH);
        expect(toAscii(m, 20)).toBe(m);
      }
      expect(new Set(CANDIDATES[lang]).size).toBe(CANDIDATES[lang].length);
    }
  });
  it('zu jedem Paar aus Geheimtext und Klartext liefert der gezeigte Schlüssel wieder den Geheimtext', () => {
    for (const lang of ['de', 'en'] as const)
      for (const seed of [1, 7, 500])
        for (let ca = 1; ca <= CANDIDATES[lang].length; ca++) {
          const s: SafeState = { topic: 'alle', ca, own: '', seed, bd: 'zufall', vl: 'sms', hidden: false, lang };
          const c = chosen(s);
          expect(c.cipher).toEqual(secretCipher(lang, seed));
          expect(xorBytes(bytesOf(c.text), c.key)).toEqual(c.cipher);
          expect(keyFor(c.cipher, bytesOf(c.text))).toEqual(c.key);
        }
  });
  it('die wirkliche Nachricht ist die erste, ihr Schlüssel ist der Zufallsschlüssel', () => {
    expect(keyFor(secretCipher('de', 7), bytesOf(CANDIDATES.de[0]!))).toEqual(keyBytes(10, 7));
  });
  it('eigene Nachricht nur mit genau 10 Zeichen', () => {
    expect(ownCandidate('LAUF SOFOR')).toBe('LAUF SOFOR');
    expect(ownCandidate('zu kurz')).toBeNull();
    expect(ownCandidate('viel zu lang fuer das')).toBeNull();
    expect(candidates({ own: 'LAUF SOFOR', lang: 'de' })).toHaveLength(7);
    expect(candidates({ own: '', lang: 'de' })).toHaveLength(6);
    expect(chosen({ topic: 'alle', ca: 7, own: '', seed: 7, bd: 'zufall', vl: 'sms', hidden: false, lang: 'de' }).index).toBe(5);
  });
  it('Zahl der Schlüssel: 2^(8n)', () => {
    expect(keyCount(10)).toBe(1208925819614629174706176n);
    expect(grouped(keyCount(10))).toBe('1\u202f208\u202f925\u202f819\u202f614\u202f629\u202f174\u202f706\u202f176');
    expect(keyCount(1)).toBe(256n);
  });
  it('Schlüsselmenge für die Verteilung', () => {
    const num = (x: number) => String(x);
    expect(bytesText(VOLUMES.sms, num)).toBe('160 B');
    expect(bytesText(VOLUMES.foto, num)).toBe('3 MB');
    expect(bytesText(VOLUMES.film, num)).toBe('4 GB');
  });
});

describe('Schlüssel zweimal', () => {
  it('c1 XOR c2 = p1 XOR p2 für viele Paare', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = reuse('DER HUND BELLT', 'ICH KOMME BALD', seed);
      expect(r.x).toEqual(xorBytes(r.p1, r.p2));
    }
  });
  it('rechnet nur über die gemeinsame Länge', () => {
    expect(reuse('ABC', 'ABCDEF', 2).x).toEqual([0, 0, 0]);
  });
  it('das Wort an der richtigen Stelle liefert den anderen Klartext', () => {
    for (const lang of ['de', 'en'] as const) {
      const [t1, t2] = cribTexts('', '', lang);
      const r = reuse(t1, t2, 7);
      for (let pos = 1; pos + 3 <= r.x.length; pos++) {
        const crib = t1.slice(pos - 1, pos + 3);
        expect(cribAt(r.x, crib, pos).map((n) => String.fromCharCode(n)).join('')).toBe(t2.slice(pos - 1, pos + 3));
      }
    }
  });
  it('die Beispielwörter passen an Stelle 1 und ergeben lesbaren Text', () => {
    for (const lang of ['de', 'en'] as const) {
      const [t1, t2] = SAMPLE_PAIR[lang];
      const crib = SAMPLE_CRIB[lang];
      expect(t1.startsWith(crib)).toBe(true);
      const r = reuse(...cribTexts('', '', lang), 7);
      expect(readablePositions(r.x, crib)).toContain(1);
      expect(cribAt(r.x, crib, 1).map((n) => String.fromCharCode(n)).join('')).toBe(t2.slice(0, 4));
    }
  });
  it('bereinigt Eingaben und begrenzt Stellen', () => {
    expect(cribTexts('hallo 123!', '', 'de')).toEqual(['HALLO ', SAMPLE_PAIR.de[1]]);
    expect(cribTexts('  ', '??', 'en')).toEqual([...SAMPLE_PAIR.en]);
    expect(cribTexts('ABCDEFGHIJKLMNOPQRS', 'x', 'de')[0]).toHaveLength(14);
    expect(cleanCrib('', 'de')).toBe('DER ');
    expect(cleanCrib('und!', 'de')).toBe('UND');
    expect(cleanCrib('abcdefghijkl', 'en')).toHaveLength(8);
    const x = new Array(14).fill(0);
    expect(lastPos(x, 'DER ')).toBe(11);
    expect(clampPos(99, x, 'DER ')).toBe(11);
    expect(clampPos(-4, x, 'DER ')).toBe(1);
    expect(clampPos(Number.NaN, x, 'DER ')).toBe(1);
    expect(looksLikeText([65, 32, 90])).toBe(true);
    expect(looksLikeText([65, 3])).toBe(false);
    expect(looksLikeText([])).toBe(false);
  });
  it('Meldung und Ergebnis zur Stelle', () => {
    const [t1, t2] = cribTexts('', '', 'de');
    const s: CribState = { art: 'zwei', texts: [t1, t2], data: reuse(t1, t2, 7), crib: 'DER ', pos: 1, show: false, hidden: false };
    expect(cribResult(s)).toBe('ICH ');
    expect(cribMessage({ tr }, s)).toContain('lesbar');
    expect(cribMessage({ tr }, { ...s, pos: 2 })).toContain('keinen Sinn');
    expect(cribMessage({ tr }, { ...s, hidden: true })).toContain('verdeckt');
  });
});

describe('Bilder', () => {
  it('Motive füllen das Raster, sind nicht leer und nicht alle gleich', () => {
    const seen = new Set<string>();
    for (const id of MOTIFS) {
      const m = motif(id);
      expect(m).toHaveLength(PIC_W * PIC_H);
      const dark = m.filter(Boolean).length;
      expect(dark, id).toBeGreaterThan(40);
      expect(dark, id).toBeLessThan(m.length / 2);
      seen.add(m.join(''));
    }
    expect(seen.size).toBe(MOTIFS.length);
  });
  it('gleicher Schlüssel: Geheim1 XOR Geheim2 = Bild1 XOR Bild2', () => {
    for (const seed of [1, 7, 99]) {
      const q = pictures('herz', 'haus', seed, true);
      expect(q.mix).toEqual(xorPixels(q.p1, q.p2));
    }
  });
  it('neuer Schlüssel: Das Ergebnis sieht nach Zufall aus', () => {
    const q = pictures('herz', 'haus', 7, false);
    expect(agreement(q.mix, xorPixels(q.p1, q.p2))).toBeLessThan(0.6);
    expect(agreement(q.mix, xorPixels(q.p1, q.p2))).toBeGreaterThan(0.4);
  });
  it('Entschlüsseln gibt das Bild zurück', () => {
    const q = pictures('stern', 'fisch', 3, false);
    expect(xorPixels(q.c1, q.k1)).toEqual(q.p1);
    expect(xorPixels(q.c2, q.k2)).toEqual(q.p2);
    expect(noise(3, 1)).toEqual(q.k1);
  });
});

describe('Aufgaben', () => {
  it('12 Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= 12; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(n);
      expect(t.level).toBe(n <= 6 ? 'basic' : 'advanced');
      expect(makeTask(n)).toEqual(t);
    }
  });
  it('Nummern 1 bis 999: genau eine richtige Antwort, keine doppelten, Lösung wird angenommen', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.question.de.length, `${n}`).toBeGreaterThan(10);
      expect(t.question.en.length, `${n}`).toBeGreaterThan(10);
      expect(t.solution.de.length, `${n}`).toBeGreaterThan(5);
      if (t.options) {
        expect(t.options, `${n}`).toHaveLength(4);
        expect(new Set(t.options.map((o) => o.de)).size, `${n}`).toBe(4);
        expect(checkTask(t, String(t.answer + 1)), `${n}`).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % 4) + 1)), `${n}`).toBe('wrong');
      } else {
        expect(checkTask(t, String(t.answer)), `${n}`).toBe('ok');
        expect(checkTask(t, String(t.answer + 1)), `${n}`).toBe('wrong');
        expect(t.solution.de, `${n}`).toContain(String(t.answer));
        expect(t.solution.en, `${n}`).toContain(String(t.answer));
      }
    }
  });
  it('rechnet Lösungen aus dem Fragetext unabhängig nach', () => {
    const bits = (s: string) => [...s.matchAll(/(\d{4}) (\d{4})/g)].map((m) => parseInt(m[1]! + m[2]!, 2));
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      const q = t.question.de;
      const right = t.options ? t.options[t.answer]!.de : String(t.answer);
      if (t.kind === 1) {
        const [a, b] = [...q.matchAll(/\b[01]{4}\b/g)].map((m) => parseInt(m[0], 2));
        expect(parseInt(right, 2)).toBe(a! ^ b!);
      } else if (t.kind === 2) {
        const [p, k] = bits(q);
        expect(bits(right)[0]).toBe(p! ^ k!);
      } else if (t.kind === 3) {
        const [c, k] = bits(q);
        expect(right.charCodeAt(0)).toBe(c! ^ k!);
      } else if (t.kind === 5) {
        const [p, k] = bits(q);
        expect(Number(right)).toBe(p! ^ k!);
      } else if (t.kind === 8) {
        const digit = Number(/Ziffer (\d)/.exec(q)![1]);
        const value = Number(/Wert (\d)/.exec(q)![1]);
        expect(right.charCodeAt(0)).toBe((48 + digit) ^ value);
      } else if (t.kind === 9) {
        const [c1, c2] = bits(q);
        expect(bits(right)[0]).toBe(c1! ^ c2!);
      } else if (t.kind === 7) {
        const hexes = /ist ([0-9A-F]{2}) ([0-9A-F]{2})/.exec(q)!;
        const word = /daraus „(..)“/.exec(q)![1]!;
        const k = right.split(' ').map((h) => parseInt(h, 16));
        expect(String.fromCharCode(...[1, 2].map((i) => parseInt(hexes[i]!, 16) ^ k[i - 1]!))).toBe(word);
      } else if (t.kind === 10) {
        const h = /= ([0-9A-F]{2}) ([0-9A-F]{2})/.exec(q)!;
        const crib = /dort „(..)“/.exec(q)![1]!;
        expect(right).toBe(String.fromCharCode(...[0, 1].map((i) => parseInt(h[i + 1]!, 16) ^ crib.charCodeAt(i))));
      } else if (t.kind === 11) {
        expect(Number(right)).toBe(8 * Number(/hat (\d+) Zeichen/.exec(q)![1]));
      } else if (t.kind === 12) {
        const [a, b, c] = [/gehen (\d+) Nachr/, /je (\d+) Zeichen/, /für (\d+) Tage/].map((r) => Number(r.exec(q)![1]));
        expect(Number(right)).toBe(a! * b! * c!);
      }
    }
  });
  it('ungültige Eingaben zählen nicht', () => {
    const t = makeTask(1);
    for (const bad of ['', 'abc', '0', '5', '-1', '1e3', '1234567890']) expect(checkTask(t, bad)).toBe('invalid');
    const z = makeTask(12);
    expect(checkTask(z, String(z.answer).replace(/(\d)(?=(\d{3})+$)/g, '$1 '))).toBe('ok');
  });
  it('kaputte Aufgabennummern ergeben eine gültige Aufgabe', () => {
    for (const n of [0, -5, Number.NaN, Number.POSITIVE_INFINITY, 1.4]) expect(makeTask(n).kind).toBeGreaterThanOrEqual(1);
  });
});

describe('Beispiele, Texte, Bilder', () => {
  const params = sim.params as readonly ParamDef[];
  it('alle Beispiele sind gültige, sichtbare Werte', () => {
    for (const preset of sim.presets!) {
      const values = preset.values as Record<string, unknown>;
      for (const [k, v] of Object.entries(values)) {
        const def = params.find((p) => p.key === k);
        expect(def, `${preset.id}.${k}`).toBeDefined();
        expect(sanitize(def!, v), `${preset.id}.${k}`).toEqual(v);
      }
    }
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    expect(new Set(sim.presets!.map((q) => q.id)).size).toBe(sim.presets!.length);
  });
  it('Beispiele zeigen, was ihr Name verspricht', () => {
    const v = (id: string) => sim.presets!.find((q) => q.id === id)!.values as Record<string, unknown>;
    expect(v('uebertrag').ad).toBe(true);
    expect(textOf(pad(String(v('faelschen').t), Number(v('faelschen').sd), Number(v('faelschen').fl)).decrypted)).toBe('EUR␣900');
    expect(v('zweimal').sk).toBe(true);
    expect(v('neuerschluessel').sk).toBe(false);
    expect(v('wiederholt').art).toBe('wdh');
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const holes = (s: string) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const [k, de] of Object.entries(STRINGS.de)) expect(holes(STRINGS.en[k as keyof typeof STRINGS.en]), k).toEqual(holes(de));
  });
  it('jedes Bild steht in docs/BILDER.md und in der Wunschliste oder kommt aus einer anderen Simulation', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      const path = `src/assets/sims/one-time-pad/${file}`;
      expect(doc, file).toContain(path);
      if (!existsSync(path)) expect(wish, file).toContain(file);
    }
  });
  it('kaputte Linkwerte werden abgefangen', () => {
    const broken: Record<string, unknown> = { fl: -5, sd: 99999, po: -1, qn: 5000, ca: 40, mode: 'quatsch', m1: 'x' };
    const v: Record<string, unknown> = { ...defaultValues(params) };
    for (const [k, x] of Object.entries(broken)) v[k] = sanitize(params.find((p) => p.key === k)!, x);
    expect(v.fl).toBeGreaterThanOrEqual(0);
    expect(v.sd).toBeLessThanOrEqual(999);
    expect(v.po).toBeGreaterThanOrEqual(1);
    expect(v.qn).toBeLessThanOrEqual(999);
    expect(v.ca).toBeLessThanOrEqual(7);
    expect(v.mode).toBe('xor');
    expect(v.m1).toBe('herz');
  });
});
