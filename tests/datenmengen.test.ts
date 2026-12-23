import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { PRESETS } from '../src/simulations/informatik/datenmengen/presets';
import { changeCount, fillMessage, fillView, MAX_COUNT, readCounts, writeCounts } from '../src/simulations/informatik/datenmengen/scene-fill';
import { needMessage, needSteps, needView } from '../src/simulations/informatik/datenmengen/scene-need';
import { nextThing, orderMessage, orderView } from '../src/simulations/informatik/datenmengen/scene-order';
import { asking, progress, timeMessage, timeSteps, timeView } from '../src/simulations/informatik/datenmengen/scene-time';
import { partner, rungText, unitsMessage, unitsView } from '../src/simulations/informatik/datenmengen/scene-units';
import {
  amount,
  bestUnit,
  BINARY,
  bytesPer,
  DECIMAL,
  doubled,
  doublings,
  gapPercent,
  GB,
  guesses,
  KB,
  likeText,
  MB,
  seconds,
  short,
  sizeText,
  TB,
  timeText,
  toggleFlag,
  type Factor,
  type Media,
} from '../src/simulations/informatik/datenmengen/size';
import { STRINGS } from '../src/simulations/informatik/datenmengen/strings';
import { BASIC, checkTask, makeTask, readNumber, TASK_COUNT } from '../src/simulations/informatik/datenmengen/tasks';
import { FILES, LINES, LOADS, ROUND, roundOf, sorted, STORES, THINGS } from '../src/simulations/informatik/datenmengen/things';

type Lang = 'de' | 'en';
const tv = (lang: Lang) => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars) });
const de = tv('de');
/** Schmale und geschützte Leerzeichen vereinheitlichen. */
const flat = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');
const f = (...values: number[]): Factor[] => values.map((value) => ({ key: 'width', value }));
const LANGS: Lang[] = ['de', 'en'];

describe('datenmengen: Einheiten', () => {
  it('rechnet links mit 1000 und rechts mit 1024', () => {
    DECIMAL.forEach((u, i) => expect(bytesPer(u)).toBe(1000 ** i));
    BINARY.forEach((u, i) => expect(bytesPer(u)).toBe(1024 ** i));
  });
  it('stimmt mit den Prüfwerten des Steckbriefs', () => {
    expect((64 * GB) / bytesPer('GiB')).toBeCloseTo(59.6, 1);
    expect(TB / bytesPer('TiB')).toBeCloseTo(0.909, 3);
    expect(TB / bytesPer('GiB')).toBeCloseTo(931.3, 1);
  });
  it('wählt die passende Einheit, auch knapp unter der Grenze', () => {
    expect(bestUnit(999)).toBe('Byte');
    expect(bestUnit(1000)).toBe('kB');
    expect(bestUnit(999_999)).toBe('MB');
    expect(bestUnit(0)).toBe('Byte');
    expect(flat(sizeText(999_999, 'de'))).toBe('1 MB');
    expect(flat(sizeText(6_220_800, 'de'))).toBe('6,22 MB');
    expect(flat(sizeText(6_220_800, 'en'))).toBe('6.22 MB');
  });
  it('setzt im Englischen Einzahl und Mehrzahl', () => {
    expect(flat(sizeText(1, 'en'))).toBe('1 byte');
    expect(flat(sizeText(150, 'en'))).toBe('150 bytes');
    expect(flat(sizeText(150, 'de'))).toBe('150 Byte');
  });
  it('rundet ganze Zahlen nie', () => {
    expect(flat(short(49_766_400, 'de'))).toBe('49 766 400');
    expect(short(12.5, 'de')).toBe('12,5');
    expect(short(0.8, 'en')).toBe('0.8');
  });
  it('kennt zu jeder Einheit das Gegenstück', () => {
    for (const u of [...DECIMAL.slice(1), ...BINARY.slice(1)]) expect(partner(partner(u))).toBe(u);
    expect(partner('GB')).toBe('GiB');
  });
  it('kennt den wachsenden Unterschied zwischen 1000 und 1024', () => {
    DECIMAL.forEach((u, k) => expect(gapPercent(k)).toBeCloseTo((bytesPer(BINARY[k]!) / bytesPer(u) - 1) * 100));
    expect(gapPercent(1)).toBeCloseTo(2.4);
    expect(gapPercent(4)).toBeCloseTo(10, 0);
  });
  it('zeigt winzige Werte als Schranke', () => {
    expect(rungText(1, 'TB', 'de')).toBe('< 0,001');
    expect(rungText(1, 'kB', 'de')).toBe('0,001');
    expect(flat(rungText(64 * GB, 'Byte', 'de'))).toBe('64 000 000 000');
  });
  it('nennt in der Meldung beide Einheiten und dieselben Bytes', () => {
    expect(flat(unitsMessage(de, { ...unitsView(64, 'GB'), hidden: false }).text)).toBe('64 GB sind 59,6 GiB. Es bleiben dieselben 64 000 000 000 Byte, nur die Einheit ist anders.');
    expect(flat(unitsMessage(de, { ...unitsView(1, 'Byte'), hidden: false }).text)).toContain('1 Byte sind 8 Bit');
    expect(unitsMessage(tv('en'), { ...unitsView(1, 'Byte'), hidden: false }).text).toContain('1 byte is 8 bits');
  });
  it('rechnet beim Größtwert noch genau', () => {
    expect(unitsView(1024, 'TiB').bytes).toBe(2 ** 50);
    expect(Number.isSafeInteger(unitsView(1024, 'TiB').bytes)).toBe(true);
  });
});

