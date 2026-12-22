/**
 * Tests der Simulation „Caesar-Verschlüsselung“ (src/simulations/informatik/caesar):
 * Texte und Rätsel, Schlüsselräume und Zeiten, Meldungen der Ansichten, Aufgaben,
 * Beispiele und Texte. Der Kern selbst: tests/krypto-kern.test.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { ALPHABET, bruteForce, caesar, caesarAlphabet, isAlphabet, keywordAlphabet, lettersOnly, mod, shiftOf, substitute } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/caesar';
import {
  bigText,
  cipherAlphabet,
  digitsFmt,
  durationText,
  fixedLetters,
  KERCKHOFFS,
  KEY_SPACES,
  keyLetter,
  keyOf,
  log10Big,
  MAX_TEXT,
  message,
  mixedAlphabet,
  riddle,
  RIDDLE_TEXTS,
  RIDDLES,
  SAMPLE,
  SAMPLE_CIPHER,
  superscript,
} from '../src/simulations/informatik/caesar/model';
import { bestGuess, crackMessage, type CrackState } from '../src/simulations/informatik/caesar/scene-crack';
import { discMessage, sumText } from '../src/simulations/informatik/caesar/scene-disc';
import { pairCells, pairLayout } from '../src/simulations/informatik/caesar/scene-parts';
import { CIPHERS, KNOWS, safeMessage, timeFor, type SafeState } from '../src/simulations/informatik/caesar/scene-safe';
import { frequentText, subMessage } from '../src/simulations/informatik/caesar/scene-sub';
import { resultOf, stepPos, textMessage, textNotes } from '../src/simulations/informatik/caesar/scene-text';
import { STRINGS } from '../src/simulations/informatik/caesar/strings';
import { checkTask, makeTask, pattern, TASK_COUNT } from '../src/simulations/informatik/caesar/tasks';
import { IMAGES } from '../src/simulations/informatik/caesar/tiles';

const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});
const de = view('de');
const fmt = digitsFmt(de.fmt);

describe('Texte', () => {
  it('leeres Feld: Beispieltext der Sprache', () => {
    expect(message('', false, 'de').text).toBe('TREFFEN WIR UNS AM BACH?');
    expect(message('  ', false, 'en').text).toBe(SAMPLE.en.toUpperCase());
  });
  it('kürzt nach dem Ausschreiben und meldet Ersetzungen und Ziffern', () => {
    const m = message('Ä'.repeat(60), false, 'de');
    expect(m.text).toHaveLength(MAX_TEXT);
    expect(m.cut).toBe(true);
    const n = message('Größe 38', false, 'de');
    expect(textNotes(de, n)).toEqual(['Vorher ersetzt: Ö → OE, ß → SS', 'Ziffern werden nicht verschlüsselt: Jeder kann sie lesen.']);
    expect(message('Größe 38', true, 'de')).toMatchObject({ text: 'GROES SE', digits: false });
  });
  it('Text ohne Buchstaben stürzt nicht ab', () => {
    const m = message('123', true, 'de');
    expect(m.text).toBe('');
    expect(textMessage(de, { msg: m, key: 3, dir: 'ver', pos: 0, numbers: false })).toBe(STRINGS.de.tEmpty);
    expect(frequentText(de, { msg: m, alphabet: caesarAlphabet(3), picked: null })).toBe(STRINGS.de.sFewLetters);
  });
  it('Verschlüsseln und Entschlüsseln heben sich auf', () => {
    const msg = message('Hallo, Welt!', false, 'de');
    for (let key = 0; key < 26; key++) {
      const out = resultOf({ msg, key, dir: 'ver' });
      expect(resultOf({ msg: message(out, false, 'de'), key, dir: 'ent' })).toBe('HALLO, WELT!');
    }
  });
  it('Einzelschritte überspringen Leer- und Satzzeichen in beide Richtungen', () => {
    const t = 'AB, C!';
    const forward: number[] = [];
    for (let p = 0; p < t.length;) forward.push((p = stepPos(t, p, 1)));
    expect(forward).toEqual([1, 2, 5, 6]);
    expect(stepPos(t, 6, -1)).toBe(5);
    expect(stepPos(t, 5, -1)).toBe(2);
    expect(stepPos(t, 0, -1)).toBe(0);
  });
  it('Meldung zum Buchstaben mit Rechnung', () => {
    const s = { msg: message('Zug', false, 'de'), key: 3, dir: 'ver' as const, pos: 1, numbers: false };
    expect(textMessage(de, s)).toBe('Z wird zu C: 25 + 3 = 28, 28 − 26 = 2.');
    expect(textMessage(de, { ...s, pos: 3 })).toBe('Geheimtext: CXJ');
  });
  it('Umbruch: jedes Zeichen hat einen eigenen Platz, Wörter bleiben zusammen', () => {
    const t = 'MORGEN TREFFEN WIR UNS UM ACHT AM ALTEN TOR HINTER DEM BACH';
    for (const cols of [8, 11, 18, 26]) {
      const { cells, rows } = pairCells(t, cols);
      const used = cells.filter((_, i) => t[i] !== ' ').map((c) => `${c.row}/${c.col}`);
      expect(new Set(used).size).toBe(used.length);
      expect(cells.every((c) => c.col < cols && c.row < rows)).toBe(true);
      let i = 0;
      for (const w of t.split(' ')) {
        expect(new Set(cells.slice(i, i + w.length).map((c) => c.row)).size, `${w} bei ${cols}`).toBe(1);
        i += w.length + 1;
      }
    }
    expect(pairCells('ABCDEFGH', 3).rows).toBe(3);
    expect(pairLayout(330, 200, t, false).h).toBeLessThanOrEqual(200);
  });
});

describe('Scheibe', () => {
  it('Rechenwege', () => {
    expect(sumText('E', 3, 'ver')).toBe('4 + 3 = 7');
    expect(sumText('Y', 5, 'ver')).toBe('24 + 5 = 29, 29 − 26 = 3');
    expect(sumText('B', 4, 'ent')).toBe('1 − 4 = −3, −3 + 26 = 23');
    for (const c of ALPHABET)
      for (let k = 0; k < 26; k++) {
        expect(Number(sumText(c, k, 'ver').split(' ').at(-1))).toBe(mod(ALPHABET.indexOf(c) + k));
        expect(Number(sumText(c, k, 'ent').split(' ').at(-1))).toBe(mod(ALPHABET.indexOf(c) - k));
      }
  });
  it('Meldungen für beide Richtungen und Schlüssel 0', () => {
    expect(discMessage(de, { key: 3, turn: 3, letter: 'E', dir: 'ver' })).toBe('Verschlüsseln: Aus E wird H, 3 Stellen weiter.');
    expect(discMessage(de, { key: 3, turn: 3, letter: 'E', dir: 'ent' })).toBe('Entschlüsseln: Aus H wird E, 3 Stellen zurück.');
    expect(discMessage(de, { key: 0, turn: 0, letter: 'E', dir: 'ver' })).toBe(STRINGS.de.dZero);
    expect([keyOf(26), keyOf(-1), keyOf('x'), keyLetter(3)]).toEqual([0, 25, 0, 'D']);
  });
});

describe('Knacken', () => {
  it('Rätseltexte: nur A bis Z und Leerzeichen, höchstens 40 Zeichen, gleich viele je Sprache', () => {
    expect(RIDDLE_TEXTS.en).toHaveLength(RIDDLE_TEXTS.de.length);
    for (const t of [...RIDDLE_TEXTS.de, ...RIDDLE_TEXTS.en]) {
      expect(t).toMatch(/^[A-Z ]+$/);
      expect(t.length, t).toBeLessThanOrEqual(40);
    }
  });
  it('jedes Rätsel hat einen brauchbaren Schlüssel, und der Tipp zeigt auf ihn', () => {
    const keys = new Set<number>();
    for (const lang of ['de', 'en'] as const)
      for (let n = 1; n <= RIDDLES; n++) {
        const x = riddle(n, lang);
        keys.add(x.key);
        expect(x.key).toBeGreaterThanOrEqual(1);
        expect(x.key).toBeLessThanOrEqual(25);
        const all = bruteForce(x.cipher, lang);
        expect(all[x.key - 1]!.text).toBe(x.plain);
        expect(bestGuess(all).key, `${lang} ${n}`).toBe(x.key);
      }
    expect(keys.size).toBeGreaterThan(18);
  });
  it('Meldungen', () => {
    const s: CrackState = { cipher: 'X', guesses: [], key: 4, tried: new Set([1, 4]), hint: false, answer: 7, verdict: null };
    expect(crackMessage(de, s)).toMatchObject({ tone: 'info', text: expect.stringContaining('2 von 25') });
    expect(crackMessage(de, { ...s, answer: null }).text).not.toContain('Das ist der Klartext');
    expect(crackMessage(de, { ...s, verdict: 'wrong' }).tone).toBe('no');
    expect(crackMessage(de, { ...s, key: 7, verdict: 'ok' }).text).toContain('Schlüssel 7 (A → H)');
  });
  it('Beispiel für den eigenen Geheimtext', () => {
    expect(caesar(SAMPLE_CIPHER.de, -7)).toBe('DIE KATZE SITZT AUF DEM DACH');
    expect(caesar(SAMPLE_CIPHER.en, -7)).toBe('THE CAT IS SITTING ON THE ROOF');
  });
});

describe('Beliebige Substitution', () => {
  it('liest das Alphabet aus dem Link, Ungültiges ergibt Schlüssel 3', () => {
    expect(cipherAlphabet('qkvznbxdrhyctpmagwoljfsuie')).toBe('QKVZNBXDRHYCTPMAGWOLJFSUIE');
    expect(cipherAlphabet('AAAA')).toBe(caesarAlphabet(3));
  });
  it('gemischte Alphabete sind gültig und nie nur verschoben', () => {
    for (let n = 1; n <= 200; n++) {
      expect(isAlphabet(mixedAlphabet(n))).toBe(true);
      expect(shiftOf(mixedAlphabet(n))).toBeNull();
    }
  });
  it('Meldungen unterscheiden Caesar, gemischt und unverändert', () => {
    const msg = message('Seeelefant', false, 'de');
    const at = (alphabet: string, picked: number | null = null) => ({ msg, alphabet, picked });
    expect(subMessage(de, at(ALPHABET)).tone).toBe('no');
    expect(subMessage(de, at(caesarAlphabet(5))).text).toContain('Schlüssel 5');
    const tiger = keywordAlphabet('TIGER');
    expect(fixedLetters(tiger)).toBe(6);
    expect(subMessage(de, at(tiger)).text).toContain('6 Buchstaben bleiben gleich');
    expect(subMessage(de, at(tiger, 0)).text).toContain('A → T');
    expect(frequentText(de, at(tiger))).toContain('E, 4-mal. Überall steht dafür R');
  });
});

describe('Schlüsselraum und Zeit', () => {
  it('Zahl der Schlüssel', () => {
    const keys = Object.fromEntries(KEY_SPACES.map((k) => [k.id, k.keys]));
    expect(keys).toEqual({ caesar: 25n, schloss: 10000n, passwort: 208827064576n, tausch: 403291461126605635584000000n, bit128: 340282366920938463463374607431768211456n });
    for (const n of [1n, 25n, 10n ** 15n, 10n ** 26n]) expect(log10Big(n)).toBeCloseTo(Math.log10(Number(n)), 9);
  });
  it('große Zahlen als Zehnerpotenz', () => {
    expect(bigText(Math.log10(25), fmt)).toBe('25');
    expect(bigText(log10Big(403291461126605635584000000n), fmt)).toBe('4 · 10²⁶');
    expect(bigText(7, fmt)).toBe('10⁷');
    expect(bigText(Math.log10(9.97e8), fmt)).toBe('10⁹');
    expect(superscript(-12)).toBe('⁻¹²');
  });
  it('Zeiten: feste Prüfwerte und Einzahl', () => {
    const t = (s: number) => durationText(Math.log10(s), 'de', fmt);
    expect([t(0.1), t(1), t(90), t(3600), t(86400 * 2), t(86400 * 730.5)]).toEqual(['weniger als 1 Sekunde', '1 Sekunde', '1,5 Minuten', '1 Stunde', '2 Tage', '2 Jahre']);
    expect(timeFor(0, 0, de)).toBe('25 Sekunden');
    expect(timeFor(2, 9, de)).toBe('3,5 Minuten');
    expect(timeFor(3, 9, de)).toBe('1,3 · 10¹⁰ Jahre');
    expect(timeFor(3, 9, view('en'))).toBe('1.3 · 10¹⁰ years');
  });
  it('zweimal verschlüsseln', () => {
    const s: SafeState = { topic: 'doppelt', rate: 9, k1: 20, k2: 10, letter: 'A', cipher: 'caesar', knows: 'nichts' };
    expect(safeMessage(de, s).text).toContain('wie der eine Schlüssel 4');
    expect(safeMessage(de, { ...s, k2: 6 }).text).toContain('steht wieder der Klartext');
  });
  it('Aufgabenlink verdeckt Summe und Zeiten, bis aufgedeckt wird', () => {
    const s: SafeState = { topic: 'raum', rate: 9, k1: 20, k2: 10, letter: 'A', cipher: 'caesar', knows: 'nichts', hidden: true };
    expect(safeMessage(de, s).text).toBe(STRINGS.de.guess);
    expect(safeMessage(de, { ...s, topic: 'doppelt' }).text).toBe(STRINGS.de.guess);
    expect(safeMessage(de, { ...s, hidden: false }).text).toContain('1,3 · 10¹⁰ Jahre');
    expect((sim.readouts as { key: string; spoiler?: boolean }[]).find((r) => r.key === 'res')!.spoiler).toBe(true);
  });
  it('Kerckhoffs: Mit dem Schlüssel ist jedes Verfahren gebrochen, nur das moderne hält sonst', () => {
    for (const c of CIPHERS) {
      expect(KERCKHOFFS[c].schluessel.safe).toBe('no');
      for (const k of KNOWS) if (k !== 'schluessel') expect(KERCKHOFFS[c][k].safe === 'yes').toBe(c === 'modern');
    }
    expect(KERCKHOFFS.caesar.verfahren.safe).toBe('no');
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus, reproduzierbar, mit eindeutiger Antwort', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      if (t.options) {
        expect(t.options.length, `Nr. ${t.n}`).toBeGreaterThanOrEqual(3);
        for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n} ${l}`).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else expect(checkTask(t, String(t.answer))).toBe('ok');
    }
  });
  it('Lösungen unabhängig nachgerechnet', () => {
    for (const t of all) {
      const q = t.question.de;
      const nums = (q.match(/\d+/g) ?? []).map(Number);
      const caps = q.match(/\b[A-Z]{2,}\b/g) ?? [];
      const right = t.options?.[t.answer]!.de;
      if (t.kind === 1) expect(right).toBe(caesar(q.match(/zu ([A-Z])\?/)![1]!, nums[0]!));
      if (t.kind === 2) expect(right).toBe(caesar(caps[0]!, nums[0]!));
      if (t.kind === 3) expect(caesar(right!, nums[0]!)).toBe(caps[0]);
      if (t.kind === 4) {
        const [, a, b] = q.match(/aus ([A-Z]) der Buchstabe ([A-Z])/)!;
        expect(caesar(a!, t.answer)).toBe(b);
      }
      if (t.kind === 5) expect(t.answer).toBe(t.disc);
      if (t.kind === 6) expect(t.options!.filter((o) => pattern(o.de) === pattern(caps[0]!)).map((o) => o.de)).toEqual([right]);
      if (t.kind === 6) expect(t.options!.filter((o) => pattern(o.en) === pattern(t.question.en.match(/\b[A-Z]{2,}\b/)![0]))).toHaveLength(1);
      if (t.kind === 7) expect(t.solution.de).toContain(caesar(caps[0]!, -t.answer));
      if (t.kind === 8) expect(t.answer).toBe((nums[0]! + nums[1]!) % 26);
      if (t.kind === 9) expect(caesar(caesar('PROBE', nums[0]!), t.answer)).toBe('PROBE');
      if (t.kind === 10) expect(right).toBe(substitute(caps[1]!, keywordAlphabet(caps[0]!)));
      if (t.kind === 11) expect(t.answer).toBe([0, 1, 2, 6, 24, 120, 720][nums[0]!]);
    }
  });
  it('ungültige Eingaben zählen nicht', () => {
    const c = all.find((t) => t.options)!;
    for (const s of ['', '0', '9', 'abc', '1,5', '-1']) expect(checkTask(c, s)).toBe('invalid');
    expect(
      checkTask(
        all.find((t) => t.kind === 4)!,
        'D',
      ),
    ).toBe('invalid');
  });
});

describe('Beispiele, Texte, Bilder', () => {
  it('alle Beispiele sind gültige, sichtbare Werte', () => {
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...preset.values };
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeTruthy();
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
      if ('sa' in preset.values) expect(isAlphabet(String(preset.values.sa))).toBe(true);
    }
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    expect(new Set(sim.presets!.map((q) => q.id)).size).toBe(sim.presets!.length);
  });
  it('Beispiele zeigen, was ihr Name verspricht', () => {
    const v = (id: string) => sim.presets!.find((q) => q.id === id)!.values as Record<string, string | number>;
    expect(v('keyword').sa).toBe(keywordAlphabet(String(v('keyword').kw)));
    expect(caesar(String(v('decrypt').t), -Number(v('decrypt').k))).toBe('VENI VIDI VICI');
    expect(sumText(String(v('wrap').bu), Number(v('wrap').k), 'ver')).toContain('− 26');
    expect(message(String(v('umlauts').t), false, 'de')).toMatchObject({ digits: true, cut: false });
    expect(shiftOf(String(v('mixed').sa))).toBeNull();
    expect(lettersOnly(message('', true, 'de').text)).toBe('TREFFENWIRUNSAMBACH');
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const [k, text] of Object.entries(STRINGS.de)) expect(marks(STRINGS.en[k as keyof typeof STRINGS.en]), k).toEqual(marks(text));
    for (const q of sim.params) expect(q.key.startsWith('_')).toBe(false);
  });
  it('jedes Bild steht in docs/BILDER.md und in der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      expect(doc).toContain(`| \`${key}\` | \`src/assets/sims/caesar/${file}\``);
      expect(wish).toContain(`\`${file}\``);
    }
    expect(existsSync('src/simulations/informatik/caesar/thumb.svg')).toBe(true);
  });
});
