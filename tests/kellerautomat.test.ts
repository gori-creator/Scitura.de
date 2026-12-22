/**
 * Tests der Simulation „Kellerautomat“
 * (src/simulations/informatik/kellerautomat): die Ausführung, jeder
 * Beispielautomat gegen seine Referenzfunktion für alle Wörter bis Länge 8
 * (vier Zeichen: bis 6), Link-Code, Aufträge, die Grenzen beider Automaten,
 * Aufgaben, Beispiele, Lernmaterial und Bilder.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import { circleDepth, run as runDfa } from '../src/sim-core/info';
import type { Rect } from '../src/sim-core';
import { diagramLayout } from '../src/simulations/informatik/kellerautomat/diagram';
import sim from '../src/simulations/informatik/kellerautomat';
import { abcCounterexample, DEA_MAX, DEA_MIN, judge, limitDea, pigeonhole } from '../src/simulations/informatik/kellerautomat/judge';
import { ATTEMPTS, EXAMPLE_IDS, EXAMPLES, exampleById, GOALS, goalById, rules } from '../src/simulations/informatik/kellerautomat/machines';
import {
  accepts,
  actionOf,
  allWords,
  balanced,
  bracketLegend,
  cleanWord,
  CODE_LENGTH,
  conflict,
  decodeRules,
  encodeRules,
  findRule,
  INPUT_SYMBOLS,
  isAnB2n,
  isAnBn,
  isAnBnCn,
  isMirror,
  MAX_RULES,
  maxHeight,
  ownPda,
  run,
  ruleLabel,
  ruleText,
  sameCount,
  STACK_LIMIT,
  STEP_LIMIT,
  type Pda,
} from '../src/simulations/informatik/kellerautomat/model';
import { PRESETS } from '../src/simulations/informatik/kellerautomat/presets';
import { STRINGS } from '../src/simulations/informatik/kellerautomat/strings';
import { checkTask, makeTask, TASK_COUNT, TASK_MAX } from '../src/simulations/informatik/kellerautomat/tasks';
import { IMAGES } from '../src/simulations/informatik/kellerautomat/tiles';

const exampleLength = (inputs: readonly string[]) => (inputs.length > 3 ? 6 : 8);

describe('Referenzfunktionen', () => {
  it('erkennt Klammern, Anzahlen und Spiegelwörter', () => {
    expect(['', '()', '(())()', '([])'].every(balanced)).toBe(true);
    expect([')(', '(()', '([)]', '(]'].some(balanced)).toBe(false);
    expect(['', 'ab', 'aaabbb'].every(isAnBn)).toBe(true);
    expect(['a', 'abab', 'ba', 'aab'].some(isAnBn)).toBe(false);
    expect(['', 'abb', 'aabbbb'].every(isAnB2n)).toBe(true);
    expect(['ab', 'aabb', 'bba'].some(isAnB2n)).toBe(false);
    expect(['', 'abc', 'aabbcc'].every(isAnBnCn)).toBe(true);
    expect(['ab', 'acb', 'aabbc'].some(isAnBnCn)).toBe(false);
    expect(['c', 'aca', 'abcba'].every(isMirror)).toBe(true);
    expect(['', 'aa', 'abca', 'abcab', 'cac'].some(isMirror)).toBe(false);
    expect(['', 'ab', 'bbaa'].every(sameCount)).toBe(true);
    expect(sameCount('aab')).toBe(false);
  });

  it('zählt alle Wörter', () => {
    expect(allWords(['a', 'b'], 8)).toHaveLength(511);
    expect(new Set(allWords(['a', 'b', 'c'], 4)).size).toBe(121);
  });
});

describe('Ausführung', () => {
  const anbn = exampleById('anbn').machine;

  it('liefert jede Lage mit Keller, oberstes Zeichen links', () => {
    const r = run(anbn, 'aaabbb');
    expect(r.status).toBe('accept');
    expect(r.steps.map((s) => s.stack)).toEqual(['#', 'A#', 'AA#', 'AAA#', 'AA#', 'A#', '#', '#']);
    expect(r.steps.map((s) => s.pos)).toEqual([0, 1, 2, 3, 4, 5, 6, 6]);
    expect(maxHeight(r)).toBe(3);
  });

  it('unterscheidet ablehnen und stecken bleiben', () => {
    expect(run(anbn, 'aab').status).toBe('reject');
    expect(run(anbn, 'abab').status).toBe('stuck');
    expect(run(anbn, 'b').status).toBe('stuck');
    expect(run(anbn, '').status).toBe('accept');
  });

  it('prüft den Prüfwert für (())', () => {
    const r = run(exampleById('klammer').machine, '(())');
    expect(r.steps[2]!.stack).toBe('AA#');
    expect(r.steps).toHaveLength(6);
    expect(r.status).toBe('accept');
  });

  it('begrenzt ε-Schleifen ohne und mit wachsendem Keller', () => {
    const spin: Pda = { states: 1, finals: [], inputs: ['a'], rules: rules('0 _ # 0 #') };
    const a = run(spin, 'a');
    expect(a.status).toBe('limit');
    expect(a.steps.length).toBeLessThanOrEqual(STEP_LIMIT + 1);
    const grow: Pda = { ...spin, rules: rules('0 _ # 0 A#; 0 _ A 0 AA') };
    const b = run(grow, '');
    expect(b.status).toBe('limit');
    expect(b.steps.at(-1)!.stack.length).toBeLessThanOrEqual(STACK_LIMIT);
    // Ein erreichter Endzustand bleibt erreicht, auch wenn die Schleife weiterläuft
    expect(run({ ...spin, finals: [0] }, '').status).toBe('accept');
  });

  it('wählt die passende Regel und erkennt Verstöße gegen den Determinismus', () => {
    expect(ruleText(findRule(anbn, 1, 'b', 'A')!)).toBe('δ(q1, b, A) = (q2, ε)');
    expect(findRule(anbn, 1, 'a', '#')).toBeNull();
    expect(findRule(anbn, 0, 'a', '')).toBeNull();
    expect(conflict(rules('0 a # 1 #; 0 a # 0 #'))).not.toBeNull();
    expect(conflict(rules('0 _ # 1 #; 0 a # 0 #'))).not.toBeNull();
    expect(conflict(rules('0 _ # 1 #; 0 a A 0 A; 1 _ # 0 #'))).toBeNull();
    expect(rules('0 a # 0 A#; 0 a A 0 _; 0 a B 0 B; 0 a A 0 BB').map(actionOf)).toEqual(['push', 'pop', 'keep', 'replace']);
    expect(ruleLabel(anbn.rules[4]!)).toBe('ε, # → #');
  });
});

describe('Darstellung der Klammern', () => {
  it('schreibt Klammern als Eingabe in Anführungszeichen und Buchstaben ohne', () => {
    const [open] = exampleById('klammer').machine.rules.slice(1);
    expect(ruleText(open!)).toBe('δ(q1, „(“, A) = (q1, AA)');
    expect(ruleText(open!, 'en')).toBe('δ(q1, “(”, A) = (q1, AA)');
    expect(ruleLabel(open!)).toBe('„(“, A → AA');
    expect(ruleText(exampleById('anbn').machine.rules[1]!)).toBe('δ(q1, a, A) = (q1, AA)');
  });

  it('benutzt in keinem Automaten Klammern als Kellerzeichen', () => {
    const machines = [...EXAMPLES.map((e) => e.machine), ...ATTEMPTS.map((a) => a.machine)];
    for (const m of machines) for (const r of m.rules) expect(`${r.X}${r.push}`).toMatch(/^[#AB]+$/);
    expect(bracketLegend(['(', ')'], 'de')).toBe('A = offene runde Klammer');
    expect(bracketLegend(['(', ')', '[', ']'], 'en')).toBe('A = open round, B = open square bracket');
    expect(bracketLegend(['a', 'b'], 'de')).toBe('');
  });
});

describe('Beispielautomaten', () => {
  it.each(EXAMPLES.map((e) => [e.id, e] as const))('%s stimmt mit der Referenz für alle kurzen Wörter überein', (_, e) => {
    for (const w of allWords(e.machine.inputs, exampleLength(e.machine.inputs))) {
      expect(accepts(e.machine, w), `${e.id}: „${w}“`).toBe(e.reference(w));
      expect(run(e.machine, w).status).not.toBe('limit');
    }
  });

  it('sind deterministisch, vollständig beschriftet und im Link benutzbar', () => {
    expect(EXAMPLES.map((e) => e.id)).toEqual([...EXAMPLE_IDS]);
    for (const e of EXAMPLES) {
      expect(conflict(e.machine.rules)).toBeNull();
      expect(e.at).toHaveLength(e.machine.states);
      expect(e.roles).toHaveLength(e.machine.states);
      for (const w of [e.word, ...e.samples]) expect(cleanWord(w, e.machine.inputs)).toBe(w);
      for (const c of e.machine.inputs) expect(INPUT_SYMBOLS).toContain(c);
    }
    expect(exampleById('unsinn')).toBe(EXAMPLES[0]);
  });
});

describe('Eigene Regeln im Link', () => {
  it('überstehen Kodieren und Lesen', () => {
    for (const g of GOALS) {
      if (!g.solution) continue;
      const code = encodeRules(g.solution);
      expect(code.length).toBeLessThanOrEqual(CODE_LENGTH);
      expect(decodeRules(code)).toEqual({ finals: [...g.solution.finals].sort(), rules: g.solution.rules });
    }
    expect(decodeRules('~')).toEqual({ finals: [], rules: [] });
  });

  it('weisen kaputte Links ab', () => {
    const bad = [
      '',
      'x',
      '0',
      '0~0a#1A#~',
      '9~',
      '00~',
      '-1~',
      '0~9a#1#',
      '0~0z#1#',
      '0~0a#9#',
      '0~0a#1XY',
      '0~0a#1#.',
      '0~0a#1#.0a#0#',
      '0~0_#1#.0a#0#',
      '0~<script>',
      `0~${'0a#1#.'.repeat(60)}`,
      `0~${Array.from({ length: MAX_RULES + 1 }, () => '0a#0#').join('.')}`,
    ];
    for (const code of bad) expect(decodeRules(code), code).toBeNull();
    expect(decodeRules(undefined as unknown as string)).toBeNull();
  });
});

describe('Aufträge', () => {
  it('nehmen die Musterlösung an', () => {
    for (const g of GOALS) {
      if (!g.solution) continue;
      expect(judge(g.solution, g), g.id).toEqual({ kind: 'ok', words: allWords(g.inputs, g.length).length });
      expect(conflict(g.solution.rules)).toBeNull();
    }
    expect(goalById('unsinn')).toBe(GOALS[0]);
  });

  it('nennen das kürzeste Gegenbeispiel', () => {
    const goal = goalById('anbn');
    const broken = decodeRules('03~0a#1A#.1aA1AA.1bA2.2bA2A.2_#3#')!;
    expect(judge(broken, goal)).toEqual({ kind: 'wrong', word: 'aabb', expected: true });
    expect(judge({ finals: [], rules: [] }, goal)).toEqual({ kind: 'empty' });
    expect(judge(broken, goalById('frei'))).toEqual({ kind: 'free' });
    expect(judge({ finals: [], rules: rules('0 _ # 0 #') }, goal)).toEqual({ kind: 'limit', word: '' });
    expect(ownPda(broken, goal.inputs).states).toBe(4);
  });
});

describe('Grenzen', () => {
  const cases = Array.from({ length: DEA_MAX - DEA_MIN + 1 }, (_, i) => i + DEA_MIN).flatMap((k) => [[k, 'genau'] as const, [k, 'kreis'] as const]);

  it.each(cases)('DEA mit %i Zuständen (%s) behandelt ein berechnetes Wort falsch', (k, strategy) => {
    const lim = limitDea(k, strategy);
    expect(lim.d.states).toHaveLength(k);
    expect(lim.names).toHaveLength(k);
    for (const row of lim.d.delta) for (const to of row) expect(to! >= 0 && to! < k).toBe(true);
    const p = pigeonhole(lim.d);
    expect(p.i).toBeLessThan(p.j);
    expect(p.j).toBeLessThanOrEqual(k);
    expect(p.after[p.i]).toBe(p.after[p.j]);
    expect(isAnBn(p.word)).toBe(p.expected);
    expect(runDfa(lim.d, p.word).accepted).not.toBe(p.expected);
    if (strategy === 'genau') for (let n = 0; n <= lim.upTo; n++) expect(runDfa(lim.d, 'a'.repeat(n) + 'b'.repeat(n)).accepted).toBe(true);
  });

  it('hat den Prüfwert für k = 4', () => {
    const lim = limitDea(4, 'genau');
    const p = pigeonhole(lim.d);
    expect([lim.upTo, p.i, p.j]).toEqual([1, 2, 3]);
    expect([p.word, p.expected]).toEqual(['aabb', true]);
  });

  it('fängt unsinnige Zustandszahlen ab', () => {
    expect(limitDea(Number.NaN, 'genau').d.states).toHaveLength(DEA_MIN);
    expect(limitDea(-7, 'kreis').d.states).toHaveLength(DEA_MIN);
    expect(limitDea(999, 'genau').d.states).toHaveLength(DEA_MAX);
  });

  it('findet für beide Versuche zu aⁿbⁿcⁿ ein echtes Gegenbeispiel', () => {
    for (const a of ATTEMPTS) {
      expect(conflict(a.machine.rules)).toBeNull();
      expect(a.at).toHaveLength(a.machine.states);
      // Die passenden Wörter werden angenommen, der Fehler liegt bei den anderen
      for (const w of ['', 'abc', 'aabbcc']) expect(accepts(a.machine, w), `${a.id} ${w}`).toBe(true);
      const counter = abcCounterexample(a.machine)!;
      expect(isAnBnCn(counter.word)).toBe(counter.expected);
      expect(accepts(a.machine, counter.word)).not.toBe(counter.expected);
    }
  });
});

describe('Aufgaben 1–999', () => {
  const tasks = Array.from({ length: TASK_MAX }, (_, i) => makeTask(i + 1));

  it('nehmen die Lösung an und haben keine doppelten Antworten', () => {
    for (const task of tasks) {
      const right = task.options ? String(task.answer + 1) : String(task.answer);
      expect(checkTask(task, right), `Aufgabe ${task.n}`).toBe('ok');
      expect(task.question.de.length).toBeGreaterThan(10);
      expect(task.question.en.length).toBeGreaterThan(10);
      expect(`${task.question.de} ${task.solution.de} ${task.solution.en}`).not.toMatch(/undefined|NaN|null/);
      if (!task.options) continue;
      expect(task.options.length, `Aufgabe ${task.n}`).toBeGreaterThanOrEqual(3);
      expect(new Set(task.options.map((o) => o.de)).size).toBe(task.options.length);
      expect(task.answer).toBeGreaterThanOrEqual(0);
      expect(checkTask(task, String(((task.answer + 1) % task.options.length) + 1))).toBe('wrong');
    }
  });

  it('haben sechs Arten je Niveau', () => {
    const first = tasks.slice(0, TASK_COUNT);
    expect(first.map((t) => t.kind)).toEqual(Array.from({ length: TASK_COUNT }, (_, i) => i + 1));
    expect(first.filter((t) => t.level === 'basic')).toHaveLength(6);
  });

  it('passen mit der Lösung zum Automaten', () => {
    for (const task of tasks) {
      const m = task.machine;
      const chosen = task.options?.[task.answer]?.de ?? '';
      const w = /Wort ([^\s:?,]+)/.exec(task.question.de)?.[1] ?? '';
      if (task.kind === 1) {
        const { word, pos, stack, state } = task.scene!;
        const rule = findRule(m!, state, word[pos]!, stack[0]!);
        if (rule) {
          expect(rule.a, `Aufgabe ${task.n}`).toBe(word[pos]);
          expect(task.solution.de).toContain(ruleText(rule));
        } else expect(chosen).toContain('keine Regel');
      }
      if (task.kind === 2 || task.kind === 5) expect(task.solution.de).toContain(task.kind === 2 ? chosen : chosen.slice(5, -1));
      if (task.kind === 3) expect(accepts(m!, chosen === 'ε' ? '' : chosen), `Aufgabe ${task.n}`).toBe(true);
      if (task.kind === 4) expect(task.answer).toBe(maxHeight(run(m!, w)));
      if (task.kind === 6) expect(m!.rules.map((r) => ruleText(r))).toContain(chosen);
      if (task.kind === 7) expect(accepts(m!, chosen === 'ε' ? '' : chosen), `Aufgabe ${task.n}`).toBe(false);
      if (task.kind === 9) expect(task.answer).toBe(run(m!, w.replace(/\?$/, '')).steps.length - 1);
      if (task.kind === 10) {
        const e = EXAMPLES.find((x) => task.question.de.includes(x.language.de))!;
        const bad = chosen === 'ε' ? '' : chosen;
        expect(accepts(m!, bad), `Aufgabe ${task.n}`).not.toBe(e.reference(bad));
        for (const o of task.options!) {
          if (o.de === chosen) continue;
          const other = o.de === 'ε' ? '' : o.de;
          expect(accepts(m!, other), `Aufgabe ${task.n}: ${other}`).toBe(e.reference(other));
        }
      }
    }
  });

  it('haben bei falschen Wörtern keine zweite richtige Antwort', () => {
    for (const task of tasks) {
      if (task.kind !== 3 && task.kind !== 7) continue;
      const good = task.options!.filter((o) => accepts(task.machine!, o.de === 'ε' ? '' : o.de));
      expect(good.length, `Aufgabe ${task.n}`).toBe(task.kind === 3 ? 1 : task.options!.length - 1);
    }
  });

  it('fangen unsinnige Nummern und Eingaben ab', () => {
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(5000).n).toBe(TASK_MAX);
    const task = makeTask(3);
    for (const input of ['', 'abc', '-1', '1.5', '999999', '0', '9']) expect(checkTask(task, input)).toBe('invalid');
  });
});

/** Werte wie beim Lesen eines Links: jeder Regler säubert seinen Wert. */
const clean = (values: Record<string, unknown>) => Object.fromEntries(sim.params.map((d) => [d.key, sanitize(d, d.key in values ? values[d.key] : d.default)]));