describe('datenmengen: Speicherbedarf', () => {
  it('stimmt mit den Prüfwerten des Steckbriefs', () => {
    expect(amount('text', f(1, 2000))).toBe(2000);
    expect(amount('text', f(500, 2000))).toBe(MB);
    expect(amount('bild', f(1920, 1080, 24))).toBe(6_220_800);
    expect(amount('ton', f(44_100, 16, 2, 60))).toBe(10_584_000);
    expect(amount('video', f(1920, 1080, 24, 25, 1))).toBe(155_520_000);
  });
  it('rundet auf ganze Byte auf', () => expect(amount('bild', f(3, 3, 1))).toBe(2));
  it('verdoppelt angetippte Faktoren: jeder bringt Faktor 2', () => {
    const base = f(1920, 1080, 24);
    for (const flags of ['', '100', '110', '111', '011']) {
      expect(amount('bild', doubled(base, flags))).toBe(amount('bild', base) * 2 ** doublings(flags, 3));
    }
  });
  it('schaltet einen Faktor um und wieder zurück', () => {
    expect(toggleFlag('', 1, 3)).toBe('010');
    expect(toggleFlag('010', 1, 3)).toBe('');
    expect(toggleFlag('010', 0, 3)).toBe('110');
  });
  it('schreibt den Rechenweg vollständig hin', () => {
    const s = needView('bild', f(1920, 1080, 24), '', false);
    expect(needSteps(de, s).map(flat)).toEqual(['1920 · 1080 · 24 = 49 766 400 Bit', '49 766 400 Bit : 8 = 6 220 800 Byte', '6 220 800 Byte ≈ 6,22 MB']);
    expect(needSteps(tv('en'), s).map(flat)).toEqual(['1920 · 1080 · 24 = 49 766 400 bits', '49 766 400 bits ÷ 8 = 6 220 800 bytes', '6 220 800 bytes ≈ 6.22 MB']);
    expect(needSteps(de, needView('text', f(300, 2000), '', false)).map(flat)).toEqual(['300 · 2000 = 600 000 Byte', '600 000 Byte = 600 kB']);
  });
  it('widerlegt „doppelt breit und doppelt hoch ist doppelt so viel“', () => {
    const msg = (flags: string) => flat(needMessage(de, { ...needView('bild', f(1920, 1080, 24), flags, false), hidden: false }).text);
    expect(msg('110')).toBe('2 Faktoren verdoppelt: 2 · 2 = 4-mal so viel Speicher, jetzt 24,9 MB.');
    expect(msg('100')).toContain('doppelt so viel Speicher, jetzt 12,4 MB');
  });
  it('vergleicht mit Textseiten oder Fotos', () => {
    expect(likeText(1999)).toBeNull();
    expect(likeText(6_220_800)).toEqual({ key: 'nLike', n: 3100 });
    expect(likeText(4 * GB)).toEqual({ key: 'nLikePhoto', n: 1000 });
  });
});

