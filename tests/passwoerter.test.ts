/**
 * Tests der Simulation „Sichere Passwörter“: Möglichkeiten exakt gegen eine
 * unabhängige Rechnung und gegen vollständiges Aufzählen, Dauer samt Einheiten
 * und Rundung, Wörterbuchangriff gegen einen eigenen Nachbau, Passwortsätze,
 * Wiederverwenden, alle Zwei-Faktor-Fälle, Aufgaben, Beispiele, Texte, Bilder.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/passwoerter';
import {
  acronym,
  affectedCount,
  ALL_CHARS,
  axisPos,
  bigWords,
  breach,
  bruteRank,
  capitalize,
  charsEquivalent,
  CHARSETS,
  COMMON,
  DICE_WORDS,
  dictionaryAttack,
  duration,
  durationText,
  exactOrScientific,
  EXAMPLES,
  factorsOf,
  factorText,
  login,
  MARKS,
  meanTries,
  phraseCount,
  possibilities,
  powerText,
  rateOf,
  RATES,
  round2,
  roundSig,
  samples,
  scientific,
  SCENARIOS,
  SECOND,
  secondsFor,
  SENTENCES,
  SERVICES,
  SET_IDS,
  sizeOf,
  SPECIAL,
  STAGE_SIZE,
  STRATEGIES,
  SUBS,
  SUFFIXES,
  throwDice,
  universeAges,
  vaultPassword,
  WORDS,
  YEAR,
  type ServiceId,
  type Strategy,
} from '../src/simulations/informatik/passwoerter/model';
import { accountMessage, accountsOf, revealStep, ACCOUNT_STEPS } from '../src/simulations/informatik/passwoerter/scene-accounts';
import { countMessage, wheelChars } from '../src/simulations/informatik/passwoerter/scene-count';
import { dictLength, dictMessage, hitOf } from '../src/simulations/informatik/passwoerter/scene-dict';
import { factorMessage, FACTOR_STEPS, loginMessages } from '../src/simulations/informatik/passwoerter/scene-factor';
import { phraseLength, phraseMessage, phraseText } from '../src/simulations/informatik/passwoerter/scene-phrase';
import { TASK_EXTRA, TASK_TILE } from '../src/simulations/informatik/passwoerter/scene-quiz';
import { meanSeconds, rateRows, timeMessage } from '../src/simulations/informatik/passwoerter/scene-time';
import { STRINGS } from '../src/simulations/informatik/passwoerter/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/passwoerter/tasks';
import { IMAGES } from '../src/simulations/informatik/passwoerter/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');

/** Unabhängige Potenz: wiederholtes Malnehmen. */
const slow = (z: number, l: number): bigint => {
  let r = 1n;
  for (let i = 0; i < l; i++) r = r * BigInt(z);
  return r;
};

describe('Zeichenvorräte und Möglichkeiten', () => {
  it('die Vorräte haben 10, 26, 52, 62 und 94 verschiedene Zeichen', () => {
    expect(SET_IDS.map(sizeOf)).toEqual([10, 26, 52, 62, 94]);
    for (const id of SET_IDS) expect(new Set(CHARSETS[id].chars).size).toBe(sizeOf(id));
    expect(SPECIAL).toHaveLength(32);
    // genau die druckbaren ASCII-Zeichen ohne Leerzeichen
    expect([...ALL_CHARS].sort().join('')).toBe(Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).join(''));
  });
  it('exakt gegen wiederholtes Malnehmen', () => {
    for (const id of SET_IDS) for (let l = 1; l <= 21; l++) expect(possibilities(sizeOf(id), l)).toBe(slow(sizeOf(id), l));
    expect(possibilities(10, 4)).toBe(10000n);
    expect(possibilities(26, 4)).toBe(456976n);
    expect(possibilities(94, 8)).toBe(6095689385410816n);
    expect(possibilities(26, 12)).toBe(95428956661682176n);
  });
  it('kleine Räume: vollständiges Aufzählen ergibt genau die Anzahl und die Plätze', () => {
    for (const [chars, max] of [['abc', 4], ['0123456789', 3], ['ab', 6]] as const) {
      let level = [''];
      let before = 0;
      for (let l = 1; l <= max; l++) {
        level = level.flatMap((w) => [...chars].map((c) => w + c));
        expect(BigInt(level.length)).toBe(possibilities(chars.length, l));
        expect(new Set(level).size).toBe(level.length);
        level.forEach((w, i) => expect(bruteRank(w, chars)).toBe(BigInt(before + i + 1)));
        before += level.length;
      }
    }
    expect(() => bruteRank('x', 'ab')).toThrow();
  });
});

