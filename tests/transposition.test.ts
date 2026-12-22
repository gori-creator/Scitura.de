/**
 * Tests der Simulation „Transposition: die Skytale“
 * (src/simulations/informatik/transposition): Ver- und Entschlüsseln gegen eine
 * unabhängige Referenz, Schlüsselräume, Häufigkeiten, Schrittfolge, Rätsel,
 * Aufgaben 1–999, Beispiele, Bilder und Texte.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize, seededRandom } from '../src/sim-core';
import sim from '../src/simulations/informatik/transposition';
import {
  clampInt,
  columnar,
  columnKeys,
  columnNumbers,
  columnOrder,
  counts,
  crackKeys,
  decrypt,
  decryptAssumingFull,
  encrypt,
  keyword,
  MAX_TEXT,
  message,
  nextPermutation,
  pad,
  permutation,
  railFence,
  railRow,
  rankPermutation,
  riddle,
  RIDDLES,
  RIDDLE_TEXTS,
  SAMPLE,
  sameCounts,
  skytale,
  skytaleKeys,
  swapColumns,
  twice,
  type Lang,
} from '../src/simulations/informatik/transposition/model';
import { PRESETS } from '../src/simulations/informatik/transposition/presets';
import { groupEnds } from '../src/simulations/informatik/transposition/scene-grid';
import { backRows, frontRows } from '../src/simulations/informatik/transposition/scene-skytale';
import { tryKeyText } from '../src/simulations/informatik/transposition/scene-crack';
import { STRINGS } from '../src/simulations/informatik/transposition/strings';
import { checkTask, DOUBLE_CASES, isAnagram, makeTask, numberAnswer, TASK_COUNT } from '../src/simulations/informatik/transposition/tasks';
import { IMAGES } from '../src/simulations/informatik/transposition/tiles';
import { walk } from '../src/simulations/informatik/transposition/walk';

/* ---------------- Unabhängige Referenz (nur Zeichenketten) ---------------- */

/** Skytale: Buchstabe i des Klartexts liegt in Zeile und Spalte; gelesen wird Windung für Windung. */
function refSkytale(p: string, u: number): string {
  const n = p.length;
  const full = Math.floor(n / u);
  const rest = n % u;
  const rows: string[] = [];
  let at = 0;
  for (let r = 0; r < u; r++) {
    const len = full + (r < rest ? 1 : 0);
    rows.push(p.slice(at, at + len));
    at += len;
  }
  let out = '';
  for (let c = 0; c <= full; c++) for (const row of rows) out += row.charAt(c);
  return out;
}

/** Spalten: Wort über den Text, Spalten in alphabetischer Folge (stabil) aneinanderhängen. */
function refColumns(p: string, word: string): string {
  const w = word.length;
  const cols = [...word].map((letter, i) => ({ letter, i, text: '' }));
  [...p].forEach((ch, k) => (cols[k % w]!.text += ch));
  return cols
    .slice()
    .sort((a, b) => a.letter.localeCompare(b.letter) || a.i - b.i)
    .map((c) => c.text)
    .join('');
}

/** Zaun: Zickzack mit Richtungswechsel. */
function refRail(p: string, r: number): string {
  const rows = Array.from({ length: r }, () => '');
  let row = 0;
  let step = 1;
  for (const ch of p) {
    rows[row] += ch;
    if (row === 0) step = 1;
    else if (row === r - 1) step = -1;
    row += step;
  }
  return rows.join('');
}

