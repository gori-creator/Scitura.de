import { describe, expect, it } from 'vitest';
import {
  addend,
  balanceAfter,
  bracketText,
  chipPlan,
  SCENE_IDS,
  sceneOf,
  checkDrill,
  expandBracket,
  jumps,
  makeDrill,
  makeExpr,
  parseInt2,
  partialProducts,
  patternRows,
  product,
  productSign,
  quotient,
  sign,
  signRule,
  sumText,
  tempAfter,
} from '../src/simulations/mathematik/vorzeichenregeln/model';
import { BASIC_TYPES, checkTask, makeTask, MAX_TASK, parseAnswer, STATEMENTS, TASK_TYPES, TIPS, num, type Task } from '../src/simulations/mathematik/vorzeichenregeln/tasks';
import { PRESETS } from '../src/simulations/mathematik/vorzeichenregeln/presets';
import { STRINGS } from '../src/simulations/mathematik/vorzeichenregeln/strings';
import { IMAGES, CAPTIONS } from '../src/simulations/mathematik/vorzeichenregeln/tiles';
import sim from '../src/simulations/mathematik/vorzeichenregeln';

describe('Vorzeichenregeln', () => {
  it('bestimmt das Vorzeichen von Produkt und Quotient', () => {
    expect(signRule(3, 4)).toBe(1);
    expect(signRule(-3, 4)).toBe(-1);
    expect(signRule(3, -4)).toBe(-1);
    expect(signRule(-3, -4)).toBe(1);
    expect(signRule(0, -4)).toBe(0);
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) expect(sign(a * b)).toBe(signRule(a, b));
  });

  it('teilt mit Vorzeichen und lehnt die Division durch 0 ab', () => {
    expect(quotient(-12, 3)).toBe(-4);
    expect(quotient(-12, -3)).toBe(4);
    expect(quotient(12, -3)).toBe(-4);
    expect(quotient(0, -3)).toBe(0);
    expect(Object.is(quotient(0, -3), -0)).toBe(false);
    expect(quotient(5, 0)).toBeNull();
    for (let c = -6; c <= 6; c++) for (let b = -6; b <= 6; b++) if (b !== 0) expect(quotient(c * b, b)).toBe(c);
  });

  it('setzt das Muster gleichmäßig fort (Permanenzprinzip)', () => {
    const rows = patternRows(-2);
    expect(rows.map((r) => r.a)).toEqual([3, 2, 1, 0, -1, -2, -3]);
    expect(rows.map((r) => r.value)).toEqual([-6, -4, -2, 0, 2, 4, 6]);
    for (let i = 1; i < rows.length; i++) expect(rows[i]!.value - rows[i - 1]!.value).toBe(2);
  });

  it('rechnet im Schuldenmodell', () => {
    expect(balanceAfter(0, 3, -5)).toBe(-15);
    expect(balanceAfter(0, -3, -5)).toBe(15);
    expect(balanceAfter(10, -2, 5)).toBe(0);
    expect(Object.is(balanceAfter(0, 0, -5), -0)).toBe(false);
  });

  it('zerlegt das Produkt in Sprünge', () => {
    expect(jumps(3, -2)).toEqual([
      { from: 0, to: -2 },
      { from: -2, to: -4 },
      { from: -4, to: -6 },
    ]);
    expect(jumps(-2, 4)).toHaveLength(2);
    expect(jumps(0, 4)).toHaveLength(0);
  });
});

describe('Viele Faktoren', () => {
  it('gerade Anzahl negativer Faktoren → positiv, ungerade → negativ', () => {
    expect(productSign([-2, -2, -2, -2])).toBe(1);
    expect(productSign([-2, -2, -2, -2, -2])).toBe(-1);
    expect(productSign([3, -1, 0])).toBe(0);
    expect(product([-2, -2, -2, -2, -2])).toBe(-32);
    expect(partialProducts([-2, 3, -1])).toEqual([-2, -6, 6]);
  });
});