describe('große Zahlen', () => {
  it('Runden auf zwei Ziffern und Zahlwörter', () => {
    expect(roundSig(6095689385410816n)).toBe(6100000000000000n);
    expect(roundSig(995n)).toBe(1000n);
    expect(bigWords(456976n, 'de')).toBe('456\u202f976');
    expect(bigWords(456976n, 'en')).toBe('456,976');
    expect(bigWords(1000000n, 'de')).toBe('1 Million');
    expect(bigWords(2000000n, 'de')).toBe('2 Millionen');
    expect(bigWords(999999999n, 'de')).toBe('1 Milliarde');
    expect(bigWords(6095689385410816n, 'de')).toBe('6,1 Billiarden');
    expect(bigWords(95428956661682176n, 'en')).toBe('95 quadrillion');
    expect(bigWords(10n ** 39n, 'de')).toBe('1 Sextilliarde');
    expect(bigWords(10n ** 80n, 'de')).toBe('≈ 1 · 10⁸⁰');
  });
  it('wissenschaftlich, Potenz, Faktor', () => {
    expect(scientific(6095689385410816n, 'de')).toBe('≈ 6,1 · 10¹⁵');
    expect(scientific(10n ** 20n, 'en')).toBe('≈ 1 · 10²⁰');
    expect(exactOrScientific(10000n, 'de')).toBe('10\u202f000');
    expect(exactOrScientific(10n ** 20n, 'de')).toContain('10²⁰');
    expect(powerText(94, 12)).toBe('94¹²');
    expect(factorText(456976n, 10000n, 'de')).toBe('46');
    expect(factorText(15n, 10n, 'de')).toBe('1,5');
    expect(factorText(26n ** 12n, 26n ** 6n, 'de')).toBe('310 Millionen');
  });
});

