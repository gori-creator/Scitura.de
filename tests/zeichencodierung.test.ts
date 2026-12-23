import { describe, expect, it } from 'vitest';
import { fill, type Txt } from '../src/sim-core/info';
import {
  bits,
  charOf,
  encodePoint,
  encodeText,
  fromField,
  hex,
  kindOf,
  points,
  readBytes,
  readUtf8,
  REPLACEMENT,
  replaceAt,
  sizeOf,
  splitByte,
  toField,
  unicodeName,
  utf16,
  utf8,
  utf8Length,
  visible,
} from '../src/simulations/informatik/zeichencodierung/code';
import { PRESETS } from '../src/simulations/informatik/zeichencodierung/presets';
import { asciiMessage, asciiView } from '../src/simulations/informatik/zeichencodierung/scene-ascii';
import { selfMessage, selfView, wrongBits } from '../src/simulations/informatik/zeichencodierung/scene-self';
import { cutBits, cutRight, streamMessage, streamText, streamView } from '../src/simulations/informatik/zeichencodierung/scene-stream';
import { byteList, glyphs, unicodeMessage, unicodeView } from '../src/simulations/informatik/zeichencodierung/scene-unicode';
import { missing, readText, same, wrongMessage, wrongView } from '../src/simulations/informatik/zeichencodierung/scene-wrong';
import { STRINGS } from '../src/simulations/informatik/zeichencodierung/strings';
import { checkTask, makeTask, TASK_COUNT, type Task } from '../src/simulations/informatik/zeichencodierung/tasks';
import { choices, ownWord, SAMPLES, WORDS } from '../src/simulations/informatik/zeichencodierung/words';

const tv = (lang: 'de' | 'en') => ({
  lang,
  tr: (k: string, v: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[k] ?? `??${k}`, v),
  fmt: { num: String } as never,
});
const de = tv('de');
const open = { hidden: false };
/** Zeichen quer durch Unicode, an den Grenzen der Bytezahlen dicht. */
const probe: number[] = [];
for (const edge of [0, 0x7f, 0x7ff, 0xffff, 0x10000, 0x10ffff]) for (let d = -40; d <= 40; d++) probe.push(edge + d);
for (let cp = 0; cp <= 0x10ffff; cp += 997) probe.push(cp);
const cps = [...new Set(probe)].filter((c) => c >= 0 && c <= 0x10ffff && !(c >= 0xd800 && c < 0xe000));