describe('Temperatur im Tagesverlauf', () => {
  it('(−3 °C pro Stunde) · (−4 h) = +12 °C: vor 4 Stunden war es wärmer', () => {
    expect(tempAfter(2, -3, -4)).toBe(14);
    expect(tempAfter(-6, 2, 5)).toBe(4);
    expect(tempAfter(0, 0, 3)).toBe(0);
  });
});

describe('Kopfrechnen', () => {
  it('liest ganze Zahlen mit Minus und Plus', () => {
    expect(parseInt2('−12')).toBe(-12);
    expect(parseInt2('+7')).toBe(7);
    expect(parseInt2('1,5')).toBeNull();
  });

  it('jede Aufgabe ist mit ihrer Lösung richtig, mit einer falschen nicht', () => {
    for (let n = 1; n <= 300; n++) {
      const d = makeDrill(n);
      expect(Number.isInteger(d.answer)).toBe(true);
      expect(checkDrill(d, String(d.answer).replace('-', '−'))).toBe(true);
      expect(checkDrill(d, String(d.answer + 1))).toBe(false);
      if (d.kind === 'sign') expect(checkDrill(d, d.answer > 0 ? '+' : '−')).toBe(true);
      expect(d.task).not.toMatch(/-/);
    }
  });

  it('Divisionen gehen immer auf', () => {
    for (let n = 1; n <= 200; n++) {
      const d = makeDrill(n);
      if (d.kind === 'div') expect(Number.isInteger(d.answer)).toBe(true);
    }
  });
});

describe('Punkt vor Strich und Klammern', () => {
  it('die Schritte enden beim richtigen Ergebnis', () => {
    for (let i = 1; i <= 99; i++) {
      const e = makeExpr(i);
      expect(e.steps.length).toBe(e.notes.length);
      expect(e.notes[0]).toBe('start');
      expect(e.notes[e.notes.length - 1]).toBe('sum');
      // letzter Schritt ist die Zahl, vorletzter lässt sich direkt ausrechnen
      const last = e.steps[e.steps.length - 1]!.replace('−', '-');
      expect(Number(last)).toBe(e.value);
      const sum = e.steps[e.steps.length - 2]!.replace(/−/g, '-').replace(/\s/g, '');
      expect(Function(`return ${sum}`)()).toBe(e.value);
      expect(Number.isInteger(e.value)).toBe(true);
    }
  });
  it('Klammer auflösen: Minus dreht alle Vorzeichen', () => {
    expect(expandBracket(-1, [3, -5, 1])).toEqual([-3, 5, -1]);
    expect(sumText(expandBracket(-1, [3, -5, 1]))).toBe('−3 + 5 − 1');
    expect(bracketText(-1, [3, -5, 1])).toBe('−(3 − 5 + 1)');
    expect(bracketText(-3, [2, 4, -6])).toBe('−3 · (2 + 4 − 6)');
    expect(expandBracket(-3, [2, 4, -6])).toEqual([-6, -12, 18]);
  });
  it('neue Kopfrechenarten sind lösbar', () => {
    for (let n = 1; n <= 200; n++) {
      const d = makeDrill(n);
      if (d.kind === 'order' || d.kind === 'bracket') {
        expect(Number.isInteger(d.answer)).toBe(true);
        expect(checkDrill(d, String(d.answer).replace('-', '−'))).toBe(true);
      }
    }
  });
});

/* ------------------------------------------------------------------ */
/* Unabhängiger Rechner für die Aufgabentexte                          */
/* ------------------------------------------------------------------ */