describe('Dauer', () => {
  it('im Mittel die Hälfte aller Möglichkeiten', () => {
    expect(meanTries(10000n)).toBe(5000n);
    expect(meanTries(11n)).toBe(6n);
  });
  it('Sekunden bei jeder Annahme', () => {
    expect(secondsFor(5000n, RATES.seite)).toBe(500);
    expect(secondsFor(5000n, RATES.sperre)).toBe(1_800_000);
    expect(secondsFor(10n ** 10n, RATES.schnell)).toBe(1);
    expect(secondsFor(20_000n, RATES.langsam)).toBe(2);
    expect(secondsFor(1000n, rateOf('eigen', 3))).toBe(1);
    expect(rateOf('eigen', 99).tries).toBe(10n ** 13n);
    expect(rateOf('eigen', -5).tries).toBe(1n);
    expect(rateOf('eigen', 'x').tries).toBe(10n ** 6n);
    expect(rateOf('unsinn').id).toBe('schnell');
  });
  it('Einheiten und Rundung, auch an den Grenzen', () => {
    expect(duration(0.5)).toEqual({ unit: 'lt1', value: 0 });
    expect(duration(1)).toEqual({ unit: 's', value: 1 });
    expect(duration(59.4)).toEqual({ unit: 's', value: 59 });
    // 59,7 s würden auf „60 Sekunden“ gerundet: dann steht die nächste Einheit da
    expect(duration(59.7)).toEqual({ unit: 'min', value: 1 });
    expect(duration(60)).toEqual({ unit: 'min', value: 1 });
    expect(duration(500)).toEqual({ unit: 'min', value: 8.3 });
    expect(duration(3590)).toEqual({ unit: 'h', value: 1 });
    expect(duration(86399)).toEqual({ unit: 'd', value: 1 });
    expect(duration(1_800_000)).toEqual({ unit: 'd', value: 21 });
    expect(duration(YEAR)).toEqual({ unit: 'a', value: 1 });
    expect(round2(4816)).toBe(4800);
    expect(round2(0.04449)).toBe(0.044);
    expect(round2(0)).toBe(0);
  });
  it('Texte mit Einzahl, Mehrzahl und großen Zahlen', () => {
    expect(durationText(0.1, 'de')).toBe('weniger als 1 Sekunde');
    expect(durationText(1, 'de')).toBe('1 Sekunde');
    expect(durationText(2, 'en')).toBe('2 seconds');
    expect(durationText(3600, 'de')).toBe('1 Stunde');
    expect(durationText(500, 'de')).toBe('8,3 Minuten');
    expect(durationText(YEAR * 9700, 'de')).toBe('9\u202f700 Jahre');
    expect(durationText(YEAR * 3.5e6, 'de')).toBe('3,5 Millionen Jahre');
    expect(universeAges(YEAR)).toBeNull();
    expect(universeAges(YEAR * 13.8e9 * 3)).toBe(3);
  });
  it('Zeitstrahl: Marken steigen und bleiben im Bereich', () => {
    const pos = MARKS.map((m) => axisPos(m.s));
    expect(pos).toEqual([...pos].sort((a, b) => a - b));
    expect(axisPos(0.001)).toBe(0);
    expect(axisPos(1e99)).toBe(1);
    for (let i = 1; i < pos.length; i++) expect(pos[i]! - pos[i - 1]!).toBeGreaterThan(0.06);
  });
  it('Meldungen der Ansicht „Dauer“', () => {
    const s = { set: 'z' as const, len: 4, rate: RATES.seite, hidden: false };
    expect(meanSeconds(s)).toBe(500);
    expect(timeMessage(de, s).text).toContain('8,3 Minuten');
    expect(timeMessage(de, { ...s, hidden: true }).text).toBe(STRINGS.de.timeHidden);
    expect(timeMessage(de, { ...s, set: 'alle', len: 20 }).text).toContain('Weltalls');
    expect(rateRows(RATES.seite)).toHaveLength(4);
    expect(rateRows(rateOf('eigen', 2))).toHaveLength(5);
  });
});

/** Eigener Nachbau der Angriffsreihenfolge, unabhängig von den Generatoren. */
function rebuild(): string[] {
  const out = [...COMMON];
  for (let w = 0; w < WORDS.length; w++) {
    const forms = [WORDS[w]!, WORDS[w]![0]!.toUpperCase() + WORDS[w]!.slice(1)];
    for (let f = 0; f < 2; f++) for (let s = 0; s < SUFFIXES.length; s++) out.push(forms[f] + SUFFIXES[s]!);
  }
  for (const word of WORDS) {
    const used = SUBS.filter(([a]) => word.indexOf(a) >= 0);
    for (let mask = 1; mask < 2 ** used.length; mask++) {
      for (const form of [word, capitalize(word)]) {
        const changed = [...form]
          .map((c) => {
            const k = used.findIndex(([a]) => a === c.toLowerCase());
            return k >= 0 && (mask >> k) % 2 === 1 ? used[k]![1] : c;
          })
          .join('');
        for (const s of SUFFIXES) out.push(changed + s);
      }
    }
  }
  return out;
}