describe('Codieren und Decodieren', () => {
  it('stimmt in UTF-8 mit TextEncoder überein', () => {
    const enc = new TextEncoder();
    for (const cp of cps) {
      expect(utf8(cp), unicodeName(cp)).toEqual([...enc.encode(charOf(cp))]);
      expect(utf8Length(cp)).toBe(utf8(cp).length);
    }
  });
  it('liest alles zurück, was geschrieben wurde', () => {
    for (const cp of cps) expect(readUtf8(utf8(cp))).toEqual([{ cp, from: 0, length: utf8(cp).length }]);
    const s = 'Käse 5 € 😀 中я';
    expect(
      readUtf8(encodeText(s, 'utf8').flat())
        .map((p) => charOf(p.cp))
        .join(''),
    ).toBe(s);
  });
  it('setzt Ersatzzeichen wie TextDecoder, auch bei zufälligen Bytes', () => {
    const dec = new TextDecoder('utf-8', { ignoreBOM: true });
    let seed = 7;
    const next = () => (seed = (seed * 48271) % 2147483647);
    const lead = [0x41, 0xc0, 0xc3, 0xe0, 0xe2, 0xed, 0xf0, 0xf1, 0xf4, 0xf5, 0x80, 0x9f, 0xa0, 0xbf, 0x8f, 0x90, 0xff];
    for (let k = 0; k < 3000; k++) {
      const bytes = Array.from({ length: 1 + (next() % 7) }, () => lead[next() % lead.length]!);
      const got = readUtf8(bytes);
      expect(got.map((p) => charOf(p.cp)).join(''), bytes.map((b) => hex(b)).join(' ')).toBe(dec.decode(Uint8Array.from(bytes)));
      // Jedes Byte gehört zu genau einem Zeichen
      expect(got.reduce((n, p) => n + p.length, 0)).toBe(bytes.length);
    }
  });
  it('codiert UTF-16 mit Ersatzpaaren wie JavaScript', () => {
    for (const cp of cps) {
      const c = charOf(cp);
      const want = Array.from({ length: c.length }, (_, i) => [c.charCodeAt(i) >> 8, c.charCodeAt(i) & 255]).flat();
      expect(utf16(cp)).toEqual(want);
    }
  });
  it('kennt die Prüfwerte aus dem Steckbrief', () => {
    const h = (c: string, e: Parameters<typeof encodePoint>[1]) =>
      encodePoint(c.codePointAt(0)!, e)
        ?.map((b) => hex(b))
        .join(' ') ?? null;
    expect(bits(65)).toBe('01000001');
    expect([...'Aa0 '].map((c) => c.charCodeAt(0))).toEqual([65, 97, 48, 32]);
    expect([h('ä', 'utf8'), h('ä', 'latin1'), h('ä', 'ascii')]).toEqual(['C3 A4', 'E4', null]);
    expect([h('€', 'utf8'), h('€', 'latin1'), h('€', 'utf16')]).toEqual(['E2 82 AC', null, '20 AC']);
    expect([h('😀', 'utf8'), h('😀', 'utf16'), h('😀', 'utf32')]).toEqual(['F0 9F 98 80', 'D8 3D DE 00', '00 01 F6 00']);
    expect(unicodeName(0xe4)).toBe('U+00E4');
    expect(unicodeName(0x1f600)).toBe('U+1F600');
  });
  it('zählt die Größe eines Textes', () => {
    expect([sizeOf('Käse', 'ascii'), sizeOf('Käse', 'latin1'), sizeOf('Käse', 'utf8'), sizeOf('Käse', 'utf16'), sizeOf('Käse', 'utf32')]).toEqual([null, 4, 5, 8, 16]);
    expect(sizeOf('', 'utf8')).toBe(0);
  });
  it('teilt Bytes in Kennung und Nutzbits', () => {
    for (const cp of cps) {
      const b = utf8(cp);
      const parts = b.map((x, i) => splitByte(x, i, b.length));
      expect(parseInt(parts.map((p) => p.data).join(''), 2)).toBe(cp);
      expect(parts.map((p) => p.mark)).toEqual([['0'], ['110', '10'], ['1110', '10', '10'], ['11110', '10', '10', '10']][b.length - 1]);
    }
  });
  it('zeigt Steuerzeichen, Leerzeichen und unsichtbare Zeichen', () => {
    expect([32, 10, 1, 31, 127, 0x9f, 0x200d, 0x308, 65].map(visible)).toEqual(['␣', 'LF', 'SOH', 'US', 'DEL', '□', 'ZWJ', '◌\u0308', 'A']);
    expect([10, 32, 55, 65, 122, 33].map(kindOf)).toEqual(['control', 'space', 'digit', 'upper', 'lower', 'sign']);
  });
  it('bringt Steuerzeichen durch das Textfeld', () => {
    for (let cp = 0; cp < 128; cp++) {
      expect(fromField(toField(cp))).toBe(cp);
      expect(/[\u0000-\u001f\u007f]/.test(charOf(toField(cp)))).toBe(false);
    }
    expect(replaceAt('a😀c', 1, 98)).toBe('abc');
  });
});

