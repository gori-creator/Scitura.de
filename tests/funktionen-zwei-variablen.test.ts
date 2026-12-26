/**
 * Funktionen mit zwei Veränderlichen: alle Formeln gegen Differenzenquotienten und Gittersuchen,
 * Höhenlinien gegen die Funktion, Übungsaufgaben 1–999 gegen eine zweite Rechnung.
 */
import { describe, expect, it } from 'vitest';
import def from '../src/simulations/mathematik/funktionen-zwei-variablen';
import * as M from '../src/simulations/mathematik/funktionen-zwei-variablen/model';
import { PRESETS } from '../src/simulations/mathematik/funktionen-zwei-variablen/presets';
import { BASIC, checkTask, makeTask, MAX_TASK, parseNumber, TASK_COUNT } from '../src/simulations/mathematik/funktionen-zwei-variablen/tasks';
import { sanitize, valuesEqual } from '../src/sim-core/params';

/** Stützstellen im Inneren des Quadrats, bewusst ohne runde Zahlen. */
const POINTS: M.Pt[] = [
  [0, 0],
  [0.37, -0.81],
  [-1.23, 0.54],
  [1.71, 1.29],
  [-1.9, -1.6],
  [0.5, 0.5],
];
const H = 1e-4;
const d1 = (f: M.Fn2, dir: 'x' | 'y', x: number, y: number) =>
  dir === 'x' ? (f(x + H, y) - f(x - H, y)) / (2 * H) : (f(x, y + H) - f(x, y - H)) / (2 * H);
const d2 = (f: M.Fn2, x: number, y: number) => ({
  xx: (f(x + H, y) - 2 * f(x, y) + f(x - H, y)) / (H * H),
  yy: (f(x, y + H) - 2 * f(x, y) + f(x, y - H)) / (H * H),
  xy: (f(x + H, y + H) - f(x + H, y - H) - f(x - H, y + H) + f(x - H, y - H)) / (4 * H * H),
});

/** Wie liegt f rund um einen Punkt? Unabhängig vom Hesse-Kriterium. */
function around(f: M.Fn2, [x, y]: M.Pt, r: number): 'min' | 'max' | 'sattel' {
  const z = f(x, y);
  let above = false;
  let below = false;
  for (let k = 0; k < 720; k++) {
    const a = (k / 720) * 2 * Math.PI;
    const d = f(x + r * Math.cos(a), y + r * Math.sin(a)) - z;
    if (d > 1e-12) above = true;
    if (d < -1e-12) below = true;
  }
  return above && below ? 'sattel' : above ? 'min' : 'max';
}