describe('Wörterbuchangriff', () => {
  const list = rebuild();
  it('jedes Beispiel fällt genau beim angegebenen Versuch', () => {
    expect(list).toHaveLength(STAGE_SIZE.liste + STAGE_SIZE.anhang + STAGE_SIZE.ersetzt);
    for (const e of EXAMPLES) {
      const hit = dictionaryAttack(e.word);
      const at = list.indexOf(e.word);
      if (at >= 0) {
        expect(hit.attempt, e.word).toBe(BigInt(at + 1));
        expect(hit.stage).toBe(at < STAGE_SIZE.liste ? 'liste' : at < STAGE_SIZE.liste + STAGE_SIZE.anhang ? 'anhang' : 'ersetzt');
      } else {
        expect(hit.stage).toBe('alles');
        expect(hit.attempt).toBe(BigInt(list.length) + bruteRank(e.word));
      }
    }
  });
  it('die Zahlen im Lernmaterial stimmen', () => {
    const at = (w: string) => Number(dictionaryAttack(w).attempt);
    expect(at('123456')).toBe(1);
    expect(at('passwort')).toBe(3);
    expect(at('Sommer2025')).toBe(516);
    expect(at('Sommer2026')).toBe(517);
    expect(at('P@ssw0rt')).toBe(9001);
    expect(at('kx7q') / 1e6).toBeCloseTo(9.4, 1);
    expect(at('r8#Lq2vW') / 1e15).toBeCloseTo(1.2, 1);
  });
  it('Regeln fallen vor dem Ausprobieren, Länge und Zufall danach', () => {
    const at = (id: string) => dictionaryAttack(EXAMPLES.find((e) => e.id === id)!.word).attempt;
    expect(at('e5') < at('e7')).toBe(true);
    expect(at('e7') < at('e8')).toBe(true);
  });
  it('Probezeilen enthalten den Treffer', () => {
    expect(samples('ersetzt', 'P@ssw0rt').around.at(-1)).toBe('P@ssw0rt');
    expect(samples('liste').first).toEqual(COMMON.slice(0, 3));
    expect(samples('anhang', 'gibtsnicht').around).toEqual([]);
  });
  it('Listen ohne doppelte Einträge und ohne Leerzeichen', () => {
    for (const l of [COMMON, WORDS, SUFFIXES]) {
      expect(new Set(l).size).toBe(l.length);
      expect(l.some((w) => w.includes(' '))).toBe(false);
    }
  });
  it('Schritte und Meldungen je Beispiel; verdeckt verraten sie nichts', () => {
    for (const e of EXAMPLES) {
      const n = dictLength(e.id);
      expect(dictLength(e.id, true)).toBe(5);
      for (let step = 1; step <= n; step++) {
        const s = { ex: e.id, step, rate: RATES.seite, hidden: false };
        const m = dictMessage(de, s);
        expect(m.done).toBe(step === n && n > 1);
        for (const l of LANGS) expect(dictMessage(view(l), s).text).not.toMatch(/[{}]|undefined|NaN/);
        const h = dictMessage(de, { ...s, hidden: true });
        expect(h.done).toBe(false);
        expect(h.text).toBe(fill(STRINGS.de.dictHidden, { w: e.word }));
      }
      expect(hitOf(e.id)).toEqual(dictionaryAttack(e.word));
    }
  });
});

