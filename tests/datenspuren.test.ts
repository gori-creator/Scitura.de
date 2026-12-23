/**
 * Tests der Simulation „Datenspuren und Datenschutz“. Vergleichswerte kommen aus
 * eigenen, einfachen Verfahren (Filtern über alle Zeilen), nicht aus der
 * Rechenlogik selbst.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/datenspuren';
import { AD_DOMAIN, APP_IDS, APPS, EVENTS, ORDER, PEOPLE, ROWS, SITES } from '../src/simulations/informatik/datenspuren/data';
import {
  birthText,
  BIRTH_LEVELS,
  CITY,
  clampInt,
  copiesLeft,
  COPIES,
  giveList,
  groups,
  kValue,
  link,
  matching,
  minimise,
  onlyNeeded,
  PLZ_LEVELS,
  plzText,
  profile,
  sameAnswerGroups,
  summary,
  toggleBit,
  track,
  uniqueRows,
  type Levels,
  type TrackSettings,
} from '../src/simulations/informatik/datenspuren/model';
import { MYTH_TEXTS, mythLines, MYTHS } from '../src/simulations/informatik/datenspuren/myths';
import { CASES, caseOptions, PRINCIPLES, principle } from '../src/simulations/informatik/datenspuren/rights';
import { dayMessage, DAY_STEPS, judgement } from '../src/simulations/informatik/datenspuren/scene-day';
import { kLine, linkMessage, linkVerdict } from '../src/simulations/informatik/datenspuren/scene-link';
import { minMessage } from '../src/simulations/informatik/datenspuren/scene-min';
import { mythMessage } from '../src/simulations/informatik/datenspuren/scene-myths';
import { TASK_TILE } from '../src/simulations/informatik/datenspuren/scene-quiz';
import { rightsMessage, rightsVerdict } from '../src/simulations/informatik/datenspuren/scene-rights';
import { TRACK_STEPS, trackMessage, trackSummary } from '../src/simulations/informatik/datenspuren/scene-track';
import { STRINGS } from '../src/simulations/informatik/datenspuren/strings';
import { ATTRIBUTES, checkTask, makeTask, matchCount, SUBSETS, TASK_COUNT } from '../src/simulations/informatik/datenspuren/tasks';
import { IMAGES } from '../src/simulations/informatik/datenspuren/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');
const en = view('en');
const BAD = /undefined|NaN|[{}]/;

const ALL_LEVELS: Levels[] = PLZ_LEVELS.flatMap((plz) => BIRTH_LEVELS.flatMap((birth) => [true, false].map((sex) => ({ plz, birth, sex }))));

/** Unabhängiger Vergleich: Werte einzeln gegenüberstellen. */
function same(a: { plz: string; born: { d: number; m: number; y: number }; sex: string }, b: typeof a, l: Levels): boolean {
  if (l.plz === '5' && a.plz !== b.plz) return false;
  if (l.plz === '2' && a.plz.slice(0, 2) !== b.plz.slice(0, 2)) return false;
  if (l.birth === 'd' && (a.born.d !== b.born.d || a.born.m !== b.born.m || a.born.y !== b.born.y)) return false;
  if (l.birth === 'j' && a.born.y !== b.born.y) return false;
  if (l.birth === 'a' && Math.floor(a.born.y / 10) !== Math.floor(b.born.y / 10)) return false;
  if (l.sex && a.sex !== b.sex) return false;
  return true;
}