describe('datenmengen: Ordnen', () => {
  it('hat lauter verschiedene Größen und Schlüssel', () => {
    expect(new Set(THINGS.map((t) => t.bytes)).size).toBe(THINGS.length);
    expect(new Set(THINGS.map((t) => t.key)).size).toBe(THINGS.length);
  });
  it('legt in jeder Runde sechs verschiedene Dateien ungeordnet vor', () => {
    for (let n = 1; n <= 99; n++) {
      const list = roundOf(n);
      expect(new Set(list).size).toBe(ROUND);
      expect(list).not.toEqual(sorted(list));
      expect(roundOf(n)).toEqual(list);
    }
  });
  it('führt von der kleinsten zur größten Datei', () => {
    for (let k = 0; k < ROUND; k++) expect(nextThing(orderView(3, k, ''))).toBe(sorted(roundOf(3))[k]);
    expect(nextThing(orderView(3, ROUND, ''))).toBeNull();
    expect(orderView(3, 99, '').done).toHaveLength(ROUND);
  });
  it('meldet falsche Wahl, richtige Wahl und das Ende', () => {
    const list = sorted(roundOf(1));
    const msg = (k: number, wrong = '') => orderMessage(de, { ...orderView(1, k, wrong), hidden: false });
    expect(msg(0, list[5]!.key).tone).toBe('no');
    expect(msg(1).tone).toBe('ok');
    // Schon Geordnetes kann nicht falsch sein
    expect(orderView(1, 1, list[0]!.key).wrong).toBeNull();
    expect(flat(msg(6).text)).toContain('2 Billionen Mal');
  });
});

describe('datenmengen: Übertragung', () => {
  it('stimmt mit den Prüfwerten des Steckbriefs', () => {
    expect(seconds(100 * MB, 100)).toBe(8);
    expect(seconds(4 * GB, 16)).toBe(2000);
    expect(flat(timeText(2000, 'de'))).toBe('33 min 20 s');
  });
  it('schreibt Zeiten ohne 60 Sekunden oder 60 Minuten', () => {
    const t = (s: number, lang: Lang = 'de') => flat(timeText(s, lang));
    expect([0, 0.032, 0.8, 59.94, 59.96, 60, 3599.7, 3600, 7199, 86_400, 320_000].map((s) => t(s))).toEqual(['0 s', '32 ms', '0,8 s', '59,9 s', '1 min', '1 min', '1 h', '1 h', '2 h', '1 Tag', '3 Tage 17 h']);
    expect(t(320_000, 'en')).toBe('3 days 17 h');
    for (let s = 60; s < 400_000; s += 977) expect(t(s)).not.toMatch(/\b60 (s|min)|\b24 h/);
  });
  it('lässt alle vier Verbindungen im richtigen Verhältnis laufen', () => {
    const s = timeView('film', 'b', 0.4, -1);
    const [a, b, c, d] = LINES.map((l) => progress(s, l));
    expect(a).toBeCloseTo(0.05);
    expect(b).toBeCloseTo(0.4);
    expect([c, d]).toEqual([1, 1]);
  });
  it('bietet beim Schätzen vier verschiedene Zeiten an, darunter die richtige', () => {
    for (const file of FILES)
      for (const line of LINES) {
        const s = timeView(file.key, line.key, 0, -1);
        const list = guesses(s.total, s.variant);
        expect(list.map((x) => x.factor)).toEqual(expect.arrayContaining([1, 1 / 8]));
        expect(list.find((x) => x.factor === 1)!.time).toBe(s.total);
        for (const lang of LANGS) expect(new Set(list.map((x) => timeText(x.time, lang))).size).toBe(4);
      }
  });
  it('widerlegt „100 MB mit 100 Mbit/s dauern eine Sekunde“', () => {
    const say = (factor: number) => {
      const variant = factor === 1 / 60 ? 1 : 0;
      const s = timeView('album', 'c', 0, -1);
      const guess = guesses(s.total, variant).findIndex((x) => x.factor === factor);
      return timeMessage(de, { ...s, guess, variant, hidden: false });
    };
    expect(say(1 / 8).tone).toBe('no');
    expect(flat(say(1 / 8).text)).toBe('1 s wären es mit 100 MB je Sekunde. Mbit/s zählt aber Bit: 12,5 MB je Sekunde, also 8 s.');
    expect(say(1).tone).toBe('ok');
    expect(say(1 / 60).text).toContain('viel zu kurz');
    const long = guesses(2000, 0).findIndex((x) => x.factor === 60);
    expect(timeMessage(de, { ...timeView('film', 'b', 0, long), variant: 0, hidden: false }).text).toContain('zu lang');
  });
  it('stellt die richtige Zeit nicht immer an dieselbe Stelle', () => {
    const places = FILES.flatMap((x) => LINES.map((l) => timeView(x.key, l.key, 0, -1))).map((x) => guesses(x.total, x.variant).findIndex((y) => y.factor === 1));
    expect(new Set(places)).toEqual(new Set([1, 2, 3]));
  });
  it('zeigt den Rechenweg erst nach dem Schätzen oder Starten', () => {
    expect(asking({ ...timeView('film', 'b', 0, -1), hidden: false })).toBe(true);
    expect(asking({ ...timeView('film', 'b', 0, 2), hidden: false })).toBe(false);
    expect(asking({ ...timeView('film', 'b', 0.1, -1), hidden: false })).toBe(false);
    expect(timeSteps(de, { ...timeView('film', 'b', 1, -1), hidden: false }).map(flat)).toEqual(['16 Mbit/s : 8 = 2 MB/s', '4000 MB : 2 MB/s = 2000 s = 33 min 20 s']);
  });
  it('fängt unbekannte Werte aus Links ab', () => {
    const s = timeView('nix', 'nix', 7, 9);
    expect([s.at, s.guess]).toEqual([1, -1]);
    expect(FILES).toContain(s.file);
  });
});