describe('Passwortsätze, Merksätze, Manager', () => {
  it('Listenlänge hoch Anzahl der Wörter, nicht umgekehrt', () => {
    expect(phraseCount(7776, 5)).toBe(slow(7776, 5));
    expect(phraseCount(7776, 4)).toBe(3656158440062976n);
    expect(phraseCount(100, 3)).toBe(1_000_000n);
    expect(phraseCount(3, 2)).not.toBe(phraseCount(2, 3));
    expect(charsEquivalent(94n ** 8n)).toBe(8);
    expect(charsEquivalent(phraseCount(7776, 5))).toBeCloseTo(9.9, 1);
  });
  it('Würfel: je zwei Würfel wählen eines von 36 Wörtern, wiederholbar', () => {
    for (const l of LANGS) expect(new Set(DICE_WORDS[l]).size).toBe(36);
    for (let seed = 1; seed <= 200; seed++) {
      const t = throwDice(seed, 10);
      expect(throwDice(seed, 10)).toEqual(t);
      for (const x of t) {
        expect(x.a >= 1 && x.a <= 6 && x.b >= 1 && x.b <= 6).toBe(true);
        expect(x.index).toBe((x.a - 1) * 6 + x.b - 1);
      }
    }
    const all = new Set(Array.from({ length: 200 }, (_, i) => throwDice(i + 1, 10).map((x) => x.index)).flat());
    expect(all.size).toBe(36);
    expect(phraseText({ art: 'wuerfel', words: 4, list: 36, seed: 1, sentence: 0, step: 99, hidden: false }, 'de').split('-')).toHaveLength(4);
  });
  it('Merksatz: Anfangsbuchstaben, Zahlen ganz, Satzzeichen am Ende', () => {
    expect(acronym(SENTENCES.de[0]!).password).toBe('MHBfjM2W!');
    expect(acronym(SENTENCES.en[0]!).password).toBe('MdRe2sesm!');
    for (const l of LANGS) for (const s of SENTENCES[l]) expect(acronym(s).parts.map((p) => p.word).join(' ')).toBe(s);
  });
  it('Manager: je Dienst ein anderes Passwort mit 16 Zeichen', () => {
    const list = SERVICES.map((_, i) => vaultPassword(1, i));
    expect(new Set(list).size).toBe(SERVICES.length);
    for (const p of list) {
      expect(p).toHaveLength(16);
      for (const c of p) expect(ALL_CHARS).toContain(c);
    }
  });
  it('Meldungen', () => {
    const s = { art: 'wuerfel' as const, words: 5, list: 7776, seed: 1, sentence: 0, step: 6, hidden: false };
    expect(phraseLength(s)).toBe(6);
    expect(phraseLength({ ...s, art: 'merk' })).toBe(1);
    expect(phraseMessage(de, s).text).toContain('28 Trillionen');
    expect(phraseMessage(de, { ...s, hidden: true }).text).toBe(STRINGS.de.phraseHidden);
    for (const art of ['wuerfel', 'merk', 'manager'] as const)
      for (let step = 1; step <= 6; step++) for (const l of LANGS) expect(phraseMessage(view(l), { ...s, art, step }).text).not.toMatch(/[{}]|undefined/);
  });
});

/** Unabhängige Regel: Welche Konten fallen? */
function oracle(strategy: Strategy, leaked: ServiceId, second: boolean): number {
  const important = ['post', 'lern'];
  const same = (a: string): boolean => {
    if (strategy === 'gleich' || strategy === 'muster') return true;
    if (strategy === 'zwei') return important.includes(a) === important.includes(leaked);
    return false;
  };
  const mail = !second && (leaked === 'post' || same('post'));
  return SERVICES.filter((s) => s.id === leaked || (!(second && important.includes(s.id)) && (same(s.id) || mail))).length;
}

describe('Wiederverwenden', () => {
  it('alle Kombinationen zählen richtig', () => {
    for (const strategy of STRATEGIES)
      for (const s of SERVICES)
        for (const second of [false, true]) {
          const list = breach(strategy, s.id, second);
          expect(affectedCount(list), `${strategy} ${s.id} ${second}`).toBe(oracle(strategy, s.id, second));
          expect(list.filter((a) => a.fate === 'leck').map((a) => a.id)).toEqual([s.id]);
          for (const a of list) if (a.second && a.id !== s.id) expect(['zf', 'sicher']).toContain(a.fate);
        }
  });
  it('feste Fälle', () => {
    expect(affectedCount(breach('gleich', 'spiele', false))).toBe(6);
    expect(affectedCount(breach('gleich', 'spiele', true))).toBe(4);
    expect(affectedCount(breach('zwei', 'laden', false))).toBe(4);
    expect(affectedCount(breach('eigen', 'spiele', false))).toBe(1);
    expect(affectedCount(breach('eigen', 'post', false))).toBe(6);
    // Zweiter Faktor am Postfach: Das gestohlene Passwort öffnet es nicht, also auch kein Zurücksetzen
    expect(affectedCount(breach('eigen', 'post', true))).toBe(1);
    expect(breach('eigen', 'post', false).find((a) => a.id === 'chat')!.fate).toBe('reset');
    expect(breach('muster', 'chat', false).find((a) => a.id === 'laden')!.fate).toBe('muster');
    expect(new Set(breach('eigen', 'chat', false).map((a) => a.label)).size).toBe(6);
  });
  it('Schicksal wird schrittweise sichtbar, verdeckt nie', () => {
    const s = { strategy: 'gleich' as const, leaked: 'spiele' as const, second: false, step: ACCOUNT_STEPS, hidden: false };
    for (const a of accountsOf(s)) expect(revealStep(a.fate)).toBeLessThanOrEqual(ACCOUNT_STEPS);
    expect(accountMessage(de, s).text).toContain('Alle 6');
    expect(accountMessage(de, { ...s, strategy: 'eigen' }).text).toContain('Nur 1 von 6');
    expect(accountMessage(de, { ...s, hidden: true }).text).toBe(STRINGS.de.accHidden);
    for (const strategy of STRATEGIES) for (let step = 1; step <= 4; step++) for (const l of LANGS) expect(accountMessage(view(l), { ...s, strategy, step }).text).not.toMatch(/[{}]|undefined/);
  });
});