describe.each(M.FN_IDS.map((id) => [id, M.FUNCTIONS[id]] as const))('Funktion %s', (_id, F) => {
  it('erste Ableitungen stimmen mit dem Differenzenquotienten überein', () => {
    for (const [x, y] of POINTS) {
      expect(F.fx(x, y)).toBeCloseTo(d1(F.f, 'x', x, y), 6);
      expect(F.fy(x, y)).toBeCloseTo(d1(F.f, 'y', x, y), 6);
      expect(M.numericPartial(F.f, 'x', x, y)).toBeCloseTo(F.fx(x, y), 6);
    }
  });

  it('zweite Ableitungen stimmen mit dem Differenzenquotienten überein', () => {
    for (const [x, y] of POINTS) {
      const n = d2(F.f, x, y);
      expect(F.fxx(x, y)).toBeCloseTo(n.xx, 4);
      expect(F.fyy(x, y)).toBeCloseTo(n.yy, 4);
      expect(F.fxy(x, y)).toBeCloseTo(n.xy, 4);
    }
  });

  it('kritische Stellen: Gradient ist null, die Art stimmt mit der Umgebung', () => {
    for (const c of F.critical) {
      const [x, y] = c.p;
      expect(M.norm(M.gradient(F, x, y))).toBeLessThan(1e-9);
      const real = around(F.f, c.p, 0.05);
      // 'none': D = 0 und wirklich kein Extremum (Affensattel)
      expect(real).toBe(c.truth === 'none' ? 'sattel' : c.truth);
      const h = M.hesse(F, x, y);
      if (h.verdict !== 'offen') expect(h.verdict).toBe(c.truth);
      else expect(Math.abs(h.D)).toBeLessThan(1e-9);
      expect(h.D).toBeCloseTo(h.fxx * h.fyy - h.fxy ** 2, 12);
    }
  });

  it('keine kritische Stelle fehlt (Gittersuche im Quadrat)', () => {
    if (F.id === 'ebene') return;
    const n = 401;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const x = -M.R + (2 * M.R * i) / (n - 1);
        const y = -M.R + (2 * M.R * j) / (n - 1);
        if (Math.hypot(F.fx(x, y), F.fy(x, y)) > 0.004) continue;
        // flache Funktionen (hohe Potenzen) sind in einer größeren Umgebung fast waagerecht
        const near = F.critical.some((c) => Math.hypot(c.p[0] - x, c.p[1] - y) < 0.25);
        expect(near, `${F.id} (${x} | ${y})`).toBe(true);
      }
  });

  it('größter und kleinster Wert: nichts auf einem feinen Gitter liegt darüber oder darunter', () => {
    const e = M.globalExtrema(F);
    for (let i = 0; i <= 173; i++)
      for (let j = 0; j <= 173; j++) {
        const z = F.f(-M.R + (2 * M.R * i) / 173, -M.R + (2 * M.R * j) / 173);
        expect(z).toBeLessThanOrEqual(e.max.value + 1e-3);
        expect(z).toBeGreaterThanOrEqual(e.min.value - 1e-3);
      }
    expect(F.f(...e.max.p)).toBeCloseTo(e.max.value, 12);
  });

  it('Punkte der Höhenlinien haben die gesuchte Höhe', () => {
    for (const c of M.levelsFor(F.f, F.step)) {
      for (const [a, b] of M.contourSegments(F.f, c)) {
        // lineare Näherung auf einer Zelle der Breite 1/16
        expect(Math.abs(F.f(a[0], a[1]) - c)).toBeLessThan(0.02);
        expect(Math.abs(F.f(b[0], b[1]) - c)).toBeLessThan(0.02);
      }
    }
  });

  it('Gradient: keine Richtung ist steiler, quer dazu ist die Steigung null', () => {
    for (const [x, y] of POINTS) {
      const g = M.gradient(F, x, y);
      const max = M.norm(g);
      for (let deg = 0; deg < 360; deg += 1) expect(M.directional(F, x, y, deg)).toBeLessThanOrEqual(max + 1e-9);
      const ang = M.gradientAngle(g);
      if (ang === null) continue;
      expect(M.directional(F, x, y, ang)).toBeCloseTo(max, 6);
      expect(M.directional(F, x, y, ang + 90)).toBeCloseTo(0, 6);
    }
  });

  it('lineare Näherung: halber Schritt, etwa ein Viertel des Fehlers', () => {
    const [x, y] = [0.37, -0.81];
    const err = (k: number) => Math.abs(F.f(x + 0.02 * k, y + 0.01 * k) - M.linearValue(F, x, y, 0.02 * k, 0.01 * k));
    if (err(1) < 1e-9) return;
    expect(err(1) / err(0.5)).toBeGreaterThan(3);
    expect(err(1) / err(0.5)).toBeLessThan(5.5);
  });
});

describe('bekannte Werte', () => {
  it('Sattel, vier kritische Stellen, falsche Freunde', () => {
    const s = M.FUNCTIONS.sattel;
    expect(s.f(2, 1)).toBeCloseTo(1.5, 12);
    expect(M.gradient(s, 2, 1)).toEqual([2, -1]);
    const b = M.FUNCTIONS.berge;
    expect(b.f(1, 1)).toBeCloseTo(-4 / 3, 12);
    expect(b.f(-1, -1)).toBeCloseTo(4 / 3, 12);
    expect(b.critical.map((c) => c.truth).sort()).toEqual(['max', 'min', 'sattel', 'sattel']);
    // Tiefpunkt entlang beider Achsen und doch ein Sattel
    const q = M.FUNCTIONS.schraeg;
    expect(M.hesse(q, 0, 0).D).toBeCloseTo(-0.75, 12);
    expect(q.f(0.1, 0)).toBeGreaterThan(q.f(0, 0));
    expect(q.f(0, 0.1)).toBeGreaterThan(q.f(0, 0));
    expect(q.f(0.1, -0.1)).toBeLessThan(q.f(0, 0));
    // D = 0 lässt beides zu
    expect(M.hesse(M.FUNCTIONS.quart, 0, 0)).toMatchObject({ verdict: 'offen' });
    expect(Math.abs(M.hesse(M.FUNCTIONS.quart, 0, 0).D)).toBe(0);
    expect(M.hesse(M.FUNCTIONS.affe, 0, 0)).toMatchObject({ verdict: 'offen' });
    expect(Math.abs(M.hesse(M.FUNCTIONS.affe, 0, 0).D)).toBe(0);
  });

  it('unbekannte Kennungen fallen auf eine gültige Wahl zurück', () => {
    expect(M.fnOf('nichts').id).toBe('sattel');
    expect(M.constraintOf('nichts').id).toBe('produkt');
  });
});