describe('datenmengen: Speicher füllen', () => {
  it('liest und schreibt die Anzahlen', () => {
    expect(readCounts('0.0.2000.1')).toEqual([0, 0, 2000, 1]);
    expect(readCounts('')).toEqual([0, 0, 0, 0]);
    expect(readCounts('a.-5.1e9.3')).toEqual([0, 0, 0, 3]);
    expect(readCounts(writeCounts([1000, 0, 5, 7]))).toEqual([1000, 0, 5, 7]);
  });
  it('bleibt beim Ändern in den Grenzen', () => {
    expect(changeCount([0, 0, 0, 0], 2, -1)).toEqual([0, 0, 0, 0]);
    expect(changeCount([0, 0, 0, 0], 2, 1)).toEqual([0, 0, LOADS[2]!.step, 0]);
    expect(changeCount([0, 0, MAX_COUNT, 0], 2, 1)[2]).toBe(MAX_COUNT);
  });
  it('rechnet belegt und frei', () => {
    const s = fillView('stick', '0.0.2000.1');
    expect([s.used, s.free]).toEqual([12 * GB, 4 * GB]);
    for (const x of STORES) expect(fillView(x.key, '').free).toBe(x.bytes);
  });
  it('meldet leer, Platz, zu wenig für einen Film, voll und zu viel', () => {
    const m = (raw: string) => fillMessage(de, { ...fillView('stick', raw), hidden: false });
    expect(m('').text).toContain('leer');
    expect(flat(m('0.0.2000.1').text)).toBe('Noch 4 GB frei. Das reicht für 1 Film.');
    expect(m('0.0.500.3').text).toContain('reicht das nicht mehr');
    expect(m('0.0.0.4')).toEqual({ text: 'Genau voll!', tone: 'ok' });
    expect(flat(m('1000.200.1500.3').text)).toContain('Es fehlen 3,6 GB');
  });
  it('braucht für einen Film so viel wie für 1000 Fotos', () => expect(LOADS[3]!.bytes).toBe(1000 * LOADS[2]!.bytes));
});

