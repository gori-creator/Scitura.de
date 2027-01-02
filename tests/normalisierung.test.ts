import { describe, expect, it } from 'vitest';
import { fill } from '../src/sim-core/info';
import { formTables, insertRows, lostFacts, readRows, removeTarget, toggleRow, updateTargets } from '../src/simulations/informatik/normalisierung/anomaly';
import { badTables, depOf, EXAMPLES, isBoth, listForm, others, repeats, tablesAt, type Example } from '../src/simulations/informatik/normalisierung/data';
import { allPicked, judge, PICKS, readPicks, rightPick, sourceOf, writePicks } from '../src/simulations/informatik/normalisierung/depend';
import { PRESETS } from '../src/simulations/informatik/normalisierung/presets';
import { candidateKeys, closure, counterexample, joinFrom, normalForm, project, subsets, type Dep, type Grid } from '../src/simulations/informatik/normalisierung/rel';
import { anomalyMessage, anomalyView, updated } from '../src/simulations/informatik/normalisierung/scene-anomaly';
import { dependMessage, dependView, nextCol } from '../src/simulations/informatik/normalisierung/scene-depend';
import { isReal, joinMessage, joinSteps, joinView } from '../src/simulations/informatik/normalisierung/scene-join';
import { offenders, splitMessage, splitView } from '../src/simulations/informatik/normalisierung/scene-split';
import { STRINGS } from '../src/simulations/informatik/normalisierung/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/normalisierung/tasks';
import { known, say } from '../src/simulations/informatik/normalisierung/words';

const sorted = (rows: readonly (readonly string[])[]) => rows.map((r) => r.join('|')).sort();
const names = (t: Grid) => t.cols.map((c) => c.name);
const schema = (e: Example, level: number) => tablesAt(e, level).map((t) => `${t.name}(${t.cols.map((c) => (c.pk ? '*' : '') + (c.ref ? '^' : '') + c.name).join(',')})`);
const tv = (lang: 'de' | 'en') => ({
  lang,
  tr: (k: string, v: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[k] ?? `??${k}`, v),
  fmt: { num: String } as never,
});
const D = (s: string): Dep => ({ from: s.split('>')[0]!.split(''), to: s.split('>')[1]! });

describe('Relationen: Hülle, Schlüssel, Normalform', () => {
  it('berechnet Hüllen', () => {
    const deps = [D('A>B'), D('B>C'), D('CD>E')];
    expect([...closure(['A'], deps)].sort().join('')).toBe('ABC');
    expect([...closure(['A', 'D'], deps)].sort().join('')).toBe('ABCDE');
    expect([...closure([], deps)]).toEqual([]);
  });
  it('findet alle Schlüsselkandidaten', () => {
    expect(candidateKeys([...'ABC'], [D('A>B'), D('B>C')])).toEqual([['A']]);
    expect(candidateKeys([...'AB'], [])).toEqual([['A', 'B']]);
    // Ringschluss: jede Spalte ist Schlüssel
    expect(candidateKeys([...'ABC'], [D('A>B'), D('B>C'), D('C>A')]).length).toBe(3);
  });
  it('bestimmt die Normalform an Lehrbuchfällen', () => {
    expect(normalForm([...'ABC'], [D('A>C')])).toBe(1);
    expect(normalForm([...'ABC'], [D('A>B'), D('B>C')])).toBe(2);
    expect(normalForm([...'ABC'], [D('AB>C')])).toBe(3);
    expect(normalForm([...'ABC'], [D('A>B'), D('A>C')])).toBe(3);
    // Nur Schlüsselspalten betroffen: 3. NF (nicht BCNF)
    expect(normalForm([...'ABC'], [D('AB>C'), D('C>B')])).toBe(3);
  });
  it('liefert alle Teilmengen, kleine zuerst', () => {
    const s = subsets([...'ABC']);
    expect(s.length).toBe(8);
    expect(s[0]).toEqual([]);
    expect(s.at(-1)).toEqual([...'ABC']);
  });
  it('streicht beim Auswählen doppelte Zeilen und findet Gegenbeispiele', () => {
    const rows = [
      ['1', 'x', 'p'],
      ['1', 'x', 'q'],
      ['2', 'x', 'p'],
    ];
    expect(project([...'ABC'], rows, ['A', 'B'])).toEqual([
      ['1', 'x'],
      ['2', 'x'],
    ]);
    expect(counterexample([...'ABC'], rows, ['A'], 'C')).toEqual([0, 1]);
    expect(counterexample([...'ABC'], rows, ['A'], 'B')).toBeNull();
    expect(counterexample([...'ABC'], [], ['A'], 'B')).toBeNull();
  });
});

