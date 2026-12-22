/**
 * Tests der Simulation „Asymmetrische Verschlüsselung“: Abläufe und Besitz,
 * Schlüsselpaare, Signatur, Schlüsselzahlen, Rechnen, Aufgaben, Beispiele, Texte.
 * Der Rechenkern selbst: tests/krypto-modular.test.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { applyKey } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/asymmetrische-verschluesselung';
import {
  asymmetricKeys,
  canRead,
  checkNumber,
  FLOWS,
  holdingsAfter,
  keyId,
  NOTES,
  openers,
  opens,
  PAIRS,
  pairOf,
  partner,
  PEOPLE,
  readers,
  SIGN_KEYS,
  signCase,
  symmetricKeys,
  TARGETS,
  TRY_KEYS,
  type Attack,
  type FlowId,
  type Item,
  type PairId,
} from '../src/simulations/informatik/asymmetrische-verschluesselung/model';
import { countMessage, seat } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-count';
import { along, flowLayout, flowMessage, sendPath, whyText } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-flow';
import { tryMessage } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-keys';
import { attackMessage, attackRow, clampMessage, mathAt, mathLength, mathMessage, mathRun, TARGET_IDS } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-math';
import { itemRow } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-parts';
import { SIGN_STEPS, signMessage, signSums } from '../src/simulations/informatik/asymmetrische-verschluesselung/scene-sign';
import { STRINGS } from '../src/simulations/informatik/asymmetrische-verschluesselung/strings';
import { chain, checkTask, makeTask, messageFor, TASK_COUNT } from '../src/simulations/informatik/asymmetrische-verschluesselung/tasks';
import { IMAGES } from '../src/simulations/informatik/asymmetrische-verschluesselung/tiles';

const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});
const de = view('de');
const LANGS = ['de', 'en'] as const;
const FLOW_IDS = Object.keys(FLOWS) as FlowId[];
const end = (f: FlowId) => readers(FLOWS[f], FLOWS[f].length);

describe('Abläufe: Wer kann am Ende lesen?', () => {
  it('Eve liest genau dann mit, wenn der Schlüssel abgehört oder ausgetauscht wurde', () => {
    expect(end('leitung')).toEqual(['alice', 'bob', 'eve']);
    expect(end('treffen')).toEqual(['alice', 'bob']);
    expect(end('schloss')).toEqual(['bob']);
    expect(end('ohne')).toEqual(['alice', 'bob', 'eve']);
    expect(end('mit')).toEqual(['alice', 'bob']);
  });
  it('in keinem Ablauf verlässt ein privater Schlüssel seine Person', () => {
    for (const f of FLOW_IDS)
      for (let k = 0; k <= FLOWS[f].length; k++) {
        const h = holdingsAfter(FLOWS[f], k);
        for (const who of [...PEOPLE, 'tafel'] as const) for (const i of h[who]) if (i.kind === 'priv') expect(i.owner, `${f} ${k}`).toBe(who);
      }
  });
  it('niemand bekommt Klartext, ohne vorher lesen zu können (außer beim Schreiben)', () => {
    for (const f of FLOW_IDS)
      FLOWS[f].forEach((s, k) => {
        for (const g of s.gain ?? []) if (g.item.kind === 'text' && g.who !== 'alice') expect(readers(FLOWS[f], k), `${f} Schritt ${k + 1}`).toContain(g.who);
      });
  });
  it('gesendet wird nur, was die Person hat oder mit ihren Schlüsseln herstellen kann', () => {
    for (const f of FLOW_IDS)
      FLOWS[f].forEach((s, k) => {
        if (!s.send) return;
        const { from, item } = s.send;
        const mine = holdingsAfter(FLOWS[f], k)[from];
        const has = (test: (i: Item) => boolean) => mine.some(test);
        const ok =
          item.kind === 'box'
            ? has((i) => i.kind === 'box' && keyId(i.opens) === keyId(item.opens)) || (canRead(mine) && has((i) => (item.opens.type === 'sym' ? i.kind === 'sym' : i.kind === 'pub' && i.owner === (item.opens as { owner: string }).owner)))
            : has((i) => i.kind === item.kind && (i.kind !== 'pub' || (item.kind === 'pub' && i.owner === item.owner)));
        expect(ok, `${f} Schritt ${k + 1}`).toBe(true);
      });
  });
  it('Meldung zur Person nennt den fehlenden Schlüssel', () => {
    expect(whyText(de, 'schloss', 5, 'eve').text).toBe('Eve hat die Kiste, aber nicht den Schlüssel, der sie öffnet (Bob: privat).');
    expect(whyText(de, 'schloss', 5, 'bob')).toEqual({ text: 'Bob hat die Kiste und den passenden Schlüssel (Bob: privat). Also ist die Nachricht lesbar.', tone: 'ok' });
    expect(whyText(de, 'leitung', 4, 'eve').tone).toBe('no');
    expect(whyText(de, 'leitung', 1, 'bob').text).toContain('hat die Nachricht nicht');
  });
  it('Text und Berechnung widersprechen sich nicht: Die Erklärung passt zu „Wer kann lesen?“', () => {
    for (const f of FLOW_IDS)
      for (let k = 1; k <= FLOWS[f].length; k++)
        for (const who of PEOPLE) {
          const good = readers(FLOWS[f], k).includes(who);
          expect(whyText(de, f, k, who).tone, `${f} ${k} ${who}`).toBe(good ? (who === 'eve' ? 'no' : 'ok') : 'info');
        }
  });
  it('Aufgabenlink verdeckt Auflösungen', () => {
    const s = { flow: 'leitung' as const, step: 5, move: null, picked: null, hidden: true };
    expect(flowMessage(de, s).text).toBe(STRINGS.de.guess);
    expect(flowMessage(de, { ...s, picked: 'eve' }).text).toBe(STRINGS.de.guess);
    expect(flowMessage(de, { ...s, hidden: false }).text).toContain('Eve aber auch');
    expect((sim.readouts as { key: string; spoiler?: boolean }[]).find((r) => r.key === 'res')!.spoiler).toBe(true);
  });
});

describe('Bühne', () => {
  it('Karten überlappen sich nicht und liegen im Bild', () => {
    for (const [w, compact] of [
      [760, false],
      [353, true],
    ] as const)
      for (const board of [true, false]) {
        const L = flowLayout(w, compact, board);
        const all = [...PEOPLE.map((p) => L.cards[p]), ...(L.board ? [L.board] : [])];
        all.forEach((a, i) => {
          expect(a.x).toBeGreaterThanOrEqual(0);
          expect(a.x + a.w).toBeLessThanOrEqual(w);
          expect(a.y + a.h).toBeLessThanOrEqual(L.bottom);
          for (const b of all.slice(i + 1)) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
        });
      }
  });
  it('alle Gegenstände passen lesbar in die Karten', () => {
    for (const f of FLOW_IDS)
      for (const compact of [true, false]) {
        const L = flowLayout(compact ? 353 : 760, compact, f === 'schloss');
        for (let k = 1; k <= FLOWS[f].length; k++) for (const p of PEOPLE) expect(itemRow(L.cards[p].h - 36, holdingsAfter(FLOWS[f], k)[p].length, p === 'eve' ? 2 : 1), `${f} ${k} ${p}`).toBeGreaterThanOrEqual(20);
      }
  });
  it('Weg: beginnt bei der sendenden Person und endet am Ziel bzw. abgefangen bei Eve', () => {
    const L = flowLayout(760, false, true);
    const item: Item = { kind: 'sym' };
    expect(along(sendPath(L, { from: 'alice', to: 'bob', item }), 0)).toEqual(L.port.alice);
    expect(along(sendPath(L, { from: 'alice', to: 'bob', item }), 1)).toEqual(L.port.bob);
    expect(along(sendPath(L, { from: 'alice', to: 'bob', item, caught: true }), 1)).toEqual(L.port.eve);
    expect(along(sendPath(L, { from: 'eve', to: 'alice', item }), 1)).toEqual(L.port.alice);
    expect(along(sendPath(L, { from: 'bob', to: 'tafel', item }), 1)).toEqual(L.port.tafel);
  });
});

describe('Welcher Schlüssel öffnet?', () => {
  it('genau der andere Schlüssel desselben Paars', () => {
    for (const lock of TRY_KEYS) {
      expect(TRY_KEYS.filter((k) => opens(lock, k)).map(keyId)).toEqual([keyId(partner(lock))]);
      expect(partner(partner(lock))).toEqual(lock);
    }
    expect(partner({ type: 'sym' })).toEqual({ type: 'sym' });
  });
  it('öffentlich verschlossen: eine Person; privat verschlossen: alle', () => {
    expect(TRY_KEYS.map((k) => openers(k))).toEqual([['bob'], ['alice', 'bob', 'eve'], ['alice'], ['alice', 'bob', 'eve']]);
  });
  it('Meldungen', () => {
    const s = { lock: 0, open: null, hidden: false };
    expect(tryMessage(de, s).text).toBe(STRINGS.de.tStart);
    expect(tryMessage(de, { ...s, open: 0 }).text).toContain('Derselbe Schlüssel');
    expect(tryMessage(de, { ...s, open: 1 }).tone).toBe('ok');
    expect(tryMessage(de, { ...s, open: 3 }).text).toContain('gehören nicht zusammen');
    expect(tryMessage(de, { ...s, lock: 3, open: 2 }).text).toContain('Geheim ist nichts');
    expect(tryMessage(de, { ...s, open: 1, hidden: true }).text).toBe(STRINGS.de.guess);
  });
});

describe('Schlüssel zählen', () => {
  it('Paare einzeln abgezählt', () => {
    for (let n = 2; n <= 20; n++) {
      let pairs = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs++;
      expect(symmetricKeys(n)).toBe(pairs);
      expect(asymmetricKeys(n)).toBe(2 * n);
    }
  });
  it('Meldung wechselt bei 5 Personen', () => {
    const at = (n: number, person: number | null = null) => countMessage(de, { n, person, hidden: false });
    expect(at(4)).toContain('sparsamer');
    expect(at(5)).toContain('beide Male 10');
    expect(at(6)).toContain('Symmetrisch 15');
    expect(at(20, 3)).toContain('Person 4: symmetrisch 19');
    expect(seat(0, 0, 10, 4, 1).x).toBeCloseTo(10);
  });
});

describe('Digitale Signatur', () => {
  const attacks: Attack[] = ['keiner', 'text', 'falsch'];
  it('gültig genau ohne Eingriff, bei allen Nachrichten in beiden Sprachen', () => {
    for (const lang of LANGS) for (let i = 1; i <= NOTES.length; i++) for (const a of attacks) expect(signCase(i, a, lang).valid, `${lang} ${i} ${a}`).toBe(a === 'keiner');
  });
  it('Prüfzahl: Buchstabennummern und Ziffern, Rest durch 33', () => {
    expect(checkNumber('AB 3')).toBe(6);
    expect(checkNumber('Z')).toBe(26);
    expect(checkNumber('ZH')).toBe(1);
    expect(checkNumber('')).toBe(0);
    expect(checkNumber('Treffen um 3 Uhr')).toBe(26);
  });
  it('die Zahlen ändern sich beim Unterschreiben sichtbar und die Signatur öffnet sich zur Prüfzahl', () => {
    for (const lang of LANGS)
      for (let i = 1; i <= NOTES.length; i++) {
        const c = signCase(i, 'keiner', lang);
        expect(c.signature).not.toBe(c.hash);
        expect(applyKey(c.signature, SIGN_KEYS.alice.e, SIGN_KEYS.alice.n)).toBe(c.hash);
        const f = signCase(i, 'falsch', lang);
        expect(applyKey(f.signature, SIGN_KEYS.eve.e, SIGN_KEYS.eve.n)).toBe(f.hash);
      }
  });
  it('Meldungen und Rechnung', () => {
    const s = { note: 1, attack: 'keiner' as Attack, step: SIGN_STEPS, hidden: false };
    expect(signSums(signCase(1, 'keiner', 'de'))).toEqual({ sign: '26^7 mod 33 = 5', open: '5^3 mod 33 = 26' });
    expect(signMessage(de, s).tone).toBe('ok');
    expect(signMessage(de, { ...s, attack: 'text' }).text).toContain('etwas verändert');
    expect(signMessage(de, { ...s, attack: 'falsch' }).text).toContain('Fälschung');
    expect(signMessage(de, { ...s, hidden: true }).text).toBe(STRINGS.de.guess);
    for (const a of attacks) for (let step = 1; step <= SIGN_STEPS; step++) expect(signMessage(de, { ...s, attack: a, step }).text).not.toMatch(/[{}]/);
  });
});

describe('Kleine Zahlen', () => {
  it('jede Zahl kommt zurück, die Schritte passen zur direkten Rechnung', () => {
    for (const pair of Object.keys(PAIRS))
      for (const way of ['ver', 'sig'] as const) {
        const { n } = pairOf(pair);
        for (let m = 0; m < n; m++) {
          const r = mathRun({ pair, m, way });
          expect(r.back).toBe(m);
          expect(r.a[r.a.length - 1]!.after).toBe(r.c);
          expect(r.b[r.b.length - 1]!.after).toBe(m);
        }
      }
  });
  it('Schritte: erst die eine, dann die andere Hälfte', () => {
    const s = { pair: '33', m: 4, way: 'ver' as const };
    const run = mathRun(s);
    expect([run.c, run.back, mathLength(s)]).toEqual([31, 4, 11]);
    expect(mathAt(run, 1)).toMatchObject({ half: 0, now: null });
    expect(mathAt(run, 4)).toMatchObject({ half: 1, done: 3 });
    expect(mathAt(run, 5)).toMatchObject({ half: 2, done: 1 });
    expect(mathAt(run, 11)).toMatchObject({ half: 2, done: 7 });
    expect(mathMessage(de, { ...s, step: 4, hidden: false }).text).toBe('16 · 4 = 64. Das ist eine volle Runde zu 33, Rest 31. Geheimzahl: 31.');
    expect(mathMessage(de, { ...s, step: 11, hidden: false })).toMatchObject({ tone: 'ok' });
    expect(mathMessage(de, { ...s, step: 11, hidden: true }).text).toBe(STRINGS.de.guess);
  });
  it('ungültige Eingaben: Ersatzpaar und Begrenzung auf 0 bis n − 1', () => {
    expect(pairOf('99').n).toBe(33);
    expect([clampMessage(84, 33), clampMessage(-2, 33), clampMessage(Number.NaN, 33)]).toEqual([32, 0, 0]);
  });
  it('Angriff: Primzahlen und Versuche einzeln nachgezählt', () => {
    for (const id of TARGET_IDS) {
      const a = attackRow(id);
      expect(a.n).toBe(Number(id));
      expect(a.p * a.q).toBe(TARGETS[id][0] * TARGETS[id][1]);
      let tries = 1;
      for (let d = 2; a.n % d; d += d === 2 ? 1 : 2) tries++;
      expect(a.tries).toBe(tries);
    }
    expect(attackMessage(de, { target: '10403', hidden: false })).toContain('101 · 103');
    expect(String(2n ** 2048n)).toHaveLength(617);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus, reproduzierbar, mit eindeutiger Antwort', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(all.filter((t) => t.level === 'basic')).toHaveLength(120);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      for (const l of LANGS) {
        expect(`${t.question[l]} ${t.solution[l]}`).not.toMatch(/undefined|NaN|[{}]/);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n}`).toBe(t.options.length);
      }
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
    }
  });
  it('Zahlenaufgaben unabhängig nachgerechnet', () => {
    const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
    const slow = (b: number, e: number, n: number) => Array.from({ length: e }).reduce<number>((r) => (r * b) % n, 1);
    for (const t of all) {
      const q = nums(t.question.de);
      if (t.kind === 4) expect(t.answer).toBe((q[0]! * (q[0]! - 1)) / 2);
      if (t.kind === 5) expect(t.answer).toBe(q[0]! * 2);
      if (t.kind === 7) expect(t.answer).toBe(slow(q[2]!, 3, q[0]!));
      if (t.kind === 8) expect(t.answer).toBe(slow(q[0]!, 7, q[1]!));
      if (t.kind === 9) expect(t.options![t.answer]!.de.startsWith('Ja')).toBe(slow(q[1]!, 3, 33) === q[0]!);
      if (t.kind === 11) expect(q[0]! % t.answer).toBe(0);
      if (t.kind === 12) expect(t.answer).toBe((q[0]! * (q[0]! - 1)) / 2 - 2 * q[0]!);
    }
  });
  it('Nachrichtenzahlen verändern sich beim Verschlüsseln und brauchen einen Rest', () => {
    for (const id of Object.keys(PAIRS) as PairId[])
      for (let i = 0; i < 20; i++) {
        const m = messageFor(id, i, 3);
        expect(applyKey(m, 3, PAIRS[id].n)).not.toBe(m);
        expect(m ** 3).toBeGreaterThanOrEqual(PAIRS[id].n);
      }
    expect(chain(4, 3, 33)).toBe('4 · 4 = 16; 16 · 4 = 64 → 31');
  });
  it('ungültige Eingaben zählen nicht', () => {
    const [pick, number] = [makeTask(1), makeTask(4)];
    for (const x of ['', 'a', '-1', '0', '9', '1,5']) expect(checkTask(pick, x)).toBe('invalid');
    expect(checkTask(number, 'x')).toBe('invalid');
    expect(checkTask(number, String(number.answer + 1))).toBe('wrong');
    expect(makeTask(Number.NaN).n).toBe(1);
  });
});

describe('Beispiele, Texte, Bilder', () => {
  it('alle Beispiele sind gültige Werte', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...preset.values };
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
    }
    expect(new Set(sim.presets!.map((q) => q.id)).size).toBe(sim.presets!.length);
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const holes = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('jedes Bild steht in docs/BILDER.md und in der Wunschliste', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const f of Object.values(IMAGES)) {
      expect(docs).toContain(`src/assets/sims/asymmetrische-verschluesselung/${f}`);
      expect(wish).toContain(f);
    }
    expect(existsSync('src/simulations/informatik/asymmetrische-verschluesselung/thumb.svg')).toBe(true);
  });
});