describe('Zwei-Faktor-Anmeldung', () => {
  const table: Record<string, string> = {
    'keiner ich': 'du', 'keiner pw': 'angreifer', 'keiner geraet': 'abgewehrt', 'keiner beides': 'angreifer', 'keiner phishing': 'angreifer',
    'code ich': 'du', 'code pw': 'abgewehrt', 'code geraet': 'abgewehrt', 'code beides': 'angreifer', 'code phishing': 'angreifer',
    'push ich': 'du', 'push pw': 'abgewehrt', 'push geraet': 'abgewehrt', 'push beides': 'abgewehrt', 'push phishing': 'angreifer',
  };
  it('alle 15 Fälle', () => {
    for (const f of SECOND) for (const s of SCENARIOS) expect(login(f, s).outcome, `${f} ${s}`).toBe(table[`${f} ${s}`]);
    expect(Object.keys(table)).toHaveLength(SECOND.length * SCENARIOS.length);
  });
  it('Faktoren: Zwei-Faktor heißt zwei verschiedene Arten', () => {
    expect(factorsOf('keiner')).toEqual(['wissen']);
    expect(factorsOf('code')).toEqual(['wissen', 'besitz']);
    expect(factorsOf('push')).toEqual(['wissen', 'besitz', 'merkmal']);
  });
  it('Abläufe haben Texte, enden mit dem Ergebnis und verraten verdeckt nichts', () => {
    for (const f of SECOND)
      for (const s of SCENARIOS) {
        const ms = loginMessages(f, s);
        for (const m of ms) for (const l of LANGS) expect((STRINGS[l] as Record<string, string>)[m.key], m.key).toBeDefined();
        const last = ms.at(-1)!;
        expect(last.step).toBe(FACTOR_STEPS);
        expect(last.key).toBe(login(f, s).outcome === 'abgewehrt' ? 'mDenied' : 'mIn');
        expect(ms.map((m) => m.step)).toEqual(ms.map((m) => m.step).sort());
        const st = { second: f, scenario: s, step: FACTOR_STEPS, hidden: true };
        expect(factorMessage(de, st).text).toBe(STRINGS.de.fHidden);
        for (let step = 1; step <= FACTOR_STEPS; step++) for (const l of LANGS) expect(factorMessage(view(l), { ...st, step, hidden: false }).text).not.toMatch(/[{}]|undefined/);
      }
  });
});

describe('Vergleich A und B', () => {
  const s = (a: [string, number], b: [string, number]) => countMessage(de, { a: { set: a[0] as 'z', len: a[1] }, b: { set: b[0] as 'z', len: b[1] }, hidden: false }).text;
  it('nennt Sieger, Faktor und die passende Fehlvorstellung', () => {
    expect(s(['z', 4], ['k', 4])).toContain('B hat 46-mal');
    expect(s(['alle', 8], ['k', 12])).toContain('längere Passwort gewinnt');
    expect(s(['k', 6], ['k', 12])).toContain('Doppelt so lang');
    expect(s(['k', 6], ['k', 7])).toContain('mit 26');
    expect(s(['k', 6], ['k', 6])).toBe(STRINGS.de.cmpEqual);
    expect(countMessage(de, { a: { set: 'z', len: 4 }, b: { set: 'k', len: 4 }, hidden: true }).text).toBe(STRINGS.de.countHidden);
  });
  it('Zahlenräder zeigen nur Zeichen des Vorrats', () => {
    for (const id of SET_IDS) for (const c of wheelChars(id, 20)) expect(CHARSETS[id].chars).toContain(c);
  });
});