const rand = seededRandom(4711);
const int = (a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const randomText = (n: number): string => Array.from({ length: n }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[int(0, 35)]).join('');
/** Schlüsselwörter mit wenigen Buchstaben, damit Doppelte oft vorkommen. */
const randomWord = (): string => Array.from({ length: int(2, 10) }, () => 'ABCDE'[int(0, int(1, 4))]).join('');

describe('Verfahren gegen die Referenz', () => {
  it('Skytale: alle Längen 1 bis 36 und alle Dicken', () => {
    for (let n = 1; n <= MAX_TEXT; n++)
      for (let u = 2; u <= 12; u++) {
        const p = randomText(n);
        const a = skytale(n, u);
        const c = encrypt(p, a);
        expect(c, `n=${n} u=${u}`).toBe(refSkytale(p, u));
        expect(decrypt(c, a)).toBe(p);
        expect(sameCounts(p, c)).toBe(true);
      }
  });

  it('Spalten: 1500 zufällige Texte und Wörter, auch mit doppelten Buchstaben', () => {
    let incomplete = 0;
    let doubled = 0;
    for (let k = 0; k < 1500; k++) {
      const p = randomText(int(1, 36));
      const w = randomWord();
      const a = columnar(p.length, columnOrder(w));
      const c = encrypt(p, a);
      expect(c, `${p} ${w}`).toBe(refColumns(p, w));
      expect(decrypt(c, a)).toBe(p);
      expect(sameCounts(p, c)).toBe(true);
      if (p.length % w.length) incomplete++;
      if (new Set(w).size < w.length) doubled++;
    }
    expect(incomplete).toBeGreaterThan(500);
    expect(doubled).toBeGreaterThan(500);
  });

  it('Gartenzaun: alle Längen und Höhen', () => {
    for (let n = 1; n <= MAX_TEXT; n++)
      for (let r = 2; r <= 10; r++) {
        const p = randomText(n);
        const a = railFence(n, r);
        const c = encrypt(p, a);
        expect(c, `n=${n} r=${r}`).toBe(refRail(p, r));
        expect(decrypt(c, a)).toBe(p);
        expect(sameCounts(p, c)).toBe(true);
      }
    expect([0, 1, 2, 3, 4, 5, 6].map((i) => railRow(i, 3))).toEqual([0, 1, 2, 1, 0, 1, 2]);
  });

  it('jede Anordnung ist eine Umordnung aller Stellen', () => {
    for (const a of [skytale(23, 5), columnar(23, [2, 0, 1, 3]), railFence(23, 4)]) {
      expect([...a.order].sort((x, y) => x - y)).toEqual(Array.from({ length: 23 }, (_, i) => i));
      expect(new Set(a.cells.map((c) => `${c.row},${c.col}`)).size).toBe(23);
      for (const c of a.cells) {
        expect(c.row).toBeLessThan(a.rows);
        expect(c.col).toBeLessThan(a.cols);
      }
    }
  });
});

describe('Prüfwerte', () => {
  it('Skytale 4: TREFFENAMTURM', () => {
    // Zeilen TREF / FEN / AMT / URM, gelesen Windung für Windung
    expect(encrypt('TREFFENAMTURM', skytale(13, 4))).toBe('TFAUREMRENTMF');
  });
  it('Zaun 3: WIRSINDENTDECKT', () => {
    expect(encrypt('WIRSINDENTDECKT', railFence(15, 3))).toBe('WINCISNETEKRDDT');
  });
  it('Spaltenreihenfolge: alphabetisch, gleiche Buchstaben von links', () => {
    expect(columnOrder('ZAUBER')).toEqual([1, 3, 4, 5, 2, 0]);
    expect(columnNumbers('ZAUBER')).toEqual([6, 1, 5, 2, 3, 4]);
    expect(columnNumbers('ANNA')).toEqual([1, 3, 4, 2]);
  });
  it('unvollständige letzte Zeile: die linken Spalten sind länger', () => {
    const a = columnar(10, [0, 1, 2]);
    expect(groupEnds(a, 'spalten', [0, 1, 2])).toEqual([4, 7, 10]);
    expect(encrypt('ABCDEFGHIJ', columnar(10, [2, 0, 1]))).toBe('CFIADGJBEH');
    expect(groupEnds(railFence(10, 3), 'zaun', [])).toEqual([3, 8, 10]);
  });
  it('falsche Annahme gleich langer Spalten liest Unsinn, Auffüllen hilft', () => {
    const order = columnOrder('ZAUBER');
    const p = 'TREFFENWIRUNSAMALTENTOR';
    const c = encrypt(p, columnar(p.length, order));
    expect(decryptAssumingFull(c, order)).not.toBe(p);
    const full = pad(p, 6);
    expect(full).toBe(`${p}X`);
    expect(decryptAssumingFull(encrypt(full, columnar(full.length, order)), order)).toBe(full);
    expect(pad('ABCD', 2)).toBe('ABCD');
  });
  it('falsche Stabdicke gibt Unsinn', () => {
    const p = 'TREFFENWIRUNSAMALTENTOR';
    const c = encrypt(p, skytale(p.length, 4));
    for (const b of [2, 3, 5, 6, 7]) expect(decrypt(c, skytale(p.length, b)), `b=${b}`).not.toBe(p);
    expect(tryKeyText('skytale', c, 4)).toBe(p);
    expect(tryKeyText('zaun', encrypt(p, railFence(p.length, 3)), 3)).toBe(p);
  });
});

describe('Zweimal verschlüsseln', () => {
  it('bei u · v = Länge steht wieder der Klartext da', () => {
    for (const [n, u] of DOUBLE_CASES) {
      const p = randomText(n);
      expect(twice(p, u, n / u).back, `${n} ${u}`).toBe(true);
    }
    expect(twice('GOLDIMKELLER', 3, 4).second).toBe('GOLDIMKELLER');
    expect(twice('GOLDIMKELLER', 3, 5).back).toBe(false);
    expect(twice('GOLDIMKELLER', 3, 5).second).toBe(refSkytale(refSkytale('GOLDIMKELLER', 3), 5));
  });
  it('in den Aufgaben gibt es genau eine passende zweite Dicke von 2 bis 9', () => {
    const symbols = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (const [n, u] of DOUBLE_CASES) {
      const p = symbols.slice(0, n);
      const fits = [2, 3, 4, 5, 6, 7, 8, 9].filter((v) => twice(p, u, v).back);
      expect(fits, `${n} ${u}`).toEqual([n / u]);
    }
  });
});

describe('Häufigkeiten und Schlüsselräume', () => {
  it('Transposition lässt jede Häufigkeit gleich', () => {
    const p = message(SAMPLE.de, 'de').text;
    for (const c of [encrypt(p, skytale(p.length, 4)), encrypt(p, columnar(p.length, columnOrder('ZAUBER'))), encrypt(p, railFence(p.length, 3))]) expect(counts(c)).toEqual(counts(p));
    expect(counts('AAB7').slice(0, 2)).toEqual([2, 1]);
    expect(counts(p).reduce((a, b) => a + b, 0)).toBe(p.length);
  });
  it('Zahl der Schlüssel', () => {
    expect([1, 2, 5, 10].map(columnKeys)).toEqual([1, 2, 120, 3628800]);
    expect(skytaleKeys(24)).toBe(22);
    expect(skytaleKeys(1)).toBe(0);
    expect(crackKeys(24)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(crackKeys(5)).toEqual([2, 3, 4]);
    expect(crackKeys(2)).toEqual([2]);
  });
  it('n! verschiedene Reihenfolgen werden der Reihe nach erreicht', () => {
    for (let n = 2; n <= 6; n++) {
      let p = permutation('', n);
      const seen = new Set<string>();
      for (let k = 0; k < columnKeys(n); k++) {
        expect(rankPermutation(p)).toBe(k);
        seen.add(p.join());
        p = nextPermutation(p);
      }
      expect(seen.size).toBe(columnKeys(n));
      expect(p).toEqual(permutation('', n));
    }
    expect(swapColumns([0, 1, 2], 0, 2)).toEqual([2, 1, 0]);
  });
  it('kaputte Werte aus Links', () => {
    expect(permutation('9999999', 5)).toEqual([0, 1, 2, 3, 4]);
    expect(permutation('00000', 5)).toEqual([0, 1, 2, 3, 4]);
    expect(permutation('21043', 5)).toEqual([2, 1, 0, 4, 3]);
    expect([clampInt('abc', 2, 9, 4), clampInt(-5, 2, 9, 4), clampInt(1e9, 2, 9, 4), clampInt(NaN, 2, 9, 4)]).toEqual([4, 2, 9, 4]);
  });
});

describe('Texte vorbereiten', () => {
  it('nur Buchstaben und Ziffern, Umlaute ausgeschrieben, gekürzt', () => {
    const m = message('Größe 38, ja!', 'de');
    expect(m.text).toBe('GROESSE38JA');
    expect(m.dropped).toBe(true);
    expect(message('Ä'.repeat(40), 'de').text).toHaveLength(MAX_TEXT);
    expect(message('Ä'.repeat(40), 'de').cut).toBe(true);
    expect(message('!?', 'de').text).toBe(message('', 'de').text);
    expect(message('', 'en').text).toBe('MEETMEATTHEOLDSTONEBRIDGE');
  });
  it('die Beispieltexte haben eine unvollständige letzte Zeile', () => {
    for (const lang of ['de', 'en'] as Lang[]) {
      const n = message('', lang).text.length;
      expect(n % keyword('', lang).length, lang).not.toBe(0);
      expect(n % 4, lang).not.toBe(0);
    }
  });
  it('Schlüsselwort: 2 bis 10 Buchstaben, sonst das Beispielwort', () => {
    expect(keyword('', 'de')).toBe('ZAUBER');
    expect(keyword('7', 'en')).toBe('PLANET');
    expect(keyword('tür!', 'de')).toBe('TUER');
    expect(keyword('abcdefghijklm', 'de')).toBe('ABCDEFGHIJ');
  });
});

describe('Schritt für Schritt', () => {
  const p = 'TREFFENWIRUNS';
  const arrangements = [skytale(p.length, 4), columnar(p.length, columnOrder('SEIL')), railFence(p.length, 3)];
  it('am Ende steht in beiden Richtungen das Ergebnis da', () => {
    for (const a of arrangements) {
      const c = encrypt(p, a);
      const enc = walk(a, p, 'ver', 2 * p.length);
      expect(enc.cipher.join('')).toBe(c);
      const dec = walk(a, c, 'ent', 2 * p.length);
      expect(dec.plain.join('')).toBe(p);
      expect(dec.grid.join('')).toBe(p);
      expect(dec.read.every(Boolean)).toBe(true);
    }
  });
  it('je Schritt ein Zeichen mehr, nie zu viel', () => {
    for (const a of arrangements) {
      for (let pos = 0; pos <= 2 * p.length; pos++) {
        const w = walk(a, p, 'ver', pos);
        expect(w.grid.filter(Boolean)).toHaveLength(Math.min(pos, p.length));
        expect(w.cipher.filter(Boolean)).toHaveLength(Math.max(0, pos - p.length));
        expect(w.phase).toBe(pos === 0 ? 0 : pos <= p.length ? 1 : 2);
      }
      expect(walk(a, p, 'ver', -3).pos).toBe(0);
      expect(walk(a, p, 'ver', 999).pos).toBe(2 * p.length);
      expect(walk(a, p, 'ver', NaN).pos).toBe(0);
    }
  });
  it('vorne und hinten am Stab: jede Zeile genau einmal', () => {
    for (let u = 2; u <= 9; u++)
      for (let rot = 0; rot < u; rot++) {
        const all = [...frontRows(u, rot), ...backRows(u, rot)].sort((a, b) => a - b);
        expect(all).toEqual(Array.from({ length: u }, (_, i) => i + 1));
        expect(frontRows(u, rot)[0]).toBe(rot + 1);
      }
    expect(frontRows(4, 0)).toEqual([1, 2]);
  });
});

describe('Rätsel', () => {
  it('99 Rätsel je Verfahren sind lösbar und reproduzierbar', () => {
    for (const lang of ['de', 'en'] as Lang[])
      for (const method of ['skytale', 'zaun', 'spalten'] as const)
        for (let nr = 1; nr <= RIDDLES; nr++) {
          const r = riddle(nr, method, lang, 2 + (nr % 6));
          expect(r).toEqual(riddle(nr, method, lang, 2 + (nr % 6)));
          const a = method === 'skytale' ? skytale(r.plain.length, r.key) : method === 'zaun' ? railFence(r.plain.length, r.key) : columnar(r.plain.length, r.order);
          expect(decrypt(r.cipher, a)).toBe(r.plain);
          expect(r.cipher).not.toBe(r.plain);
          if (method === 'spalten') expect(r.cipher.length % r.key).toBe(0);
          else expect(crackKeys(r.plain.length)).toContain(r.key);
        }
  });
  it('Sätze haben höchstens 30 Zeichen', () => {
    for (const lang of ['de', 'en'] as Lang[]) for (const t of RIDDLE_TEXTS[lang]) expect(message(t, lang).text.length, t).toBeLessThanOrEqual(30);
  });
});

describe('Aufgaben 1 bis 999', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('richtige Antwort wird angenommen, falsche und unsinnige nicht', () => {
    for (const t of all)
      for (const lang of ['de', 'en'] as Lang[]) {
        const right = t.options ? String(t.answer + 1) : String(numberAnswer(t, lang));
        expect(checkTask(t, right, lang), `${t.n}`).toBe('ok');
        expect(checkTask(t, t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(numberAnswer(t, lang) + 1), lang)).toBe('wrong');
        expect(checkTask(t, 'abc', lang)).toBe('invalid');
        if (t.options) expect(checkTask(t, '9', lang)).toBe('invalid');
      }
  });
  it('12 Arten, sechs je Niveau', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
  });
  it('Auswahl: mindestens drei verschiedene Antworten, keine doppelt', () => {
    for (const t of all)
      if (t.options) {
        expect(t.options.length, `${t.n}`).toBeGreaterThanOrEqual(3);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
      }
  });
  it('Art 4: nur die richtige Antwort ist eine Umordnung', () => {
    for (const t of all.filter((x) => x.kind === 4))
      for (const lang of ['de', 'en'] as Lang[]) {
        const word = /[A-Z]{5,}/.exec(t.question[lang])![0];
        expect(t.options!.filter((o) => isAnagram(o[lang], word)).length, `${t.n} ${lang}`).toBe(1);
        expect(isAnagram(t.options![t.answer]![lang], word)).toBe(true);
      }
  });
  it('Lösungstext nennt die richtige Antwort', () => {
    for (const t of all)
      for (const lang of ['de', 'en'] as Lang[]) {
        const right = t.options ? t.options[t.answer]![lang] : String(numberAnswer(t, lang));
        // Art 1 nennt den Geheimtext, Art 2 und 8 den Klartext, Art 9 bis 12 die Zahl
        expect(t.solution[lang], `${t.n} ${lang}`).toContain(right);
        expect(t.question[lang].length).toBeGreaterThan(20);
      }
  });
  it('Stabdicke ist beim Knacken eindeutig', () => {
    for (const t of all.filter((x) => x.kind === 10))
      for (const lang of ['de', 'en'] as Lang[]) {
        const plain = t.picture!.plain[lang];
        const c = encrypt(plain, skytale(plain.length, t.answer));
        expect([2, 3, 4, 5, 6, 7, 8, 9].filter((u) => decrypt(c, skytale(c.length, u)) === plain), `${t.n}`).toEqual([t.answer]);
      }
  });
  it('unsinnige Aufgabennummern', () => {
    for (const n of [NaN, -3, 0, 1e9, 2.4]) expect(() => makeTask(n)).not.toThrow();
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(1e9).n).toBe(999);
  });
});