describe('datenmengen: Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('hat zwölf Arten auf zwei Niveaus und ist wiederholbar', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
    expect(makeTask(77)).toEqual(all[76]);
  });
  it('nimmt die richtige Antwort an und keine andere Auswahl', () => {
    for (const t of all) {
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      if (t.options) {
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
        expect(checkTask(t, '5')).toBe('invalid');
      }
    }
  });
  it('bietet nie zwei gleiche Antworten an', () => {
    for (const t of all) for (const lang of LANGS) if (t.options) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
  });
  it('verlangt nur Zahlen mit höchstens drei Nachkommastellen', () => {
    for (const t of all)
      if (!t.options) {
        expect(t.answer).toBeGreaterThan(0);
        expect(Math.round(t.answer * 1000) / 1000).toBe(t.answer);
      }
  });
  it('nennt die Lösung im Lösungstext', () => {
    for (const t of all) if (!t.options) for (const lang of LANGS) expect(flat(t.solution[lang])).toContain(flat(short(t.answer, lang, 4)));
  });
  it('lässt keine Platzhalter stehen', () => {
    for (const t of all) for (const lang of LANGS) expect([t.question[lang], t.solution[lang], ...(t.figure ?? []).map((x) => (typeof x === 'string' ? x : x[lang]))].join(' ')).not.toMatch(/\$\d|undefined|NaN/);
  });
  it('rechnet Bilder, Töne, Bitraten und Anzahlen richtig', () => {
    const nums = (t: (typeof all)[number]) => t.figure!.map((x) => (typeof x === 'string' ? x : x.de)).flatMap((x) => (x.match(/\d+/g) ?? []).map(Number));
    for (const t of all) {
      const n = t.figure ? nums(t) : [];
      if (t.kind === 7) expect(t.answer).toBeCloseTo((n[0]! * n[1]! * n[2]!) / 8000);
      if (t.kind === 10) expect(t.answer).toBeCloseTo((n[0]! * n[1]! * n[2]! * n[3]!) / 8000);
      if (t.kind === 11) expect(t.answer).toBe((n[0]! * 1000) / n[1]!);
      if (t.kind === 8 && n.length === 2) expect(t.answer).toBe((n[0]! * n[1]!) / 8);
    }
  });
  it('versteht Komma, Punkt, Leerzeichen und Einheiten', () => {
    expect(['2,5', '2.5', '1 000', '60 kB', ' 8 s '].map(readNumber)).toEqual([2.5, 2.5, 1000, 60, 8]);
    expect(['', 'abc', '-3', '1,2,3'].map(readNumber)).toEqual([null, null, null, null]);
  });
});

describe('datenmengen: Texte und Beispiele', () => {
  it('hat jeden Text in beiden Sprachen mit denselben Platzhaltern', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    const vars = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(vars(STRINGS.en[k]), k).toEqual(vars(STRINGS.de[k]));
  });
  it('hat zu jeder Ansicht ein Beispiel und eindeutige Namen', () => {
    expect(new Set(PRESETS.map((p) => p.values.mode))).toEqual(new Set(['bedarf', 'einheiten', 'ordnen', 'dauer', 'voll', 'ueben']));
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('verrät verdeckt nichts', () => {
    const media: Media = 'bild';
    const texts = [
      needMessage(de, { ...needView(media, f(2, 2, 8), '', false), hidden: true }),
      unitsMessage(de, { ...unitsView(3, 'GB'), hidden: true }),
      orderMessage(de, { ...orderView(1, 3, ''), hidden: true }),
      timeMessage(de, { ...timeView('film', 'b', 1, 0), hidden: true }),
      fillMessage(de, { ...fillView('stick', ''), hidden: true }),
    ];
    for (const m of texts) expect(m).toEqual({ text: STRINGS.de.hiddenMsg, tone: 'info' });
  });
  it('rechnet alle Alltagsgrößen in Byte', () => {
    expect(THINGS.find((t) => t.key === 'c')!.bytes).toBe(2 * KB);
    for (const t of [...THINGS, ...FILES, ...STORES]) expect(Number.isInteger(t.bytes)).toBe(true);
  });
});
