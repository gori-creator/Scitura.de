/**
 * Endabnahme Informatik, Gruppe 7: automat-mit-ausgabe, nea-dea, grammatiken,
 * kellerautomat, turingmaschine. Je behobenem Befund ein Test.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core/format';
import { money } from '../src/simulations/informatik/automat-mit-ausgabe/model';
import { makeTask as grammarTask } from '../src/simulations/informatik/grammatiken/tasks';
import { limitDea } from '../src/simulations/informatik/kellerautomat/judge';
import { checkTask as checkPda, makeTask as pdaTask } from '../src/simulations/informatik/kellerautomat/tasks';
import { BEAVERS } from '../src/simulations/informatik/turingmaschine/machines';
import { scoreBeaver } from '../src/simulations/informatik/turingmaschine/judge';
import { buildMachine, runMachine } from '../src/simulations/informatik/turingmaschine/model';
import { beaverMessage, ownText } from '../src/simulations/informatik/turingmaschine/scene-beaver';
import { veiled } from '../src/simulations/informatik/turingmaschine/scene-edit';
import { STRINGS as TM } from '../src/simulations/informatik/turingmaschine/strings';
import { checkTask as checkTm, makeTask as tmTask } from '../src/simulations/informatik/turingmaschine/tasks';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const md = (lang: 'de' | 'en', id: string) => read(`src/content/simulations/${lang}/${id}.md`);
const sim = (id: string, file = 'index.ts') => read(`src/simulations/informatik/${id}/${file}`);
const view = (strings: Record<string, string>) => ({
  tr: (key: string, vars: Record<string, string | number> = {}) => (strings[key] ?? key).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});

describe('automat-mit-ausgabe', () => {
  it('schreibt Beträge auf Englisch mit dem Zeichen vorn', () => {
    expect(money(150, new Formatter('en'))).toBe('€1.50');
    expect(money(150, new Formatter('de'))).toContain('1,50');
  });
  it('verdeckt auch den Zustand und sperrt „Weiter“ mit Meldung', () => {
    expect(sim('automat-mit-ausgabe')).toMatch(/key: 'state'[^\n]*spoiler: true/);
    expect(sim('automat-mit-ausgabe')).toContain('blocked = veiled()');
    expect(sim('automat-mit-ausgabe', 'scene-table.ts')).toContain("'locked'");
  });
});

describe('nea-dea', () => {
  it('sperrt die Powerset Construction, solange sie verdeckt ist', () => {
    expect(sim('nea-dea')).toMatch(/blocked = mode\(\) === 'menge' && hidden\(\)/);
  });
  it('nennt „drittletztes Zeichen“ auf Englisch richtig', () => {
    expect(sim('nea-dea', 'model.ts')).toContain('third symbol from the end');
    expect(sim('nea-dea', 'model.ts')).not.toContain('from the end symbol');
  });
});

describe('grammatiken', () => {
  it('hat bei „Welches Wort“ immer vier Antworten', () => {
    for (let n = 1; n <= 300; n++) {
      const t = grammarTask(n) as { kind: number; options?: unknown[] | null };
      if (t.kind === 1 && t.options) expect(t.options, `Aufgabe ${n}`).toHaveLength(4);
    }
  });
  it('nennt verdeckt nicht die Zahl der Bäume', () => {
    expect(sim('grammatiken')).toContain('a.hidden ? a.expr');
  });
  it('fragt nur, was die Grammatik hergibt', () => {
    expect(md('de', 'grammatiken')).not.toMatch(/brauchst du zweimal|unsinnig/);
    expect(md('en', 'grammatiken')).not.toMatch(/need twice|make no sense/);
  });
});

describe('kellerautomat', () => {
  it('Aufgaben 1 bis 300: vier verschiedene Antworten, Lösung angenommen', () => {
    for (let n = 1; n <= 300; n++) {
      const t = pdaTask(n);
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${n}`).toBe(4);
      expect(checkPda(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
    }
  });
  it('Links zu den Zuständen verraten die gesuchte Zahl nicht', () => {
    for (const lang of ['de', 'en'] as const) expect(md(lang, 'kellerautomat')).not.toContain('zk=8&_hide=1');
    expect(limitDea(8, 'genau').upTo).toBe(3);
    expect(limitDea(7, 'genau').upTo).toBe(2);
  });
  it('zeigt verdeckt weder Paar, Wortzahl, Begründung noch Gegenbeispiel', () => {
    expect(sim('kellerautomat')).toContain("ctx.isHidden('res') ? null : tr('deaPair'");
    expect(sim('kellerautomat')).toContain("ctx.isHidden('res') ? a + b");
    expect(sim('kellerautomat', 'scene-limit.ts')).toContain('!compact && !s.hidden');
    expect(sim('kellerautomat', 'scene-limit.ts')).toContain("s.hidden ? 'abcVeiled' : 'abcText'");
  });
  it('behauptet an der Schrittgrenze keine Endlosschleife', () => {
    expect(sim('kellerautomat', 'strings.ts')).not.toMatch(/ohne Ende|runs forever/);
  });
});

describe('turingmaschine', () => {
  const de = view(TM.de);
  const en = view(TM.en);
  it('Aufgaben 1 bis 300: genug verschiedene Antworten, Lösung angenommen, Einzahl', () => {
    for (let n = 1; n <= 300; n++) {
      const t = tmTask(n);
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${n}`).toBe(t.kind === 12 ? 3 : 4);
      expect(checkTm(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      expect(`${t.question.de} ${t.solution.de}`).not.toMatch(/\b1 (Einsen|Schritte)\b/);
      expect(`${t.question.en} ${t.solution.en}`).not.toMatch(/\b1 (ones|steps)\b/);
    }
  });
  it('schreibt Einzahl bei einer Eins und einem Schritt', () => {
    const run = runMachine(BEAVERS[0]!.machine, '', 100);
    const at = (v: typeof de, k: number) => beaverMessage(v, { run, config: run.steps[k]!.state, k, hidden: false }).text;
    expect(at(de, 1)).toBe('Schritt 1: 1 Eins auf dem Band.');
    expect(at(en, 1)).toBe('Step 1: 1 one on the tape.');
    const tiny = buildMachine(2, '1', [1], '0 _ 1 R 1; 0 1 1 R 1');
    expect(ownText(de, scoreBeaver(tiny, 100))[0]).toBe('1 Arbeitszustand: 1 Schritt, 1 Eins.');
    expect(ownText(de, scoreBeaver(tiny, 100), true)[0]).toBe('1 Arbeitszustand: ? Schritte, ? Einsen.');
  });
  it('verdeckt Gegenbeispiel, Zustandsaufgaben und nächste Regel', () => {
    expect(veiled(true, { kind: 'limit', word: '1' })).toBe(true);
    expect(veiled(true, { kind: 'empty' })).toBe(false);
    expect(veiled(false, { kind: 'limit', word: '1' })).toBe(false);
    expect(sim('turingmaschine', 'scene-edit.ts')).toContain('const counter = !s.hidden');
    expect(sim('turingmaschine', 'scene-learn.ts')).toContain('s.example && !s.hidden');
    expect(sim('turingmaschine', 'scene-run.ts')).toContain('next: !s.hidden');
  });
  it('Vorhersage zum Biber mit 3 Zuständen ist verdeckt', () => {
    for (const lang of ['de', 'en'] as const) expect(md(lang, 'turingmaschine')).toContain('(?mode=biber&bm=3t&_hide=1)');
  });
});