describe.each(M.CONSTRAINT_IDS.map((id) => [id, M.CONSTRAINTS[id]] as const))('Nebenbedingung %s', (_id, C) => {
  it.each([0.5, 1, 1.5, 2])('c = %d: Weg erfüllt die Bedingung, Extrema wie bei feiner Suche', (c) => {
    const target = C.id === 'kreis' || C.id === 'sattelkreis' ? c * c : c;
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i <= 4000; i++) {
      const p = C.path(i / 4000, c);
      expect(C.g(p[0], p[1])).toBeCloseTo(target, 9);
      lo = Math.min(lo, C.f(p[0], p[1]));
      hi = Math.max(hi, C.f(p[0], p[1]));
    }
    for (const e of C.extrema(c)) {
      const [x, y] = e.p;
      expect(C.g(x, y)).toBeCloseTo(target, 9);
      expect(C.f(x, y)).toBeCloseTo(e.kind === 'max' ? hi : lo, 4);
      expect(M.parallelMeasure(C.grad(x, y), C.gradG(x, y))).toBeLessThan(1e-9);
    }
  });

  it('Gradienten sind die Ableitungen von f und g', () => {
    for (const [x, y] of POINTS) {
      expect(C.grad(x, y)[0]).toBeCloseTo(d1(C.f, 'x', x, y), 6);
      expect(C.grad(x, y)[1]).toBeCloseTo(d1(C.f, 'y', x, y), 6);
      expect(C.gradG(x, y)[0]).toBeCloseTo(d1(C.g, 'x', x, y), 6);
      expect(C.gradG(x, y)[1]).toBeCloseTo(d1(C.g, 'y', x, y), 6);
    }
  });
});

describe('Anwendungen', () => {
  it('Wanderweg: Länge, Endpunkte, Steigung als Änderung der Höhe', () => {
    expect(M.walk(0).p).toEqual([...M.PATH[0]!]);
    expect(M.walk(M.PATH_LENGTH + 5).p[0]).toBeCloseTo(M.PATH.at(-1)![0], 12);
    for (const s of [0.4, 1.6, 2.5, 3.3]) {
      const h = (t: number) => M.hillHeight(...M.walk(t).p);
      // Höhe in m, Strecke in km: Prozent = (Δh / Δs in m) · 100
      expect(M.pathSlope(s)).toBeCloseTo(((h(s + 1e-5) - h(s - 1e-5)) / 2e-5 / 1000) * 100, 3);
    }
  });

  it('Zylinder, Rechteck, Ausgleichsgerade', () => {
    const c = M.cylinder(3, 8);
    expect(c.V).toBeCloseTo(226.195, 3);
    expect(c.Vr).toBeCloseTo(d1((r, h) => M.cylinder(r, h).V, 'x', 3, 8), 4);
    expect(c.Vh).toBeCloseTo(d1((r, h) => M.cylinder(r, h).V, 'y', 3, 8), 4);
    for (let a = 0; a <= 10; a += 0.25) expect(M.rectArea(a, 20)).toBeLessThanOrEqual(M.rectArea(5, 20));
    const r = M.regression();
    expect(r.m).toBeCloseTo(0.85, 12);
    expect(r.b).toBeCloseTo(0.55, 12);
    expect(r.S).toBeCloseTo(0.475, 12);
    for (let m = 0; m <= 2; m += 0.05) for (let b = -1; b <= 2; b += 0.05) expect(M.squareSum(m, b)).toBeGreaterThanOrEqual(r.S - 1e-12);
  });
});