describe('Beispiele, Texte, Bilder', () => {
  it('haben mindestens sechs Beispiele mit gültigen Werten', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    const defaults = defaultValues(sim.params);
    for (const p of PRESETS) {
      for (const key of Object.keys(p.values)) expect(Object.keys(defaults), `${p.id}: ${key}`).toContain(key);
      expect(clean(p.values)).toMatchObject(p.values);
    }
    for (const p of PRESETS) if ('cb' in p.values && p.values.cb) expect(decodeRules(p.values.cb)).not.toBeNull();
  });

  it('biegen unsinnige Werte aus Links zurecht', () => {
    const values = clean({ zk: 999, k: -4, qn: 1e9, m: 'x', mode: 'y', w: 'a'.repeat(99) });
    expect(values.zk).toBeLessThanOrEqual(DEA_MAX);
    expect(values.k).toBeGreaterThanOrEqual(0);
    expect(values.qn).toBeLessThanOrEqual(TASK_MAX);
    expect(values.m).toBe('klammer');
    expect(values.mode).toBe('lauf');
    expect(String(values.w).length).toBeLessThanOrEqual(12);
  });

  it('haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of Object.keys(de)) expect(holes(en[key]!), key).toEqual(holes(de[key]!));
  });

  it('haben Lernmaterial mit gültigen Links in beiden Sprachen', () => {
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/kellerautomat.md`, 'utf8');
      const links = [...md.matchAll(/\]\((\?[^)\s]+)\)/g)].map((m) => m[1]!);
      expect(links.length).toBeGreaterThan(15);
      for (const link of links) {
        const query = new URLSearchParams(link.slice(1));
        for (const [key, raw] of query) {
          if (key === '_hide') continue;
          expect(Object.keys(defaultValues(sim.params)), `${lang} ${link}`).toContain(key);
          if (key === 'cb') expect(decodeRules(raw), link).not.toBeNull();
          if (key === 'w') {
            const e = exampleById(query.get('m') ?? 'klammer');
            if (query.get('mode') !== 'grenze') expect(cleanWord(raw, e.machine.inputs), link).toBe(raw);
          }
        }
      }
      expect(md.match(/<details>/g)!.length).toBeGreaterThanOrEqual(6);
    }
  });

  it('führen jedes Bild in den Bilderlisten', () => {
    const list = readFileSync('docs/BILDER.md', 'utf8');
    const wishes = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      expect(list, key).toContain(`src/assets/sims/kellerautomat/${file}`);
      if (!existsSync(`src/assets/sims/kellerautomat/${file}`)) expect(wishes, key).toContain(`\`${file}\``);
    }
    expect(existsSync('docs/informatik/steckbriefe/kellerautomat.md')).toBe(true);
  });
});