describe('Daten', () => {
  it('24 erfundene Personen; die Tabelle ohne Namen ist dieselbe Menge in gemischter Reihenfolge', () => {
    expect(PEOPLE).toHaveLength(24);
    expect(new Set(PEOPLE.map((p) => p.name)).size).toBe(24);
    expect([...ORDER].sort((a, b) => a - b)).toEqual(PEOPLE.map((p) => p.n));
    expect(ROWS).toHaveLength(24);
    for (const p of PEOPLE) expect(ROWS.filter((r) => same(r, p, { plz: '5', birth: 'd', sex: true }))).toHaveLength(1);
    expect(PEOPLE.every((p) => p.plz.startsWith('05') || p.plz.startsWith('43'))).toBe(true);
  });
  it('jedes Merkmal allein passt zu mindestens zwei Personen, alle drei zu genau einer', () => {
    for (const p of PEOPLE) {
      expect(ROWS.filter((r) => r.plz === p.plz).length).toBeGreaterThanOrEqual(2);
      expect(ROWS.filter((r) => birthText(r.born, 'd') === birthText(p.born, 'd')).length).toBe(2);
      expect(ROWS.filter((r) => r.sex === p.sex).length).toBe(12);
      expect(matching(p, { plz: '5', birth: 'd', sex: true })).toHaveLength(1);
    }
  });
});

describe('Verknüpfen und k-Anonymität', () => {
  it('Treffer für alle 24 Stufen und alle Personen wie durch unabhängiges Filtern', () => {
    expect(ALL_LEVELS).toHaveLength(24);
    for (const l of ALL_LEVELS)
      for (const p of PEOPLE) {
        const direct = ROWS.filter((r) => same(r, p, l));
        expect(matching(p, l), `${l.plz}/${l.birth}/${l.sex} ${p.name}`).toEqual(direct);
        const k = link(p, l);
        const agree = direct.every((r) => r.appointment === direct[0]!.appointment);
        expect(k.answer).toBe(agree ? direct[0]!.appointment : null);
      }
  });
  it('k ist die kleinste Gruppe, die Gruppen zerlegen die Tabelle', () => {
    for (const l of ALL_LEVELS) {
      const sizes = ROWS.map((r) => ROWS.filter((q) => same(q, r, l)).length);
      expect(kValue(l)).toBe(Math.min(...sizes));
      expect(groups(l).reduce((a, g) => a + g.length, 0)).toBe(24);
      expect(uniqueRows(l)).toBe(sizes.filter((n) => n === 1).length);
    }
  });
  it('mit allen Merkmalen ist jede Person eindeutig; das Vergröbern beseitigt das', () => {
    const full: Levels = { plz: '5', birth: 'd', sex: true };
    const coarse: Levels = { plz: '2', birth: 'a', sex: true };
    expect(kValue(full)).toBe(1);
    expect(uniqueRows(full)).toBe(24);
    expect(kValue(coarse)).toBe(2);
    expect(uniqueRows(coarse)).toBe(0);
    expect(groups(coarse)).toHaveLength(12);
    expect(groups(coarse).every((g) => g.length === 2)).toBe(true);
    expect(kValue({ plz: '0', birth: '0', sex: false })).toBe(24);
  });
  it('k = 2 schützt nicht vor gleicher Antwort: genau eine Gruppe sagt überall ja', () => {
    const coarse: Levels = { plz: '2', birth: 'a', sex: true };
    const list = sameAnswerGroups(coarse);
    expect(list).toHaveLength(1);
    expect(list[0]!.every((r) => r.appointment)).toBe(true);
    const inGroup = PEOPLE.filter((p) => list[0]!.some((r) => same(r, p, { plz: '5', birth: 'd', sex: true })));
    expect(inGroup).toHaveLength(2);
    for (const p of inGroup) expect(link(p, coarse).answer).toBe(true);
    // Beispiel „link-same“ nutzt so eine Person
    const preset = sim.presets!.find((x) => x.id === 'link-same')!;
    expect(inGroup.map((p) => p.n)).toContain((preset.values as { wo: number }).wo);
  });
  it('Anzeigeformen und Meldungen', () => {
    const p = PEOPLE[0]!;
    expect([plzText(p.plz, '5'), plzText(p.plz, '2'), plzText(p.plz, '0')]).toEqual(['05113', '05…', '–']);
    expect([birthText(p.born, 'd'), birthText(p.born, 'j'), birthText(p.born, 'a'), birthText(p.born, '0')]).toEqual(['14.03.1984', '1984', '1980–1989', '–']);
    for (const v of [de, en])
      for (const levels of ALL_LEVELS)
        for (const hidden of [true, false]) {
          const s = { target: p, levels, hidden };
          for (const text of [linkMessage(v, s), linkVerdict(v, s).text, kLine(v, s)]) expect(text).not.toMatch(BAD);
          if (hidden) expect(linkMessage(v, s)).toContain('?');
        }
    expect(linkVerdict(de, { target: p, levels: { plz: '5', birth: 'd', sex: true }, hidden: false }).text).toContain('Amira');
    expect(linkMessage(de, { target: p, levels: { plz: '5', birth: 'd', sex: true }, hidden: false })).toContain('1 Zeile passt');
    expect(linkMessage(de, { target: p, levels: { plz: '5', birth: '0', sex: false }, hidden: false })).toContain('3 Zeilen passen');
  });
});