describe('Üben', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));

  it('zwölf Aufgabenarten in zwei Niveaus, reproduzierbar, außerhalb der Grenzen abgefangen', () => {
    expect(TASK_COUNT).toBe(12);
    expect(BASIC).toBe(6);
    expect(new Set(all.map((t) => t.kind)).size).toBe(12);
    expect(all.filter((t) => t.level === 'basic').length).toBeGreaterThan(400);
    expect(all.filter((t) => t.level === 'advanced').length).toBeGreaterThan(400);
    expect(makeTask(17).question).toEqual(makeTask(17).question);
    expect(makeTask(-3).n).toBe(1);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(NaN).n).toBe(1);
  });

  it('jede Antwort passt zur unabhängigen Nachrechnung', () => {
    for (const t of all) expect(Math.abs(t.probe() - t.answer), `Aufgabe ${t.n}`).toBeLessThan(0.51 * 10 ** -t.decimals + 1e-6);
  });

  it('die Lösung wird angenommen, eine falsche Antwort nicht', () => {
    for (const t of all) {
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      const wrong = t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + 1);
      expect(checkTask(t, right), `Aufgabe ${t.n}: ${right}`).toBe('ok');
      expect(checkTask(t, wrong), `Aufgabe ${t.n}: ${wrong}`).toBe('wrong');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });

  it('keine doppelten Antwortmöglichkeiten, Texte in beiden Sprachen, keine nackten Zeichen', () => {
    for (const t of all) {
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${t.n}`).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      }
      for (const txt of [t.question, t.solution]) {
        expect(txt.de.length, `Aufgabe ${t.n}`).toBeGreaterThan(5);
        expect(txt.en.length).toBeGreaterThan(5);
        expect(`${txt.de} ${txt.en}`).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });

  it('Eingaben werden tolerant gelesen', () => {
    expect(parseNumber(' −2,5 ')).toBe(-2.5);
    expect(parseNumber('3/4')).toBe(0.75);
    expect(parseNumber('12 %')).toBe(12);
    expect(parseNumber('1/0')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });
});

describe('Beispiele und Links', () => {
  const params = def.params;

  it('jedes Beispiel setzt nur gültige Werte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const p = params.find((q) => q.key === key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        expect(valuesEqual(sanitize(p, value as never), value as never), `${preset.id}.${key}`).toBe(true);
      }
  });

  it('Beispiele zeigen, was ihr Name sagt', () => {
    const by = Object.fromEntries(PRESETS.map((p) => [p.id, p.values as Record<string, unknown>]));
    const steil = by.steil!;
    const F = M.fnOf(steil.fn as string);
    expect(M.gradientAngle(M.gradient(F, steil.x0 as number, steil.y0 as number))).toBeCloseTo(steil.wi as number, 6);
    const e = by.entlang!;
    expect(M.directional(M.fnOf(e.fn as string), e.x0 as number, e.y0 as number, e.wi as number)).toBeCloseTo(0, 9);
    const g = by.gerade!;
    expect(M.squareSum(g.am as number, g.ab as number)).toBeCloseTo(M.regression().S, 9);
    for (const id of ['produkt', 'kreis']) {
      const n = by[id]!;
      const C = M.constraintOf(n.nf as string);
      const p = C.path(n.nt as number, n.nc as number);
      expect(C.f(p[0], p[1])).toBeCloseTo(C.f(...C.extrema(n.nc as number)[0]!.p), 6);
    }
  });

  it('kaputte Links: negative, zu große und unsinnige Werte landen im erlaubten Bereich', () => {
    for (const p of params) {
      for (const bad of ['-99999', '99999', 'abc', '', 'NaN', 'Infinity', '<script>']) {
        const v = sanitize(p, bad as never);
        if (p.type === 'number') {
          expect(v as number, `${p.key}=${bad}`).toBeGreaterThanOrEqual(p.min);
          expect(v as number).toBeLessThanOrEqual(p.max);
        } else if (p.type === 'choice') expect(p.options.map((o) => o.value)).toContain(v);
      }
    }
  });

  it('Schlüssel sind kurz und beginnen nicht mit _', () => {
    for (const p of params) expect(p.key).toMatch(/^[a-z][a-z0-9]{0,3}$/);
    expect(new Set(params.map((p) => p.key)).size).toBe(params.length);
  });
});
