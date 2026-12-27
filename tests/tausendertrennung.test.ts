/** Antworten mit Tausendertrennung gelten in allen Informatik-Aufgaben (`joinThousands`). */
import { describe, expect, it } from 'vitest';
import { joinThousands } from '../src/sim-core';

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
  ])('%s bei Lösung %s bleibt', (s, a) => expect(joinThousands(s, a)).toBe(s));
});

interface AnyTask {
  answer?: unknown;
  options?: unknown;
}
const mods = import.meta.glob('../src/simulations/informatik/*/tasks.ts') as Record<string, () => Promise<{ makeTask?: (n: number, lang: string) => AnyTask; checkTask?: (t: AnyTask, s: string, lang: string) => unknown }>>;

describe('jede Lösung ab 1000 darf in der Schreibweise der Sprache getippt werden', () => {
  // Deutsch: Punkt oder Leerzeichen, Englisch: Komma oder Leerzeichen
  it('Aufgaben 1 bis 240 aller Informatik-Simulationen', async () => {
    const bad = new Set<string>();
    let seen = 0;
    for (const [path, load] of Object.entries(mods)) {
      const { makeTask, checkTask } = await load();
      if (!makeTask || !checkTask) continue;
      for (const lang of ['de', 'en']) for (let n = 1; n <= 240; n++) {
        const t = makeTask(n, lang);
        const a = t.answer;
        if (typeof a !== 'number' || t.options || !Number.isInteger(a) || Math.abs(a) < 1000) continue;
        const plain = checkTask(t, String(a), lang);
        if (plain !== 'ok') continue; // Antwort in anderer Form verlangt (z. B. Bitfolge)
        seen++;
        for (const sep of [lang === 'de' ? '.' : ',', ' ']) if (checkTask(t, String(a).replace(/\B(?=(\d{3})+$)/g, sep), lang) !== 'ok') bad.add(`${path.split('/').at(-2)} ${lang} „${sep}“`);
      }
    }
    expect([...bad]).toEqual([]);
    expect(seen).toBeGreaterThan(200);
  }, 60000);
});