describe('Aufgaben 1 bis 999', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus, reproduzierbar, Lösung wird angenommen, keine doppelten Antworten', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(all.filter((t) => t.level === 'basic')).toHaveLength(501);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      for (const l of LANGS) {
        expect(`${t.question[l]} ${t.solution[l]}`, `Nr. ${t.n}`).not.toMatch(/undefined|NaN|[{}]/);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n}`).toBe(t.options.length);
      }
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer)), `Nr. ${t.n}`).toBe('ok');
      expect(checkTask(t, String(t.options ? ((t.answer + 1) % t.options.length) + 1 : t.answer + 1))).toBe('wrong');
    }
  });
  it('Zahlen und Auswahl unabhängig nachgerechnet', () => {
    for (const t of all) {
      const q = t.question.de;
      const num = (re: RegExp) => Number(re.exec(q)![1]!.replace(/\D/g, ''));
      const right = t.options?.[t.answer]?.de;
      if (t.kind === 1) expect(BigInt(t.answer)).toBe(slow(10, num(/hat (\d+) Räder/)));
      if (t.kind === 2) {
        const [z, len] = [num(/Vorrat von (\d+)/), num(/hat (\d+) Zeichen/)];
        expect(right).toBe(powerText(z, len));
      }
      if (t.kind === 3) {
        const at = t.options!.map((o) => dictionaryAttack(o.de).attempt);
        expect(at[t.answer]).toBe(at.reduce((a, b) => (b < a ? b : a)));
      }
      if (t.kind === 4) {
        const n = t.options!.map((o) => {
          const len = Number(/^(\d+)/.exec(o.de)![1]);
          const size = /94/.test(o.de) ? 94 : Number(/\((\d+)\)/.exec(o.de)![1]);
          return slow(size, len);
        });
        expect(n.filter((x) => x >= n[t.answer]!)).toHaveLength(1);
      }
      if (t.kind === 5) {
        const leaked = SERVICES.find((s) => q.includes(`Dienst „${s.name.de}“`))!.id;
        const strategy: Strategy = q.includes('Überall steht') ? 'gleich' : q.includes('Passwort B') ? 'zwei' : 'eigen';
        const second = q.includes('verlangen zusätzlich');
        expect(t.answer, `Nr. ${t.n}: ${q}`).toBe(oracle(strategy, leaked, second));
      }
      if (t.kind === 6) expect(right).toMatch(/Code aus einer App|Chipkarte und PIN|Fingerabdruck/);
      if (t.kind === 7) expect(t.answer).toBe(q.includes('alle 94') ? 94 : num(/\((\d+)\)/));
      if (t.kind === 8) {
        const [len, rate] = [num(/PIN mit (\d+)/), num(/Annahme: ([\d\u202f]+) Versuche/)];
        expect(t.answer).toBe(10 ** len / 2 / rate);
        expect(Number.isInteger(t.answer)).toBe(true);
      }
      if (t.kind === 9) expect(BigInt(t.answer)).toBe(slow(num(/hat (\d+) Wörter/), num(/aus (\d+) zufällig/)));
      if (t.kind === 10) {
        const [z, len] = [num(/aus (\d+) möglichen/), num(/von (\d+) auf/)];
        expect(right).toBe(`${powerText(z, len)}-mal so viele`);
      }
      if (t.kind === 11) {
        const second = q.includes('Code aus einer App') ? 'code' : 'push';
        const wanted = q.includes('gelingt') ? 'angreifer' : 'abgewehrt';
        const scen = (text: string) => (text.startsWith('Phishing') ? 'phishing' : text.includes('nur das Passwort') ? 'pw' : text.includes('nur das Smartphone') ? 'geraet' : 'beides');
        t.options!.forEach((o, i) => expect(login(second, scen(o.de)).outcome === wanted, `Nr. ${t.n}: ${o.de}`).toBe(i === t.answer));
      }
      if (t.kind === 12) expect(right).toMatch(/^Sofort/);
      if (t.answer > 0 && !t.options && t.kind !== 5) expect(t.solution.de.replace(/\u202f/g, ''), `Nr. ${t.n}`).toContain(String(t.answer));
    }
  });
  it('ungültige Eingaben zählen nicht; Tausendertrennung wird angenommen', () => {
    const number = makeTask(1);
    const pick = makeTask(2);
    for (const x of ['', 'a', '-1', '0', '9', '1e3', '1234567890123']) expect(checkTask(pick, x), x).toBe('invalid');
    for (const x of ['', 'x', '-3']) expect(checkTask(number, x), x).toBe('invalid');
    expect(checkTask({ ...number, answer: 10000 }, '10 000')).toBe('ok');
    expect(checkTask({ ...number, answer: 10000 }, '10.000')).toBe('ok');
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(-7).n).toBe(1);
  });
  it('jede Art hat Kacheln', () => {
    for (let k = 1; k <= TASK_COUNT; k++) {
      expect(IMAGES[TASK_TILE[k]!]).toBeDefined();
      for (const x of TASK_EXTRA[k]!) expect(IMAGES[x]).toBeDefined();
    }
  });
});

describe('Parameter, Beispiele, Datenschutz, Texte, Bilder', () => {
  it('es gibt kein Feld für ein eigenes Passwort', () => {
    const texts = sim.params.filter((q) => q.type === 'text').map((q) => q.key);
    expect(texts.sort()).toEqual(['qa', 'st']);
    const qa = sim.params.find((q) => q.key === 'qa')! as unknown as { visibleIf: (v: Record<string, unknown>) => boolean };
    for (const mode of ['moeglich', 'dauer', 'woerter', 'saetze', 'konten', 'faktor']) expect(qa.visibleIf({ mode })).toBe(false);
    for (const f of ['model', 'index', 'tasks', 'scene-dict']) expect(readFileSync(`src/simulations/informatik/passwoerter/${f}.ts`, 'utf8')).not.toMatch(/type="password"|createElement\('input'/);
  });
  it('alle Beispiele sind gültige, sichtbare Werte und kommen an', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...preset.values };
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
    }
    expect(new Set(sim.presets!.map((q) => q.id)).size).toBe(sim.presets!.length);
  });
  it('kaputte Werte aus Links werden auf gültige Werte gebracht', () => {
    for (const def of sim.params) {
      for (const bad of [-1e9, 1e9, Number.NaN, 'unsinn', '']) {
        const v = sanitize(def, bad);
        if (def.type === 'number') expect(v === undefined || (Number(v) >= def.min! && Number(v) <= def.max!), `${def.key} ${bad}`).toBe(true);
        if (def.type === 'choice' && v !== undefined) expect(def.options.map((o) => o.value)).toContain(v);
      }
    }
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const holes = (s: string) => [...new Set(s.match(/\{\w+/g) ?? [])].sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('Lernmaterial: Links nutzen nur vorhandene Parameter und Werte', () => {
    for (const l of LANGS) {
      const md = readFileSync(`src/content/simulations/${l}/passwoerter.md`, 'utf8');
      const links = [...md.matchAll(/\]\(\?([^)]+)\)/g)].map((m) => new URLSearchParams(m[1]));
      expect(links.length).toBeGreaterThan(20);
      for (const q of links)
        for (const [k, v] of q) {
          if (k === '_hide') continue;
          const def = sim.params.find((p) => p.key === k)!;
          expect(def, `${l} ${k}`).toBeDefined();
          if (def.type === 'choice') expect(def.options.map((o) => o.value), `${k}=${v}`).toContain(v);
          if (def.type === 'number') expect(sanitize(def, Number(v))).toBe(Number(v));
        }
    }
  });
  it('jedes Bild steht in docs/BILDER.md, liegt vor oder ist in der Wunschliste', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const f of Object.values(IMAGES)) {
      expect(docs).toContain(`src/assets/sims/passwoerter/${f}`);
      if (!existsSync(`src/assets/sims/passwoerter/${f}`)) expect(wish).toContain(f);
    }
    expect(existsSync('src/simulations/informatik/passwoerter/thumb.svg')).toBe(true);
  });
});