describe('Verfolgen', () => {
  const all: TrackSettings[] = Array.from({ length: 16 }, (_, i) => ({ cookies: !!(i & 1), privateWindow: !!(i & 2), clear: !!(i & 4), blocker: !!(i & 8) }));

  it('Was der Dienst sieht, für alle 16 Einstellungen', () => {
    const sitesWithAd = SITES.filter((x) => x.ad).length;
    expect(sitesWithAd).toBe(5);
    for (const s of all) {
      const visits = track(s);
      expect(visits).toHaveLength(6);
      const sum = summary(visits);
      expect(sum.seen).toBe(s.blocker ? 0 : sitesWithAd);
      // Erwartete Zahl der Marken: je ein Abschnitt (vor/nach Besuch 4) mit Dienst
      const parts = [SITES.slice(0, 3), SITES.slice(3)].filter((x) => x.some((y) => y.ad)).length;
      const expected = s.blocker || !s.cookies ? 0 : s.clear || s.privateWindow ? parts : 1;
      expect(sum.ids.length, JSON.stringify(s)).toBe(expected);
      visits.forEach((v, i) => {
        expect(v.private).toBe(s.privateWindow && i >= 3);
        expect(v.adRequest).toBe(SITES[i]!.ad && !s.blocker);
        expect(v.id !== null).toBe(v.adRequest && s.cookies);
      });
      expect(sum.guessable).toBe(sum.seen >= 2);
    }
  });
  it('die Einstellungen im Vergleich', () => {
    const base = { cookies: true, privateWindow: false, clear: false, blocker: false };
    expect(summary(track(base))).toMatchObject({ seen: 5, ids: ['K-4711'], biggest: 5 });
    expect(summary(track({ ...base, privateWindow: true }))).toMatchObject({ seen: 5, ids: ['K-4711', 'K-1305'] });
    expect(summary(track({ ...base, clear: true }))).toMatchObject({ seen: 5, ids: ['K-4711', 'K-8022'] });
    expect(summary(track({ ...base, cookies: false }))).toMatchObject({ seen: 5, ids: [] });
    expect(summary(track({ ...base, blocker: true }))).toMatchObject({ seen: 0, ids: [], guessable: false });
  });
  it('Meldungen in allen Schritten, verdeckt ohne Zahlen', () => {
    for (const v of [de, en])
      for (const settings of all)
        for (let step = 1; step <= TRACK_STEPS; step++)
          for (const hidden of [true, false]) {
            const state = { settings, step, hidden };
            expect(trackMessage(v, state)).not.toMatch(BAD);
            if (hidden) expect(trackSummary(v, state)).not.toMatch(/[0-9]/);
          }
    expect(trackSummary(de, { settings: all[1]!, step: 1, hidden: false })).toContain('1 Besuch;');
  });
});