describe('ASCII und Bitstrom', () => {
  const ascii = (s: string, at = 0, page = '') => ({ ...asciiView(s, at, page), ...open });
  it('wählt Zeichen und passende Tabellenhälfte', () => {
    expect(ascii('Hz', 0).page).toBe(0);
    expect(ascii('Hz', 1).page).toBe(1);
    expect(ascii('Hz', 1, '1')).toMatchObject({ page: 0, table: true });
    expect(ascii('ab', 9).at).toBe(1);
    expect(ascii('', 3)).toMatchObject({ cps: [], at: 0 });
    expect(ascii('0123456789abcdef').cps.length).toBe(12);
  });
  it('erklärt jedes Zeichen passend', () => {
    const say = (s: string) => asciiMessage(de, ascii(s)).text;
    expect(say('7')).toBe('Das Zeichen 7 hat den Code 55, nicht 7. Ziffernzeichen beginnen bei 48.');
    expect(say('A')).toContain('daraus a (97)');
    expect(say('z')).toContain('es Z (90)');
    expect(say(' ')).toContain('Code 32');
    expect(say('\u2401')).toContain('Steuerzeichen (SOH)');
    expect(say('ü')).toContain('in ASCII nicht');
    expect(say('')).toContain('Tippe');
    expect(asciiMessage(de, { ...ascii('A'), hidden: true }).text).not.toContain('65');
  });
  it('schneidet nur bei Anfang 0 und 8 Bit richtig', () => {
    for (let len = 7; len <= 8; len++)
      for (let skip = 0; skip < len; skip++) {
        const s = streamView('HALLO', skip, len);
        expect(s.all.slice(0, skip) + s.blocks.map((b) => b.bits).join('')).toBe(s.all);
        expect(streamText(s) === 'H A L L O').toBe(cutRight(s));
        expect(streamMessage(de, { ...s, ...open }).tone).toBe(cutRight(s) ? 'ok' : 'no');
      }
  });
  it('lässt unvollständige Stücke ohne Zeichen', () => {
    expect(cutBits('0100000101', 0, 8)).toEqual([
      { from: 0, bits: '01000001', cp: 65 },
      { from: 8, bits: '01', cp: null },
    ]);
    expect(streamView('ä', 0, 8).cps).toEqual([]);
    expect(streamView('A', 7, 7).skip).toBe(6);
  });
});

describe('Unicode und falsche Tabellen', () => {
  it('zählt zusammengesetzte Zeichen einmal', () => {
    expect(glyphs(points('Aä😀'))).toBe(3);
    expect(glyphs(points('👩‍👧‍👦'))).toBe(1);
    expect(glyphs(points('a\u0308'))).toBe(1);
    expect(unicodeMessage(de, { ...unicodeView('👩‍👧‍👦', 0), ...open }).text).toContain('ist 1 Zeichen, gespeichert sind 5 Codepunkte');
    expect(byteList(unicodeView('A€', 0))).toBe('41 | E2 82 AC');
  });
  it('nennt je Zeichen die Bytezahl', () => {
    const say = (s: string) => unicodeMessage(de, { ...unicodeView(s, 0), ...open }).text;
    expect(say('A')).toContain('nur 1 Byte');
    expect(say('ä')).toContain('in UTF-8 sind es 2');
    expect(say('€')).toContain('braucht 3 Byte');
    expect(say('😀')).toContain('braucht 4 Byte');
  });
  const wrong = (s: string, w: 'utf8' | 'latin1', r: 'utf8' | 'latin1', lost = -1) => ({ ...wrongView(s, w, r, lost), ...open });
  it('erzeugt den bekannten Zeichensalat', () => {
    expect(readText(wrong('für', 'utf8', 'latin1'))).toBe('fÃ¼r');
    expect(readText(wrong('für', 'latin1', 'utf8'))).toBe('f�r');
    expect(readText(wrong('5 €', 'latin1', 'latin1'))).toBe('5␣?');
    expect(missing(wrong('5 €', 'latin1', 'latin1'))).toBe(1);
    expect(same(wrong('Hallo', 'utf8', 'latin1'))).toBe(true);
  });
  it('beurteilt jeden Fall richtig', () => {
    const say = (...a: Parameters<typeof wrong>) => wrongMessage(de, wrong(...a));
    expect(say('Käse', 'utf8', 'utf8').tone).toBe('ok');
    expect(say('Hallo', 'latin1', 'utf8')).toMatchObject({ tone: 'ok', text: STRINGS.de.wAscii });
    expect(say('Käse', 'utf8', 'latin1').text).toContain('Zeichensalat');
    expect(say('Käse', 'latin1', 'utf8').text).toContain('�');
    expect(say('Ã¤', 'latin1', 'utf8').text).toBe(STRINGS.de.wChance);
    expect(say('5 €', 'latin1', 'utf8').text).toContain('1 Zeichen gibt es in Latin-1 nicht');
  });
  it('beschädigt durch ein fehlendes Byte in UTF-8 genau ein Zeichen', () => {
    for (const s of ['Käse süß', '9 € 😀', 'яπ中']) {
      const all = encodeText(s, 'utf8');
      const owner = all.flatMap((b, i) => b.map(() => i));
      owner.forEach((o, lost) => {
        const v = wrong(s, 'utf8', 'utf8', lost);
        const kept = v.pieces.filter((p) => p.cp !== REPLACEMENT).map((p) => p.cp);
        expect(kept, `${s} ${lost}`).toEqual(points(s).filter((_, i) => i !== o));
        // Jedes heile Zeichen steht noch über seinen eigenen Bytes
        for (const p of v.pieces) if (p.cp !== REPLACEMENT) expect(points(s)[owner[p.from]!]).toBe(p.cp);
      });
    }
    expect(wrong('ab', 'utf8', 'utf8', 9).lost).toBe(-1);
    expect(readBytes([0xe4], 'latin1')[0]!.cp).toBe(0xe4);
  });
});