describe('Simulation, Beispiele und Texte', () => {
  it('jedes Beispiel kommt vollständig an, jeder Wert ist sichtbar', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS) {
      const all = { ...defaultValues(sim.params), ...preset.values } as Record<string, unknown>;
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeTruthy();
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
    }
  });
  it('Bilder sind deklariert und in docs/BILDER.md eingetragen', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc).toContain(`src/assets/sims/transposition/${file}`);
    expect(Object.keys(sim.images ?? {})).toEqual(Object.keys(IMAGES));
  });
  it('Texte: beide Sprachen haben dieselben Schlüssel und Platzhalter', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en)).toEqual(Object.keys(de));
    const vars = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort().join();
    for (const key of Object.keys(de)) expect(vars(en[key]!), key).toBe(vars(de[key]!));
  });
  it('Lernmaterial: Links setzen gültige Werte', () => {
    for (const lang of ['de', 'en']) {
      const path = `src/content/simulations/${lang}/transposition.md`;
      expect(existsSync(path)).toBe(true);
      const md = readFileSync(path, 'utf8');
      expect(md.split('\n').length).toBeGreaterThanOrEqual(125);
      for (const [, query] of md.matchAll(/\]\(\?([^)]*)\)/g)) {
        const params = new URLSearchParams(query);
        for (const [key, raw] of params) {
          if (key.startsWith('_')) continue;
          const def = sim.params.find((d) => d.key === key);
          expect(def, `${lang} ${query}: ${key}`).toBeDefined();
          if (def?.type === 'choice') expect(def.options.map((o) => o.value), query).toContain(raw);
          if (def?.type === 'number') {
            expect(Number(raw), query).toBeGreaterThanOrEqual(def.min);
            expect(Number(raw), query).toBeLessThanOrEqual(def.max);
          }
        }
      }
    }
  });
});