describe.each(EXAMPLES.map((e) => [e.key, e] as const))('Beispiel %s', (_k, e) => {
  it('hat Daten, die jede Regel einhalten, und genau einen Schlüssel', () => {
    expect(e.deps.map((d) => d.to).sort()).toEqual(others(e).sort());
    for (const d of e.deps) expect(counterexample(e.cols, e.rows, d.from, d.to), `${d.from} → ${d.to}`).toBeNull();
    expect(candidateKeys(e.cols, e.deps)).toEqual([[...e.pk]]);
    expect(new Set(e.rows.map((r) => r.slice(0, 2).join())).size).toBe(e.rows.length);
    for (const r of e.rows) expect(r.length).toBe(e.cols.length);
  });
  it('erfüllt nach jedem Schritt genau die genannte Normalform', () => {
    const nf = (level: number) => Math.min(...tablesAt(e, level).map((t) => normalForm(names(t), e.deps)));
    expect([1, 2, 3].map(nf)).toEqual([1, 2, 3]);
    // Nicht mehr Tabellen als nötig
    expect([1, 2, 3].map((l) => tablesAt(e, l).length)).toEqual([1, 3, 4]);
  });
  it('gibt jeder Tabelle ihren Schlüssel und Fremdschlüssel, die es gibt', () => {
    for (const level of [2, 3])
      for (const t of tablesAt(e, level)) {
        const pk = t.cols.filter((c) => c.pk).map((c) => c.name);
        expect(candidateKeys(names(t), e.deps)).toEqual([pk]);
        expect(project(names(t), t.rows, pk).length).toBe(t.rows.length);
        for (const c of t.cols.filter((x) => x.ref)) {
          const target = tablesAt(e, level).find((x) => x.name === c.ref)!;
          expect(target.cols.find((x) => x.name === c.name)!.pk).toBe(true);
          const keys = target.rows.map((r) => r[names(target).indexOf(c.name)]);
          for (const r of t.rows) expect(keys).toContain(r[names(t).indexOf(c.name)]);
        }
      }
  });
  it('ergibt im Verbund genau die Ausgangszeilen, Zeile für Zeile', () => {
    for (const level of [2, 3]) {
      const t = tablesAt(e, level);
      const all = t.at(-1)!.rows.map((_, i) => joinFrom(t, t.length - 1, i, e.cols));
      expect(all.every((g) => g.length === 1)).toBe(true);
      expect(sorted(all.flat().map((q) => q.row))).toEqual(sorted(e.rows));
    }
  });
  it('liefert bei schlechter Zerlegung alle echten und zusätzlich falsche Zeilen', () => {
    const v = joinView(e.key, 'schlecht', 99);
    const [a, b] = badTables(e);
    expect(names(a!).filter((c) => names(b!).includes(c))).toEqual([e.via]);
    const rows = joinSteps(v, v.steps).flat();
    expect(rows.filter((q) => isReal(e, q.row)).length).toBe(e.rows.length);
    expect(rows.length).toBeGreaterThan(e.rows.length);
    expect(new Set(sorted(rows.map((q) => q.row))).size).toBe(rows.length);
    expect(rows.length).toBeLessThanOrEqual(12);
  });
  it('macht aus der Liste durch Aufteilen der Felder wieder die 1. Normalform', () => {
    const l = listForm(e);
    const flat = l.rows.flatMap((r) => {
      const cells = r.map((c) => c.split(',\n'));
      const n = Math.max(...cells.map((c) => c.length));
      return Array.from({ length: n }, (_, i) => cells.map((c) => (c.length === 1 ? c[0]! : c[i]!)));
    });
    expect(sorted(flat)).toEqual(sorted(e.rows));
    expect(offenders(e, 0).length).toBeGreaterThan(1);
  });
  it('zählt doppelte Angaben: weniger mit jedem Schritt, am Ende keine', () => {
    const n = [1, 2, 3].map((l) => repeats(e, tablesAt(e, l)));
    expect(n[0]).toBeGreaterThan(n[1]!);
    expect(n[1]).toBeGreaterThan(0);
    expect(n[2]).toBe(0);
  });
  it('nennt bei jedem Schritt die Spalten, die noch stören', () => {
    expect(offenders(e, 1).length).toBe(4);
    expect(offenders(e, 2).length).toBe(1);
    expect(offenders(e, 3)).toEqual([]);
    for (const lang of ['de', 'en'] as const) for (let s = 0; s <= 3; s++) expect(splitMessage(tv(lang), { ...splitView(e.key, s), hidden: false }).text).not.toMatch(/\?\?|\{/);
  });
  it('ändert in einer Tabelle mehrere Zeilen, zerlegt genau eine', () => {
    const one = updateTargets(e, 'eine');
    const split = updateTargets(e, 'zerlegt');
    expect(one.rows.length).toBeGreaterThan(1);
    expect(split.rows.length).toBe(1);
    // Der neue Wert ist wirklich neu für diese Zeilen
    expect(formTables(e, 'eine')[0]!.rows[one.rows[0]!]![one.col]).not.toBe(e.update.to);
    expect(depOf(e, e.update.col).from).toEqual([e.update.of]);
  });
  it('kann ohne vollen Schlüssel nicht einfügen, zerlegt schon', () => {
    const one = insertRows(e, 'eine');
    expect(one.length).toBe(1);
    expect(one[0]!.ok).toBe(false);
    const split = insertRows(e, 'zerlegt');
    expect(split.length).toBeGreaterThan(0);
    for (const q of split) {
      const t = formTables(e, 'zerlegt')[q.table]!;
      expect(q.ok).toBe(true);
      expect(q.row).not.toContain('');
      const pk = names(t).findIndex((_, i) => t.cols[i]!.pk);
      expect(t.rows.map((r) => r[pk])).not.toContain(q.row[pk]);
    }
  });
  it('verliert beim Löschen in einer Tabelle Angaben, zerlegt keine', () => {
    const lost = lostFacts(e, 'eine');
    expect(lost.length).toBeGreaterThan(0);
    expect(lostFacts(e, 'zerlegt')).toEqual([]);
    const { row } = removeTarget(e, 'eine');
    const rest = e.rows.filter((_, i) => i !== row);
    for (const f of lost) {
      expect(rest.some((r) => r[e.cols.indexOf(f.of)] === f.value)).toBe(false);
      expect(e.rows[row]![e.cols.indexOf(f.col)]).toBe(f.was);
    }
    expect(removeTarget(e, 'zerlegt').row).toBeGreaterThanOrEqual(0);
  });
  it('begründet jede Antwort zu jeder Spalte', () => {
    for (const c of others(e)) {
      expect(PICKS.filter((p) => judge(e, c, p).k === 'ok')).toEqual([rightPick(e, c)]);
      expect(rightPick(e, c) === 'g').toBe(isBoth(depOf(e, c)));
      for (const p of PICKS) {
        const from = sourceOf(e, c, p);
        expect(from).not.toContain(c);
        const j = judge(e, c, p);
        const determines = closure(from, e.deps).has(c);
        expect(j.k === 'data' || j.k === 'rule', `${from} → ${c}`).toBe(!determines);
        // Auf dem Umweg heißt: Es gibt wirklich eine Spalte dazwischen
        if (j.k === 'via') expect(depOf(e, c).from).not.toEqual(from);
        const s = { ...dependView(e.key, '', others(e).indexOf(c)), hidden: false };
        s.picks[s.at] = p;
        for (const lang of ['de', 'en'] as const) expect(dependMessage(tv(lang), s).text).not.toMatch(/\?\?|\{/);
      }
    }
  });
  it('übersetzt jeden Namen und jeden Wert, der ein deutsches Wort ist', () => {
    const own = /^(\p{Lu}\w{2,3}|\d.*|B\d+)$/u; // Kürzel und Vornamen bleiben
    const all = [e.big, ...Object.values(e.names), ...e.cols, ...e.rows.flat(), ...Object.values(e.insert.values)];
    const keep = ['Ada', 'Ben', 'Cem', 'Dana', 'Ida', 'Jan', 'Kra', 'Nov', 'Sol', 'Wei', 'Rot'];
    for (const w of all) if (!known(w)) expect(own.test(w) && (keep.includes(w) || /\d/.test(w)), w).toBe(true);
  });
});

describe('Einzelne Prüfwerte', () => {
  it('zerlegt die Kursliste wie im Steckbrief', () => {
    const e = EXAMPLES[0]!;
    expect(schema(e, 2)).toEqual(['Kind(*kind_id,name)', 'Kurs(*kurs_id,titel,leitung,büro)', 'Belegung(*^kind_id,*^kurs_id,note)']);
    expect(schema(e, 3)).toEqual(['Kind(*kind_id,name)', 'Kurs(*kurs_id,titel,^leitung)', 'Leitung(*leitung,büro)', 'Belegung(*^kind_id,*^kurs_id,note)']);
    expect(updateTargets(e, 'eine').rows).toEqual([0, 2, 3]);
    expect(lostFacts(e, 'eine').map((f) => f.was)).toEqual(['Dana', 'Theater', 'Sol', 'B7']);
  });
  it('wertet angetippte Zeilen aus', () => {
    expect(readRows('2.0.2.9.x', 6)).toEqual([0, 2]);
    expect(toggleRow([0, 2], 2)).toBe('0');
    expect(toggleRow([0], 3)).toBe('0.3');
    const v = anomalyView('kurse', 'aendern', 'eine', '0.2', false);
    expect(updated(v)).toBe(false);
    const say1 = (raw: string) => anomalyMessage(tv('de'), { ...anomalyView('kurse', 'aendern', 'eine', raw, false), hidden: false });
    expect(say1('0.2').text).toContain('Noch steht in 1 Zeile');
    expect(say1('0').text).toContain('Noch steht in 2 Zeilen');
    expect(say1('0.2.3').text).toContain('3 Zeilen für eine einzige Änderung');
    expect(say1('1').text).toContain('Zeile 2 gehört nicht dazu');
  });
  it('merkt sich Antworten und springt zur nächsten offenen Spalte', () => {
    const e = EXAMPLES[0]!;
    expect(writePicks(readPicks(e, 'ab-v'))).toBe('ab-v');
    expect(readPicks(e, 'zz')).toEqual([null, null, null, null, null]);
    expect(allPicked(e, readPicks(e, 'abbvg'))).toBe(true);
    expect(nextCol(dependView('kurse', 'a', 0), 0)).toBe(1);
    expect(nextCol(dependView('kurse', 'abbvg', 2), 2)).toBe(2);
    expect(dependView('kurse', '', 99).at).toBe(4);
  });
  it('meldet den Verbund Schritt für Schritt', () => {
    for (const lang of ['de', 'en'] as const)
      for (const e of EXAMPLES)
        for (const cut of ['gut', 'schlecht'] as const) for (let s = 0; s <= joinView(e.key, cut, 0).steps; s++) expect(joinMessage(tv(lang), { ...joinView(e.key, cut, s), hidden: false }).text).not.toMatch(/\?\?|\{/);
    expect(joinMessage(tv('de'), { ...joinView('kurse', 'gut', 6), hidden: false }).text).toContain('Alle 6 Zeilen');
  });
  it('hat Beispiele mit gültigen Werten', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const p of PRESETS) if ('e' in p.values) expect(EXAMPLES.map((e) => e.key)).toContain(p.values.e);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 30 * TASK_COUNT }, (_, i) => makeTask(i + 1));
  it('haben eindeutige Antworten und vollständige Texte', () => {
    for (const t of all) {
      if (t.options) {
        expect(t.options.length, String(t.n)).toBe(4);
        for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size, `${t.n} ${l}`).toBe(4);
        expect(t.answer).toBeGreaterThanOrEqual(0);
      } else expect(Number.isInteger(t.answer) && t.answer > 0, String(t.n)).toBe(true);
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      for (const l of ['de', 'en'] as const) expect(t.question[l] + t.solution[l]).not.toMatch(/undefined|NaN|\{/);
    }
    expect(makeTask(5)).toEqual(makeTask(5));
    expect(checkTask(all[0]!, '9')).toBe('invalid');
    expect(checkTask(all[1]!, '')).toBe('invalid');
  });
  const of = (kind: number) => all.filter((t) => t.kind === kind);
  it('Art 2: zählt die Zeilen nach', () => {
    for (const t of of(2)) {
      const g = (t.figure as { list: Grid[] }).list[0]!;
      const [, f, v] = /^Zu (\S+) = (\S+) ändert/.exec(t.question.de)!;
      expect(g.rows.filter((r) => r[names(g).indexOf(f!)] === v).length).toBe(t.answer);
    }
  });
  it('Art 3: nennt die richtige Normalform', () => {
    for (const t of of(3)) {
      const g = (t.figure as { list: Grid[] }).list[0]!;
      const e = EXAMPLES.find((x) => t.question.de.startsWith(x.rules.de))!;
      const nf = g.rows.flat().some((c) => c.includes('\n')) ? 0 : normalForm(names(g), e.deps);
      expect(t.options![t.answer]!.de).toContain(nf === 3 ? 'keine' : `${nf + 1}. NF`);
    }
  });
  it('Art 4: nur eine Antwort wird von den Daten widerlegt', () => {
    for (const t of of(4)) {
      const g = (t.figure as { list: Grid[] }).list[0]!;
      const bad = t.options!.map((o) => o.de.split(' → ')).map(([a, b]) => !!counterexample(names(g), g.rows, [a!], b!));
      expect(bad.filter(Boolean).length).toBe(1);
      expect(bad[t.answer]).toBe(true);
    }
  });
  it('Art 5: genau eine Spalte hängt direkt ab', () => {
    for (const t of of(5)) {
      const e = EXAMPLES.find((x) => t.question.de.startsWith(x.rules.de))!;
      const from = /direkt von (.+?)(?: zusammen)? ab\?$/.exec(t.question.de)![1]!.split(' und ');
      const right = t.options!.map((o) => depOf(e, o.de).from.join() === from.join());
      expect(right.filter(Boolean).length).toBe(1);
      expect(right[t.answer]).toBe(true);
      // Jede Spalte hängt von sich selbst ab: Sie darf keine „falsche“ Antwort sein
      expect(t.options!.some((o) => from.includes(o.de))).toBe(false);
    }
  });
  it('Art 7 bis 9: Schema, Normalform und Schlüssel stimmen', () => {
    for (const t of of(7)) {
      const f = t.figure as unknown as { cols: string[]; pk: string[]; deps: Dep[] };
      expect(candidateKeys(f.cols, f.deps)).toEqual([f.pk]);
      // Jede linke Seite als Tabelle: alle in 3. NF und ohne überflüssige Tabelle
      const left = [...new Set([...f.deps.map((d) => d.from.join()), f.pk.join()])];
      expect(left.length).toBe(t.answer);
      for (const l of left) expect(normalForm([...l.split(','), ...f.deps.filter((d) => d.from.join() === l).map((d) => d.to)], f.deps)).toBe(3);
    }
    const seen = new Set<string>();
    for (const t of of(8)) {
      const f = t.figure as unknown as { cols: string[]; pk: string[]; deps: Dep[] };
      const nf = normalForm(f.cols, f.deps);
      expect(candidateKeys(f.cols, f.deps)).toEqual([f.pk]);
      expect(t.options![t.answer]!.de).toBe(['', 'nur die 1. Normalform', 'die 2., aber nicht die 3. Normalform', 'die 3. Normalform'][nf]);
      seen.add(`${nf}${f.pk.length}`);
    }
    expect([...seen].sort()).toEqual(['12', '21', '22', '31', '32']);
    for (const t of of(9)) {
      const f = t.figure as unknown as { cols: string[]; deps: Dep[] };
      const keys = candidateKeys(f.cols, f.deps).map((k) => k.join(', '));
      expect(keys.length).toBe(1);
      expect(t.options!.filter((o) => keys.includes(o.de)).length).toBe(1);
      expect(t.options![t.answer]!.de).toBe(keys[0]);
    }
  });
  it('Art 10 und 11: Verbund nachgerechnet', () => {
    for (const t of of(10)) {
      const [a, b] = (t.figure as { list: Grid[] }).list;
      let n = 0;
      for (const x of a!.rows) for (const y of b!.rows) if (x[1] === y[0]) n++;
      expect(n).toBe(t.answer);
    }
    for (const t of of(11)) {
      const { rows } = (t.figure as { list: Grid[] }).list[0]!;
      const got = new Set<string>();
      for (const x of rows) for (const y of rows) if (x[1] === y[1]) got.add([x[0], x[1], y[2]].join());
      expect(got.size - rows.length).toBe(t.answer);
    }
  });
  it('übersetzt Namen Wort für Wort', () => {
    expect(say('kind_id, kurs_id → note', 'en')).toBe('pupil_id, course_id → mark');
    expect(say('Teil 1', 'en')).toBe('Part 1');
    expect(say('büro', 'de')).toBe('büro');
  });
});