describe('Selbst codieren', () => {
  it('bietet beim Zurückübersetzen die richtige Antwort einmal an', () => {
    for (let cp = 48; cp < 123; cp++) {
      if (!/[A-Za-z0-9]/.test(charOf(cp))) continue;
      const list = choices(cp);
      expect(list.filter((x) => x === cp).length).toBe(1);
      expect(list.length, charOf(cp)).toBe(6);
      expect(new Set(list).size).toBe(6);
    }
  });
  it('zählt falsche Schalter und sagt, in welche Richtung', () => {
    expect(wrongBits(68, 84)).toBe(1);
    const s = { ...selfView('T', 'hin', 0, 68), ...open };
    expect(selfMessage(de, s).text).toBe('Eingestellt ist 68. Das ist noch zu wenig. Falsch steht 1 Schalter.');
    expect(selfMessage(de, { ...s, now: 127 }).text).toContain('zu viel. Falsch stehen 4 Schalter');
    expect(selfMessage(de, { ...s, now: 0 }).text).toContain('A = 65');
    expect(selfMessage(de, { ...selfView('u7', 'hin', 0, 0), ...open }).text).toContain('a = 97');
    expect(selfMessage(de, { ...selfView('u7', 'hin', 1, 0), ...open }).text).toContain('0 = 48');
    expect(selfMessage(de, { ...selfView('BIT', 'hin', 3, 0), ...open }).tone).toBe('ok');
  });
  it('nimmt eigene Wörter nur aus Buchstaben und Ziffern', () => {
    expect(ownWord('Tür 7!')).toBe('Tr7');
    expect(ownWord('')).toBe(WORDS[0]);
    expect(ownWord('abcdefghij').length).toBe(6);
    for (const w of WORDS) expect(w).toMatch(/^[A-Z0-9]{3,5}$/);
    expect(SAMPLES.every((s) => points(s.c).length === 1)).toBe(true);
  });
});

describe('Texte und Beispiele', () => {
  it('haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    const vars = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort();
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(vars(STRINGS.en[k]), k).toEqual(vars(STRINGS.de[k]));
  });
  it('Beispiele halten, was sie versprechen', () => {
    const v = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number>;
    expect(points(String(v('bytes').tu)).map((c) => utf8(c).length)).toEqual([1, 2, 3, 4]);
    expect(glyphs(points(String(v('family').tu)))).toBe(1);
    const lost = v('lost');
    expect(wrongView(String(lost.tf), 'utf8', 'utf8', Number(lost.fx)).pieces.some((p) => p.cp === REPLACEMENT)).toBe(true);
    expect(cutRight({ skip: Number(v('cut').bs), length: Number(v('cut').bl) })).toBe(false);
  });
});