/** Rechnet einen Term wie „−2 + (−3) · 4 − (−8) : 2“ ohne die Rechenlogik der Simulation. */
function calc(input: string): number {
  const src = input.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (d) => `^${[...d].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')}`);
  const tokens = src.match(/\d+|[()·:+−^]/g)!;
  let i = 0;
  const peek = () => tokens[i];
  const atom = (): number => {
    if (peek() === '(') {
      i++;
      const v = sum();
      i++;
      return v;
    }
    return Number(tokens[i++]);
  };
  const power = (): number => {
    const b = atom();
    if (peek() !== '^') return b;
    i++;
    return b ** Number(tokens[i++]);
  };
  // Vorzeichen bindet schwächer als die Hochzahl: −2² = −4
  const unary = (): number => {
    if (peek() === '−') {
      i++;
      return -unary();
    }
    if (peek() === '+') {
      i++;
      return unary();
    }
    return power();
  };
  const prod = (): number => {
    let v = unary();
    while (peek() === '·' || peek() === ':') {
      const op = tokens[i++];
      const w = unary();
      v = op === '·' ? v * w : v / w;
    }
    return v;
  };
  const sum = (): number => {
    let v = prod();
    while (peek() === '+' || peek() === '−') {
      const op = tokens[i++];
      const w = prod();
      v = op === '+' ? v + w : v - w;
    }
    return v;
  };
  return sum() || 0;
}

const all: Task[] = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
const minusOf = (s: string) => Number(s.replace('−', '-'));
const numbers = (s: string) => (s.match(/−?\d+/g) ?? []).map(minusOf);

describe('Rechner des Tests', () => {
  it('rechnet Lehrbuchwerte', () => {
    expect(calc('(−3) · (−4)')).toBe(12);
    expect(calc('−12 : (−3)')).toBe(4);
    expect(calc('6 + (−2) · 3 − (−8) : 2')).toBe(4);
    expect(calc('−2⁴')).toBe(-16);
    expect(calc('(−2)⁴')).toBe(16);
    expect(calc('−(3 − 5 + 1)')).toBe(1);
  });
});

