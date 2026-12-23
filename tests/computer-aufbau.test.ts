/** Aufbau des Computers: Bauteile, Datenweg (EVA), Speichern, Platz und Ladezeit, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { DARK, EDGE, FIRST, GADGETS, gadgetOf, INPUT_MAX, INPUT_MIN, PRICE, process, START, STEP, stepOf, STEPS, TARGET } from '../src/simulations/informatik/computer-aufbau/eva';
import { partOf, PARTS, partsOf, ROLES, roleSign } from '../src/simulations/informatik/computer-aufbau/hardware';
import { act, ACTIONS, can, DOC_MAX, DOC_START, DRIVES, FRESH, loadOf, NEED, PROGRAMS, RAM_SIZES, RATE, readOpen, readRun, seconds, SYSTEM, toggle, unsaved, type Machine } from '../src/simulations/informatik/computer-aufbau/memory';
import { PRESETS } from '../src/simulations/informatik/computer-aufbau/presets';
import { evaData, evaMessage, evaVars } from '../src/simulations/informatik/computer-aufbau/scene-eva';
import { loadMessage, loadView, openGb, secText } from '../src/simulations/informatik/computer-aufbau/scene-load';
import { partsMessage, partsView, photoOf } from '../src/simulations/informatik/computer-aufbau/scene-parts';
import { docText, saveMessage, saveView } from '../src/simulations/informatik/computer-aufbau/scene-save';
import { ITEMS, nextOpen, readAnswers, roleAt, setAnswer, sortMessage, sortView } from '../src/simulations/informatik/computer-aufbau/scene-sort';
import { STRINGS } from '../src/simulations/informatik/computer-aufbau/strings';
import { checkTask, EXTRA, makeTask, RUNS, TASK_COUNT } from '../src/simulations/informatik/computer-aufbau/tasks';
import { IMAGES } from '../src/simulations/informatik/computer-aufbau/tiles';

const LANGS = ['de', 'en'] as const;
const tv = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = STRINGS[lang][key as keyof (typeof STRINGS)['de']];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    return fill(s, vars);
  },
});
const de = tv('de');
const clean = (s: string) => expect(s).not.toMatch(/undefined|NaN|[{}|]/);

describe('computer-aufbau: Bauteile', () => {
  const inside = (a: readonly number[], b: readonly number[]) => a[0]! >= b[0]! && a[1]! >= b[1]! && a[0]! + a[2]! <= b[0]! + b[2]! && a[1]! + a[3]! <= b[1]! + b[3]!;
  const apart = (a: readonly number[], b: readonly number[]) => a[0]! + a[2]! <= b[0]! || b[0]! + b[2]! <= a[0]! || a[1]! + a[3]! <= b[1]! || b[1]! + b[3]! <= a[1]!;
  it('liegen in der Zeichnung und überdecken sich nur auf der Hauptplatine', () => {
    for (const list of Object.values(PARTS)) {
      expect(new Set(list.map((p) => p.id)).size).toBe(list.length);
      list.forEach((p, i) => {
        expect(inside(p.at, [0, 0, 100, 100])).toBe(true);
        // Beim Antippen gewinnt das zuerst genannte Bauteil: Es muss ganz auf dem späteren liegen
        for (const q of list.slice(i + 1)) expect(apart(p.at, q.at) || (q.id === 'm' && inside(p.at, q.at)), `${p.id} ${q.id}`).toBe(true);
      });
    }
  });
  it('sind auf dem Handy groß genug zum Tippen', () => {
    // Zeichenfläche auf dem Handy: 314 × 270 Einheiten bei Faktor 1,1
    for (const list of Object.values(PARTS)) for (const p of list) expect(Math.min((p.at[2] / 100) * 314, (p.at[3] / 100) * 285) * 1.1, p.id).toBeGreaterThanOrEqual(44);
  });
  it('haben in beiden Geräten dieselben Rollen und vollständige Texte', () => {
    for (const id of ['p', 'r', 's', 'm']) expect(partOf('pc', id)).toMatchObject({ role: partOf('handy', id).role });
    for (const device of ['pc', 'handy'] as const)
      for (const p of partsOf(device)) {
        expect(IMAGES[photoOf(device, p.id)]).toMatch(/\.webp$/);
        for (const l of LANGS) {
          const t = tv(l);
          for (const key of [`job_${p.id}`, `like_${p.id}`, `role_${p.role}`]) clean(t.tr(key));
          expect(partsMessage(t, { ...partsView(device, p.id), hidden: true }).text).not.toBe(t.tr(`like_${p.id}`));
        }
      }
    expect(partOf('handy', 'g').id).toBe('p');
    expect(partsView('unbekannt', 'n').device).toBe('pc');
  });
  it('tragen den richtigen Buchstaben', () => {
    expect(ROLES.map((r) => roleSign(r, 'de'))).toEqual(['E', 'V', 'S', 'A', 'E+A']);
    expect(ROLES.map((r) => roleSign(r, 'en'))).toEqual(['I', 'P', 'M', 'O', 'I+O']);
  });
});

describe('computer-aufbau: EVA', () => {
  it('beginnt mit der Eingabe, endet mit der Ausgabe und besucht jede Station einmal', () => {
    for (const g of GADGETS) {
      expect(STEPS[g][0]).toBe('E');
      expect(STEPS[g].at(-1)).toBe('A');
      expect([...STEPS[g]].sort()).toEqual(['A', 'E', 'S', 'V']);
      STEPS[g].forEach((s, i) => expect(stepOf(g, s)).toBe(i + 1));
      expect(START[g]).toBeGreaterThanOrEqual(INPUT_MIN);
      expect(START[g]).toBeLessThanOrEqual(INPUT_MAX);
    }
    expect(gadgetOf('toaster')).toBe('rechner');
  });
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(process('rechner', 5).value).toBe(12);
    expect(process('wasch', 18)).toEqual({ value: 1, yes: true });
    expect(process('wasch', 40)).toEqual({ value: 0, yes: false });
    expect(process('kasse', 3).value).toBe(360);
    expect([19, 20].map((x) => process('foto', x).yes)).toEqual([true, false]);
    expect([55, 56, 60].map((x) => process('spiel', x))).toEqual([
      { value: 60, yes: true },
      { value: 60, yes: false },
      { value: 60, yes: false },
    ]);
  });
  it('stimmt für jeden Eingabewert mit der Regel überein', () => {
    for (let x = INPUT_MIN; x <= INPUT_MAX; x++) {
      expect(process('rechner', x).value - x).toBe(FIRST);
      expect(process('kasse', x).value / x).toBe(PRICE);
      expect(process('wasch', x).yes).toBe(x < TARGET);
      expect(process('foto', x).yes).toBe(x < DARK);
      expect(process('spiel', x).value).toBe(x + STEP > EDGE ? EDGE : x + STEP);
    }
  });
  it('schreibt Daten und Meldungen ohne Lücken, verdeckt aber Verarbeitung und Ausgabe', () => {
    for (const l of LANGS)
      for (const gadget of GADGETS)
        for (const x of [INPUT_MIN, 18, 40, 58, INPUT_MAX])
          STEPS[gadget].forEach((at, i) => {
            const s = { gadget, x, step: i + 1, hidden: false };
            clean(evaMessage(tv(l), s).text);
            clean(evaData(tv(l), s, at));
            const open = at === 'E' || at === 'S';
            expect(evaData(tv(l), { ...s, hidden: true }, at) === '?').toBe(!open);
            expect(evaMessage(tv(l), { ...s, hidden: true }).text === tv(l).tr('eAsk')).toBe(!open);
          });
    const say = (gadget: (typeof GADGETS)[number], x: number, step: number) => evaMessage(de, { gadget, x, step, hidden: false }).text;
    expect(say('rechner', 5, 3)).toBe('Der Chip rechnet: 7 + 5 = 12.');
    expect(say('kasse', 3, 4)).toBe('Anzeige und Bon zeigen 3,60 €.');
    expect(say('wasch', 40, 4)).toContain('bleibt aus');
    expect(say('spiel', 58, 3)).toContain('bleibt bei Feld 60');
    expect(evaVars(tv('en'), { gadget: 'kasse', x: 3 })).toMatchObject({ p: '1.20', y: '3.60' });
  });
});

describe('computer-aufbau: Zuordnen', () => {
  it('hat zwölf Karten, jede Rolle kommt vor', () => {
    expect(ITEMS).toHaveLength(12);
    expect(new Set(ITEMS.map((i) => i.role))).toEqual(new Set(ROLES));
    expect(roleAt(2)).toBe('beides');
    // Die Aufgaben fragen nach anderen Geräten als die Karten
    for (const e of EXTRA) expect(ITEMS.some((i) => i.de === e.name.de)).toBe(false);
  });
  it('liest und setzt Antworten und verrät verdeckt nichts', () => {
    expect(readAnswers('ex-a').slice(0, 4)).toEqual(['ein', null, null, 'aus']);
    expect(setAnswer('', 2, 'speicher')).toBe('--s');
    expect(setAnswer('e', 99, 'aus')).toBe('e');
    expect(nextOpen(readAnswers('ee-e'), 0)).toBe(3);
    expect(nextOpen(readAnswers('eeeeeeeeeeee'), 11)).toBe(1);
    ITEMS.forEach((item, i) => {
      const code = setAnswer('', i, item.role);
      expect(sortView(code, i + 1)).toMatchObject({ i, done: 1, right: 1 });
      const wrong = setAnswer(
        '',
        i,
        ROLES.find((r) => r !== item.role)!,
      );
      for (const l of LANGS) {
        const say = (c: string, hidden: boolean) => sortMessage(tv(l), { ...sortView(c, i + 1), hidden });
        expect([say(code, false).tone, say(wrong, false).tone, say(code, true).tone, say(wrong, true).tone]).toEqual(['ok', 'no', 'info', 'info']);
        clean(say(code, false).text);
      }
    });
    expect(sortView('', 99).i).toBe(11);
  });
});

describe('computer-aufbau: Speichern', () => {
  it('verliert beim Ausschalten genau die nicht gespeicherten Wörter', () => {
    expect(saveView('ottx').state).toEqual({ on: false, ram: null, disk: 3, lost: 2 });
    expect(saveView('ottsx').state).toEqual({ on: false, ram: null, disk: 5, lost: 0 });
    expect(saveView('otstx').state).toMatchObject({ disk: 4, lost: 1 });
    expect(saveView('ottxeo').state).toEqual({ on: true, ram: 3, disk: 3, lost: 0 });
  });
  it('überspringt Unmögliches und Unbekanntes', () => {
    expect(readRun('tsox?x eo').run.join('')).toBe('oxeo');
    expect(readRun('o'.repeat(99)).run).toEqual(['o']);
    const full = readRun(`o${'t'.repeat(20)}`);
    expect(full.state.ram).toBe(DOC_MAX);
    expect(can(full.state, 't')).toBe(false);
    expect(act(FRESH, 's')).toBe(FRESH);
  });
  it('hält alle erreichbaren Zustände gültig', () => {
    const seen = new Map<string, Machine>();
    const todo = [FRESH];
    while (todo.length) {
      const m = todo.pop()!;
      const key = JSON.stringify(m);
      if (seen.has(key)) continue;
      seen.set(key, m);
      expect(m.disk).toBeGreaterThanOrEqual(DOC_START);
      expect(m.disk).toBeLessThanOrEqual(DOC_MAX);
      expect(unsaved(m)).toBeGreaterThanOrEqual(0);
      // Ohne Strom ist der Arbeitsspeicher leer
      if (!m.on) expect(m.ram).toBeNull();
      expect(ACTIONS.some((a) => can(m, a))).toBe(true);
      for (const a of ACTIONS) {
        const n = act(m, a);
        // Nur „Speichern“ ändert den Massenspeicher
        if (a !== 's') expect(n.disk).toBe(m.disk);
        todo.push(n);
      }
    }
    expect(seen.size).toBeGreaterThan(40);
  });
  it('sagt, was passiert ist, und fragt bei verdeckten Aufgaben', () => {
    const say = (code: string, hidden = false) => saveMessage(de, { ...saveView(code), hidden });
    expect(say('').text).toContain('3 Wörtern');
    expect(say('ot').text).toContain('1 Wort steht nur');
    expect(say('ottx')).toEqual({ text: '2 Wörter sind verloren. Auf dem Massenspeicher stehen noch 3.', tone: 'no' });
    expect(say('ox')).toMatchObject({ tone: 'ok' });
    expect(say('ottx', true).tone).toBe('info');
    for (const l of LANGS) {
      expect(docText(tv(l), 99)).toHaveLength(DOC_MAX);
      for (const code of ['', 'o', 'ot', 'ots', 'otx', 'ox', 'oxe']) clean(saveMessage(tv(l), { ...saveView(code), hidden: false }).text);
    }
  });
});

describe('computer-aufbau: Platz und Ladezeit', () => {
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(loadOf('bg', 8, 'ssd')).toMatchObject({ need: 14, swap: 6, free: 0 });
    expect(loadOf('bg', 16, 'ssd')).toMatchObject({ need: 14, swap: 0, free: 2 });
    expect(DRIVES.map((d) => seconds(6, d))).toEqual([40, 12, 2]);
    expect(loadOf('', 4, 'x')).toMatchObject({ need: SYSTEM, free: 1, drive: 'ssd' });
  });
  it('bilanziert alle Kombinationen', () => {
    for (let mask = 0; mask < 32; mask++)
      for (const ram of RAM_SIZES)
        for (const d of DRIVES) {
          const code = PROGRAMS.filter((_, i) => mask & (1 << i)).join('');
          const s = loadView(code, ram, d);
          expect(s.need).toBe(SYSTEM + readOpen(code).reduce((a, p) => a + NEED[p], 0));
          expect(ram - s.free + s.swap).toBe(s.need);
          expect(s.free === 0 || s.swap === 0).toBe(true);
          expect(seconds(openGb(s), d) * RATE[d]).toBeCloseTo(openGb(s) * 1000, 6);
          for (const l of LANGS) {
            const m = loadMessage(tv(l), { ...s, hidden: false });
            clean(m.text);
            expect(m.tone).toBe(s.swap ? 'no' : s.free ? 'ok' : 'info');
            expect(loadMessage(tv(l), { ...s, hidden: true }).tone).toBe('info');
          }
        }
  });
  it('schaltet Programme um und behält die Reihenfolge', () => {
    expect(toggle('', 'g')).toBe('g');
    expect(toggle('g', 'b')).toBe('bg');
    expect(toggle('bg', 'g')).toBe('b');
    expect(readOpen('gxbb')).toEqual(['b', 'g']);
    expect(secText(de, 22 / 6)).toBe('3,7 s');
    expect(secText(de, 73.33)).toBe('73 s');
  });
});

describe('computer-aufbau: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
  const figure = (t: (typeof tasks)[number]) => t.figure!.map((x) => (typeof x === 'string' ? x : x.de));
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer)), `${t.n}`).toBe('ok');
      expect(checkTask(t, '')).toBe('invalid');
      if (t.options) for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
      else expect(Number.isInteger(t.answer) && t.answer > 0, `${t.n}`).toBe(true);
      for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) clean(s);
    }
  });
  it('rechnet Speicherbedarf und Auslagern richtig', () => {
    const sum = (t: (typeof tasks)[number]) => figure(t).reduce((a, s) => a + nums(s)[0]!, 0);
    for (const t of of(4)) expect(t.answer).toBe(sum(t));
    for (const t of of(8)) expect(t.answer).toBe(sum(t) - nums(t.question.de)[0]!);
  });
  it('rechnet Ladezeiten richtig', () => {
    const rate = (t: (typeof tasks)[number], name: string) => nums(figure(t).find((s) => s.startsWith(name))!)[0]!;
    for (const t of of(7)) expect(t.answer).toBe((nums(t.question.de)[0]! * 1000) / rate(t, t.question.de.match(/Speicher: (.+)\.$/)![1]!));
    for (const t of of(11)) {
      const [fast, slow] = [...t.question.de.matchAll(/„(.+?)“/g)].map((m) => rate(t, m[1]!));
      expect(t.answer).toBe((nums(t.question.de)[0]! * 1000) / slow! - (nums(t.question.de)[0]! * 1000) / fast!);
    }
  });
  it('zählt Wörter und Messwerte richtig', () => {
    for (const t of of(5)) {
      const [old, extra] = nums(t.question.de) as [number, number];
      expect(t.answer).toBe(t.question.de.includes('Du speicherst') ? old + extra : old);
    }
    for (const t of of(9)) {
      const limit = nums(t.question.de)[0]!;
      const values = nums(figure(t).join(' '));
      expect(values).toHaveLength(6);
      expect(values).toContain(limit);
      expect(t.answer).toBe(values.filter((x) => x < limit).length);
    }
    for (const t of of(10)) expect(t.answer).toBe(readRun(RUNS[Math.floor((t.n - 1) / TASK_COUNT) % RUNS.length]!).state.disk);
    // Jeder Ablauf ist ganz ausführbar
    for (const run of RUNS) expect(readRun(run).run.join('')).toBe(run);
  });
  it('ordnet Rollen und Bauteile richtig zu', () => {
    for (const t of of(1)) {
      const e = EXTRA.find((x) => t.question.de.includes(x.name.de))!;
      const name = { ein: 'Eingabe', aus: 'Ausgabe', beides: 'Eingabe und Ausgabe', verarbeiten: 'Verarbeitung', speicher: 'Speicher' }[e.role];
      expect(t.options![t.answer]!.de).toBe(name);
    }
    for (const t of of(2)) expect(t.solution.de).toContain(t.options![t.answer]!.de);
    for (const t of of(3)) {
      const phase = t.question.de.match(/zur (\w+)\?/)![1]!;
      expect(t.solution.de).toContain(`${phase}: ${t.options![t.answer]!.de}.`);
    }
  });
  it('hat gleiche Texte in beiden Sprachen und gültige Beispiele', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
    for (const { values } of PRESETS) {
      const p = values as Record<string, string | number>;
      if (p.sa) expect(readRun(String(p.sa)).run.join('')).toBe(p.sa);
      if (p.pp) expect(readOpen(String(p.pp)).join('')).toBe(p.pp);
      if (p.tb) expect(partOf(String(p.tg), String(p.tb)).id).toBe(p.tb);
    }
  });
});