describe('Üben', () => {
  const all = Array.from({ length: 30 * TASK_COUNT }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => all.filter((t) => t.kind === kind);
  const fig = (t: Task, i: number) => {
    const f = t.figure![i] as string | Txt;
    return typeof f === 'string' ? f : f.de;
  };
  const quoted = (t: Task) => /^„(.*)“$/.exec(fig(t, 0))![1]!;
  it('haben eindeutige Antworten und vollständige Texte', () => {
    for (const t of all) {
      if (t.options) {
        expect(t.options.length, String(t.n)).toBe(4);
        for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size, `${t.n} ${l}`).toBe(4);
      } else expect(Number.isInteger(t.answer) && t.answer > 0, String(t.n)).toBe(true);
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      for (const l of ['de', 'en'] as const) expect(t.question[l] + t.solution[l]).not.toMatch(/undefined|NaN|\{/);
    }
    expect(makeTask(5)).toEqual(makeTask(5));
    expect(checkTask(all[1]!, '9')).toBe('invalid');
    expect(checkTask(all[0]!, '')).toBe('invalid');
  });
  it('Art 1, 3 und 4: die gesuchte Nummer gehört zum Zeichen', () => {
    for (const t of of(1)) expect(t.answer).toBe(fig(t, 1).charCodeAt(0));
    for (const t of of(3)) expect(t.answer).toBe(fig(t, 1).charCodeAt(0));
    for (const t of of(4)) {
      const asked = /^(\d) = \?$/.exec(fig(t, 1));
      if (asked) expect(t.answer).toBe(asked[1]!.charCodeAt(0));
      else expect(String(t.answer)).toBe(charOf(Number(/^\d+/.exec(fig(t, 0))![0])));
    }
  });
  it('Art 2: Bits und Stellenwerte stehen untereinander und ergeben den Buchstaben', () => {
    for (const t of of(2)) {
      const [head, row] = [fig(t, 0), fig(t, 1)];
      expect(row.length).toBe(head.length);
      expect(charOf(parseInt(row.replace(/ /g, ''), 2))).toBe(t.options![t.answer]!.de);
    }
  });
  it('Art 5, 7, 10 und 11: Bytes mit TextEncoder nachgezählt', () => {
    const size = (s: string) => new TextEncoder().encode(s).length;
    for (const k of [5, 7, 10]) for (const t of of(k)) expect(t.answer, quoted(t)).toBe(size(quoted(t)));
    for (const t of of(5)) expect(quoted(t)).toMatch(/^[ -~]+$/);
    for (const t of of(11)) {
      const s = quoted(t);
      expect(t.answer).toBe(fig(t, 1) === 'UTF-8' ? size(s) : fig(t, 1) === 'UTF-16' ? 2 * s.length : 4 * [...s].length);
    }
  });
  it('Art 8 und 9: Bytes werden richtig gelesen', () => {
    for (const t of of(8)) {
      const bytes = t.figure!.flatMap((l) => String(l).split(' ')).map((b) => parseInt(b, 2));
      const got = readUtf8(bytes);
      expect(got.some((p) => p.cp === REPLACEMENT)).toBe(false);
      expect(got.length).toBe(t.answer);
    }
    for (const t of of(9)) {
      const bytes = fig(t, 0)
        .split(' ')
        .map((b) => parseInt(b, 16));
      expect(t.options!.filter((o) => o.de === unicodeName(readUtf8(bytes)[0]!.cp)).length).toBe(1);
      expect(t.options![t.answer]!.de).toBe(unicodeName(readUtf8(bytes)[0]!.cp));
    }
  });
});