describe('Spuren eines Tages', () => {
  it('acht Spuren, Zeiten aufsteigend, falsche Schlüsse haben eine Erklärung', () => {
    expect(DAY_STEPS).toBe(8);
    const times = EVENTS.map((e) => e.time);
    expect(times).toEqual([...times].sort());
    expect(EVENTS.filter((e) => !e.right).length).toBeGreaterThanOrEqual(3);
    for (const e of EVENTS) expect(e.truth === null).toBe(e.right);
  });
  it('das Profil wächst; ohne Ortsangabe fehlt die Foto-Spur', () => {
    for (let step = 1; step <= 8; step++) expect(profile(step)).toHaveLength(step);
    expect(profile(8, true)).toHaveLength(7);
    expect(profile(8, true).some((c) => c.event.photo)).toBe(false);
    expect(profile(99)).toHaveLength(8);
    expect(profile(-3)).toHaveLength(1);
  });
  it('Meldungen, Wahrheit nur sichtbar, wenn gewollt und nicht verdeckt', () => {
    for (const v of [de, en])
      for (let step = 1; step <= 8; step++)
        for (const truth of [true, false])
          for (const noPlace of [true, false])
            for (const hidden of [true, false]) {
              const s = { step, truth, noPlace, hidden };
              expect(dayMessage(v, s)).not.toMatch(BAD);
              const e = EVENTS[step - 1]!;
              expect(judgement(v, e, s).startsWith('✓') || judgement(v, e, s).startsWith('✗')).toBe(truth && !hidden);
            }
  });
});

describe('Datensparsamkeit', () => {
  it('Schätzung für alle Kombinationen wie von Hand gerechnet', () => {
    for (const id of APP_IDS) {
      const items = APPS[id].items;
      for (let mask = 0; mask < 1 << items.length; mask++) {
        const bits = items.map((_, i) => ((mask >> i) & 1 ? '1' : '0')).join('');
        const given = items.filter((_, i) => bits[i] === '1');
        const m = minimise(id, bits);
        expect(m.given).toBe(given.length);
        expect(m.extra).toBe(given.filter((i) => !i.needed).length);
        expect(m.works).toBe(items.filter((i, k) => i.needed && bits[k] === '0').length === 0);
        const people = given.some((i) => i.direct) ? 1 : Math.max(1, Math.round(CITY / given.reduce((a, i) => a * i.parts, 1)));
        expect(m.people, `${id} ${bits}`).toBe(people);
      }
    }
  });
  it('nur Nötiges funktioniert und gibt nichts Unnötiges; mehr Angaben heißt nie mehr Menschen', () => {
    for (const id of APP_IDS) {
      const m = minimise(id, onlyNeeded(id));
      expect(m).toMatchObject({ works: true, extra: 0 });
      expect(APPS[id].items.some((i) => i.needed)).toBe(true);
      expect(APPS[id].items.some((i) => !i.needed)).toBe(true);
      const all = minimise(id, '');
      for (let i = 0; i < APPS[id].items.length; i++) expect(minimise(id, toggleBit(id, '', i)).people).toBeGreaterThanOrEqual(all.people);
    }
    expect(giveList('lampe', '1')).toHaveLength(6);
    expect(toggleBit('lampe', '', 99)).toBe('111111');
  });
  it('Meldungen', () => {
    for (const v of [de, en])
      for (const id of APP_IDS)
        for (const bits of ['', onlyNeeded(id), '000000'])
          for (const hidden of [true, false]) expect(minMessage(v, { app: id, bits, explain: true, last: 0, hidden })).not.toMatch(BAD);
  });
});