describe('Diagramm auf dem Handy', () => {
  const measure = (s: string) => [...s].length * 8.43; // Festbreitenschrift 14 px
  const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
  const machines = [
    ...EXAMPLES.map((e) => ({ id: e.id as string, m: e.machine, at: e.at, h: 186 })),
    ...ATTEMPTS.map((a) => ({ id: a.id as string, m: a.machine, at: a.at, h: 156 })),
  ];

  it.each(machines.map((x) => [x.id, x] as const))('%s: keine Beschriftung auf Kreisen, Pfeilen oder anderen Beschriftungen', (_, x) => {
    for (const lang of ['de', 'en'] as const) {
      for (const width of [300, 315]) {
        const box = { x: 0, y: 0, w: width, h: x.h };
        const { lay } = diagramLayout(box, x.m, x.at, { compact: true, lang, measure, count: (n) => `${n} ${lang === 'de' ? 'Regeln' : 'rules'}` });
        const problems: string[] = [];
        const labelled = lay.edges.filter((e) => e.text);
        for (const e of labelled) {
          // Der Kasten hat oben und unten etwas Luft, die nicht zur Schrift gehört
          const q = { x: e.label.x + 3, y: e.label.y + 3, w: e.label.w - 6, h: e.label.h - 6 };
          const name = `${e.from}>${e.to} „${e.text.replace('\n', ' | ')}“`;
          if (lay.centers.some((c) => circleDepth(q, c, lay.gm.r) > 1)) problems.push(`${name} auf Kreis`);
          if (labelled.some((o) => o !== e && overlap(q, { x: o.label.x + 3, y: o.label.y + 3, w: o.label.w - 6, h: o.label.h - 6 }))) problems.push(`${name} auf Beschriftung`);
          for (const o of lay.edges) if (o.pts.some((p) => p.x > q.x && p.x < q.x + q.w && p.y > q.y && p.y < q.y + q.h)) problems.push(`${name} auf Pfeil ${o.from}>${o.to}`);
          if (q.x < 0 || q.y < 0 || q.x + q.w > box.w || q.y + q.h > box.h) problems.push(`${name} außerhalb`);
        }
        expect(problems, `${x.id} ${lang} ${width}`).toEqual([]);
      }
    }
  });
});