describe('Aufgaben 1 bis 999', () => {
  it('haben 12 Arten in zwei Niveaus mit je einem Tipp', () => {
    expect(TASK_TYPES).toBe(12);
    expect(TIPS).toHaveLength(12);
    expect(new Set(all.slice(0, 12).map((t) => t.type)).size).toBe(12);
    expect(BASIC_TYPES).toHaveLength(6);
    for (const t of all) expect(t.level).toBe(t.type < 6 ? 'basic' : 'adv');
  });

  it('nehmen die eigene Lösung an und eine falsche nicht', () => {
    for (const t of all) {
      const right = t.options ? String(t.answer) : num(t.answer);
      expect(checkTask(t, right)).toBe('ok');
      const wrong = t.options ? String((t.answer % t.options.length) + 1) : num(t.answer + 1);
      expect(checkTask(t, wrong)).toBe('no');
      expect(checkTask(t, 'abc')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
    }
  });

  it('haben ganze Ergebnisse, keine doppelten Antworten, zweisprachige Texte, Fotos und keine falschen Minuszeichen', () => {
    for (const t of all) {
      expect(Number.isInteger(t.answer)).toBe(true);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.options.length);
      }
      for (const x of [t.question, t.solution, t.tip, ...(t.options ?? [])]) {
        expect(x.de.length).toBeGreaterThan(0);
        expect(x.en.length).toBeGreaterThan(0);
        expect(`${x.de} ${x.en}`).not.toMatch(/(^|[\s(])-\d|NaN|undefined/);
      }
      expect(t.tiles.length).toBeGreaterThanOrEqual(1);
      for (const k of t.tiles) expect(IMAGES[k]).toBeDefined();
    }
  });

  it('rechnen mit dem unabhängigen Rechner nach (Art 2, 3, 9, 11)', () => {
    for (const t of all) {
      if (![1, 2, 8, 10].includes(t.type)) continue;
      const term = t.question.de.replace(/^Berechne /, '').replace(/\. Achtung.*$/, '').replace(/\.$/, '');
      expect(t.answer, term).toBe(calc(term));
    }
  });

  it('Vorzeichenfrage (Art 1) passt zum ausgerechneten Term', () => {
    for (const t of all.filter((x) => x.type === 0)) {
      const term = t.question.de.match(/von (.*)\? Du/)![1]!;
      const v = calc(term);
      expect(t.answer, term).toBe(v > 0 ? 1 : v < 0 ? 2 : 3);
      expect(checkTask(t, v > 0 ? '+' : v < 0 ? '−' : '3')).toBe('ok');
    }
  });

  it('Temperatur, Tauchen und Konto (Art 4, 6, 7) stimmen mit den Zahlen der Frage überein', () => {
    for (const t of all) {
      const q = t.question.de;
      if (t.type === 3) {
        const [a, b] = [...q.matchAll(/(−?\d+) °C/g)].map((m) => minusOf(m[1]!));
        expect(t.answer).toBe(b! - a!);
      }
      if (t.type === 5) {
        const start = minusOf(q.match(/Höhe (−?\d+) m/)![1]!);
        const d = Number(q.match(/um (\d+) m/)![1]);
        expect(t.answer).toBe(q.includes('steigt') ? start + d : start - d);
      }
      if (t.type === 6) {
        const st = minusOf(q.match(/ist (−?\d+) €/)![1]!);
        const count = Number(q.match(/(\d+) \S+ über je/)?.[1] ?? 1);
        const value = Number(q.match(/über (?:je )?(\d+) €/)![1]);
        const sign = q.includes('Schuldschein') ? -1 : 1;
        const k = q.includes('dazugelegt') ? count : -count;
        expect(t.answer, q).toBe(st + k * sign * value);
      }
    }
  });

  it('Kästchenaufgaben (Art 8) werden durch Einsetzen wahr', () => {
    for (const t of all.filter((x) => x.type === 7)) {
      const term = t.question.de.match(/Kästchen\? (.*)$/)![1]!;
      const [left, right] = term.split(' = ') as [string, string];
      expect(calc(left.replace('□', t.answer < 0 ? `(−${-t.answer})` : String(t.answer))), term).toBe(calc(right));
    }
  });

  it('Rechen- oder Vorzeichen (Art 5): das gefragte Zeichen hat die richtige Nummer', () => {
    const seen = new Set<number>();
    for (const t of all.filter((x) => x.type === 4)) {
      const q = t.question.de;
      const want = q.includes('das Rechenzeichen') ? 2 : q.includes('ersten Zahl') ? 1 : 3;
      expect(t.answer).toBe(want);
      seen.add(want);
    }
    expect(seen.size).toBe(3);
  });

  it('Klammeraufgaben (Art 10): nur eine Antwort hat den Wert des Terms als Summe mit richtigen Summanden', () => {
    for (const t of all.filter((x) => x.type === 9)) {
      const term = t.question.de.match(/auf: (.*) = \?$/)![1]!;
      expect(calc(t.options![t.answer - 1]!.de), term).toBe(calc(term));
      expect(t.options!.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('Aussagen (Art 12): genau eine der drei ist wahr', () => {
    for (const t of all.filter((x) => x.type === 11)) {
      const picked = t.options!.map((o) => STATEMENTS.find((s) => s.s.de === o.de)!);
      expect(picked.filter((s) => s.ok)).toHaveLength(1);
      expect(picked[t.answer - 1]!.ok).toBe(true);
    }
    expect(STATEMENTS.filter((s) => !s.ok).length).toBeGreaterThanOrEqual(3);
  });

  it('kommen auch mit unsinnigen Nummern aus Links zurecht', () => {
    for (const n of [0, -5, 1000, 1e9, NaN, 3.7]) expect(makeTask(n).answer).toBeDefined();
  });

  it('liest Antworten mit Einheit, Plus und echtem Minus', () => {
    expect(parseAnswer('−12 €')).toBe(-12);
    expect(parseAnswer('+8 °C')).toBe(8);
    expect(parseAnswer(' -3 m')).toBe(-3);
    expect(parseAnswer('−0')).toBe(0);
    expect(parseAnswer('2,5')).toBeNull();
    expect(parseAnswer('1e3')).toBeNull();
  });
});

describe('Plättchenmodell', () => {
  const range = Array.from({ length: 19 }, (_, i) => i - 9);
  it('liefert für alle Zahlen die Summe bzw. Differenz', () => {
    for (const a of range)
      for (const b of range) {
        expect(chipPlan(a, 'plus', b).result).toBe(a + b);
        expect(chipPlan(a, 'minus', b).result).toBe(a - b);
      }
  });

  it('die Plättchenzahlen gehen auf: Nullpaare ändern den Wert nicht', () => {
    for (const a of range)
      for (const b of range)
        for (const op of ['plus', 'minus'] as const) {
          const p = chipPlan(a, op, b);
          expect(p.end.pos - p.end.neg).toBe(p.result);
          expect(p.end.pos).toBeGreaterThanOrEqual(0);
          expect(p.end.neg).toBeGreaterThanOrEqual(0);
          expect(p.cancel).toBe(Math.min(p.end.pos, p.end.neg));
          expect(p.start.pos - p.start.neg).toBe(a);
          expect(p.zeroPairs === 0 || op === 'minus').toBe(true);
          if (op === 'minus') {
            // genug Plättchen zum Wegnehmen, aber nicht mehr Nullpaare als nötig
            expect(p.start.pos + p.zeroPairs).toBeGreaterThanOrEqual(p.change.pos);
            expect(p.start.neg + p.zeroPairs).toBeGreaterThanOrEqual(p.change.neg);
          }
        }
  });

  it('Beispiel 2 − (−4): vier Nullpaare, Ergebnis 6', () => {
    const p = chipPlan(2, 'minus', -4);
    expect(p.zeroPairs).toBe(4);
    expect(p.result).toBe(6);
    expect(addend('minus', -4)).toBe(4);
    expect(Object.is(addend('minus', 0), -0)).toBe(false);
  });

  it('(−3) + (−4) bleibt negativ', () => {
    expect(chipPlan(-3, 'plus', -4).result).toBe(-7);
  });
});

describe('Beispiele, Texte und geteilte Links', () => {
  const param = (key: string) => sim.params.find((p) => p.key === key)!;

  it('jeder Wert eines Beispiels passt zum Parameter', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const p = param(key) as { type: string; min?: number; max?: number; step?: number; options?: { value: string }[] };
        expect(p, `${preset.id}.${key}`).toBeDefined();
        if (p.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(p.min!);
          expect(value as number).toBeLessThanOrEqual(p.max!);
          expect(Math.abs((((value as number) - p.min!) / p.step!) % 1)).toBe(0);
        }
        if (p.type === 'choice') expect(p.options!.map((o) => o.value)).toContain(value);
      }
  });

  it('alte Parameter-Schlüssel und Ansichten bleiben gültig', () => {
    const keys = sim.params.map((p) => p.key);
    for (const k of ['mode', 'a', 'b', 'nf', 'nn', 'fv', 'ts', 'rt', 'hh', 'ex', 'kf', 'k1', 'k2', 'k3', 'dq', 'da', 'st', 'k', 'w', 'dd', 'dv']) expect(keys).toContain(k);
    const modes = (param('mode') as unknown as { options: { value: string }[] }).options.map((o) => o.value);
    for (const m of ['strahl', 'muster', 'schulden', 'teilen', 'tafel', 'viele', 'alltag', 'punkt', 'klammer', 'ueben']) expect(modes).toContain(m);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Deutsch und Englisch haben dieselben Textschlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });

  it('Alltagssituationen: unbekannte Werte fallen auf die Temperatur zurück', () => {
    expect(sceneOf('lift')).toBe('lift');
    expect(sceneOf('quatsch')).toBe('temp');
    for (const id of SCENE_IDS) for (const key of ['aText', 'aRes', 'val', 'time']) expect(STRINGS.de).toHaveProperty(`${key}_${id}`);
  });

  it('jedes Foto hat eine Unterschrift in beiden Sprachen', () => {
    for (const key of Object.keys(IMAGES) as (keyof typeof IMAGES)[]) {
      expect(CAPTIONS[key].de.length).toBeGreaterThan(0);
      expect(CAPTIONS[key].en.length).toBeGreaterThan(0);
    }
    expect(numbers(CAPTIONS.meer.de)).toEqual([0]);
  });
});