describe('Rechte', () => {
  it('jeder Fall hat einen Grundsatz, eine Begründung und vier verschiedene Antworten', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(10);
    for (let i = 1; i <= CASES.length; i++) {
      const c = CASES[i - 1]!;
      const o = caseOptions(i);
      expect(new Set(o.options).size).toBe(4);
      expect(o.options[o.answer]).toBe(c.right);
      expect(caseOptions(i)).toEqual(o);
      for (const l of LANGS) {
        expect(c.text[l].length).toBeGreaterThan(30);
        expect(c.why[l].length).toBeGreaterThan(20);
      }
    }
  });
  it('jeder Grundsatz wird in mindestens einem Fall gebraucht', () => {
    for (const p of PRINCIPLES) expect(CASES.some((c) => c.right === p.id), p.id).toBe(true);
    for (const p of PRINCIPLES) expect(principle(p.id).where).toMatch(/DSGVO|KunstUrhG/);
  });
  it('Antwort richtig, falsch, verdeckt', () => {
    const right = String(caseOptions(1).answer + 1);
    const wrong = String(((caseOptions(1).answer + 1) % 4) + 1);
    expect(rightsVerdict({ which: 1, answer: right, hidden: false })).toBe('ok');
    expect(rightsVerdict({ which: 1, answer: wrong, hidden: false })).toBe('wrong');
    expect(rightsVerdict({ which: 1, answer: right, hidden: true })).toBeNull();
    for (const junk of ['', '0', '5', 'x']) expect(rightsVerdict({ which: 1, answer: junk, hidden: false })).toBeNull();
    for (const v of [de, en])
      for (let which = 0; which <= CASES.length; which++)
        for (const answer of ['', '1']) expect(rightsMessage(v, { which, answer, hidden: false })).not.toMatch(BAD);
  });
});

