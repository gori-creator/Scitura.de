/** Antworten mit Tausendertrennung gelten in allen Aufgaben (`joinThousands`). */
import { describe, expect, it } from 'vitest';
import { joinThousands, seededRandom } from '../src/sim-core';
import { checkGrowth } from '../src/simulations/mathematik/exponentielles-wachstum/model';
import { checkGalton } from '../src/simulations/mathematik/galtonbrett/model';
import { checkCircleAnswer } from '../src/simulations/mathematik/kreiszahl-pi/model';
import { checkDrill } from '../src/simulations/mathematik/potenzgesetze/model';
import { checkSolid } from '../src/simulations/mathematik/prisma-zylinder/model';
import { checkAnswer } from '../src/simulations/mathematik/pythagoras/model';
import { checkCuboid } from '../src/simulations/mathematik/quader-volumen/model';

describe('joinThousands', () => {
  it.each([
    ['28.800', 28800, '28800'],
    ['28,800', 28800, '28800'],
    ['28 800', 28800, '28800'],
    ['28\u202f800', 28800, '28800'],
    ['1.048.576', 1048576, '1048576'],
    ['−1.024', -1024, '−1024'],
    ['1.200 Byte', 1200, '1200 Byte'],
    ['1.300', 1200, '1300'],
    ['1.027,6', 1027.57, '1027,6'],
    ['1,027.6', 1027.57, '1027.6'],
    ['1 028', 1027.57, '1028'],
  ])('%s bei Lösung %s → %s', (s, a, out) => expect(joinThousands(s, a)).toBe(out));
  it.each([
    ['1.250', 1.25],
    ['1.200', 12],
    ['28800', 28800],
    ['28.80', 28800],
    ['1.048,576', 1048576],
    ['1200.5', 1200],
    ['', 1200],
    ['1.200', 'text'],
    ['1.200', NaN],
    ['1.027.6', 1027.57],
  ])('%s bei Lösung %s bleibt', (s, a) => expect(joinThousands(s, a)).toBe(s));
});

interface AnyTask {
  answer?: unknown;
  options?: unknown;
}
const mods = import.meta.glob('../src/simulations/*/*/{tasks,model}.ts') as Record<string, () => Promise<{ makeTask?: (n: number | string, lang: string | (() => number)) => AnyTask; TASK_KINDS?: readonly string[]; checkTask?: (t: AnyTask, s: string, lang: string) => unknown }>>;

describe('jede Lösung ab 1000 darf in der Schreibweise der Sprache getippt werden', () => {
  // Deutsch: Punkt oder Leerzeichen, Englisch: Komma oder Leerzeichen
  it('Aufgaben 1 bis 240 aller Simulationen', async () => {
    const bad = new Set<string>();
    let seen = 0;
    const right = (r: unknown) => r === 'ok' || r === true;
    const seenFns = new Set<unknown>();
    for (const [path, load] of Object.entries(mods)) {
      const { makeTask, checkTask, TASK_KINDS } = await load();
      if (!makeTask || !checkTask || seenFns.has(checkTask)) continue;
      seenFns.add(checkTask);
      for (const lang of ['de', 'en']) for (let n = 1; n <= 240; n++) {
        let t: AnyTask;
        try {
          t = makeTask(n, lang);
        } catch {
          // andere Aufrufform: makeTask(Aufgabenart, Zufall)
          if (!TASK_KINDS) break;
          t = makeTask(TASK_KINDS[n % TASK_KINDS.length]!, seededRandom(n * 31));
        }
        const a = t?.answer;
        if (typeof a !== 'number' || t.options || !Number.isFinite(a) || Math.abs(a) < 1000) continue;
        const whole = String(Math.round(a));
        if (!right(checkTask(t, whole, lang))) continue; // Antwort in anderer Form oder genauer verlangt
        seen++;
        for (const sep of [lang === 'de' ? '.' : ',', ' ']) if (!right(checkTask(t, whole.replace(/\B(?=(\d{3})+$)/g, sep), lang))) bad.add(`${path.split('/').slice(-3).join('/')} ${lang} „${sep}“`);
      }
    }
    expect([...bad]).toEqual([]);
    expect(seen).toBeGreaterThan(800);
  }, 180000);
});

describe('Mathe-Simulationen mit eigener Prüffunktion', () => {
  const list: [string, (t: never, s: string) => unknown][] = [
    ['checkGrowth', checkGrowth],
    ['checkGalton', checkGalton],
    ['checkCircleAnswer', checkCircleAnswer],
    ['checkDrill', checkDrill],
    ['checkSolid', checkSolid],
    ['checkAnswer', checkAnswer],
    ['checkCuboid', checkCuboid],
  ];
  const right = (r: unknown) => r === true || (r as { ok?: boolean } | null)?.ok === true;
  it.each(list)('%s: 12.500 richtig, 1.250 bei der Lösung 1,25 weiter richtig', (name, check) => {
    for (const s of ['12500', '12.500', '12 500']) expect(right(check({ answer: 12500 } as never, s))).toBe(true);
    expect(right(check({ answer: 12500 } as never, '12.900'))).toBe(false);
    // Quader: nur ganze Zahlen als Lösung, dort ist der Punkt immer eine Tausendertrennung
    if (name !== 'checkCuboid') expect(right(check({ answer: 1.25 } as never, '1.250'))).toBe(true);
  });
});