describe('Irrtümer', () => {
  it('sechs Behauptungen mit nachgerechnetem Gegenbeispiel in beiden Sprachen', () => {
    expect(MYTHS).toBeGreaterThanOrEqual(3);
    expect(MYTH_TEXTS).toHaveLength(MYTHS);
    for (const l of LANGS)
      for (let n = 1; n <= MYTHS; n++) {
        const lines = mythLines(n, l);
        expect(lines.length).toBe(3);
        expect(lines.join(' ')).not.toMatch(BAD);
        expect(mythMessage(view(l), { which: n, hidden: false })).not.toMatch(BAD);
        expect(MYTH_TEXTS[n - 1]!.wrong.length).toBe(2);
      }
    expect(mythLines(1, 'de')[2]).toContain(': 1.');
    expect(mythLines(3, 'de')[1]).toContain('5 Besuchen');
    expect(mythLines(4, 'de')).toEqual(['Nur PLZ: passende Zeilen 3.', 'Nur Geschlecht: 12. Nur Geburtsdatum: 2.', 'Alle drei zusammen: 1.']);
    expect(copiesLeft()).toBe(COPIES.length - 1);
    for (const n of [1, 3, 4, 5]) expect(mythLines(n, 'de', true).join(' ')).toContain('?');
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

  it('12 Arten auf zwei Niveaus, 1 bis 999 reproduzierbar, eindeutig und lösbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(TASK_TILE[t.kind]).toBeDefined();
      for (const l of LANGS) {
        expect(`${t.question[l]} ${t.solution[l]}`, `Nr. ${t.n}`).not.toMatch(BAD);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n}`).toBe(t.options.length);
        if (t.table) expect(t.table.rows.every((r) => r.length === t.table!.head.length)).toBe(true);
      }
      if (t.options) {
        expect(t.options.length, `Nr. ${t.n}`).toBeGreaterThanOrEqual(3);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      } else for (const l of LANGS) expect(t.solution[l], `Nr. ${t.n}`).toMatch(new RegExp(`(?<![0-9])${t.answer}(?![0-9])`));
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      if (!t.options) expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
    }
  });
  it('Antworten werden geprüft, Unsinn ist ungültig', () => {
    const t = makeTask(1);
    for (const junk of ['', 'abc', '-1', '1,5', '12345678']) expect(checkTask(t, junk)).toBe('invalid');
    const c = makeTask(2);
    expect(checkTask(c, '9')).toBe('invalid');
    expect(checkTask(c, '0')).toBe('invalid');
  });
  it('Tabellenaufgaben unabhängig aus den gezeigten Zeilen nachgerechnet', () => {
    for (const t of all) {
      const rows = t.table?.rows.map((r) => r.map((c) => c.de)) ?? [];
      const q = t.question.de;
      if (t.kind === 1) {
        const want = { plz: /PLZ (\d{5})/.exec(q)?.[1], year: /Jahrgang (\d{4})/.exec(q)?.[1], sex: /Geschlecht ([wm])/.exec(q)?.[1] };
        const n = rows.filter((r) => (!want.plz || r[1] === want.plz) && (!want.year || r[2] === want.year) && (!want.sex || r[3] === want.sex)).length;
        expect(t.answer, `Nr. ${t.n}`).toBe(n);
      }
      if (t.kind === 3) {
        const [, from, sex] = /(\d{4})–\d{4}, Geschlecht ([wm])/.exec(q)!;
        expect(t.answer).toBe(rows.filter((r) => Number(r[2]) >= Number(from) && Number(r[2]) < Number(from) + 10 && r[3] === sex).length);
      }
      if (t.kind === 4) expect(t.answer).toBe(rows.filter((r) => r[2] === 'ja').length);
      if (t.kind === 7) expect(t.answer).toBe(Math.min(...rows.map((r) => Number(r[2]))));
      if (t.kind === 8) {
        const after = Number(/Nach Besuch (\d)/.exec(q)![1]);
        const has = (list: string[][]) => (list.some((r) => r[2] === 'ja') ? 1 : 0);
        expect(t.answer).toBe(has(rows.slice(0, after)) + has(rows.slice(after)));
        expect(t.answer).toBeGreaterThanOrEqual(1);
      }
      if (t.kind === 11) {
        const parts = [...q.matchAll(/1 von (\d+)/g)].map((m) => Number(m[1]));
        expect(t.answer).toBe(CITY / parts.reduce((a, b) => a * b, 1));
        expect(Number.isInteger(t.answer)).toBe(true);
      }
    }
  });
  it('Auswahlaufgaben: genau eine Antwort stimmt', () => {
    for (const t of all.filter((x) => x.kind === 2)) {
      const rows = t.table!.rows.map((r) => ({ plz: r[1]!.de, year: Number(r[2]!.de), sex: r[3]!.de as 'w' | 'm' }));
      const [, plz, year, sex] = /PLZ (\d{5}), Jahrgang (\d{4}), Geschlecht ([wm])/.exec(t.question.de)!;
      const target = { plz: plz!, year: Number(year), sex: sex as 'w' | 'm' };
      const names: Record<string, (typeof ATTRIBUTES)[number]> = { PLZ: 'plz', Jahrgang: 'year', Geschlecht: 'sex' };
      const right = t.options!.map((o, i) => (matchCount(rows, target, o.de.split(' und ').map((n) => names[n]!)) === 1 ? i : -1)).filter((i) => i >= 0);
      expect(right, `Nr. ${t.n}`).toEqual([t.answer]);
    }
    expect(SUBSETS).toHaveLength(7);
    for (const t of all.filter((x) => x.kind === 6)) {
      const app = APP_IDS.map((i) => APPS[i]).find((a) => t.question.de.startsWith(a.name.de))!;
      const wantNeeded = !t.question.de.includes('NICHT');
      const ok = t.options!.map((o, i) => (app.items.find((it) => it.label.de === o.de)!.needed === wantNeeded ? i : -1)).filter((i) => i >= 0);
      expect(ok, `Nr. ${t.n}`).toEqual([t.answer]);
    }
  });
  it('alle Fälle und alle Vorlagen kommen vor', () => {
    expect(new Set(all.filter((t) => t.kind === 9).map((t) => t.question.de)).size).toBe(CASES.length);
    expect(new Set(all.filter((t) => t.kind === 5).map((t) => t.question.de)).size).toBe(4);
    expect(new Set(all.filter((t) => t.kind === 10).map((t) => t.question.de)).size).toBeGreaterThanOrEqual(6);
    expect(new Set(all.filter((t) => t.kind === 12).map((t) => t.question.de)).size).toBe(MYTHS);
  });
});

describe('Beispiele, Links, Texte', () => {
  it('jedes Beispiel kommt vollständig an', () => {
    const defs = sim.params;
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    for (const preset of sim.presets!) {
      const wanted = { ...defaultValues(defs), ...preset.values };
      for (const [k, v] of Object.entries(preset.values)) expect(sanitize(defs.find((d) => d.key === k)!, v), `${preset.id} ${k}`).toBe(v);
      expect(wanted.mode).toBeDefined();
    }
    const modes = new Set(sim.presets!.map((p) => (p.values as { mode: string }).mode));
    expect(modes.size).toBe(7);
  });
  it('kaputte Werte fallen auf Vorgaben zurück', () => {
    for (const junk of ['', 'abc', '1e9', '2.5', null, undefined, {}, Number.NaN, Infinity]) expect(clampInt(junk, 1, 24, 1)).toBe(1);
    expect(clampInt(-5, 1, 24, 1)).toBe(1);
    expect(clampInt(500, 1, 24, 1)).toBe(24);
    for (const def of sim.params) {
      for (const junk of ['abc', -1e9, 1e9, {}, null]) {
        const v = sanitize(def, junk);
        expect(v, `${def.key}`).toBeDefined();
        expect(String(v)).not.toBe('NaN');
      }
    }
  });
  it('Deutsch und Englisch haben dieselben Schlüssel ohne Lücken', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const l of LANGS) for (const v of Object.values(STRINGS[l])) expect(v.length).toBeGreaterThan(0);
  });
  it('Domains nur unter .example und .test, Postleitzahlen erfunden', () => {
    expect(SITES.map((s) => s.domain)).toEqual(expect.arrayContaining(['wetter.example']));
    const sources = ['data', 'myths', 'strings', 'tasks', 'rights', 'model', 'scene-track', 'scene-day'].map((f) => readFileSync(`src/simulations/informatik/datenspuren/${f}.ts`, 'utf8'));
    const texts = ['de', 'en'].map((l) => readFileSync(`src/content/simulations/${l}/datenspuren.md`, 'utf8'));
    // In Code ist „.de“ auch ein Eigenschaftszugriff; dort zählen nur die übrigen Endungen.
    const domains = [
      ...sources.flatMap((s) => s.match(/\b[a-z0-9-]{4,}\.(?:com|org|net|io|info|example|test)\b/g) ?? []),
      ...texts.flatMap((s) => s.match(/\b[a-z0-9-]{3,}\.(?:de|com|org|net|io|info|example|test)\b/g) ?? []),
    ];
    expect(domains.length).toBeGreaterThan(5);
    for (const d of domains) expect(d, d).toMatch(/\.(example|test)$/);
    expect(AD_DOMAIN).toMatch(/\.example$/);
  });
  it('die Simulation liest und speichert nichts vom Gerät', () => {
    for (const f of ['index', 'model', 'data']) expect(readFileSync(`src/simulations/informatik/datenspuren/${f}.ts`, 'utf8')).not.toMatch(/navigator\.|localStorage|document\.cookie|fetch\(/);
  });
  it('jedes Bild steht mit vollem Pfad in docs/BILDER.md, Vorschaubild ohne Text', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc, file).toContain(`src/assets/sims/datenspuren/${file}`);
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) if (!existsSync(`src/assets/sims/datenspuren/${file}`)) expect(wish, file).toContain(file);
    const thumb = readFileSync('src/simulations/informatik/datenspuren/thumb.svg', 'utf8');
    expect(thumb).not.toContain('<text');
  });
  it('Lernmaterial hat beide Sprachen und Aufgaben-Links mit _hide=1', () => {
    for (const l of LANGS) {
      const md = readFileSync(`src/content/simulations/${l}/datenspuren.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThanOrEqual(125);
      expect(md).toContain('_hide=1');
    }
  });
});

describe('datenspuren: verdeckte Irrtümer', () => {
  it('nennt in Aufgabenlinks die Auflösung nicht', () => {
    for (let which = 1; which <= MYTHS; which++) {
      for (const lang of ['de', 'en'] as const) {
        const text = mythMessage({ lang, tr: (key: string) => key } as Parameters<typeof mythMessage>[0], { which, hidden: true });
        expect(text).toBe(MYTH_TEXTS[which - 1]!.claim[lang]);
        expect(text).not.toContain(MYTH_TEXTS[which - 1]!.truth[lang]);
      }
    }
  });
});
